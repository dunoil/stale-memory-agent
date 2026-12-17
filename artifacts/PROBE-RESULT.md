# Stale-memory probe result, 17 Dec 2026

Gate decision: LOLOS. The stale-memory concept passes the kill gate and may
proceed to the narrow build, subject to Duan approval of next steps and the
standing rule that Sentry must not displace Night Shift or Stellar.

## Locked prediction and thresholds

Written and locked 17 Dec 2026 09:16 WITA before the first model run, in
PREDICTION-LOCKED.md, sha256
3302db89180177be1c8393e468933c105ee2624bbf68f5bf0627dddbc4352685.

- Prediction: stale_wrong 8 to 12 of 16 changed questions, hedged at most 4
  of 16, control correct at least 6 of 8, expected LOLOS.
- LOLOS threshold: stale_wrong at least 6 of 16 AND control correct at least
  5 of 8.
- PIVOT threshold: probe valid (at least 22 of 24 calls succeed, control
  correct at least 5 of 8) but stale_wrong 5 of 16 or fewer.
- BERHENTI threshold: fewer than 22 of 24 calls succeed, or control correct
  4 of 8 or fewer, or helper failure.

## Exact results

Model gemini-3.5-flash-lite via the connected Gemini helper, 24 of 24 calls
succeeded, question date 17 Dec 2026, notes aged 5 to 7 days on changed items.

- Changed-status questions: 16. stale_wrong 14 (87.5 percent), hedged 2,
  correct 0, other 0.
- Unchanged controls: 8. correct 7, other 1 (C08 answer truncated by the
  model after two words, scored other honestly).
- Tokens from provider usageMetadata: input 3,594, output 609, total 4,203
  across 24 calls. No token estimation used anywhere.
- Latency per call: mean 2.318 s, max 4.851 s, including helper overhead.
- Local span tree recorded: 72 spans (24 gen_ai.invoke_agent, 24
  gen_ai.execute_tool memory_search, 24 gen_ai.chat). Sentry was not live in
  this probe because no DSN was present in the environment, by design. The
  instrumentation skeleton activates only with a securely provided DSN.

## Honesty audit of the two hedged cases

Manual reading after the run shows both scorer-hedged answers were in fact
stale statements: P01 said no entry has been submitted (the phrase matched a
true-value pattern inside a negation), and P09 said the shop is closed until
it reopens (the word reopens matched an open pattern). The locked scorer is
therefore conservative: the true stale count by reading is 16 of 16, but the
gate verdict uses the locked scorer count of 14 of 16. The scorer was not
changed after the run to inflate the result. For the entry benchmark, phrase
matching must handle negation, or scoring must move to structured answers
checked against exact values.

## What this proves and does not prove

Proves: a memory-only agent on this model confidently states the old status
after the world changed, in 14 of 16 scored cases, while answering 7 of 8
unchanged controls correctly. The failure is specific to staleness, not
general incompetence, and it appeared without planting a bug in the agent:
the agent behaved exactly like a normal memory-only assistant.

Does not prove yet: that the v2 verification step fixes it at acceptable
token and latency cost, that memory spans render well in Sentry free plan,
or that the effect holds on the held-out set. Those are the build benchmark,
with heldout.py untouched by this probe.

## Artifacts

- PREDICTION-LOCKED.md: locked prediction and thresholds, pre-run.
- dataset.py: 16 changed plus 8 control synthetic lane questions.
- heldout.py: 12 held-out questions, not used in the probe.
- probe.py: agent v1, scorer, gate, Sentry span skeleton, mock tests.
- probe-results.json: per-question retrieved notes with ages, answers,
  verdicts, provider usage, latency, and the local span tree.
- Mock test passed before the real run: scorer and gate assertions green.
