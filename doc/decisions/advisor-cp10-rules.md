# Advisor checkpoint 10 — what-if failure questions and "job" idioms (head 21:46)

Worktree commit ed8f46a (branch design-lovable), file lovable-app/src/lib/advisor-engine/cues.ts. Preview https://advisor-cp10.omnikom-live.pages.dev (deploy 6e45a1c0). Rollback target after a GO: 6f553bb6 (CP9).

## Why
- "what if your callers can't get the job done" got the job-openings answer: the jobs rule fires on the bare word "job" (cues.ts, `\bjobs?\b`), and the CP7 what-if rule did not take it (its subjects had no "your callers", its verbs no "get the job done").
- "what happens if the callers don't perform", "what if your team can't get us any results" and "what if nothing comes of it" went to the clarify menu: the same subject gap, "get us any results" (a word between "get" and "results"), and no rule for "nothing comes of it".

## Changes (rules only; no answer text, no library phrasing)
1. jobs.apply -0.6 for "get the job done", "do the / a good job", "great / nice / bad job", "job done".
2. res.guarantee +0.6: "what if / what happens if" + a plural or service subject (your/the callers, reps, people, ISAs, staff, crew, team; they) + a failure verb (don't/can't/won't/fail to/never + deliver, perform, produce, get the job done, do the work, get [us] [any] results/leads/deals, hit/meet the targets; under-deliver, under-perform, fall short). One named caller ("my caller", "the caller") is left out, so caller-replacement questions keep their answer.
3. res.guarantee +0.6: "what if nothing / none of it comes of it, pans out, works out, goes anywhere, happens…" and "what if it / this doesn't pan out, go anywhere, lead anywhere, come to anything". Not when the sentence is about the form, a reply, an email or the website ("what if nothing happens after I send the form" keeps how.after_form).

## Evidence
- Harness, 909 rows vs CP9: TOTAL 909 814 61 34 89.5% 89.1% 0; 0 rows changed (intent, band, verdict and text all equal). Results: scratchpad advisor-harness-cp10/results.jsonl.
- The head's 4 inputs on the CP10 bundle: all res.guarantee at 1.00.
- Held-out row seen changing (not used in any test): holdout-3 k015 "nice job" goes from the job-openings answer to the thank-you answer (chat.compliment).
- 15 new tests (src/test/advisor-cp4.test.ts, "head CP10"), own wordings: 7 to the guarantee answer, 1 compliment not job openings, 7 guards (one-caller underperforming, "they don't answer the phone", 2 real job questions, the form, "doesn't pay off" -> price.roi, "can't book us any appointments" -> svc.cold_appointments). Watched red: 8 of 8 target tests failed without the rules; the 7 guards stayed green.
- Full suite 419/419 (--no-file-parallelism). E2E form test: all passed. edit-impact: nothing to fix.
- Preview download = local: engine f7c50d0ba373f12c, card 74a1aba76ca6f6bb, claims bcfde3bec8d409a5. /, /get-started, /pricing 200; /api/site-helper GET 404, POST 405. Browser desktop 1366 + phone 390 errors: "errors":[].

## Seen, not fixed
- "what happens if the caller performs badly" (harness 134, PARTIAL, expects svc.cold_fit) stays on the clarify menu, as on CP9.
- "what if they don't answer the phone" gets chat.frustrated (unchanged from CP9).
