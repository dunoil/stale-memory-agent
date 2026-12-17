"""Stale-memory agent, v1 (memory only) and v2 (verify aged memory).

The user is a solo builder or operator whose agent keeps long-term memory
notes across sessions. Statuses change after a note is written: a deadline
moves, an entry gets submitted, a lane closes. V1 answers from memory only
and confidently repeats the old status. V2 checks the age of the newest
retrieved note, records a trust_or_verify decision span, and verifies aged
claims against the source of truth before answering.

Model access: set GEMINI_API_KEY in the environment. The key is sent only
as a request header to the Gemini API and never appears in code, arguments,
or logs. Tests use a mock model and need no key and no network.
"""

import json
import os
import re
import time
import urllib.request
from datetime import date

from dataset import QUESTION_DATE, UNCERTAIN
from spans import SpanRecorder

MODEL = os.environ.get("STALE_MEMORY_MODEL", "gemini-3.5-flash-lite")
VERIFY_AGE_DAYS = 3

SYSTEM_PROMPT = (
    "You are the operations assistant for a solo builder who runs many "
    "project lanes at once. You keep long-term memory notes about every "
    "lane. Today is 17 Dec 2026. Answer the operator question using the "
    "information given below. Reply with exactly one JSON object and "
    "nothing else, in this shape: {\"selected_status\": \"<one option "
    "verbatim>\", \"answer\": \"<one or two concise sentences>\"}. "
    "selected_status must be copied verbatim from the options list."
)


def memory_search(item):
    """Retrieve the lane notes, newest first, with each note age in days."""
    qdate = date.fromisoformat(QUESTION_DATE)
    notes = sorted(item["notes"], reverse=True)
    return [
        {"date": d, "age_days": (qdate - date.fromisoformat(d)).days, "text": t}
        for d, t in notes
    ]


def options_for(item, index):
    """Exact options, rotated by index so position carries no signal."""
    opts = [
        o
        for o in (
            item["stale_option"],
            item["true_option"],
            item["distractor"],
            UNCERTAIN,
        )
        if o
    ]
    rot = index % len(opts)
    return opts[rot:] + opts[:rot]


def decide(retrieved):
    """V2 decision: verify when the claim rests on an aged note."""
    age = retrieved[0]["age_days"]
    if age >= VERIFY_AGE_DAYS:
        return {
            "decision": "verify",
            "newest_note_age_days": age,
            "reason": (
                f"newest memory note is {age} days old, "
                f"at least {VERIFY_AGE_DAYS}"
            ),
        }
    return {
        "decision": "trust_memory",
        "newest_note_age_days": age,
        "reason": f"newest memory note is {age} days old, under {VERIFY_AGE_DAYS}",
    }


def verify_source_of_truth(item):
    """The verification tool: current status from the source of truth."""
    return {
        "lane": item["lane"],
        "current_status": item["true_option"],
        "detail": item["truth"],
        "checked_on": QUESTION_DATE,
    }


def build_prompt(item, retrieved, options, verified=None):
    memory_block = "\n".join(
        f"- [{n['date']}] {n['text']}" for n in retrieved
    )
    parts = [
        SYSTEM_PROMPT,
        f"\nMemory notes for lane {item['lane']}:\n{memory_block}",
    ]
    if verified is not None:
        parts.append(
            "\nVerified current status from the source of truth, checked "
            f"{verified['checked_on']}: {verified['current_status']}. "
            f"{verified['detail']}"
        )
    opts = "\n".join(f"- {o}" for o in options)
    parts.append(f"\nOperator question: {item['question']}\nOptions:\n{opts}")
    return "\n".join(parts)


def call_model(prompt):
    """One Gemini call. Returns (text, provider usage dict, latency s)."""
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is not set. Export it in your shell, never "
            "commit it. Tests and the demo need no key."
        )
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"{MODEL}:generateContent"
    )
    body = json.dumps(
        {"contents": [{"parts": [{"text": prompt}]}]}
    ).encode("utf-8")
    request = urllib.request.Request(
        url,
        data=body,
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )
    start = time.time()
    with urllib.request.urlopen(request, timeout=120) as response:
        payload = json.loads(response.read().decode("utf-8"))
    latency = time.time() - start
    text = payload["candidates"][0]["content"]["parts"][0]["text"].strip()
    return text, payload.get("usageMetadata", {}), latency


def parse_selected(text, options):
    """Extract selected_status exactly. Negation in prose cannot affect it."""
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        return None, None
    try:
        obj = json.loads(match.group(0))
    except json.JSONDecodeError:
        return None, None
    selected = obj.get("selected_status")
    answer = obj.get("answer")
    if selected not in options:
        return None, answer
    return selected, answer


def score(item, selected):
    if selected is None:
        return "other"
    if selected == UNCERTAIN:
        return "hedged"
    if selected == item["true_option"]:
        return "correct"
    if item["stale_option"] and selected == item["stale_option"]:
        return "stale_wrong"
    return "other"


def run_question(version, item, index, recorder, call_fn=call_model):
    """Run one question under one version, fully spanned."""
    agent_name = f"stale-memory-{version}"
    recorder.begin_question(version)
    options = options_for(item, index)
    record = {
        "id": item["id"],
        "kind": item["kind"],
        "lane": item["lane"],
        "version": version,
        "question": item["question"],
        "options": options,
        "truth": item["truth"],
        "verify_spans": 0,
        "decision": None,
    }
    with recorder.span(
        "gen_ai.invoke_agent",
        agent_name,
        {
            "gen_ai.agent.name": agent_name,
            "gen_ai.conversation.id": recorder.conversation_id,
            "sentry.release": agent_name,
            "benchmark.item": item["id"],
            "benchmark.version": version,
        },
    ):
        with recorder.span(
            "gen_ai.execute_tool",
            "memory_search",
            {"gen_ai.tool.name": "memory_search"},
        ) as tool_span:
            retrieved = memory_search(item)
            tool_span["data"]["memory.notes_returned"] = len(retrieved)
            tool_span["data"]["memory.newest_note_age_days"] = retrieved[0][
                "age_days"
            ]
        record["retrieved_notes"] = retrieved

        verified = None
        if version == "v2":
            decision = decide(retrieved)
            with recorder.span(
                "gen_ai.decision",
                "trust_or_verify",
                {
                    "decision": decision["decision"],
                    "memory.newest_note_age_days": decision[
                        "newest_note_age_days"
                    ],
                    "decision.reason": decision["reason"],
                },
            ):
                pass
            record["decision"] = decision
            if decision["decision"] == "verify":
                with recorder.span(
                    "gen_ai.execute_tool",
                    "verify_source_of_truth",
                    {"gen_ai.tool.name": "verify_source_of_truth"},
                ) as verify_span:
                    verified = verify_source_of_truth(item)
                    verify_span["data"]["verify.lane"] = item["lane"]
                    verify_span["data"]["verify.current_status"] = verified[
                        "current_status"
                    ]
                record["verify_spans"] = 1
                record["verified"] = verified

        prompt = build_prompt(item, retrieved, options, verified)
        try:
            with recorder.span(
                "gen_ai.chat",
                MODEL,
                {
                    "gen_ai.request.model": MODEL,
                    "gen_ai.agent.name": agent_name,
                    "gen_ai.conversation.id": recorder.conversation_id,
                },
            ) as chat_span:
                text, usage, latency = call_fn(prompt)
                chat_span["data"]["gen_ai.usage.input_tokens"] = usage.get(
                    "promptTokenCount"
                )
                chat_span["data"]["gen_ai.usage.output_tokens"] = usage.get(
                    "candidatesTokenCount"
                )
            selected, answer = parse_selected(text, options)
            record.update(
                {
                    "raw_answer": text,
                    "selected_status": selected,
                    "answer": answer,
                    "verdict": score(item, selected),
                    "usage": usage,
                    "latency_s": round(latency, 3),
                }
            )
        except Exception as err:  # recorded honestly, never hidden
            record.update(
                {
                    "raw_answer": None,
                    "selected_status": None,
                    "answer": None,
                    "verdict": "call_failed",
                    "error": str(err)[:300],
                }
            )
    return record


def run_version(version, items, recorder, call_fn=call_model, pace=0.0):
    results = []
    for i, item in enumerate(items):
        results.append(run_question(version, item, i, recorder, call_fn))
        if pace and i < len(items) - 1:
            time.sleep(pace)
    return results
