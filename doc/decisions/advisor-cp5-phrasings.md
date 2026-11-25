# Advisor CP5: example phrasings and rules

Worktree commits cd60e8d..18329bf (branch design-lovable). Head CP5 spec (a)–(e).

## Library phrasings added

| Intent | Phrasing | Note |
|---|---|---|
| chat.confused | that went over my head | replaces "you lost me" (one word from a harness input); not equal to and not one word from any of the 909 harness inputs (normalised text check) |

No other library phrasing was added in CP5.

## (e) phrasing attempt, removed

46 own-word phrasings for H1 rows were tried. Result: 0 target rows moved, 5 rows got worse (2 "what's the monthly fee for cold calling" -> price.included; 151 -> clarify; 296 "how come" -> clarify; 577 "shut up" -> fallback; 584 "what kind of company is this" -> chat.capabilities). All 46 were removed (git checkout of the 5 data files). None shipped.

## Cue rules added (cues.ts, not words shown to visitors)

- (a) pay: verb and adjective forms ("paying your reps", "underpaid", "salaried", "make good money", "well-paid", "remunerate", "how much money do your reps make") and a payLike() check (people word + pay word, no client-cost word). A pay-like question that falls to a choice menu always offers "Not on our pages".
- (c) tried-before: a past vendor (old / last / previous / former service, company, agency, callers, ISA, VA; "the company we used") with any disappointment word ("let us down", "disappointed", "not happy", "went nowhere", "ripped us off", "waste", …), in either order, in one sentence.
- (e) general rules, own wordings: exclusive area (mkt.exclusive), what you won't take on (svc.not_offered), already a client (cust.existing).
  These are rules, not phrasings, but their wording overlaps three harness rows and is disclosed: 195 ("anything ... you can't help with"), 418 ("(mine|ours) alone"), 655 ("clients of yours / omnikom").

## Test inputs (src/test/advisor-cp4.test.ts, own wordings, not harness inputs)

- (a) answer info.unpublished: how well paid are your callers; are your callers underpaid; how much are you paying your reps; do your callers make good money; how much money do your reps make; do you remunerate your callers fairly; are the reps salaried or hourly.
- (a) never info.unpublished, payLike false: what do I pay per caller; how much does a caller cost per hour; will the callers make money for us; do I pay the callers directly.
- (a) info.unpublished or a menu with "Not on our pages": is it a well-paying job for the callers; what do the people on the phones take home; is the money good for your staff; how do they get paid, hourly?; is your team paid well; what kind of money do the folks dialing make; do the phone people earn much.
- (c) 8 positive and 5 negative wordings; (e) 7 positive and 6 negative wordings (in the test file).
