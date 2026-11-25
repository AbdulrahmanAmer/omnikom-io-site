# Advisor engine facts (version B, live on omnikom.io)
Facts only, no proposals. Worktree commit 45bcf77 (branch design-lovable), 2026-11-25. Paths are relative to the app folder; line numbers are for that commit.

## Where
- App folder (holds src/test/advisor-cp4.test.ts and the engine): `E:/omnikom-wt/lovable/lovable-app`. Worktree root: `E:/omnikom-wt/lovable` (a git worktree of `E:/omnikom.io new website`, branch design-lovable). Engine: `src/lib/advisor-engine/`, 8,109 lines (cues.ts 1,422; engine.ts 953; data-*.ts 4,278; matcher.ts 405; slots.ts 578).
- Build (this is how cp6-public was made): `cd E:/omnikom-wt/lovable/lovable-app && bun run build && node deploy/assemble.mjs <outDir>`. It writes the static site to `<outDir>/public`, and cp6-public is a copy of that folder. Bun: `C:/Users/DELL/.bun/bin/bun.exe`. Optional env WRANGLER_BIN=<wrangler/bin/wrangler.js> (otherwise npx wrangler@4.163.0). assemble uses port 8850.
- Tests: `cd E:/omnikom-wt/lovable/lovable-app && CI=true bun x vitest run` (14 files, 382 tests, about 75 s). One file: `CI=true bun x vitest run src/test/advisor-cp4.test.ts`. Accuracy gate: src/test/advisor-eval.test.ts (eval-set.json at least 90% correct and at most 2% wrong; holdout-2/3/4.json at least 80% correct and at most 5% wrong). The 909-row harness is the head's (scratchpad head-scripts-cp2/harness.mjs <bundleDir> <outDir>), not in the repo.

## 1. How a reply is chosen
- The card picks the path per message (assistant-card.tsx:171-182). routeToScript (helper-routing.ts:77-86) sends it to the guided script, getScriptedReply (advisor-script.ts:100); everything else goes to engine.respond (engine.ts:137).
- Engine order, respondTo engine.ts:162-320, first hit wins:
  - empty -> fallback (167); email or phone in the text -> privacy.pii (170-172).
  - slots are read from the whole message (176-177, slots.ts:541).
  - "how much" right after a service topic -> that service's price (180-181, 344-352).
  - an exact chip label -> its intent (184-185); "the first one" picks from the last menu (188-192); a bare number or place answers the last question (195-207, followUp 380+); a vague line with no topic -> default menu (224-240).
  - two clauses that each answer -> two intents joined (242-275).
  - ranking (matcher.ts:282-375): word-weight similarity to 3,234 library phrasings. Then the CUES regexes (cues.ts:52, applied matcher.ts:314-321, combined 337-339), then a context boost: +0.04 for the last intent's `next` ids, +0.1 for chat.yes (engine.ts:790-796).
  - band() engine.ts:838-876, with TUNING at engine.ts:32-40: answer at 0.5 or more with margin 0.06; clarify at 0.35 or more with 2-3 options; otherwise fallback. Answer -> preferSlot/slotRemap (284-286, 354-361); slot statements (290-311); a clarify adds info.unpublished for pay questions (313-317); fallback (319).
- finish() engine.ts:562-662: render each intent (665-691); "To repeat:" on a repeat (625-627); next chips = the intent's `next` minus what was already asked (633-640); the Get Started link only when the intent has `+ form`.
- No LLM and no randomness: the same state plus the same text always gives the same reply.

## 2. State across turns
- Engine: AdvisorState, engine.ts:44-59 (slots, lastIntent, lastAsk, yes, pending, asked, fallbacks, lastText, lastChoices, lastInput, interest, unanswered, turns). There is no `turnContext`. It is held in a React ref (assistant-card.tsx:79), replaced each turn (141) and cleared on Start over (205). It is not saved: a reload or a new tab starts empty.
- What uses it: lastIntent -> boost and follow-ups (790-796, 380-396); yes -> "yes" resolves to the offered intent (605-606); pending -> menu picks; asked -> chips not repeated (631-638); fallbacks -> three fallback lines in turn (526-534); lastText -> "repeat that" (608-615); unanswered -> the handoff note (544, 730).
- Guided script: progress {flow, step, answers, knownInterest} (advisor-script.ts:15-22), React state (assistant-card.tsx:68), reset to idle after any engine answer (150). Script lines also feed the engine slots through engine.observe (111-112; engine.ts:133-135).
- Across pages: only the handoff, in sessionStorage "omnikom-advisor-handoff" (advisor-script.ts:264-281). It lasts 30 minutes at most and is deleted when read.

## 3. Where every visible answer text lives; the claims check
- Library answers: the `>` lines in data-price/services/how/fit/chat.ts. 181 intents, 195 answer lines, of which 14 are conditional (`>biz=brokerage>` …; parsed at library.ts:69-79; format library.ts:29-89). `+ label` is the chip text.
- Engine's own lines: three fallbacks (engine.ts:527-532); the clarify question (574); "To repeat: " (627); BASE_PRICE_LINE (741-742).
- Guided script: questions and closings (advisor-script.ts:100-255); FAQ chips (advisor-script.ts:40); the opening message (assistant-card.tsx:35); the enquiry start line (196); "One moment…" (287).
- Claims: src/lib/claims.ts:5-12 (clientLogos, recordsAllowance C-20, seatTotals C-26; all false). Gated inside render(): an `n` condition needs FLAGS.seatTotals and `records` needs FLAGS.records (engine.ts:667-669). With seat totals off, scrubTotals drops any sentence with a $ amount other than $1,299 (689, 746-751). Only text that passes through render() is gated; the script lines and the engine's own lines are not.

## 4. Slots and entities that exist today
- Slots (slots.ts:7-21): n/nHigh/callers (caller count), team (team size), market/markets (US states, cities, 2-letter codes; findMarkets 300), biz (team/brokerage/investor/wholesaler; findBiz 475), crm (findCrm 330), services (findServices 504). Extracted by extractSlots (slots.ts:541); a service named in the text by namedService (523).
- Placeholders {callers} {callers_noun} {total} {market} {crm} {team}, filled in fill() (engine.ts:693-714). Anything left unfilled falls back to a plain line (680-688).
- Slot intents slot.callers/team/market/biz/crm: data-fit.ts:871-969, with replies that echo the slot (e.g. data-fit.ts:953).
- Guided-script answers are kept as free text and not parsed: AdvisorAnswers (advisor-script.ts:7-13).

## 5. What the form gets from the chat today
- From the engine, handoffFor (engine.ts:724-737): interest (the service), businessType (biz), markets, and notes "From Omnikom Advisor. Callers: … Team size: … CRM: … Question: <the unanswered line, up to 120 chars, only after a fallback>".
- From the script: notesOf and handoffFor (advisor-script.ts:69, 78): interest, businessType, markets, notes (Callers, Team size, Support).
- Saved only when the visitor clicks the link (assistant-card.tsx:288-293 -> saveHandoff advisor-script.ts:267-271). The form reads it once and fills only empty fields (get-started-form.tsx:114-122). The service also comes from ?interest= (assistant-card.tsx:292).
- Sent to /api/lead (get-started-form.tsx:223-240), then deploy/lib/lead.js:229-232 (business_type, services, markets, notes) plus UTM. The transcript is never sent.

## 6. Cheapest and riskiest places to change
Cheapest:
1. Answer text and conditional variants in data-*.ts. The `>key=value>` form already exists (library.ts:69-79), so a reply can echo a known slot with no engine change. The words are CEO copy, so new wording needs the owner.
2. fill() and render() (engine.ts:665-714). A new placeholder, or a choice between variants by turn, stays local and runs before the claims scrub.
3. Pace and voice in the card: typingDelay (assistant-card.tsx:48, min(900, 350 + 4 x length) ms), the opening (35) and "One moment…" (287). These do not touch matching or grading.
Riskiest:
1. cues.ts (1,422 lines of regex nudges) and TUNING/band()/matcher scoring. Every change moves the 909-row harness and the holdout floors: in CP7, one idiom rule put holdout-3 at 5.03% wrong.
2. The order inside respondTo (engine.ts:162-320). Memory or a guided talk added there changes which branch wins for every later message, and finish() writes most of the state (562-662).
3. Two dialogue owners: the script (progress in card state, getScriptedReply(input, progress)) and the engine (AdvisorState in a ref), joined by routeToScript and observe. The head's card-sim finds the script functions by their minified shape, so their signatures must stay as they are. Any new text path that skips render() also skips the claims scrub.
