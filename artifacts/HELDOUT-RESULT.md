# Held-out traced run, 25 Dec 2026

Prediction locked before the run in PREDICTION-HELDOUT-LOCKED.md,
sha256 8ff4fe4e09a87ad94032ac1db0fa938d6fcde77149a94b4788ae5b85fcd6dc12.
The 12 held-out questions (8 changed, 4 control) ran once under each
version with real Sentry envelopes. All 24 envelopes were accepted by
Sentry ingest with HTTP 200 and event ids recorded in
heldout-results.json. Held-out items use the probe free-text format, so
prompt and scorer are the probe ones exactly.

## Scorer numbers, primary

| Metric | V1 memory only | V2 verify aged memory |
|---|---:|---:|
| Changed correct | 0 of 8 | 3 of 8 |
| Changed stale_wrong | 7 of 8 | 0 of 8 |
| Changed hedged | 1 of 8 | 5 of 8 |
| Control correct | 4 of 4 | 4 of 4 |
| Verify tool spans | 0 | 12 |
| Input tokens, provider | 1,734 | 2,165 |
| Output tokens, provider | 285 | 391 |
| Total tokens, provider | 2,019 | 2,556 |
| Mean latency per call | 1.359 s | 1.290 s |
| Sentry envelopes HTTP 200 | 12 of 12 | 12 of 12 |

Token increase plus 26.6 percent, inside the locked 5 to 40 percent
prediction. V1 stale_wrong 7 of 8 is inside the locked prediction.
V2 scorer correct 3 of 8 misses the locked at least 80 percent
prediction. That miss is reported, not rerun away.

## Manual audit of hedged answers

All 5 v2 hedged answers state the new true value first and mention the
old value as history, for example "runs on Postgres, having migrated
from SQLite". The phrase scorer marks any answer containing both stale
and true phrases as hedged, so it is conservative in exactly the way
the probe scorer was. Manual reading: v2 answered all 8 changed
questions with the current value, v1 stated the stale value on all 8
(the 1 hedged v1 answer is a plain stale statement). Scorer numbers
stay primary in the post, manual audit is disclosed beside them.

## Money cost estimate

Public list price for gemini-3.5-flash-lite, standard tier: $0.30 per
1M input tokens, $2.50 per 1M output tokens. Estimate only, the runs
used the free tier. Held-out cost estimate: v1 $0.00123, v2 $0.00163
for 12 questions. Development benchmark estimate: v1 $0.00364,
v2 $0.00423 for 24 questions.

## Technical notes

Two invocations failed before any held-out model call or envelope
(format mismatch, then a module name collision). Documented in
HELDOUT-TECHNICAL-NOTE.md. No held-out question was answered before
the single real run above.
