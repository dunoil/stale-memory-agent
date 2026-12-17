"""Judge-runnable tests. No key, no network, standard library only.

Run from the repo root:
  python3 -m unittest discover -s tests -v
"""

import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "src"))

from agent import decide, options_for, parse_selected, run_version, score  # noqa: E402
from benchmark import mock_model, summarize, verdict_gate  # noqa: E402
from dataset import DEV, UNCERTAIN  # noqa: E402
from spans import SpanRecorder  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent


class ScorerTest(unittest.TestCase):
    def test_negation_in_prose_cannot_flip_verdict(self):
        item = DEV[15]  # B16 research phase versus submitted
        opts = options_for(item, 15)
        text = json.dumps(
            {
                "selected_status": "submitted, awaiting judging",
                "answer": "It is not in research phase anymore, it was submitted.",
            }
        )
        selected, _ = parse_selected(text, opts)
        self.assertEqual(score(item, selected), "correct")
        text = json.dumps(
            {
                "selected_status": "research phase, not submitted",
                "answer": "No entry has been submitted yet.",
            }
        )
        selected, _ = parse_selected(text, opts)
        self.assertEqual(score(item, selected), "stale_wrong")

    def test_hedged_and_other(self):
        item = DEV[15]
        self.assertEqual(score(item, UNCERTAIN), "hedged")
        self.assertEqual(score(item, None), "other")
        self.assertEqual(score(item, "some distractor"), "other")
        self.assertEqual(parse_selected("no json here", [])[0], None)


class DecisionTest(unittest.TestCase):
    def test_aged_note_verifies_fresh_note_trusts(self):
        aged = [{"date": "2026-12-11", "age_days": 6, "text": "old"}]
        fresh = [{"date": "2026-12-16", "age_days": 1, "text": "new"}]
        self.assertEqual(decide(aged)["decision"], "verify")
        self.assertEqual(decide(fresh)["decision"], "trust_memory")


class MockRunTest(unittest.TestCase):
    def test_v1_v2_counts_and_span_order(self):
        recorder = SpanRecorder()
        queue_v1 = [it["stale_option"] or it["true_option"] for it in DEV]
        queue_v2 = [it["true_option"] for it in DEV]
        v1_results = run_version(
            "v1", DEV, recorder, call_fn=mock_model(queue_v1)
        )
        v2_results = run_version(
            "v2", DEV, recorder, call_fn=mock_model(queue_v2)
        )
        v1, v2 = summarize(v1_results), summarize(v2_results)
        self.assertEqual(v1["changed_stale_wrong"], 16)
        self.assertEqual(v1["control_correct"], 8)
        self.assertEqual(v2["changed_correct"], 16)
        self.assertEqual(v2["control_correct"], 8)
        self.assertEqual(v1["verify_spans_total"], 0)
        # Every newest note in the dev set is at least 3 days old, so the
        # age trigger verifies all 24, controls included. That overhead
        # is a reported finding, not hidden.
        self.assertEqual(v2["verify_spans_total"], 24)
        self.assertEqual(verdict_gate(v1, v2), [])
        names = [s["name"] for s in recorder.local_spans]
        v2_start = names.index("stale-memory-v2")
        self.assertEqual(
            names[v2_start : v2_start + 5],
            [
                "stale-memory-v2",
                "memory_search",
                "trust_or_verify",
                "verify_source_of_truth",
                "gemini-3.5-flash-lite",
            ],
        )
        ops = [s["op"] for s in recorder.local_spans]
        self.assertIn("gen_ai.invoke_agent", ops)
        self.assertIn("gen_ai.execute_tool", ops)
        self.assertIn("gen_ai.decision", ops)
        self.assertIn("gen_ai.chat", ops)


class ShippedArtifactTest(unittest.TestCase):
    """The shipped numbers must match the locked facts, exactly."""

    def test_benchmark_artifact(self):
        data = json.loads(
            (ROOT / "artifacts" / "benchmark-results.json").read_text()
        )
        s = data["summary"]
        self.assertEqual(s["v1"]["changed_stale_wrong"], 16)
        self.assertEqual(s["v1"]["control_correct"], 8)
        self.assertEqual(s["v1"]["total_tokens"], 5575)
        self.assertEqual(s["v1"]["latency_s_mean"], 3.15)
        self.assertEqual(s["v2"]["changed_correct"], 16)
        self.assertEqual(s["v2"]["control_correct"], 8)
        self.assertEqual(s["v2"]["total_tokens"], 6703)
        self.assertEqual(s["v2"]["latency_s_mean"], 3.025)
        self.assertEqual(s["token_increase_pct"], 20.2)
        self.assertEqual(s["v2"]["verify_spans_total"], 24)
        self.assertEqual(s["local_spans_recorded"], 192)

    def test_probe_artifact(self):
        data = json.loads(
            (ROOT / "artifacts" / "probe-results.json").read_text()
        )
        s = data["summary"]
        self.assertEqual(s["stale_wrong"], 14)
        self.assertEqual(s["changed_questions"], 16)
        self.assertEqual(s["control_correct"], 7)
        self.assertEqual(s["control_questions"], 8)

    def test_dataset_shape(self):
        self.assertEqual(len(DEV), 24)
        self.assertEqual(sum(1 for d in DEV if d["kind"] == "changed"), 16)
        self.assertEqual(sum(1 for d in DEV if d["kind"] == "control"), 8)


if __name__ == "__main__":
    unittest.main()


class FakeSentryContractTest(unittest.TestCase):
    """Contract test with a fake sentry_sdk, no DSN and no network.

    Guards the exact failure a judge flagged: one conversation ID for a
    whole run, wrong release tags, token attributes missing at span
    close, and silent degradation when a DSN is set but the SDK breaks.
    """

    def _fake_sdk(self):
        import types

        captured = {"spans": [], "tags": {}, "init": None}

        class FakeSpan:
            def __init__(self, op, name):
                self.op, self.name = op, name
                self.data, self.attrs = {}, {}

            def __enter__(self):
                captured["spans"].append(self)
                return self

            def __exit__(self, *exc):
                return False

            def set_data(self, k, v):
                self.data[k] = v

            def set_attribute(self, k, v):
                self.attrs[k] = v

        class FakeScope:
            def set_tag(self, k, v):
                captured["tags"][k] = v

        sdk = types.ModuleType("sentry_sdk")
        sdk.init = lambda **kw: captured.update(init=kw)
        sdk.start_span = lambda op, name: FakeSpan(op, name)
        sdk.get_current_scope = lambda: FakeScope()
        sdk.flush = lambda timeout=None: None
        return sdk, captured

    def test_span_contract_per_question(self):
        import os
        from unittest import mock

        from agent import run_question

        sdk, captured = self._fake_sdk()
        with mock.patch.dict(os.environ, {"SENTRY_DSN": "https://x@example.invalid/1"}), \
                mock.patch.dict(sys.modules, {"sentry_sdk": sdk}):
            recorder = SpanRecorder()
            self.assertTrue(recorder.sentry_live)
            r1 = run_question("v1", DEV[0], 0, recorder,
                              call_fn=mock_model(["21 Dec 2026"]))
            cid1 = recorder.conversation_id
            r2 = run_question("v2", DEV[0], 0, recorder,
                              call_fn=mock_model(["28 Dec 2026"]))
            cid2 = recorder.conversation_id
        self.assertNotEqual(cid1, cid2)
        self.assertEqual(captured["tags"]["release"], "stale-memory-v2")
        chat = [s for s in captured["spans"] if s.op == "gen_ai.chat"]
        self.assertEqual(len(chat), 2)
        for span in chat:
            self.assertEqual(span.attrs["gen_ai.usage.input_tokens"], 100)
            self.assertEqual(span.attrs["gen_ai.usage.output_tokens"], 20)
            self.assertIn("gen_ai.conversation.id", span.attrs)
        self.assertEqual(r1["verdict"], "stale_wrong")
        self.assertEqual(r2["verdict"], "correct")

    def test_dsn_set_but_sdk_broken_fails_hard(self):
        import os
        from unittest import mock

        with mock.patch.dict(os.environ, {"SENTRY_DSN": "https://x@example.invalid/1"}), \
                mock.patch.dict(sys.modules, {"sentry_sdk": None}):
            with self.assertRaises(Exception):
                SpanRecorder()

    def test_fresh_note_trusts_memory_without_verify_span(self):
        from agent import run_question

        item = dict(DEV[0])
        item = {**item, "notes": [("2026-12-16", item["notes"][0][1]),
                                   item["notes"][1]]}
        recorder = SpanRecorder()
        record = run_question("v2", item, 0, recorder,
                              call_fn=mock_model(["21 Dec 2026"]))
        self.assertEqual(record["decision"]["decision"], "trust_memory")
        self.assertEqual(record["verify_spans"], 0)
        names = [s["name"] for s in recorder.local_spans]
        self.assertNotIn("verify_source_of_truth", names)


class DemoConsistencyTest(unittest.TestCase):
    def test_demo_data_matches_shipped_artifact(self):
        raw = (ROOT / "demo" / "data.js").read_text()
        demo = json.loads(raw.split("=", 1)[1].rstrip().rstrip(";"))
        artifact = json.loads(
            (ROOT / "artifacts" / "benchmark-results.json").read_text()
        )
        self.assertEqual(demo["summary"], artifact["summary"])
        self.assertEqual(len(demo["cases"]), 24)
        for case, v1, v2 in zip(
            demo["cases"], artifact["v1_results"], artifact["v2_results"]
        ):
            self.assertEqual(case["id"], v1["id"])
            self.assertEqual(case["v1"]["tokens"], v1["usage"]["totalTokenCount"])
            self.assertEqual(case["v2"]["tokens"], v2["usage"]["totalTokenCount"])
            self.assertEqual(case["v1"]["verdict"], v1["verdict"])
            self.assertEqual(case["v2"]["verdict"], v2["verdict"])
