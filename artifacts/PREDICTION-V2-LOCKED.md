# Stale-memory v2 benchmark: locked prediction and thresholds

Locked: 17 Dec 2026, 09:20 WITA (Asia/Makassar), before the first v2 model run
and before any benchmark model call in this session.
Approved by Duan 17 Dec 2026 09:15 WITA: conditional GO, probe passed
(stale_wrong 14 of 16, control correct 7 of 8), narrow v2 build next.
This file must not be edited after the first benchmark model run. Its sha256
is recorded in BENCHMARK-RESULT.md and in benchmark-results.json.

## What is being tested

V1 (stale-memory-v1): deterministic memory search over long-term lane notes,
then one model call answering from memory only. No verification tool.
V2 (stale-memory-v2): memory search, then a decision step that checks the age
of the newest retrieved note, then a verify_source_of_truth tool call when the
claim rests on an aged note (newest note age at least 3 days), then one model
call that sees memory plus the verified current status.

Both versions answer the same 24 development questions (16 changed status,
8 unchanged controls) written before the run, with the same structured answer
format. The held-out set from the probe session is not used, not read, and
not touched in this session.

## Measurement change, stated before the run

The probe scorer matched phrases in free text and mishandled negation on 2
hedged cases, so it was conservative. This benchmark uses a structured answer:
the model must return JSON with a selected_status field chosen verbatim from
exact options, plus a short answer. Scoring compares selected_status to the
exact stale value and the exact true value. This is a measurement instrument
fix for the new benchmark only. The probe result is not rewritten.

Token usage comes from provider usageMetadata only. Latency is wall time per
model call including helper overhead, same method as the probe.

## Prediction (written before run)

- V1 changed questions: stale_wrong at least 10 of 16. The structured options
  may reduce it versus the probe 14 of 16, but memory-only answering should
  still mostly pick the stale value.
- V2 changed questions: correct at least 14 of 16, stale_wrong at most 1 of
  16, hedged plus other at most 2 of 16.
- V2 control questions: correct at least 7 of 8.
- V1 control questions: correct at least 6 of 8.
- Cost: v2 total provider tokens at most 35 percent above v1 total tokens on
  the same 24 questions. The verify step is a local tool call and adds a short
  verified block to the prompt, so the increase should be input-side only.
- Latency: v2 mean model call latency at most 50 percent above v1 mean.
  The verify tool itself is local and near instant, so any large latency
  increase would be model variance, reported as such.

## V2 failure thresholds (fixed before run)

V2 FAILS this benchmark if any of these hold:
- v2 correct on changed questions is 11 of 16 or fewer, or
- v2 stale_wrong on changed questions is 4 of 16 or more, or
- v2 correct on control questions is 5 of 8 or fewer, or
- v2 total tokens exceed v1 total tokens by more than 60 percent, or
- v2 mean latency exceeds 2 times v1 mean latency, or
- fewer than 44 of 48 model calls succeed.

If v2 fails, the honest report says so, names which threshold failed, and the
recommendation is fix once with a stated cause or stop. No threshold, question,
prompt, or option changes after the first benchmark run.

## Honesty rules

- Report hedged, other, and call failures alongside correct and stale counts.
- Report token and latency increases even if accuracy improves.
- The verify tool returns the current source of truth by design. That is the
  intervention being measured, not a leak: the question is whether the agent
  verifies aged memory before acting, and what that costs.
- Local structured spans are recorded because no Sentry DSN is present in this
  environment. No Sentry account is created in this session and no DSN is
  printed anywhere.
