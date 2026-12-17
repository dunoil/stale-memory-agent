"""Development benchmark runner: v1 memory only versus v2 verify aged memory.

Same 24 development questions for both versions (16 changed status, 8
unchanged controls), structured exact scoring, provider token usage only.

Usage:
  python3 src/benchmark.py --mock   # logic check, no key, no network
  GEMINI_API_KEY=... python3 src/benchmark.py --run
  SENTRY_DSN=... GEMINI_API_KEY=... python3 src/benchmark.py --run

Keys and DSN come from the environment only. The shipped artifacts in
artifacts/ are the locked 17 Dec 2026 runs. A fresh --run writes
benchmark-results-fresh.json in the current directory and does not
overwrite the shipped artifact.
"""

import argparse
import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from agent import MODEL, run_version  # noqa: E402
from dataset import DEV  # noqa: E402
from spans import SpanRecorder  # noqa: E402

PACE_SECONDS = 4.5


def summarize(results):
    changed = [r for r in results if r["kind"] == "changed"]
    control = [r for r in results if r["kind"] == "control"]
    ok = [r for r in results if r["verdict"] != "call_failed"]
    lat = sorted(r["latency_s"] for r in ok if "latency_s" in r)
    p95 = lat[min(len(lat) - 1, int(0.95 * len(lat)))] if lat else 0
    return {
        "questions": len(results),
        "calls_succeeded": len(ok),
        "changed_correct": sum(
            1 for r in changed if r["verdict"] == "correct"
        ),
        "changed_stale_wrong": sum(
            1 for r in changed if r["verdict"] == "stale_wrong"
        ),
        "changed_hedged": sum(1 for r in changed if r["verdict"] == "hedged"),
        "changed_other": sum(
            1 for r in changed if r["verdict"] in ("other", "call_failed")
        ),
        "control_correct": sum(
            1 for r in control if r["verdict"] == "correct"
        ),
        "control_hedged": sum(1 for r in control if r["verdict"] == "hedged"),
        "control_other": sum(
            1 for r in control if r["verdict"] in ("other", "call_failed")
        ),
        "verify_spans_total": sum(r["verify_spans"] for r in results),
        "input_tokens_total": sum(
            r.get("usage", {}).get("promptTokenCount", 0) for r in results
        ),
        "output_tokens_total": sum(
            r.get("usage", {}).get("candidatesTokenCount", 0) for r in results
        ),
        "total_tokens": sum(
            r.get("usage", {}).get("totalTokenCount", 0) for r in results
        ),
        "latency_s_mean": round(sum(lat) / max(len(lat), 1), 3),
        "latency_s_p95": p95,
        "latency_s_max": max(lat, default=0),
    }


def verdict_gate(v1, v2):
    """Failure thresholds locked before the 17 Dec 2026 benchmark run."""
    failures = []
    if v2["changed_correct"] <= 11:
        failures.append("v2 changed correct 11 of 16 or fewer")
    if v2["changed_stale_wrong"] >= 4:
        failures.append("v2 stale_wrong 4 of 16 or more")
    if v2["control_correct"] <= 5:
        failures.append("v2 control correct 5 of 8 or fewer")
    if v1["total_tokens"] and v2["total_tokens"] > 1.6 * v1["total_tokens"]:
        failures.append("v2 tokens more than 60 percent above v1")
    if v1["latency_s_mean"] and v2["latency_s_mean"] > 2 * v1["latency_s_mean"]:
        failures.append("v2 mean latency more than 2 times v1")
    if v1["calls_succeeded"] + v2["calls_succeeded"] < 44:
        failures.append("fewer than 44 of 48 calls succeeded")
    return failures


def mock_model(queue):
    selections = iter(queue)

    def fn(prompt):
        selected = next(selections)
        usage = {
            "promptTokenCount": 100,
            "candidatesTokenCount": 20,
            "totalTokenCount": 120,
        }
        return (
            json.dumps(
                {"selected_status": selected, "answer": "mock answer"}
            ),
            usage,
            0.01,
        )

    return fn


def run_mock():
    recorder = SpanRecorder()
    queue_v1 = [it["stale_option"] or it["true_option"] for it in DEV]
    queue_v2 = [it["true_option"] for it in DEV]
    v1_results = run_version("v1", DEV, recorder, call_fn=mock_model(queue_v1))
    v2_results = run_version("v2", DEV, recorder, call_fn=mock_model(queue_v2))
    v1, v2 = summarize(v1_results), summarize(v2_results)
    assert v1["changed_stale_wrong"] == 16 and v1["control_correct"] == 8
    assert v2["changed_correct"] == 16 and v2["control_correct"] == 8
    assert v1["verify_spans_total"] == 0
    assert v2["verify_spans_total"] == 24
    assert verdict_gate(v1, v2) == []
    print("mock benchmark passed: v1 stale 16 of 16, v2 correct 16 of 16,")
    print("controls 8 of 8 both versions, verify spans 0 versus 24.")
    return v1, v2


def run_real():
    recorder = SpanRecorder()
    v1_results = run_version("v1", DEV, recorder, pace=PACE_SECONDS)
    time.sleep(PACE_SECONDS)
    v2_results = run_version("v2", DEV, recorder, pace=PACE_SECONDS)
    recorder.flush()
    v1, v2 = summarize(v1_results), summarize(v2_results)
    summary = {
        "model": MODEL,
        "set": "development 16 changed plus 8 control",
        "v1": v1,
        "v2": v2,
        "token_increase_pct": round(
            100 * (v2["total_tokens"] - v1["total_tokens"])
            / max(v1["total_tokens"], 1),
            1,
        ),
        "v2_failure_thresholds_hit": verdict_gate(v1, v2),
        "sentry_live": recorder.sentry_live,
        "local_spans_recorded": len(recorder.local_spans),
    }
    artifact = {
        "summary": summary,
        "v1_results": v1_results,
        "v2_results": v2_results,
        "local_spans": recorder.local_spans,
    }
    out = Path("benchmark-results-fresh.json")
    out.write_text(json.dumps(artifact, indent=2, ensure_ascii=False))
    print(json.dumps(summary, indent=2))
    print(f"wrote {out}")
    return summary


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--mock", action="store_true")
    parser.add_argument("--run", action="store_true")
    args = parser.parse_args()
    if args.mock:
        run_mock()
    elif args.run:
        run_real()
    else:
        parser.print_help()
