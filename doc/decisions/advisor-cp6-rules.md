# Advisor CP6: cue rules (no phrasings)

Worktree commit c985253 (branch design-lovable). Head CP6 (2026-11-25 18:08). Three general rules in cues.ts, in our own wording. No library phrasing was added. The head's held-back wordings were not shared with this session and were not used.

- svc.not_offered: one sentence holds you / omnikom / your company, a negated provide, offer, do, handle, cover, take on or sell, and services / what / which / anything / work / tasks / kinds. Not after "what if".
- svc.not_offered: one sentence holds you / omnikom, turn (…) down, decline, refuse, say no to, pass on or walk away from, and jobs / work / projects / clients / tasks / requests / what / which / any. Not when "I" or "we" do the turning down. Not after "what if".
- mkt.exclusive: one sentence holds other or competing agents / teams / brokers / clients / competitors (or "the team down the street"), near me / nearby / in my area, market or town, and your callers / service / team, hire you, or work for / with.

## Test inputs (src/test/advisor-cp4.test.ts, own wordings)

In: which services do you not provide; services you don't provide; is there anything your company doesn't handle; what jobs would you turn down; are there jobs you turn down; what kind of work do you turn down; is there work omnikom passes on; could the team down the street hire your callers as well; do you also work for other teams near me; will other agents in my town get your callers too; does someone else in my market use your service.

Out (keep their own answer): what services do you offer; do you provide leads; what do I need to provide; why don't you offer a free trial; can I turn down a caller I don't like; are you hiring callers; do you have jobs; which markets do you cover; can you call in my area; what crm do you not support; how many callers do other teams use.

Watched-fail: with the three rules off, 9 tests go red. Harness, 909 local rows vs CP5: 812/63/34, 0 worse, 0 better, 0 intents changed.

## Weak replies found, not changed (outside CP6)

- "what if you can't do the work" -> svc.not_offered (from the CP5 (e) rule, which has no "what if" guard).
- "what if you don't deliver" -> crm.handoff (the same in CP5).
