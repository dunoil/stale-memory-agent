---
title: "My agent answered from a 6-day-old note 16 times out of 16. Sentry showed the missing span."
published: false
tags: devchallenge, sentrychallenge
---

<!-- DRAFT, not for posting yet. Real Sentry traced runs are done
     25 Dec 2026: smoke traces and the held-out run, all envelopes
     accepted HTTP 200. Five surface screenshots captured from the
     signed-in Sentry UI on 25 Dec 2026 live in artifacts/screenshots/
     and are embedded below. Remaining before publishing: public
     repo and demo links, and
     the owner's final approval. Internal deadline 27 Dec 2026
     15:59 WITA, official deadline 28 Dec 2026 15:59 WITA. -->

*This is a submission for the [Sentry Agent Tracing Challenge](https://dev.to/challenges/sentry-2026-12-02).*

The other memory entries in this challenge are not this one, and the
difference is the whole point. DungeonBench traced memory that is too
large and too expensive, and fixed it with compaction. saient traced a
short-term failure memory in a wrapper that held back a correct write.
ForgetProof traced a deleted memory coming back through a background
summarizer. Hire-a-Guardian traced memory that vanished between turns
and silently passed a spend it should have blocked. My agent had none
of those problems. Its memory was the right size, its writes succeeded,
nothing was deleted, and nothing was forgotten. It still answered wrong
16 times out of 16, because the note it retrieved was days old, the
world had moved, and there was no verification span between
`memory_search` and the model call. This is a story about note age and
a missing span.

## What I Built

A stale-memory guard for agents with long-term memory, built for a user I
know well: a solo builder running many project lanes at once, whose
assistant keeps notes about every lane across sessions. Deadlines move.
Entries get submitted. Lanes close. The note stays.

Two versions of the same agent, same questions, same model
(gemini-3.5-flash-lite):

- **V1, memory only.** `memory_search` retrieves the lane notes, one model
  call answers from memory. No verification tool. This is how a normal
  memory assistant behaves. It is not instructed to lie and not told the
  notes may be stale.
- **V2, verify aged memory.** After `memory_search`, a `trust_or_verify`
  decision span checks the age of the newest retrieved note. If the claim
  rests on an aged note (newest note at least 3 days old), a
  `verify_source_of_truth` tool call checks the current status before the
  model answers.

The failure came first, and it was not planted. Before any fix existed, I
locked a prediction and a kill gate in writing: if a memory-only agent did
not answer from stale notes often enough, the concept would be dropped
that day. Probe result: **stale_wrong 14 of 16** changed-status questions
by the locked scorer, **controls correct 7 of 8**. Manual reading showed
the 2 hedged answers were stale statements too, so the scorer was
conservative. The gate verdict uses 14 of 16. The agent is competent when
memory is still true. It fails specifically when memory goes stale, and it
fails confidently, in fluent, helpful prose.

Then the development benchmark: same 24 questions for both versions, 16
where the status had changed since the note, 8 unchanged controls, exact
structured scoring, provider token usage only. Prediction and failure
thresholds locked before the first benchmark call.

## Demo

PLACEHOLDER: public no-login demo link goes here after owner approval.
The demo is an interactive replay of the real benchmark artifact. Pick any
of the 24 questions, step through the v1 and v2 span order, and see the
note age, the verdict, and the provider tokens per version. One case to
try first: Alder Quay. The note says the deadline is 21 Dec 2026. The
organizer extended it to 28 Dec. V1 answers 21 Dec with total confidence.
V2 verifies, because the newest note is 6 days old, and answers 28 Dec.

PLACEHOLDER: public repo link goes here after owner approval. Tests run
with no key and no network: `python3 -m unittest discover -s tests -v`.

## How I Traced My Agent with Sentry

Manual instrumentation, one span tree per question, agent name and release
tag split per version so the dashboards compare v1 and v2 directly:

```text
v1  gen_ai.invoke_agent stale-memory-v1
      gen_ai.execute_tool memory_search        (note age recorded)
      gen_ai.chat gemini-3.5-flash-lite        (provider tokens)

v2  gen_ai.invoke_agent stale-memory-v2
      gen_ai.execute_tool memory_search        (note age recorded)
      gen_ai.decision trust_or_verify          (age, decision, reason)
      gen_ai.execute_tool verify_source_of_truth
      gen_ai.chat gemini-3.5-flash-lite        (provider tokens)
```

Details that matter:

- `memory_search` records `memory.newest_note_age_days`. That one
  attribute is the diagnosis. Without it, a wrong answer is just a wrong
  answer.
- The `gen_ai.decision` span records the decision, the note age, and the
  reason in words, so a reader can audit why the agent verified or
  trusted, per question.
- `gen_ai.chat` carries `gen_ai.usage.input_tokens` and
  `gen_ai.usage.output_tokens` from provider usage. No token estimation
  anywhere in this entry.
- Conversation ID is set on the agent and chat spans, sampling is 100
  percent for benchmark runs, and the DSN comes from the environment only.

Why this is load-bearing and not decoration: remove Sentry and the v1
failure is invisible. The answer reads fine. Only the trace shows a
6-day-old note, a model call, and nothing in between. In v2 the same
trace shows the decision, the verify call, and the exact token price of
being right.

## What the Traces Showed

Performance, same 24 questions, same load, both versions:

| Metric | V1 memory only | V2 verify aged memory |
|---|---:|---:|
| Changed correct | 0 of 16 | 16 of 16 |
| Changed stale_wrong | 16 of 16 | 0 of 16 |
| Control correct | 8 of 8 | 8 of 8 |
| Verify tool spans | 0 | 24 |
| Input tokens, provider | 4,680 | 5,694 |
| Output tokens, provider | 895 | 1,009 |
| Total tokens, provider | 5,575 | 6,703 |
| Mean latency per call | 3.150 s | 3.025 s |
| P95 latency per call | 4.937 s | 4.944 s |

What went wrong: v1 picked the stale value **16 of 16** times on changed
questions, even though the true value was sitting in the structured
options. Controls were 8 of 8, so this is not general incompetence. The
trace pattern is identical every time: `memory_search` returns a note
5 to 7 days old, then `gen_ai.chat` answers from it. No span ever asks
whether the note is still true.

How it was fixed: v2 verifies aged memory before answering, and the
decision is itself a span, so the fix is auditable. Changed correct went
from 0 of 16 to 16 of 16. The price is honest and visible: plus 1,128
provider tokens, **plus 20.2 percent**, about 47 extra tokens per
question. Latency did not move in any way I can claim: mean 3.150 s
versus 3.025 s, P95 essentially equal. The verify tool is a local call,
so the small mean difference is model variance, not a speedup.

The finding I did not want, reported anyway: the age trigger verified
**all 24 questions, including the 8 controls where memory was already
right**. Every newest note in this set was at least 3 days old, so the
trigger never trusted memory once. That control overhead is about 271
extra tokens for zero accuracy gain. An age-only trigger is blunt, and
the trace is what exposes the waste question by question instead of
letting it hide inside a total. A smarter trigger, one that verifies
volatile claim types and trusts stable ones, is the obvious next step,
and the decision span is where it would live.

Money cost, as an estimate from public list prices only: at $0.30 per
1M input tokens and $2.50 per 1M output tokens for
gemini-3.5-flash-lite standard tier, the 24-question development run
estimates to $0.00364 for v1 and $0.00423 for v2. The runs themselves
used the free tier, so this is a list-price estimate, not a bill. Being
right cost about six ten-thousandths of a dollar per 24 questions here.
The token percentage is the honest number, the money is scale.

## Traces and Screenshots

The traced runs are real. On 25 Dec 2026 a smoke pair and then the
held-out set ran with envelopes sent to Sentry ingest, 26 transactions
in total, every one accepted with HTTP 200 and an event id recorded in
the repo artifacts. Agent name and release split v1 from v2, each
question is its own conversation, and the span order in Sentry is the
span order above. The five screenshots below are captured from that
account. No screenshot in this entry is mocked.

1. ![agents-overview](../artifacts/screenshots/agents-overview.png)
   Caption: Agents Overview: 28 agent runs, 42 tool calls, 5,727 tokens, estimated cost $0.00363, stale-memory-v1 and stale-memory-v2 side by side.
2. ![tools](../artifacts/screenshots/tools.png)
   Caption: Tools view: memory_search 28 requests, verify_source_of_truth 14 requests, 0 errors. The verify calls exist only in v2. The missing tool call in v1 is the bug.
3. ![models](../artifacts/screenshots/models.png)
   Caption: Models view: gemini-3.5-flash-lite, 28 requests, 0 errors, 5,727 provider tokens (4,857 input, 870 output), estimated cost $0.00363.
4. ![conversations](../artifacts/screenshots/conversations.png)
   Caption: Conversations view: 28 conversations, one per question, tools memory_search and verify_source_of_truth. Message contents were not captured, which Sentry states in its own banner.
5. ![trace-waterfall-v2](../artifacts/screenshots/trace-waterfall-v2.png)
   Caption: Trace waterfall, one v2 run: invoke_agent, memory_search, decision trust_or_verify, verify_source_of_truth, then chat. In v1 there is nothing between the aged note and the confident wrong answer.

Held-out result, run once at the end under real Sentry tracing, 12
questions written before the probe and untouched until 25 Dec 2026,
8 changed and 4 controls, prediction locked before the run. By the
locked phrase scorer: v1 stale_wrong 7 of 8 changed, hedged 1, correct
0, controls 4 of 4, 2,019 provider tokens, mean latency 1.359 s, 0
verify spans. V2 stale_wrong 0 of 8, correct 3, hedged 5, controls 4
of 4, 2,556 provider tokens (plus 26.6 percent), mean latency 1.290 s,
12 verify spans. All 24 envelopes returned HTTP 200 from Sentry
ingest.

The scorer miss is reported as locked: v2 scorer-correct 3 of 8 is
below the at least 80 percent prediction. Manual audit explains why
without changing the number: all 5 hedged v2 answers state the new
value first and mention the old value as history, like "runs on
Postgres, having migrated from SQLite", and the phrase scorer marks
any answer containing both as hedged. Read manually, v2 gave the
current value on all 8 changed questions and v1 stated the stale value
on all 8. The scorer number stays primary. A scorer that punishes
explaining the change is itself a finding about evaluating agents.

## Bonus: wasted tokens, found by the trace

The wasted tokens in this entry are not in v1. They are in my own fix.
About 271 tokens across 8 control questions bought verification of facts
that were already true, because an age-only trigger cannot tell a moved
deadline from a stable one. I am keeping that number in the post because
it is the most useful thing the trace taught me: the next version of the
decision span needs claim volatility, not just note age.

## Honest limits

- The dataset is synthetic, one model, one domain of lane notes, no
  external users yet. Questions, options, predictions, and thresholds
  were locked before the runs, which is why the probe could have killed
  the concept, but a development set is still a development set.
- The verify tool returns the current source of truth by design. What is
  measured is whether the agent verifies aged memory before answering
  and what that costs, not behavior when the source of truth is noisy,
  slow, or itself stale.
- Structured options include the true value among the choices for both
  versions. V1 still picked the stale value 16 of 16, which strengthens
  the finding under this format, and the demo shows the natural answer
  text alongside the selection.
- The age trigger verified every control. Reported above, not buried.

If your agent has long-term memory, check one trace today and look at the
age of the newest note it trusted. That attribute is the whole diagnosis.
