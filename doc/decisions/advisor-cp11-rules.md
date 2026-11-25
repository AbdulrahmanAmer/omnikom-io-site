# Advisor checkpoint 11: lone "what", one caller performing badly, "perform" (head 22:08)

Worktree commit 5ae7e09 (branch design-lovable), files lovable-app/src/lib/advisor-engine/cues.ts and text.ts. Preview https://advisor-cp11.omnikom-live.pages.dev (deploy fdf30be9). Rollback target after a GO: 52ac2e55 (CP10).

## Why
- The largest group of FAIL rows with one cause in CP10 was harness rows 306 "like what", 524 "what can I ask you" and 722 "wut". "like" and "ask" are stop words and "wut" is repaired to "what", so each message keeps the single token "what". Eleven intents each have a phrasing made only of "what", so all eleven score 1.00: a tie with thin evidence, which gives the fallback.
- Harness row 134 "what happens if the caller performs badly": "performs" is not in the vocabulary, so the splitter cut it into "per" + "form", and "form" pulled the after-the-form answer above the caller-quality answer.
- Seen while testing: "what happens when the caller is doing a lousy job" got the job-openings answer (the CP10 idiom rule listed only a few adjectives), and "what happens if the rep performs poorly on calls" got the after-the-form answer (the same split).

## Changes (rules only; no answer text, no library phrasing)
1. cues.ts: three whole-message shapes. Each one lifts its intent +0.6 and pushes the other ten tied intents down by 0.6:
   - only "what" / "wut" / "what what", optionally after "um", "wait" or "sorry", goes to chat.confused. chat.sorry is also pushed down, because "sorry, what?" is asking again, not apologising;
   - "like what", "such as what (exactly)", "what for instance" go to follow.example;
   - "what (else / sorts of questions) can / could I ask (about)", "what am I allowed to ask" go to chat.capabilities.
   All three shapes are anchored to the whole message, so "what can I ask you about pricing" keeps its price answer.
2. cues.ts: svc.cold_fit +0.6 when a what-if question is about ONE caller, rep or ISA (my, the, our, your) performing badly: performs badly or poorly, does a poor or lousy job, underperforms, isn't any good, doesn't perform. The callers or the team as a whole stay with the guarantee answer (CP10).
3. cues.ts: the CP10 "job" idiom rule (jobs.apply -0.6) now also covers lousy, terrible, awful, sloppy, shoddy, weak, fine, nice, excellent and similar, with an optional "really" or "very".
4. text.ts: perform / performs / performed are kept as one word ("perform"), no longer split into "per" + "form".

## Evidence
- Harness, 909 rows vs CP10: TOTAL 909 818 60 31 90.0% 89.5% 0 (CP10: 909 814 61 34 89.5% 89.1%). Exactly 4 rows changed, all better: 134 PARTIAL to PASS, 306, 524 and 722 FAIL to PASS. 0 worse. Results: scratchpad advisor-harness-cp11/results.jsonl.
- 15 new tests (src/test/advisor-cp4.test.ts, "head CP11"), own wordings, none within one word of a graded row. 12 target tests failed without the rules (watched red); the 3 guards stayed green. One first-draft test ("like what, for example?") passed without the rules, because "example" alone finds the answer, so it was replaced with "like what exactly then".
- Full suite 434/434 (--no-file-parallelism). E2E form test: all passed. edit-impact: nothing to fix.
- Preview download = local: engine db9c73caa242e2b7, card 5c526375753b35a8, claims bcfde3bec8d409a5. /, /get-started and /pricing give 200; /api/site-helper GET 404, POST 405. Browser, desktop 1366 and phone 390: "wut" gets the "Let me make it simpler" answer, "what if our rep does a poor job" gets "Raise the concern with your Omnikom contact...", "what can I ask you" gets "I can answer questions about pricing...". 0 console errors. The first browser try timed out waiting for the page to settle; the retry passed.

## Seen, not fixed
- "how well do your callers perform" now keeps "perform" as one word, but it still gets the "which of these do you mean?" menu.
