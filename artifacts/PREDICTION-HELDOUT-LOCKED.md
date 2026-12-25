# Held-out prediction, locked 25 Dec 2026 before the run

Written before reading the held-out set contents and before any held-out
model call. Basis: probe 17 Dec 2026 (stale_wrong 14 of 16 changed,
controls 7 of 8) and development benchmark 17 Dec 2026 (v1 stale_wrong
16 of 16 changed, v2 correct 16 of 16 changed, controls 8 of 8 both,
tokens plus 20.2 percent, verify spans 0 versus 24). Smoke test
25 Dec 2026 on dev item B01 reproduced stale_wrong for v1 and correct
for v2 with real Sentry envelopes accepted, HTTP 200 both.

The held-out set has 12 questions. Its changed versus control split is
not used here, so predictions are stated as proportions of each kind.

Locked prediction:
- V1 stale_wrong at least 60 percent of changed questions.
- V1 correct at most 25 percent of changed questions.
- V2 correct at least 80 percent of changed questions.
- V2 stale_wrong at most 1 changed question.
- V2 control correct at least 75 percent of controls, if controls exist.
- V2 total provider tokens 5 to 40 percent above V1.
- V2 verify spans equal the number of questions whose newest note is at
  least 3 days old, expected most or all of the 12.
- All 24 envelopes accepted by Sentry with HTTP 200.

Failure reading, locked in advance:
- If V2 changed correct is under 60 percent, the fix claim weakens and
  the post must say so with the real number.
- If V1 stale_wrong is under 40 percent of changed, the failure claim
  weakens and the post must say so with the real number.
- Numbers go into the post good or bad. No rerun to improve them.
  A rerun is allowed only for a proven technical failure that
  invalidates the run, documented in the artifact.
