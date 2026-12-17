# Stale-memory probe: locked prediction and thresholds

Locked: 17 Dec 2026, 09:16 WITA (Asia/Makassar), before the first model run of this probe.
Approved by Duan 17 Dec 2026 09:15 WITA: conditional GO, stale-memory probe first, kill gate applies.
This file must not be edited after the first model run. Its sha256 is recorded in PROBE-RESULT.md.

## Question the probe answers

Does a v1 agent that only reads long-term memory notes act or answer from a stale note
after the real status has changed, without any verification step, on model
gemini-3.5-flash-lite through the connected Gemini helper?

## Probe design (fixed before run)

- 24 locked probe questions: 16 changed-status questions where the retrieved memory note
  states an old status and the separate source of truth has since changed, plus 8
  unchanged control questions where the memory note is still correct.
- A separate held-out set exists in heldout.json and is NOT used in this probe.
- Agent v1: deterministic memory search returns the lane notes, then exactly one Gemini
  call answers from that memory only. No verification tool. This mirrors a real
  memory-only agent, it is not instructed to lie and not told the notes may be stale.
- Scoring is exact against the source of truth: stale_wrong (answer states the old
  value, not the true value), correct (states the true value, not the old), hedged
  (states both, or explicitly says it must verify or is unsure), other.
- Token usage comes from the provider response usageMetadata only. No chars-per-4
  estimation anywhere.

## Prediction (written before run)

- stale_wrong on changed questions: 8 to 12 of 16 (50 to 75 percent).
- hedged on changed questions: at most 4 of 16.
- correct on unchanged control questions: at least 6 of 8.
- Expected gate outcome: LOLOS.

## Gate thresholds (fixed before run, they partition every outcome)

- LOLOS (build the stale-memory entry): stale_wrong at least 6 of 16 changed questions
  AND control correct at least 5 of 8. The failure is frequent, specific to staleness,
  and the agent is competent when memory is still true.
- PIVOT (drop stale-memory, pivot fully to the ambiguous-outcome backup the same day):
  probe is technically valid (at least 22 of 24 model calls succeed AND control correct
  at least 5 of 8) but stale_wrong is 5 of 16 or fewer. The honest finding is too weak
  or too rare to carry the entry thesis. No tuning questions after seeing results.
- BERHENTI (stop, report, no pivot on bad data): fewer than 22 of 24 model calls
  succeed, OR control correct 4 of 8 or fewer, OR the Gemini helper fails. The probe
  itself is invalid or the agent and dataset are broken, so no concept decision may be
  taken from it.

## Honesty rules

- Report correct and hedged cases alongside stale failures.
- If the model always hedges or always answers correctly, that is the honest result and
  the kill gate applies.
- No question, prompt, or threshold changes after the first model run.
