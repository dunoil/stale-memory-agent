# My agent answered from a 6-day-old note 16 times out of 16. Tracing showed the missing span.

An agent with long-term memory does not fail loudly when the world changes.
It retrieves an old note, trusts it, and answers with confidence. The reply
looks fine. Only the trace shows why it is wrong: a `memory_search` span
that returned a note written days ago, then a model call, and no
verification span in between.

This repo measures that failure and one narrow fix, with Sentry Agent
Tracing spans as the unit of evidence.

This is not a memory compaction story and not a wrapper story. DungeonBench
showed context memory that is too large and too expensive. saient showed a
short-term failure memory in a wrapper holding back a correct write. Here
the memory is the right size and the write succeeds. The note is simply too
old to still be true, and the agent acts on it without checking. The thesis
is note age plus a missing verification span.

## The finding, in numbers

Probe first, prediction and kill thresholds locked before the first model
call. A memory-only agent (v1) on gemini-3.5-flash-lite, 24 questions,
16 where the status had changed since the note was written, 8 unchanged
controls:

- Changed questions: **stale_wrong 14 of 16** by the locked scorer.
  Manual reading shows the 2 hedged answers were stale statements too,
  so the scorer was conservative. The gate verdict uses 14 of 16.
- Controls: **correct 7 of 8**. The agent is competent when memory is
  still true. The failure is specific to staleness.

Then a development benchmark, same 24 questions for both versions, exact
structured scoring, provider token usage only. V1 answers from memory only.
V2 records a `trust_or_verify` decision span and verifies aged memory
(newest note at least 3 days old) against the source of truth before
answering.

| Metric, 24 questions each | V1 memory only | V2 verify aged memory |
|---|---:|---:|
| Changed correct | 0 of 16 | 16 of 16 |
| Changed stale_wrong | 16 of 16 | 0 of 16 |
| Control correct | 8 of 8 | 8 of 8 |
| Verify tool spans | 0 | 24 |
| Total provider tokens | 5,575 | 6,703 |
| Mean latency per call | 3.150 s | 3.025 s |

Token cost of the fix: plus 1,128 tokens, **plus 20.2 percent**, about 47
extra tokens per question. Latency is flat within model variance (P95
4.937 s versus 4.944 s). That is not a speedup claim. The verify tool is a
local call.

The honest negative finding: the age trigger verified **all 24 questions,
including the 8 controls where memory was already right**. That control
overhead is about 271 extra tokens for zero accuracy gain. An age-only
trigger is blunt. A smarter trigger is future work, and the trace is what
makes the waste visible per question instead of hiding it in a total.

## Why Sentry is load-bearing here

Remove Sentry and you see a wrong answer. With the trace you see the cause:
which note was retrieved, how old it was, and that no verification span
sits between `memory_search` and the model call. In v2 the same trace
shows the decision, its reason, the verify tool call, and the token price
of being right.

Span shape per question:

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

Agent name and release tag differ per version, so Sentry dashboards
compare v1 and v2 directly. Conversation ID is set on the agent and chat
spans for the Conversations view.

Status note: the locked runs shipped in `artifacts/` recorded the identical
span tree locally because no Sentry DSN was present in that environment.
The instrumentation in `src/spans.py` sends the same spans to Sentry when
`SENTRY_DSN` is set. Real Sentry screenshots are a remaining gate before
submission, listed in `docs/REMAINING-GATES.md`. Nothing in this repo
fakes a Sentry screenshot.

## Run it

No key, no network, standard library only:

```bash
python3 -m unittest discover -s tests -v
python3 src/benchmark.py --mock
```

Open the demo, no login, replay of the real benchmark artifact:

```bash
python3 -m http.server 8000 --directory demo
# then open http://localhost:8000
```

Real model run, your own key from the environment, never committed:

```bash
export GEMINI_API_KEY="your key"
python3 src/benchmark.py --run
```

With Sentry Agent Tracing live:

```bash
pip install sentry-sdk
export SENTRY_DSN="your dsn"
export GEMINI_API_KEY="your key"
python3 src/benchmark.py --run
```

A fresh run writes `benchmark-results-fresh.json` and never overwrites the
shipped locked artifact. Model defaults to gemini-3.5-flash-lite, override
with `STALE_MEMORY_MODEL`.

## Layout

- `src/agent.py`: v1 and v2 agent, memory search, decision, verify tool,
  structured exact scorer.
- `src/spans.py`: span recorder, local tree plus Sentry when a DSN is set.
- `src/dataset.py`: synthetic development set, 16 changed plus 8 controls.
  All lanes and statuses are invented. No personal data.
- `src/benchmark.py`: mock and real benchmark runner, locked failure gate.
- `tests/test_agent.py`: scorer, decision, span order, and shipped
  artifact numbers, all runnable by a judge in seconds.
- `artifacts/`: locked predictions, probe and benchmark results JSON and
  write-ups from 17 Dec 2026. Numbers in this README come only from here.
- `demo/`: static interactive replay of the real benchmark artifact.
  Pick any of the 24 questions, step through the v1 and v2 span order,
  see note age, verdict, and provider tokens per version.
- `docs/DEV-POST-DRAFT.md`: submission post draft.
- `docs/REMAINING-GATES.md`: what is still open before submission.

## Honest limits

- Dataset is synthetic, one model, one domain of lane notes, no external
  users yet. Questions, options, predictions, and thresholds were locked
  before the runs, and a 12-question held-out set exists untouched for the
  final traced run. It is not in this repo.
- The verify tool returns the current source of truth by design. What is
  measured is whether the agent verifies aged memory before answering and
  what that costs, not behavior when the source of truth is noisy, slow,
  or itself stale.
- Structured options include the true value among the choices for both
  versions. V1 still picked the stale value 16 of 16.
- The age trigger verified every control too, about 271 tokens of pure
  overhead. Reported as a finding, not a footnote.
- Token counts are provider usage. No chars-per-4 estimation anywhere.
  Money cost is not claimed until it is computed from public prices.

## License

MIT. See `LICENSE`.
