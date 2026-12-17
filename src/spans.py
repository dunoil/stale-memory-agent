"""Span recording for the stale-memory agent.

Every run records an ordered local span tree. When SENTRY_DSN is present in
the environment and sentry-sdk is installed, the same spans are also sent to
Sentry Agent Tracing. The DSN is read from the environment only and is never
printed, logged, or written to an artifact.

Span hierarchy, following the Sentry manual instrumentation shape:
  gen_ai.invoke_agent        container, one per question
    gen_ai.execute_tool      memory_search
    gen_ai.decision          trust_or_verify (v2 only)
    gen_ai.execute_tool      verify_source_of_truth (v2, when verifying)
    gen_ai.chat              model call, with provider token usage
"""

import os
import time
import uuid


class SpanRecorder:
    """Local ordered span tree, plus real Sentry spans when a DSN is present."""

    def __init__(self, release="stale-memory-v1"):
        self.local_spans = []
        self.sentry = None
        self.conversation_id = uuid.uuid4().hex[:16]
        dsn = os.environ.get("SENTRY_DSN")
        if dsn:
            # Fail hard. A final traced run must never silently degrade
            # to local spans because the SDK failed to load.
            import sentry_sdk

            sentry_sdk.init(
                dsn=dsn,
                traces_sample_rate=1.0,
                release=release,
                send_default_pii=False,
            )
            self.sentry = sentry_sdk

    @property
    def sentry_live(self):
        return self.sentry is not None

    def begin_question(self, version):
        """Fresh conversation per question, correct release tags per version."""
        self.conversation_id = uuid.uuid4().hex[:16]
        agent_name = f"stale-memory-{version}"
        if self.sentry is not None:
            scope = self.sentry.get_current_scope()
            scope.set_tag("release", agent_name)
            scope.set_tag("gen_ai.agent.name", agent_name)
        return self.conversation_id

    @staticmethod
    def _set(span_ctx, key, value):
        if value is None:
            return
        # Newer SDKs expose span attributes, older ones span data.
        # Send both where available so Agent Tracing aggregation and
        # the waterfall detail view each see the value.
        if hasattr(span_ctx, "set_attribute"):
            span_ctx.set_attribute(key, value)
        span_ctx.set_data(key, value)

    def span(self, op, name, data=None):
        recorder = self

        class _Span:
            def __enter__(self):
                self.record = {
                    "seq": len(recorder.local_spans),
                    "op": op,
                    "name": name,
                    "data": dict(data or {}),
                    "start": time.time(),
                }
                recorder.local_spans.append(self.record)
                self._ctx = None
                if recorder.sentry is not None:
                    self._ctx = recorder.sentry.start_span(op=op, name=name)
                    self._ctx.__enter__()
                    for key, value in self.record["data"].items():
                        recorder._set(self._ctx, key, value)
                return self.record

            def __exit__(self, *exc):
                self.record["duration_s"] = round(
                    time.time() - self.record["start"], 3
                )
                if self._ctx is not None:
                    for key, value in self.record["data"].items():
                        recorder._set(self._ctx, key, value)
                    self._ctx.__exit__(*exc)
                return False

        return _Span()

    def flush(self, timeout=5.0):
        if self.sentry is not None:
            self.sentry.flush(timeout=timeout)
