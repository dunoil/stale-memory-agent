# Independent judge review, 17 Dec 2026

A second agent judged this package brutally, ran the tests itself, and
scored it against the three official criteria and the 10-point quality
gate. Verdict: a sharp, honest local benchmark, not yet a proven Sentry
entry. Do not submit in the current state.

## Scores

| Criterion | Today | If remaining gates complete |
|---|---:|---:|
| Meaningful use of Sentry Agent Tracing | 20 of 100 | 82 of 100 |
| Clarity of trace explanation | 76 of 100 | 88 of 100 |
| Originality and creativity | 72 of 100 | 74 of 100 |
| Overall | about 38 of 100 | about 81 of 100 |

Today there is no real Sentry trace: no DSN, no dashboard, no screenshot.
The design is load-bearing, the evidence is not there yet. That single
gap is the difference between 38 and 81.

## Quality gate, 10 points

- Pass in full: 2 (before and after on the same load with numbers, and
  no copying of saturated clusters, DungeonBench, or saient).
- Partial: 6 (clear user but no external users yet, unplanted failure
  but a synthetic set with an oracle verify tool, exact ground truth but
  held-out not yet run, demo and tests local but not public, strong
  writing but placeholders remain, model access proven but money cost
  and exact quota unverified).
- Fail: 2 (Sentry load-bearing as evidence, and five surface
  screenshots). Both sit at the heart of this challenge.

## Biggest weakness named by the judge, and the local fix applied

The instrumentation had never touched a real DSN, and the code carried
risks that would only surface on the first live run, possibly burning
the one honest held-out run: one conversation ID for a whole run,
release tags stuck on v1, attributes sent only as span data, and silent
degradation to local spans if the SDK failed while a DSN was set.

Fixed locally the same day, with tests:

- Conversation ID is now fresh per question.
- Release and agent tags are set per version at question start.
- Span values are sent as attributes where the SDK supports them, and
  as span data as well.
- A set DSN with a broken SDK now fails hard instead of silently
  recording local spans.
- New tests: fake sentry_sdk contract test capturing span order,
  attributes, tags, and token values at span close; fresh-note
  trust_memory path with no verify span; demo data consistency against
  the shipped benchmark artifact. Suite is 11 tests, all passing.

## What the judge said to keep

- The thesis distinction from DungeonBench and saient, stated first.
- The locked prediction and kill gate, and the conservative probe
  scorer kept at 14 of 16.
- The negative finding in the open: age trigger verified all 24
  questions, about 271 control tokens wasted, no accuracy gain.
- Latency read as variance, money cost not claimed without public
  prices.

## Next cheapest step

Owner provides the free Sentry Developer DSN through a secure path.
Then a two-question smoke test proves the five surfaces render before
the held-out set is touched once. See docs/REMAINING-GATES.md.
