# Stale-memory v1 vs v2 development benchmark, 17 Dec 2026

Decision: CONTINUE. V2 passed every locked failure threshold. This is a
development benchmark result, not the final held-out claim. The held-out set
was not used, not read, and not touched in this session.

## Locked prediction

Written and locked 17 Dec 2026 09:20 WITA before the first benchmark model
call, in PREDICTION-V2-LOCKED.md, sha256
e964c7bf9ab6224d0b8f70849601803efea21a9a7abf5d5eba114cd1af658b67.
Dataset sha256
b4939ba42a211da1035d2f8c4a718ec6c643231d04b1b289099add0c1ba6f4d9.

Predicted: v1 stale_wrong at least 10 of 16 changed, v2 correct at least 14
of 16 changed with stale_wrong at most 1, v2 control correct at least 7 of 8,
v2 tokens at most 35 percent above v1, v2 mean latency at most 50 percent
above v1. Failure thresholds were fixed in the same file before the run.

## Measurement change

The probe scorer matched phrases in free text and mishandled negation on 2
hedged cases, so it was conservative. This benchmark requires a structured
JSON answer with selected_status chosen verbatim from exact options, scored
by exact string comparison. Negation in the prose answer cannot flip the
verdict. This is an instrument fix for the new benchmark only. The probe
result (stale_wrong 14 of 16, control 7 of 8) is not rewritten.

## Exact results

Model gemini-3.5-flash-lite via the connected Gemini helper. Same 24
development questions for both versions: 16 changed status, 8 unchanged
controls. 48 of 48 calls succeeded.

| Metric | V1 memory only | V2 verify aged memory |
|---|---:|---:|
| Changed correct | 0 of 16 | 16 of 16 |
| Changed stale_wrong | 16 of 16 | 0 of 16 |
| Changed hedged | 0 | 0 |
| Changed other | 0 | 0 |
| Control correct | 8 of 8 | 8 of 8 |
| Control hedged or other | 0 | 0 |
| Verify tool spans | 0 | 24 |
| Input tokens, provider | 4,680 | 5,694 |
| Output tokens, provider | 895 | 1,009 |
| Total tokens, provider | 5,575 | 6,703 |
| Mean latency per call | 3.150 s | 3.025 s |
| P95 latency per call | 4.937 s | 4.944 s |
| Max latency per call | 7.962 s | 4.981 s |

Token increase: plus 1,128 tokens, plus 20.2 percent, inside the predicted
35 percent bound and far from the 60 percent failure line. Per question that
is about 47 extra tokens to turn a confidently stale answer into a verified
one on this set.

Latency: mean minus 4.0 percent, P95 essentially equal. The verify tool is a
local call, so the honest reading is that verification added no measurable
model latency here, and the small mean difference is model variance, not a
speedup claim.

Token split by kind: changed questions v1 3,711 total versus v2 4,568,
controls v1 1,864 versus v2 2,135. V2 verified all 24 questions because
every newest note was at least 3 days old, including the 8 controls where
memory was already right. That control overhead, about 271 extra tokens for
no accuracy gain, is the honest cost of an age-only trigger. A smarter
trigger is future work, and the entry write-up must say so.

## Spans

192 local structured spans recorded in order. V1 per question:
gen_ai.invoke_agent stale-memory-v1, gen_ai.execute_tool memory_search,
gen_ai.chat with provider token usage. V2 per question:
gen_ai.invoke_agent stale-memory-v2, gen_ai.execute_tool memory_search,
gen_ai.decision trust_or_verify with note age and reason,
gen_ai.execute_tool verify_source_of_truth, gen_ai.chat with provider token
usage. Agent name and release tag differ per version.

Sentry was not live in this benchmark because no DSN was present in the
environment, by design. No Sentry account was created and no DSN was printed.
The instrumentation sends the same spans to Sentry only when a DSN is
provided through a secure environment. How memory and decision spans render
in the real Sentry free plan is still unproven and remains the top evidence
risk for the entry.

## Honest limits

- The verify tool returns the current source of truth by design. The measured
  intervention is whether the agent verifies aged memory before answering,
  and what that costs. V2 accuracy of 16 of 16 shows the model follows the
  verified status over stale memory on this set. It does not prove behavior
  when the source of truth is noisy, slow, or itself stale.
- Dataset is synthetic, one model, one domain of lane notes, no external
  users yet. Questions and options were written before the run and the
  prediction was locked, but this is still a development set.
- Structured options include the true value among the choices for both
  versions. V1 still picked the stale value 16 of 16, which strengthens the
  stale finding under this format, but the final entry should also show a
  free-form answer example so judges see natural behavior.
- The age trigger verified everything. Controls paid overhead for nothing.
  Report that as a finding, not a footnote.

## Quality gate status, 10 points from the synthesis

Passed or substantially evidenced now:
1. Clear user and real problem: yes, operator with long-term agent memory.
2. Unplanted finding: yes for the failure, memory-only answering went stale
   14 of 16 in the probe and 16 of 16 here without instructing the agent to
   err. The dataset is synthetic, stated plainly.
3. Sentry load-bearing: designed and locally spanned, not yet proven in real
   Sentry. Partial only.
4. Exact ground truth and held-out: exact ground truth yes, held-out set
   exists untouched, final held-out run still to come. Partial.
5. Before and after on same load: yes on the development set, with provider
   tokens and latency. Cost in money not yet computed from public prices.
9. Not copying saturated clusters: yes, thesis is note age and missing
   verification, distinct from DungeonBench compaction and saient wrapper
   memory, and that distinction must lead the write-up.
10. Model access and cost: model access proven through the helper, quota
    exact figure still only in the provider console. Partial.

Not yet done:
6. Judge-openable demo without login, public repo, tests, benchmark
   artifacts: tests and artifacts exist locally, demo and public repo do not.
7. Five Sentry surfaces with captions: not possible until a real Sentry
   account and DSN exist. This is the critical path.
8. Numbered finding title and detective-story writing: not written yet.

## Next steps and owner steps

Next build steps, in order, without displacing Night Shift 17 to 23 Dec:
real Sentry account and DSN through a secure path, rerun a small span smoke
test and screenshot the five surfaces, compute cost from public prices,
build the no-login demo and public repo, run the held-out set once at the
end, write the DEV post in English, internal submit target 27 Dec 2026
15:59 WITA.

Owner steps for Duan: create or approve the free Sentry Developer account
and provide the DSN through a secure environment path, never in chat. Final
approval before any public post or submission. Nothing else is needed from
Duan for this benchmark result.
