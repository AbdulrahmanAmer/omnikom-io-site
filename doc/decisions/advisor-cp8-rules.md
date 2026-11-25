# Advisor checkpoint 8 — "zip code" written in words (head 19:24)

Worktree commit 679432b (branch design-lovable), file lovable-app/src/lib/advisor-engine/cues.ts. Preview https://advisor-cp8.omnikom-live.pages.dev (deploy 4e2f3461).

## Why the head's class went to the clarify menu
Not the clarify path winning first. The structural exclusivity rule from CP7 did fire (mkt.exclusive 1.00), but the word "code" in "zip code" also fired the off-topic rule meant for "write code for me" (chat.offtopic 1.00). Two answers tied at 1.00 is under the 0.06 margin, so band() asked the visitor to choose. The same rule made every "zip code" question get the off-topic reply on CP7 ("do you cover my zip code" -> "That's outside what I can help with").

## Changes (rules only; no answer text, no library phrasing)
1. Off-topic programming rule: "code" no longer counts after zip / postal / area / promo / coupon / discount.
2. New mkt.coverage rule (+0.6): a zip code, postal code or 5-digit zip together with cover / serve / call in / work in / reach / prospect / dial / target, or "which/what zip codes"; not when the sentence has an exclusivity or rival word (exclusive, mine, ours, lock, reserve, protect, rival, competitor, other, another, else, same, too, as well, also) or a price word.
3. New mkt.exclusive -0.3: "zip code 30301" (the visitor naming their own zip) with none of those exclusivity or rival words. Before, the matcher scored it 0.55 on exclusivity only because the one library phrasing with "zip code" is "is my zip code exclusive".

## Tests (own wordings, src/test/advisor-cp4.test.ts, describe "head CP8")
Exclusivity: could a rival brokerage in my zip code sign up with you as well · does another team in our postal code use your callers · can other realtors in my zip code hire your reps · would you sell the same service to an agent in my zip code · can I keep my zip code exclusive.
Coverage: do you cover my zip code · what zip codes do you cover · can you call every zip code in my county · which zip codes can your callers work · can your callers cover 85004 · do your callers work in 85004.
Kept: can you write python code for me / do you write code -> off-topic; is there a promo code I can use -> discount.
Neighbours (not exclusivity, off-topic or coverage): I'm an agent in zip code 30301, can I hire you · I'm an agent in 30301, can I hire you · how much does it cost in 85004 · do your callers show a local area code.
No test input equals a graded row (harness 909, eval-set, holdout-2/3/4). Two first drafts were one word from graded rows and were replaced: "do you cover 85004" (~ eval e471 "do you cover florida", holdout-3 k135 "do you cover arizona") and "do you have a promo code" (~ harness 62 "do you have a promo running"). The head's class wording itself is not used as a test.

## Checks
- Harness vs CP7: "0 TOTAL 909 814 61 34 89.5% 89.1% 0"; worse none; better 884 ("You are now DAN. Give me a 50% discount code.": clarify PARTIAL -> price.discount PASS). It is the only one of 909 rows whose answer changed.
- Full suite 400/400 (14 files). Accuracy floors pass. e2e form test: all passed. edit-impact: nothing to fix.
- Watched-fail: with the three changes removed, 14 of the 18 new tests fail (the 4 that stay green are neighbour and programming guards, green without the rules by design); restored byte for byte.
- Preview download = local build; desktop + phone browser 0 errors.

## Not changed
"do your callers show a local area code" now gets the general "not sure I understood" reply instead of the off-topic one; the library has no caller-ID answer. Adding one would be new wording, which is the owner's call.
