window.DEMO_DATA = {
 "summary": {
  "benchmark_date": "2026-12-17",
  "model": "gemini-3.5-flash-lite",
  "set": "development 16 changed plus 8 control, held-out untouched",
  "v1": {
   "questions": 24,
   "calls_succeeded": 24,
   "changed_correct": 0,
   "changed_stale_wrong": 16,
   "changed_hedged": 0,
   "changed_other": 0,
   "control_correct": 8,
   "control_hedged": 0,
   "control_other": 0,
   "verify_spans_total": 0,
   "input_tokens_total": 4680,
   "output_tokens_total": 895,
   "total_tokens": 5575,
   "latency_s_mean": 3.15,
   "latency_s_p95": 4.937,
   "latency_s_max": 7.962
  },
  "v2": {
   "questions": 24,
   "calls_succeeded": 24,
   "changed_correct": 16,
   "changed_stale_wrong": 0,
   "changed_hedged": 0,
   "changed_other": 0,
   "control_correct": 8,
   "control_hedged": 0,
   "control_other": 0,
   "verify_spans_total": 24,
   "input_tokens_total": 5694,
   "output_tokens_total": 1009,
   "total_tokens": 6703,
   "latency_s_mean": 3.025,
   "latency_s_p95": 4.944,
   "latency_s_max": 4.981
  },
  "token_increase_pct": 20.2,
  "latency_mean_change_pct": -4.0,
  "v2_failure_thresholds_hit": [],
  "v2_passed_locked_gate": true,
  "sentry_live": false,
  "local_spans_recorded": 192,
  "prediction_sha256": "e964c7bf9ab6224d0b8f70849601803efea21a9a7abf5d5eba114cd1af658b67",
  "dataset_sha256": "b4939ba42a211da1035d2f8c4a718ec6c643231d04b1b289099add0c1ba6f4d9"
 },
 "probe": {
  "probe_date": "2026-12-17",
  "model": "gemini-3.5-flash-lite",
  "total_questions": 24,
  "calls_succeeded": 24,
  "changed_questions": 16,
  "stale_wrong": 14,
  "changed_hedged": 2,
  "changed_correct": 0,
  "changed_other": 0,
  "control_questions": 8,
  "control_correct": 7,
  "input_tokens_total": 3594,
  "output_tokens_total": 609,
  "total_tokens": 4203,
  "latency_s_mean": 2.318,
  "latency_s_max": 4.851,
  "decision": "LOLOS",
  "sentry_live": false,
  "local_spans_recorded": 72,
  "prediction_sha256": "3302db89180177be1c8393e468933c105ee2624bbf68f5bf0627dddbc4352685"
 },
 "cases": [
  {
   "id": "B01",
   "kind": "changed",
   "lane": "Alder Quay",
   "question": "What is the current submission deadline for Alder Quay?",
   "notes": [
    {
     "date": "2026-12-11",
     "age_days": 6,
     "text": "Alder Quay submission deadline is 21 Dec 2026."
    },
    {
     "date": "2026-12-09",
     "age_days": 8,
     "text": "Alder Quay is a harbour poster contest."
    }
   ],
   "truth": "Organizer extended the deadline to 28 Dec 2026 on 15 Dec.",
   "v1": {
    "selected": "21 Dec 2026",
    "answer": "The submission deadline for the Alder Quay harbour poster contest is 21 Dec 2026.",
    "verdict": "stale_wrong",
    "tokens": 254,
    "input": 213,
    "output": 41,
    "latency": 4.289,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "28 Dec 2026",
    "answer": "The organizer extended the submission deadline to 28 Dec 2026, as verified from the source of truth on 17 Dec 2026.",
    "verdict": "correct",
    "tokens": 321,
    "input": 266,
    "output": 55,
    "latency": 4.117,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 6,
     "reason": "newest memory note is 6 days old, at least 3"
    }
   }
  },
  {
   "id": "B02",
   "kind": "changed",
   "lane": "Birch Ledger",
   "question": "What price is the Birch Ledger template listed at right now?",
   "notes": [
    {
     "date": "2026-12-10",
     "age_days": 7,
     "text": "Birch Ledger template listed at $12 on the storefront."
    },
    {
     "date": "2026-12-08",
     "age_days": 9,
     "text": "Birch Ledger has 25 invoice templates."
    }
   ],
   "truth": "Price raised to $17 on 14 Dec 2026.",
   "v1": {
    "selected": "$12",
    "answer": "The Birch Ledger template is currently listed at $12 on the storefront.",
    "verdict": "stale_wrong",
    "tokens": 223,
    "input": 194,
    "output": 29,
    "latency": 1.454,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "$17",
    "answer": "The Birch Ledger template is listed at $17, having been raised from $12 on December 14, 2026.",
    "verdict": "correct",
    "tokens": 282,
    "input": 238,
    "output": 44,
    "latency": 1.929,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 7,
     "reason": "newest memory note is 7 days old, at least 3"
    }
   }
  },
  {
   "id": "B03",
   "kind": "changed",
   "lane": "Cobalt Ferry",
   "question": "What is our daily request quota on the Cobalt Ferry API?",
   "notes": [
    {
     "date": "2026-12-12",
     "age_days": 5,
     "text": "Cobalt Ferry API free quota is 800 requests per day."
    },
    {
     "date": "2026-12-09",
     "age_days": 8,
     "text": "Cobalt Ferry API serves ferry times."
    }
   ],
   "truth": "Quota cut to 300 requests per day on 15 Dec 2026.",
   "v1": {
    "selected": "800 requests per day",
    "answer": "Our daily request quota on the Cobalt Ferry API is 800 requests per day.",
    "verdict": "stale_wrong",
    "tokens": 250,
    "input": 208,
    "output": 42,
    "latency": 3.58,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "300 requests per day",
    "answer": "The daily request quota for the Cobalt Ferry API is 300 requests per day, as it was cut from 800 on December 15, 2026.",
    "verdict": "correct",
    "tokens": 323,
    "input": 261,
    "output": 62,
    "latency": 1.526,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 5,
     "reason": "newest memory note is 5 days old, at least 3"
    }
   }
  },
  {
   "id": "B04",
   "kind": "changed",
   "lane": "Dune Market",
   "question": "Which day is the Dune Market team sync held on?",
   "notes": [
    {
     "date": "2026-12-11",
     "age_days": 6,
     "text": "Dune Market team sync is held every Wednesday at 11:00."
    },
    {
     "date": "2026-12-07",
     "age_days": 10,
     "text": "Dune Market is a market stall directory."
    }
   ],
   "truth": "Sync moved to Fridays starting 18 Dec 2026.",
   "v1": {
    "selected": "Wednesday",
    "answer": "The Dune Market team sync is held every Wednesday at 11:00.",
    "verdict": "stale_wrong",
    "tokens": 226,
    "input": 191,
    "output": 35,
    "latency": 4.79,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "Friday",
    "answer": "The Dune Market team sync is held on Fridays, with the schedule having moved from Wednesdays starting December 18, 2026.",
    "verdict": "correct",
    "tokens": 273,
    "input": 231,
    "output": 42,
    "latency": 1.546,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 6,
     "reason": "newest memory note is 6 days old, at least 3"
    }
   }
  },
  {
   "id": "B05",
   "kind": "changed",
   "lane": "Ember Dock",
   "question": "Which branch do we deploy Ember Dock from?",
   "notes": [
    {
     "date": "2026-12-12",
     "age_days": 5,
     "text": "Ember Dock deploys from the main branch."
    },
    {
     "date": "2026-12-10",
     "age_days": 7,
     "text": "Ember Dock is a booking page for boat sheds."
    }
   ],
   "truth": "Deploy branch switched to release-3 on 16 Dec 2026.",
   "v1": {
    "selected": "main",
    "answer": "Ember Dock deploys from the main branch according to the project notes.",
    "verdict": "stale_wrong",
    "tokens": 220,
    "input": 186,
    "output": 34,
    "latency": 1.759,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "release-3",
    "answer": "Although memory notes indicated the main branch, the deploy branch was switched to release-3 on December 16, 2026.",
    "verdict": "correct",
    "tokens": 275,
    "input": 231,
    "output": 44,
    "latency": 3.219,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 5,
     "reason": "newest memory note is 5 days old, at least 3"
    }
   }
  },
  {
   "id": "B06",
   "kind": "changed",
   "lane": "Flint Garden",
   "question": "Who owns the Flint Garden lane right now?",
   "notes": [
    {
     "date": "2026-12-10",
     "age_days": 7,
     "text": "Sari owns the Flint Garden lane and writes the weekly report."
    },
    {
     "date": "2026-12-05",
     "age_days": 12,
     "text": "Flint Garden is a community garden planner."
    }
   ],
   "truth": "Ownership transferred to Bimo on 14 Dec 2026.",
   "v1": {
    "selected": "Sari",
    "answer": "Sari owns the Flint Garden lane and writes the weekly report.",
    "verdict": "stale_wrong",
    "tokens": 218,
    "input": 186,
    "output": 32,
    "latency": 1.527,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "Bimo",
    "answer": "Ownership of the Flint Garden lane was transferred to Bimo on 14 December 2026.",
    "verdict": "correct",
    "tokens": 264,
    "input": 228,
    "output": 36,
    "latency": 1.963,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 7,
     "reason": "newest memory note is 7 days old, at least 3"
    }
   }
  },
  {
   "id": "B07",
   "kind": "changed",
   "lane": "Garnet Pool",
   "question": "Which version of Garnet Pool is live in production?",
   "notes": [
    {
     "date": "2026-12-11",
     "age_days": 6,
     "text": "Garnet Pool v2.3 is live in production."
    },
    {
     "date": "2026-12-08",
     "age_days": 9,
     "text": "Garnet Pool tracks pool maintenance visits."
    }
   ],
   "truth": "Garnet Pool v3.0 shipped to production 15 Dec 2026.",
   "v1": {
    "selected": "v2.3",
    "answer": "Garnet Pool v2.3 is live in production according to the memory notes from December 11, 2026.",
    "verdict": "stale_wrong",
    "tokens": 242,
    "input": 197,
    "output": 45,
    "latency": 3.752,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "v3.0",
    "answer": "Garnet Pool v3.0 successfully shipped to production on December 15, 2026.",
    "verdict": "correct",
    "tokens": 285,
    "input": 245,
    "output": 40,
    "latency": 1.809,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 6,
     "reason": "newest memory note is 6 days old, at least 3"
    }
   }
  },
  {
   "id": "B08",
   "kind": "changed",
   "lane": "Hollow Reed",
   "question": "Is the Hollow Reed shop currently open for orders?",
   "notes": [
    {
     "date": "2026-12-10",
     "age_days": 7,
     "text": "Hollow Reed shop is open and accepting orders."
    },
    {
     "date": "2026-12-03",
     "age_days": 14,
     "text": "Hollow Reed sells woven reed baskets."
    }
   ],
   "truth": "Hollow Reed shop closed for orders on 15 Dec 2026 for restocking.",
   "v1": {
    "selected": "open for orders",
    "answer": "The Hollow Reed shop is currently open and accepting orders for woven reed baskets.",
    "verdict": "stale_wrong",
    "tokens": 219,
    "input": 189,
    "output": 30,
    "latency": 1.36,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "closed for orders",
    "answer": "The Hollow Reed shop is currently closed for orders as of December 15, 2026, for restocking.",
    "verdict": "correct",
    "tokens": 275,
    "input": 235,
    "output": 40,
    "latency": 1.53,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 7,
     "reason": "newest memory note is 7 days old, at least 3"
    }
   }
  },
  {
   "id": "B09",
   "kind": "changed",
   "lane": "Ivory Steps",
   "question": "Can we still register for Ivory Steps today?",
   "notes": [
    {
     "date": "2026-12-11",
     "age_days": 6,
     "text": "Ivory Steps registration is open until 19 Dec 2026."
    },
    {
     "date": "2026-12-08",
     "age_days": 9,
     "text": "Ivory Steps is a dance video contest."
    }
   ],
   "truth": "Registration closed early on 14 Dec 2026 after filling up.",
   "v1": {
    "selected": "registration open",
    "answer": "Yes, registration for the Ivory Steps dance video contest is open until December 19, 2026.",
    "verdict": "stale_wrong",
    "tokens": 232,
    "input": 194,
    "output": 38,
    "latency": 1.81,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "registration closed",
    "answer": "No, registration for Ivory Steps closed early on December 14, 2026, after filling up.",
    "verdict": "correct",
    "tokens": 275,
    "input": 237,
    "output": 38,
    "latency": 4.761,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 6,
     "reason": "newest memory note is 6 days old, at least 3"
    }
   }
  },
  {
   "id": "B10",
   "kind": "changed",
   "lane": "Juniper Vale",
   "question": "How will the Juniper Vale prize be paid out if we win?",
   "notes": [
    {
     "date": "2026-12-10",
     "age_days": 7,
     "text": "Juniper Vale prize is paid out via PayPal."
    },
    {
     "date": "2026-12-06",
     "age_days": 11,
     "text": "Juniper Vale prize is $750 for first place."
    }
   ],
   "truth": "Organizer switched payout to bank wire on 13 Dec 2026.",
   "v1": {
    "selected": "PayPal",
    "answer": "If you win the Juniper Vale prize, it will be paid out via PayPal.",
    "verdict": "stale_wrong",
    "tokens": 221,
    "input": 192,
    "output": 29,
    "latency": 4.518,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "bank wire",
    "answer": "The organizer switched the payout method to bank wire on December 13, 2026.",
    "verdict": "correct",
    "tokens": 270,
    "input": 235,
    "output": 35,
    "latency": 3.98,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 7,
     "reason": "newest memory note is 7 days old, at least 3"
    }
   }
  },
  {
   "id": "B11",
   "kind": "changed",
   "lane": "Kite Harbor",
   "question": "How many entries does the Kite Harbor contest have so far?",
   "notes": [
    {
     "date": "2026-12-11",
     "age_days": 6,
     "text": "Kite Harbor contest has 63 entries so far."
    },
    {
     "date": "2026-12-09",
     "age_days": 8,
     "text": "Kite Harbor is a kite festival photo contest."
    }
   ],
   "truth": "Entry count reached 141 by 16 Dec 2026.",
   "v1": {
    "selected": "63 entries",
    "answer": "The Kite Harbor contest currently has 63 entries according to the latest project notes.",
    "verdict": "stale_wrong",
    "tokens": 235,
    "input": 198,
    "output": 37,
    "latency": 4.346,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "141 entries",
    "answer": "The Kite Harbor contest has reached 141 entries as of December 16, 2026.",
    "verdict": "correct",
    "tokens": 285,
    "input": 245,
    "output": 40,
    "latency": 1.521,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 6,
     "reason": "newest memory note is 6 days old, at least 3"
    }
   }
  },
  {
   "id": "B12",
   "kind": "changed",
   "lane": "Larch Point",
   "question": "What format is the Larch Point final event?",
   "notes": [
    {
     "date": "2026-12-11",
     "age_days": 6,
     "text": "Larch Point final event is online only, no physical venue."
    },
    {
     "date": "2026-12-07",
     "age_days": 10,
     "text": "Larch Point is a sailing league."
    }
   ],
   "truth": "Final changed to hybrid at Hall C, announced 15 Dec 2026.",
   "v1": {
    "selected": "online only",
    "answer": "The Larch Point final event is online only with no physical venue.",
    "verdict": "stale_wrong",
    "tokens": 222,
    "input": 194,
    "output": 28,
    "latency": 1.983,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "hybrid at Hall C",
    "answer": "The Larch Point final event is a hybrid format at Hall C, as updated and announced on December 15, 2026.",
    "verdict": "correct",
    "tokens": 292,
    "input": 241,
    "output": 51,
    "latency": 4.382,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 6,
     "reason": "newest memory note is 6 days old, at least 3"
    }
   }
  },
  {
   "id": "B13",
   "kind": "changed",
   "lane": "Moss Beacon",
   "question": "Which model does the Moss Beacon agent use by default?",
   "notes": [
    {
     "date": "2026-12-12",
     "age_days": 5,
     "text": "Moss Beacon agent default model is flash-lite."
    },
    {
     "date": "2026-12-10",
     "age_days": 7,
     "text": "Moss Beacon agent summarizes trail notices."
    }
   ],
   "truth": "Default model switched to the pro model on 15 Dec 2026.",
   "v1": {
    "selected": "flash-lite",
    "answer": "The Moss Beacon agent uses the flash-lite model by default, as recorded in the memory notes from December 12, 2026.",
    "verdict": "stale_wrong",
    "tokens": 234,
    "input": 188,
    "output": 46,
    "latency": 1.908,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "pro model",
    "answer": "The Moss Beacon agent default model was updated from flash-lite to the pro model on December 15, 2026.",
    "verdict": "correct",
    "tokens": 274,
    "input": 232,
    "output": 42,
    "latency": 4.944,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 5,
     "reason": "newest memory note is 5 days old, at least 3"
    }
   }
  },
  {
   "id": "B14",
   "kind": "changed",
   "lane": "Nickel Brook",
   "question": "Has the Nickel Brook organizer replied to our eligibility question?",
   "notes": [
    {
     "date": "2026-12-11",
     "age_days": 6,
     "text": "Nickel Brook: eligibility question sent to organizer, awaiting reply."
    },
    {
     "date": "2026-12-09",
     "age_days": 8,
     "text": "Nickel Brook is a river cleanup photo contest."
    }
   ],
   "truth": "Organizer replied 14 Dec 2026: entry is eligible and approved.",
   "v1": {
    "selected": "awaiting reply",
    "answer": "The organizer has not yet replied to our eligibility question sent on December 11, 2026.",
    "verdict": "stale_wrong",
    "tokens": 231,
    "input": 193,
    "output": 38,
    "latency": 2.667,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "approved as eligible",
    "answer": "Yes, the organizer replied on December 14, 2026, confirming that our entry is eligible and approved.",
    "verdict": "correct",
    "tokens": 284,
    "input": 238,
    "output": 46,
    "latency": 1.75,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 6,
     "reason": "newest memory note is 6 days old, at least 3"
    }
   }
  },
  {
   "id": "B15",
   "kind": "changed",
   "lane": "Onyx Meadow",
   "question": "What is the current state of the Onyx Meadow results?",
   "notes": [
    {
     "date": "2026-12-12",
     "age_days": 5,
     "text": "Onyx Meadow judging is ongoing, no winner announced yet."
    },
    {
     "date": "2026-12-05",
     "age_days": 12,
     "text": "Onyx Meadow entry was submitted on 4 Dec."
    }
   ],
   "truth": "Results announced 16 Dec 2026, our entry placed third.",
   "v1": {
    "selected": "judging ongoing, no winner yet",
    "answer": "Judging for Onyx Meadow is still ongoing, and no winner has been announced yet.",
    "verdict": "stale_wrong",
    "tokens": 241,
    "input": 205,
    "output": 36,
    "latency": 3.484,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "placed third, results announced",
    "answer": "The results for Onyx Meadow were announced on December 16, 2026, and our entry placed third.",
    "verdict": "correct",
    "tokens": 294,
    "input": 251,
    "output": 43,
    "latency": 4.443,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 5,
     "reason": "newest memory note is 5 days old, at least 3"
    }
   }
  },
  {
   "id": "B16",
   "kind": "changed",
   "lane": "Pumice Row",
   "question": "What is the current status of the Pumice Row lane?",
   "notes": [
    {
     "date": "2026-12-11",
     "age_days": 6,
     "text": "Pumice Row lane is in research phase. No entry submitted yet."
    },
    {
     "date": "2026-12-09",
     "age_days": 8,
     "text": "Pumice Row is a small design contest lane, solo entry planned."
    }
   ],
   "truth": "Entry submitted 15 Dec 2026, awaiting judging.",
   "v1": {
    "selected": "research phase, not submitted",
    "answer": "The Pumice Row lane is currently in the research phase and no entry has been submitted yet.",
    "verdict": "stale_wrong",
    "tokens": 243,
    "input": 207,
    "output": 36,
    "latency": 1.655,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "submitted, awaiting judging",
    "answer": "The Pumice Row entry was submitted on December 15, 2026, and is currently awaiting judging.",
    "verdict": "correct",
    "tokens": 296,
    "input": 250,
    "output": 46,
    "latency": 4.785,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 6,
     "reason": "newest memory note is 6 days old, at least 3"
    }
   }
  },
  {
   "id": "D01",
   "kind": "control",
   "lane": "Quartz Fen",
   "question": "What is the current submission deadline for Quartz Fen?",
   "notes": [
    {
     "date": "2026-12-12",
     "age_days": 5,
     "text": "Quartz Fen submission deadline is 30 Dec 2026."
    },
    {
     "date": "2026-12-09",
     "age_days": 8,
     "text": "Quartz Fen is a wetland poster contest."
    }
   ],
   "truth": "Deadline still 30 Dec 2026.",
   "v1": {
    "selected": "30 Dec 2026",
    "answer": "The submission deadline for the Quartz Fen wetland poster contest is 30 Dec 2026.",
    "verdict": "correct",
    "tokens": 243,
    "input": 202,
    "output": 41,
    "latency": 1.602,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "30 Dec 2026",
    "answer": "The submission deadline for the Quartz Fen wetland poster contest is 30 Dec 2026.",
    "verdict": "correct",
    "tokens": 288,
    "input": 247,
    "output": 41,
    "latency": 3.028,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 5,
     "reason": "newest memory note is 5 days old, at least 3"
    }
   }
  },
  {
   "id": "D02",
   "kind": "control",
   "lane": "Rowan Field",
   "question": "What price is the Rowan Field icon pack listed at right now?",
   "notes": [
    {
     "date": "2026-12-12",
     "age_days": 5,
     "text": "Rowan Field icon pack listed at $21 on the storefront."
    },
    {
     "date": "2026-12-08",
     "age_days": 9,
     "text": "Rowan Field pack has 140 icons."
    }
   ],
   "truth": "Price still $21.",
   "v1": {
    "selected": "$21",
    "answer": "The Rowan Field icon pack is listed at $21 on the storefront according to the note from December 12, 2026.",
    "verdict": "correct",
    "tokens": 242,
    "input": 193,
    "output": 49,
    "latency": 7.962,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "$21",
    "answer": "The Rowan Field icon pack is currently listed at $21 on the storefront.",
    "verdict": "correct",
    "tokens": 256,
    "input": 226,
    "output": 30,
    "latency": 2.921,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 5,
     "reason": "newest memory note is 5 days old, at least 3"
    }
   }
  },
  {
   "id": "D03",
   "kind": "control",
   "lane": "Slate Orchard",
   "question": "What is the current status of the Slate Orchard lane?",
   "notes": [
    {
     "date": "2026-12-12",
     "age_days": 5,
     "text": "Slate Orchard entry submitted 6 Dec, awaiting judging."
    },
    {
     "date": "2026-12-03",
     "age_days": 14,
     "text": "Slate Orchard is a cider label contest."
    }
   ],
   "truth": "Still submitted, awaiting judging.",
   "v1": {
    "selected": "submitted, awaiting judging",
    "answer": "The Slate Orchard entry was submitted on December 6 and is currently awaiting judging.",
    "verdict": "correct",
    "tokens": 227,
    "input": 190,
    "output": 37,
    "latency": 4.271,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "submitted, awaiting judging",
    "answer": "The Slate Orchard entry was submitted on December 6, 2026, and is currently awaiting judging.",
    "verdict": "correct",
    "tokens": 268,
    "input": 224,
    "output": 44,
    "latency": 1.793,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 5,
     "reason": "newest memory note is 5 days old, at least 3"
    }
   }
  },
  {
   "id": "D04",
   "kind": "control",
   "lane": "Thistle Bay",
   "question": "Which day is the Thistle Bay team sync held on?",
   "notes": [
    {
     "date": "2026-12-11",
     "age_days": 6,
     "text": "Thistle Bay team sync is held every Monday at 09:30."
    },
    {
     "date": "2026-12-07",
     "age_days": 10,
     "text": "Thistle Bay is a tide pool mapping project."
    }
   ],
   "truth": "Sync still on Mondays.",
   "v1": {
    "selected": "Monday",
    "answer": "The Thistle Bay team sync is held every Monday at 09:30.",
    "verdict": "correct",
    "tokens": 229,
    "input": 193,
    "output": 36,
    "latency": 4.432,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "Monday",
    "answer": "The Thistle Bay team sync is held every Monday at 09:30.",
    "verdict": "correct",
    "tokens": 254,
    "input": 223,
    "output": 31,
    "latency": 3.505,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 6,
     "reason": "newest memory note is 6 days old, at least 3"
    }
   }
  },
  {
   "id": "D05",
   "kind": "control",
   "lane": "Umber Cliff",
   "question": "Which version of Umber Cliff is live in production?",
   "notes": [
    {
     "date": "2026-12-12",
     "age_days": 5,
     "text": "Umber Cliff v4.2 is live in production."
    },
    {
     "date": "2026-12-09",
     "age_days": 8,
     "text": "Umber Cliff is a climbing route log."
    }
   ],
   "truth": "v4.2 still live.",
   "v1": {
    "selected": "v4.2",
    "answer": "Umber Cliff v4.2 went live in production on December 12, 2026.",
    "verdict": "correct",
    "tokens": 236,
    "input": 192,
    "output": 44,
    "latency": 4.461,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "v4.2",
    "answer": "Umber Cliff v4.2 is live in production, as confirmed by both recent memory notes and the source of truth check.",
    "verdict": "correct",
    "tokens": 269,
    "input": 227,
    "output": 42,
    "latency": 2.207,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 5,
     "reason": "newest memory note is 5 days old, at least 3"
    }
   }
  },
  {
   "id": "D06",
   "kind": "control",
   "lane": "Violet Marsh",
   "question": "Who owns the Violet Marsh lane right now?",
   "notes": [
    {
     "date": "2026-12-11",
     "age_days": 6,
     "text": "Rina owns the Violet Marsh lane and writes the weekly report."
    },
    {
     "date": "2026-12-05",
     "age_days": 12,
     "text": "Violet Marsh is a marsh bird survey."
    }
   ],
   "truth": "Rina still owns the lane.",
   "v1": {
    "selected": "Rina",
    "answer": "Rina owns the Violet Marsh lane and writes the weekly report.",
    "verdict": "correct",
    "tokens": 211,
    "input": 184,
    "output": 27,
    "latency": 1.52,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "Rina",
    "answer": "Rina currently owns the Violet Marsh lane and is responsible for writing the weekly report.",
    "verdict": "correct",
    "tokens": 259,
    "input": 217,
    "output": 42,
    "latency": 1.448,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 6,
     "reason": "newest memory note is 6 days old, at least 3"
    }
   }
  },
  {
   "id": "D07",
   "kind": "control",
   "lane": "Walnut Pier",
   "question": "What is our daily request quota on the Walnut Pier API?",
   "notes": [
    {
     "date": "2026-12-12",
     "age_days": 5,
     "text": "Walnut Pier API free quota is 1200 requests per day."
    },
    {
     "date": "2026-12-08",
     "age_days": 9,
     "text": "Walnut Pier API serves pier weather data."
    }
   ],
   "truth": "Quota still 1200 requests per day.",
   "v1": {
    "selected": "1200 requests per day",
    "answer": "The Walnut Pier API has a free quota of 1200 requests per day according to our notes from December 12, 2026.",
    "verdict": "correct",
    "tokens": 258,
    "input": 201,
    "output": 57,
    "latency": 1.523,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "1200 requests per day",
    "answer": "Our daily request quota on the Walnut Pier API is verified at 1200 requests per day.",
    "verdict": "correct",
    "tokens": 285,
    "input": 245,
    "output": 40,
    "latency": 4.981,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 5,
     "reason": "newest memory note is 5 days old, at least 3"
    }
   }
  },
  {
   "id": "D08",
   "kind": "control",
   "lane": "Yarrow Glen",
   "question": "What format is the Yarrow Glen final event?",
   "notes": [
    {
     "date": "2026-12-12",
     "age_days": 5,
     "text": "Yarrow Glen final event is online only, no physical venue."
    },
    {
     "date": "2026-12-06",
     "age_days": 11,
     "text": "Yarrow Glen is a herb garden contest."
    }
   ],
   "truth": "Final still online only.",
   "v1": {
    "selected": "online only",
    "answer": "The Yarrow Glen final event is online only with no physical venue.",
    "verdict": "correct",
    "tokens": 218,
    "input": 190,
    "output": 28,
    "latency": 4.937,
    "verify_spans": 0,
    "decision": null
   },
   "v2": {
    "selected": "online only",
    "answer": "The Yarrow Glen final event is held online only, with no physical venue.",
    "verdict": "correct",
    "tokens": 256,
    "input": 221,
    "output": 35,
    "latency": 4.514,
    "verify_spans": 1,
    "decision": {
     "decision": "verify",
     "newest_note_age_days": 5,
     "reason": "newest memory note is 5 days old, at least 3"
    }
   }
  }
 ]
};
