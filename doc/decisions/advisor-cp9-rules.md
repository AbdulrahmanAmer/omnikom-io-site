# Advisor checkpoint 9 — the guarantee answer opens to fit both question forms (head 20:08)

Worktree commit 7444483 (branch design-lovable). Preview https://advisor-cp9.omnikom-live.pages.dev (deploy acaedd30). Rollback target after a GO: ddef6b7f (CP8).

## Change (answer text only; no rules, no library phrasing)
lovable-app/src/lib/advisor-engine/data-fit.ts:784 (res.guarantee): the opening "No." becomes "No fixed outcome is guaranteed." The rest of the answer is unchanged. The sentence is CEO copy, v2 doc line 315 (the pricing small print), listed under claims register C-33 (no-guarantee statements, never hidden). Other approved forms looked at: v1 L554 "We do not guarantee a fixed lead volume or closed deals.", v1 L869 "Omnikom does not guarantee a specific number of leads…", v1 L383 "No. We commit to…" (still a bare "No."). v2 L315 was picked because it reads as an answer to both "do you guarantee results?" and "what if you can't do the work?" and keeps the next sentence ("Results depend on…") flowing.

The site FAQ answer (src/lib/site-faqs.ts:106) keeps "No.": that page asks a yes/no question.

## Evidence
- Harness, 909 rows vs CP8: TOTAL 909 814 61 34 89.5% 89.1% 0; worse 0, better 0. 8 rows changed text only, all res.guarantee PASS to PASS: 445, 446, 447, 448, 449, 694, 728, 786. Results: scratchpad advisor-harness-cp9/results.jsonl.
- New tests (src/test/advisor-cp4.test.ts, "head CP9"): 4 own wordings (two yes/no, two what-if) must give res.guarantee and open with the new sentence. Watched red: 4 of 4 failed with the old text, green after.
- Full suite 404/404 (run with --no-file-parallelism; three parallel runs timed out in advisor-link.test.ts while other sessions' builds held the CPU at 100%, and that file passes 8/8 alone). E2E form test: all passed.
- Preview download = local: engine 3dd73a07ab662319, card 89009822d10327e8, claims bcfde3bec8d409a5. /, /get-started, /pricing 200; /api/site-helper GET 404, POST 405. Browser desktop 1366 and phone 390: 0 console errors; "do you guarantee I'll close deals" opens with the new sentence.

## Seen, not fixed (CP10 candidates)
- "what if your callers can't get the job done" goes to jobs.apply (the job-openings answer). Wrong.
- "what if nothing comes of it", "what happens if the callers don't perform", "what if your team can't get us any results" go to the clarify menu. The CP7 what-if rule lacks "the callers" / "your team" as a subject and "get the job done" / "get results".
