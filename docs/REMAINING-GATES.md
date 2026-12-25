# Remaining gates before submission

Internal deadline: 27 Dec 2026 15:59 WITA (complete v1 submitted,
24 hours before the official deadline).
Official deadline: 28 Dec 2026 15:59 WITA (27 Dec 2026 23:59 PST).
Winners announced 7 Jan 2027. Sentry work must not displace Night Shift
17 to 23 Dec or Stellar after 23 Dec.

## Done locally, 17 Dec 2026

- [x] Probe passed the locked kill gate: stale_wrong 14 of 16 changed,
      controls correct 7 of 8.
- [x] Development benchmark v1 versus v2 passed every locked failure
      threshold: v1 stale_wrong 16 of 16, v2 correct 16 of 16, controls
      8 of 8 both, tokens 5,575 to 6,703 (plus 20.2 percent), mean
      latency 3.150 s versus 3.025 s read as variance.
- [x] Local entry repo packaged: README, clean v1 and v2 code, synthetic
      dataset, judge-runnable tests, benchmark and probe artifacts,
      MIT license, no key, no DSN, no personal data.
- [x] Interactive no-login demo built from the real benchmark artifact,
      verified locally with a QA screenshot.
- [x] DEV post draft written to the official template, with explicit
      placeholders where real Sentry evidence must go.
- [x] Independent judge review recorded in docs/JUDGE-REVIEW.md.

## Open gates, in order

- [x] Owner: free Sentry Developer account, no card, no trial. DSN
      provided through a secure environment path, never in chat.
- [x] Span smoke test on the real account (25 Dec 2026, envelopes HTTP 200 both versions, dev item B01 stale_wrong v1 and correct v2; UI rendering still to confirm by screenshot): one v1 and one v2 question,
      confirm memory and decision spans render on the free plan. Fallback
      if they render poorly: clearly named manual tool spans, which still
      satisfy model call, tool call, and token usage requirements.
- [x] Final held-out run, once, under real Sentry tracing (25 Dec 2026, 24 envelopes HTTP 200, scorer v1 stale_wrong 7 of 8, v2 correct 3 of 8 hedged 5 manual audit 8 of 8 current value, tokens plus 26.6 percent). The
      12-question held-out set has not been touched. Its numbers go into
      the post good or bad. No tuning after seeing them.
- [ ] Five Sentry surfaces screenshotted with captions: Agents Overview,
      Tools, Models, Conversations, trace waterfall. Export traces
      locally at once, span retention is 30 days.
- [x] Money cost computed from public per-token prices and labeled as an
      estimate, or the post keeps token counts only. No invented price.
- [ ] Owner approval, then public repo. Nothing is pushed before that.
- [ ] Owner approval, then public demo link or a real-run video. Demo
      must open without login, or test credentials go in the post.
- [ ] DEV post finalized: placeholders replaced, tags devchallenge and
      sentrychallenge, English, template sections complete, title keeps
      the numbered finding, DungeonBench and saient distinction stays in
      the first paragraph.
- [ ] Owner final approval before any public post or submission.
- [ ] Submit complete v1 by 27 Dec 2026 15:59 WITA, then verify the post
      is live, the demo link opens, and every image renders. Remaining
      time is for fixes only, no new features.
- [ ] Re-check the field for memory and stale entries right before
      submitting, and re-verify the official deadline on the challenge
      page.

## Owner-only steps for Duan

1. Sentry Developer account and DSN through a secure path.
2. Model key available to the final run environment through a secure
   path, if the held-out run needs it beyond the connected helper.
3. Approval to make the repo public.
4. Approval to publish the demo or video.
5. Final approval before the DEV post is published and submitted.
6. Only if winning: affidavit, tax information, and bank details for a
   USD wire within 7 business days of first notification. Payout method
   is not named in the official rules, do not assume PayPal.
