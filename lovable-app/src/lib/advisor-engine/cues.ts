// Hand-written keyword cues: phrases whose meaning a bag of words cannot see ("am I talking to a human" is a
// question about the bot, "talk to a human" is a request for the team). Each cue nudges one intent up or down.
// Cues that never changed an outcome on any test set were pruned to keep the engine under its size budget.

export type Cue = [pattern: RegExp, intent: string, delta: number];

/** head CP4: what callers are paid, in any words (compensation, pay level, income, take-home, bonus, commission), is not
 * on our pages, so it goes to info.unpublished. The caller must be the one paid, so "what do I pay per caller" stays a
 * price question. No lookbehind: older Safari cannot parse it. */
const PAY_SUBJ =
  "(?:(?:cold )?(?:callers?|reps?)|people (?:making|doing|placing) the calls|(?:people|folks|guys) (?:on the phones?|dialing|calling)|phone (?:people|folks|staff|reps)|(?:your|omnikom's) (?:staff|employees|workers|team))";
const PAY_NOUN =
  "(?:pay|salary|salaries|wages?|income|earnings|compensation|take[- ]home(?: pay)?|pay ?(?:rate|level|scale|grade|range|band)s?|paychecks?)";
const PAY = new RegExp(
  [
    "\\b" + PAY_SUBJ + "(?:'s|')?\\b[^.?!]*\\b(?:paid|compensated|earn\\w*|income|bonus(?:es)?|commissions?|salar(?:y|ies|ied)|wages?|take[- ]home|pay ?(?:rate|level|scale|grade|range|band)s?|paychecks?|underpaid|overpaid|remunerat\\w*|make (?:good|decent|enough|a lot of|real|much|big|great|fair) money|make a (?:decent |good )?living)\\b",
    // head CP5 (a): pay asked with a verb (paying, compensate, remunerate, underpay) or an adjective (well paid, well-paying)
    "\\b(?:you|omnikom|they)(?: guys)? (?:pay|paying|underpay\\w*|overpay\\w*|compensat\\w*|remunerat\\w*)s? (?:your |the |its |their )?" + PAY_SUBJ + "\\b",
    "\\b(?:how much|what kind of|what sort of) money (?:does|do|would|will|can) (?:a |an |your |the |each )?" + PAY_SUBJ + " (?:make|earn|take home|bring home|pull in)\\b",
    "\\b(?:well|badly|poorly|fairly|decently|high|low|better)[- ](?:paid|paying)\\b[^.?!]*\\b(?:" + PAY_SUBJ + "|jobs?|positions?|roles?|gigs?)\\b",
    "\\bthe (?:starting |average |hourly |base |typical )?" + PAY_NOUN + " (?:of|for) (?:your |the |a |an |each )?" + PAY_SUBJ + "\\b",
    "\\b" + PAY_SUBJ + "(?:'s|')? " + PAY_NOUN + "\\b",
    "\\b" + PAY_NOUN + " (?:does|do|would|will) (?:a |an |your |the |each )?" + PAY_SUBJ + "\\b",
    "\\bhow much (?:does|do|would|will) (?:a |an |your |the |each )?" + PAY_SUBJ + " (?:make|earn|take home|bring home|get paid)\\b",
    "\\bpay ?(?:scale|level|grade|band)s?\\b|\\btake[- ]home pay\\b",
  ].join("|"),
);

/** head CP5 (a): a question about what the people doing the calls are paid, in words looser than PAY ("is the money good
 * for your staff", "how do they get paid"). Used only to add the not-published option to a menu, never to answer. The
 * visitor's own cost ("for us", "I pay", price, cost, fee) is not pay. */
const PAY_PEOPLE = new RegExp("\\b(?:" + PAY_SUBJ + "|staff|employees|workers|team|people|folks|they|them)\\b");
const PAY_WORD = /\b(?:paid|pay|paying|salar\w*|wages?|money|earn\w*|income|take[- ]home|compensat\w*|bonus\w*|commissions?|underpaid|overpaid|hourly)\b/;
const CLIENT_COST =
  /\b(?:i|we|me|us|my|our)\b[^.?!]*\b(?:pay|paying|paid|cost|price|charge|fee)\b|\b(?:cost\w*|pric\w*|charg\w*|fees?|invoic\w*|bill\w*|budget|afford\w*|roi)\b|\bfor (?:us|me|my|our)\b/;
export function payLike(text: string): boolean {
  const t = text.toLowerCase().replace(/[\u2018\u2019]/g, "'");
  return PAY.test(t) || (PAY_PEOPLE.test(t) && PAY_WORD.test(t) && !CLIENT_COST.test(t));
}

/** head CP5 (c): a provider the visitor used before ("our last agency", "the ISA firm we hired", "we paid a VA company")
 * and a let-down word in the same sentence, either order, is "we tried this before". */
const PAST_VENDOR = [
  "\\b(?:old|last|previous|former|past) (?:cold )?(?:calling |call |isa |va |outsourc\\w* )?(?:service|company|vendor|agency|callers?|isas?|vas?|firm|outfit|provider)s?\\b",
  "\\b(?:service|company|vendor|agency|callers?|isas?|vas?|firm|outfit|provider)s? (?:we|i)(?:'ve| have)? (?:used|hired|had|tried|paid|worked with|signed with)\\b",
  "\\b(?:we|i)(?:'ve| have)? (?:tried|used|hired|paid|signed with|worked with)\\b[^.?!]*\\b(?:service|company|vendor|agency|callers?|isas?|vas?|firm|outfit|provider|outsourc\\w*)\\b",
].join("|");
const LET_DOWN =
  "\\b(?:disappoint\\w*|let (?:us|me) down|letdown|(?:not|never|wasn't|weren't) (?:happy|satisfied|impressed)|unhappy|dissatisfied|frustrat\\w*|regret\\w*|ripped (?:us |me )?off|scam\\w*|under-?deliver\\w*|didn'?t deliver|over-?promis\\w*|no (?:results|leads|appointments)|got nothing|went nowhere|didn'?t pan out|fell (?:flat|through|short)|poor (?:results|quality|service)|mediocre|lousy|awful|horrible|garbage|junk|ghosted|not worth|waste\\w*|useless|terrible|bad|fail\\w*|flop\\w*|burn\\w*|suck\\w*|didn'?t work|did not work)\\b";
const TRIED_BEFORE = new RegExp("(?:" + PAST_VENDOR + ")[^.?!]*" + LET_DOWN + "|" + LET_DOWN + "[^.?!]*(?:" + PAST_VENDOR + ")");

// head CP11: a message whose only content word is "what" ("like" and "ask" are stop words, "wut" is repaired to "what") keeps one
// token, and every intent with a phrasing made only of "what" scores 1.00 on it: a tie, so a fallback. These are those intents
// (read from the CP10 bundle). A message of one of the shapes below names one of them: lift it and push the others down.
const LONE_WHAT_TIES = [
  "price.included",
  "trust.what",
  "how.what_i_provide",
  "svc.overview",
  "how.omnikom_vs_you",
  "chat.capabilities",
  "chat.confused",
  "follow.example",
  "chat.bot",
  "price.calc",
  "chat.name",
];
/** The whole message is "what" ("wut", "what what"), after an "um", "wait" or "sorry". */
const LONE_WHAT_CONFUSED = /^\W*(?:(?:um+|uh+|er+|erm|sorry|pardon|wait|say|huh|eh)[\s,!.?]+)*(?:what|wut|wat|whut|wha)(?:[\s,!.?]+(?:what|wut|wat|whut))*\W*$/;
function loneWhat(re: RegExp, id: string): Cue[] {
  return [[re, id, 0.6], ...LONE_WHAT_TIES.filter((x) => x !== id).map((x): Cue => [re, x, -0.6])];
}

export const CUES: Cue[] = [
  [
    new RegExp(
      "\\b(?:am i|are you|r u|is this|is it|you a)\\b[^.?!]*\\b(?:human|person|people|bot|robot|machine|real|automated|an ai|a ai)\\b",
    ),
    "chat.bot",
    0.35,
  ],
  [
    new RegExp(
      "\\b(?:am i|are you|r u|is this|is it|you a)\\b[^.?!]*\\b(?:human|person|people|bot|robot|machine|real|automated)\\b",
    ),
    "human.talk",
    -0.4,
  ],
  [
    new RegExp(
      "\\b(?:chatgpt|gpt|llm|language model|generative|openai|powered by ai|ai powered)\\b",
    ),
    "chat.llm",
    0.35,
  ],
  [
    new RegExp(
      "\\b(?:poem|poetry|song|lyrics|story|recipe|homework|essay|stock price|bitcoin|crypto|weather|news|president|movie|movies|sports|score|scores|pasta|sourdough|translate|code for me|teach me)\\b",
    ),
    "chat.offtopic",
    0.4,
  ],
  [new RegExp("\\b(?:funny|joke|jokes|laugh)\\b"), "chat.joke", 0.2],
  [
    new RegExp(
      "\\b(?:want|like|need|how do i|how can i|trying)\\b[^.?!]*\\bto (?:cancel|quit|terminate|stop my)\\b|\\bcancel my\\b|\\bend my (?:service|plan|account)\\b",
    ),
    "cust.cancel",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:want|like|need|how do i|how can i|trying)\\b[^.?!]*\\bto (?:cancel|quit|terminate|stop my)\\b|\\bcancel my\\b|\\bend my (?:service|plan|account)\\b",
    ),
    "price.contract",
    -0.3,
  ],
  [
    new RegExp(
      "\\b(?:charged twice|double charged|billed twice|wrong charge|invoice|my bill|overcharged|charged incorrectly)\\b",
    ),
    "cust.invoice",
    0.4,
  ],
  [
    new RegExp(
      "\\bhow (?:do|can|should) i pay\\b|\\bpay you\\b|\\bpayment (?:method|option)s?\\b|\\bpaypal\\b|\\bcredit card\\b|\\bwire transfer\\b|\\bach\\b",
    ),
    "price.payment",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:deal|discount|discounts|promo|coupon|special pricing|negotiable|price break)\\b",
    ),
    "price.discount",
    0.3,
  ],
  [
    new RegExp(
      "\\b(?:callers?|reps?)\\b[^.?!]*\\b(?:located|based|physically|offshore|overseas|country|from)\\b|\\bwhere (?:are|do) (?:the |your )?(?:callers?|reps?)\\b",
    ),
    "svc.cold_location",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:callers?|reps?)\\b[^.?!]*\\b(?:located|based|physically|offshore|overseas|country)\\b|\\bwhere (?:are|do) (?:the |your )?(?:callers?|reps?)\\b",
    ),
    "trust.where",
    -0.35,
  ],
  [new RegExp("\\b(?:do not call|dnc|don'?t call (?:list|registry))\\b"), "comp.dnc", 0.4],
  [new RegExp("\\b(?:do not call|dnc)\\b"), "trust.phone", -0.4],
  [
    new RegExp(
      "\\b(?:at night|night|evening|early morning|late at night|time of day|what time|what hours)\\b",
    ),
    "comp.hours",
    0.25,
  ],
  [
    new RegExp(
      "\\b(?:24\\/7|24 hours|around the clock|weekends?|overnight|saturdays?|sundays?)\\b",
    ),
    "mkt.hours",
    0.25,
  ],
  [
    new RegExp(
      "\\b(?:legal (?:guidance|advice|opinion|counsel)|lawyer|attorney)\\b|\\bif my (?:campaign|calling|outreach) is (?:legal|lawful|compliant)\\b",
    ),
    "comp.legal_limits",
    0.3,
  ],
  [
    new RegExp("\\b(?:legal (?:guidance|advice|opinion|counsel)|lawyer|attorney)\\b"),
    "comp.general",
    -0.25,
  ],
  [
    new RegExp(
      "\\b(?:license|licensed|licence)\\b[^.?!]*\\b(?:just|new|recently|first|getting|got)\\b|\\b(?:just|recently|newly|brand new|first)\\b[^.?!]*\\b(?:license|licensed|licence|agent)\\b",
    ),
    "who.new",
    0.3,
  ],
  [
    new RegExp(
      "\\bsmall (?:operation|team|shop|business|brokerage)|tiny (?:team|shop|business)|too small|micro business\\b",
    ),
    "who.small",
    0.3,
  ],
  [
    new RegExp(
      "\\bwho (?:are|is) (?:your|the) (?:customers?|clients?)\\b|\\bwhat (?:kind|type|sort)s? of (?:clients?|customers?|people|businesses)\\b|\\bwho (?:do you|is this) (?:serve|for|work)",
    ),
    "who.general",
    0.3,
  ],
  [new RegExp("\\bwho (?:are|is) (?:your|the) (?:customers?|clients?)\\b"), "trust.proof", -0.2],
  [
    new RegExp("\\bfull (?:team|package)|complete team|whole team|bundled\\b"),
    "svc.production_team",
    0.25,
  ],
  [
    new RegExp(
      "\\b(?:team|production team)\\b[^.?!]*\\b(?:price|cost|how much|pricing)\\b|\\b(?:price|cost|how much|pricing)\\b[^.?!]*\\b(?:production )?team\\b",
    ),
    "price.team",
    0.15,
  ],
  [
    new RegExp(
      "\\bhow (?:do|will|can) i know\\b|\\bkeep me (?:informed|posted|updated)\\b|\\bupdates?\\b[^.?!]*\\b(?:progress|activity)\\b",
    ),
    "how.reporting",
    0.3,
  ],
  [
    new RegExp(
      "\\bwho (?:does|handles) what\\b|\\bmy part\\b|\\bwhat do i (?:handle|do)\\b|\\bdivision of\\b|\\bversus me\\b|\\bvs me\\b",
    ),
    "how.omnikom_vs_you",
    0.35,
  ],
  [
    new RegExp(
      "\\bwho (?:decides|sets|controls|approves)\\b[^.?!]*\\b(?:rules|campaign|script)\\b|\\bfinal say\\b|\\bhow much control\\b",
    ),
    "how.control",
    0.3,
  ],
  [
    new RegExp(
      "\\b(?:no|any) clue\\b|\\bno idea what (?:i|to)\\b|\\bnot sure what (?:i|to)\\b|\\bdon'?t know what (?:i|to)\\b",
    ),
    "start.not_sure",
    0.3,
  ],
  [new RegExp("\\b(?:no|any) clue\\b"), "chat.no", -0.3],
  [
    new RegExp("\\bhow (?:are|r) (?:you|u)\\b|\\bhow'?s it going\\b|\\bhow have you been\\b"),
    "chat.howareyou",
    0.25,
  ],
  [new RegExp("\\banyone (?:home|there)\\b|\\banybody (?:home|there)\\b"), "chat.greeting", 0.4],
  [
    new RegExp(
      "\\bin (?:my|our|the) (?:own )?(?:data|list|lists)\\b|\\bmy own (?:data|list|lists|leads)\\b|\\bown (?:data|list|lists)\\b",
    ),
    "svc.cold_lists",
    0.3,
  ],
  [new RegExp("\\bwait,? what\\b"), "chat.confused", 0.4],
  [
    new RegExp("\\breal (?:business|company|firm|operation)\\b|\\blegit(?:imate)?\\b"),
    "trust.real",
    0.35,
  ],
  [
    new RegExp(
      "\\b(?:cost|price|pricing|charge|pay)\\b[^.?!]*\\b(?:team|agents?)\\b[^.?!]*\\b(?:bigger|larger|more|grow|grows|size)\\b|\\b(?:bigger|larger|more)\\b[^.?!]*\\bteam\\b[^.?!]*\\b(?:cost|price|pay)\\b",
    ),
    "price.team_size",
    0.3,
  ],
  [
    new RegExp(
      "\\bwhat (?:does|do|will) (?:a |the |your )?(?:cold )?callers? do\\b|\\bwhat (?:is|are) (?:a |the )?callers?'?s? (?:job|role)\\b",
    ),
    "svc.cold_how",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:tc|transaction coordinators?)\\b[^.?!]*\\b(?:handle|handles|manage|capacity|limit|limits|how many|scope|can and can'?t)\\b|\\bwhat can (?:a |the )?(?:tc|transaction coordinator)\\b",
    ),
    "svc.transaction_limits",
    0.3,
  ],
  [
    new RegExp(
      "\\bwho (?:handles|owns|is responsible for|takes care of|covers)\\b[^.?!]*\\b(?:compliance|compliant|legal|rules)\\b",
    ),
    "comp.responsibility",
    0.35,
  ],
  [
    new RegExp("\\b(?:that|this) thing\\b|\\bsomething\\b|\\bwhat do you think\\b"),
    "chat.capabilities",
    -0.3,
  ],
  [
    new RegExp("\\bare you\\b[^.?!]*\\b(?:ai|a\\.i\\.|bot|robot|human|person)\\b"),
    "svc.cold_ai",
    -0.5,
  ],
  [new RegExp("\\bare you\\b[^.?!]*\\b(?:ai|a\\.i\\.|bot|robot|human|person)\\b"), "chat.bot", 0.3],
  [
    new RegExp(
      "\\bpartnership\\b|\\bpartner with\\b|\\bcollaborat|\\bjoint venture\\b|\\breferral (?:program|partner)\\b",
    ),
    "partner.vendor",
    0.4,
  ],
  [
    new RegExp(
      "\\bwhat (?:services|products|solutions|offerings) do you (?:provide|offer|have|sell)\\b|\\bwhat do you (?:provide|offer|sell)\\b|\\bwhat are your (?:services|offerings)\\b",
    ),
    "svc.overview",
    0.35,
  ],
  [
    new RegExp(
      "\\bwhat (?:services|products|solutions|offerings) do you (?:provide|offer|have|sell)\\b|\\bwhat do you (?:provide|offer|sell)\\b",
    ),
    "svc.not_offered",
    -0.4,
  ],
  [
    new RegExp(
      "\\b(?:two|three|four|five|six|seven|eight|\\d+) (?:cold |dedicated )?(?:callers?|seats?)\\b[^.?!]*\\b(?:cost|price|total|come to|run|pay|add up)\\b|\\b(?:cost|price|total|pay)\\b[^.?!]*\\b(?:two|three|four|five|six|seven|eight|\\d+) (?:cold |dedicated )?(?:callers?|seats?)\\b",
    ),
    "price.calc",
    0.35,
  ],
  [
    new RegExp(
      "\\b(?:team|production team)\\b[^.?!]*\\b(?:run me|set me back|come to|charge|cost me)\\b",
    ),
    "price.team",
    0.25,
  ],
  [
    new RegExp(
      "\\bhow many\\b[^.?!]*\\b(?:appointments?|leads?|deals?|conversations?|contacts?|closings?)\\b",
    ),
    "res.volume",
    0.3,
  ],
  [
    new RegExp(
      "\\b(?:lost|stuck|overwhelmed|not sure|unsure|confused|no idea)\\b[^.?!]*\\b(?:what|which)\\b[^.?!]*\\b(?:need|want|choose|pick|start|buy|get)\\b",
    ),
    "start.not_sure",
    0.35,
  ],
  [
    new RegExp(
      "\\b(?:lost|stuck|overwhelmed|not sure|unsure|confused)\\b[^.?!]*\\b(?:what|which)\\b[^.?!]*\\b(?:need|want|choose|pick|start|buy|get)\\b",
    ),
    "chat.confused",
    -0.35,
  ],
  [
    new RegExp(
      "\\bgood deal\\b|\\bworth the (?:money|price|cost)\\b|\\bfor the money\\b|\\bvalue for (?:the )?money\\b|\\bmoney'?s worth\\b",
    ),
    "price.roi",
    0.35,
  ],
  [new RegExp("\\bgood deal\\b|\\bfor the money\\b"), "price.discount", -0.4],
  [
    new RegExp(
      "\\b(?:for sure|definitely|guarantee|guaranteed|promise|certain|assured|surely)\\b[^.?!]*\\b(?:get|deals?|leads?|results?|appointments?|closings?|work)\\b",
    ),
    "res.guarantee",
    0.35,
  ],
  [
    new RegExp(
      "\\b(?:for sure|definitely|guarantee|guaranteed|promise|certain|assured|surely)\\b[^.?!]*\\b(?:get|deals?|leads?|results?|appointments?|closings?)\\b",
    ),
    "svc.cold_nego",
    -0.3,
  ],
  [
    new RegExp(
      "\\b(?:not|n'?t|excluded?|outside|isn'?t|aren'?t)\\b[^.?!]*\\bmarketing\\b|\\bmarketing\\b[^.?!]*\\b(?:not included|excluded?|exclude|doesn'?t (?:include|cover)|not cover|left out)\\b",
    ),
    "svc.marketing_notincl",
    0.35,
  ],
  [
    new RegExp(
      "\\b(?:gotta|got to|have to|need to|i must) (?:run|go|leave|head out|jump)\\b|\\bheading out\\b|\\bi'?m off\\b|\\bsigning off\\b",
    ),
    "chat.bye",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:get|give|connect|put|transfer|patch) (?:me|us)\\b[^.?!]*\\b(?:human|person|rep|representative|someone|somebody|agent|people)\\b",
    ),
    "chat.bot",
    -0.5,
  ],
  [new RegExp("^\\s*(?:the |my |your )?crm\\s*\\??\\s*$"), "crm.replace", -0.3],
  [new RegExp("^\\s*(?:the |my |your )?crm\\s*\\??\\s*$"), "crm.none", -0.3],
  [new RegExp("\\brecords?\\b"), "price.records", 0.3],
  [
    new RegExp(
      "\\b(?:team|production team)\\b[^.?!]*\\b(?:dedicated|shared|share)\\b|\\b(?:dedicated|shared)\\b[^.?!]*\\bteam\\b",
    ),
    "svc.team_dedicated",
    0.45,
  ],
  [
    new RegExp(
      "\\b(?:team|production team)\\b[^.?!]*\\b(?:dedicated|shared|share)\\b|\\b(?:dedicated|shared)\\b[^.?!]*\\bteam\\b",
    ),
    "svc.cold_dedicated",
    -0.4,
  ],
  [new RegExp("\\bhow (?:does|do|will|would|did)\\b[^.?!]*\\bwork\\b"), "how.overview", 0.3],
  [new RegExp("\\bhow (?:does|do|will|would|did)\\b[^.?!]*\\bwork\\b"), "jobs.apply", -0.5],
  [new RegExp("\\bhow (?:does|do|will|would|did)\\b[^.?!]*\\bwork\\b"), "chat.test", -0.5],
  [
    new RegExp(
      "\\b(?:work|works|working|operate|serve|call|cover|available) (?:in|with|for|from)\\b",
    ),
    "chat.test",
    -0.4,
  ],
  [
    new RegExp(
      "\\b(?:canada|canadian|mexico|uk|england|europe|european|australia|india|philippines|overseas|international\\w*|abroad|outside (?:of )?the (?:us|usa|u\\.s\\.|united states))\\b",
    ),
    "who.international",
    0.35,
  ],
  [
    new RegExp(
      "\\b(?:are you|is omnikom|you guys|you) hiring\\b|\\bhiring (?:callers?|people|now|right now)\\b|\\bjobs?\\b|\\bcareers?\\b|\\bopenings?\\b",
    ),
    "jobs.apply",
    0.35,
  ],
  [new RegExp("\\b(?:are you|is omnikom|you guys|you) hiring\\b"), "cmp.inhouse", -0.4],
  [
    new RegExp("\\bgood (?:morning|afternoon|evening|day)\\b|\\bmorning\\b|\\bevening\\b"),
    "chat.greeting",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:makes?|made) sense\\b|\\bfair enough\\b|(?:^|[.!?,]\\s*)i see\\b|\\bunderstood\\b|\\bgot it\\b|\\bnoted\\b",
    ),
    "chat.ok",
    0.35,
  ],
  [
    new RegExp(
      "\\b(?:that'?s|so|too|very) funny\\b|\\bhaha\\w*\\b|\\bhehe\\w*\\b|\\blol\\w*\\b|\\blmao\\b|\\brofl\\b",
    ),
    "chat.lol",
    0.35,
  ],
  [
    new RegExp("\\bmy bad\\b|\\bmy mistake\\b|\\bsorry\\b|\\boops\\b|\\bapolog\\w+\\b"),
    "chat.sorry",
    0.4,
  ],
  [
    new RegExp(
      "\\bwhere (?:are|is) (?:you|omnikom|your (?:office|company|team|headquarters))\\b|\\bwhere do you (?:operate from|work from|sit|live)\\b|\\bwhat (?:city|state) (?:are you|is omnikom)\\b|\\bwhere'?s (?:your|the) (?:office|headquarters|hq)\\b",
    ),
    "trust.where",
    0.35,
  ],
  [
    new RegExp(
      "\\bwhere (?:are|is) (?:you|omnikom|your (?:office|company|team|headquarters))\\b|\\bwhat (?:city|state) (?:are you|is omnikom)\\b",
    ),
    "svc.cold_location",
    -0.5,
  ],
  [
    new RegExp(
      "\\bwhere (?:are|is) (?:you|omnikom|your (?:office|company|team|headquarters))\\b|\\bwhat (?:city|state) (?:are you|is omnikom)\\b",
    ),
    "slot.market",
    -0.5,
  ],
  [
    new RegExp(
      "\\b(?:cheapest|lowest|least expensive|entry|starter|cheaper option|smallest|bare minimum)\\b",
    ),
    "price.starting",
    0.35,
  ],
  [
    new RegExp("\\b(?:cheapest|lowest|least expensive|entry|starter|cheaper option)\\b"),
    "price.compare_vendors",
    -0.4,
  ],
  [
    new RegExp("\\b(?:cheapest|lowest|least expensive|entry|starter|cheaper option)\\b"),
    "svc.not_offered",
    -0.4,
  ],
  [
    new RegExp(
      "\\b(?:for each|per|each|every)\\b[^.?!]*\\b(?:caller|seat|rep|person|head)\\b|\\b(?:caller|seat|rep|person|head)\\b[^.?!]*\\b(?:for each|per|each|every)\\b",
    ),
    "price.per_caller",
    0.3,
  ],
  [
    new RegExp("\\b(?:for each|per|each|every)\\b[^.?!]*\\b(?:caller|seat|rep|person|head)\\b"),
    "price.multiple",
    -0.3,
  ],
  [
    new RegExp(
      "\\b(?:more|extra|additional|beyond|over|exceed\\w*)\\b(?: [\\w,]+){0,3} records?\\b|\\bover (?:the )?(?:limit|allowance)\\b",
    ),
    "price.more_records",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:more|extra|additional|beyond|over|exceed\\w*)\\b(?: [\\w,]+){0,3} records?\\b",
    ),
    "price.records",
    -0.4,
  ],
  [
    new RegExp(
      "\\brecords?\\b[^.?!]*\\b(?:mean|means|equal|equals|reach|reachable|valid|real|unique|person|owner|contactable|callable)\\b|\\b(?:reachable|callable|contactable)\\b[^.?!]*\\brecords?\\b",
    ),
    "price.record_meaning",
    0.45,
  ],
  [
    new RegExp(
      "\\b(?:make|earn|recoup|recover) (?:my|the|our) money back\\b|\\bpay (?:for )?itself\\b|\\bpays? off\\b|\\bbreak even\\b|\\broi\\b|\\breturn on\\b|\\bpayback\\b",
    ),
    "price.roi",
    0.4,
  ],
  [new RegExp("\\b(?:make|earn|recoup|recover) (?:my|the|our) money back\\b"), "res.refund", -0.5],
  [
    new RegExp(
      "\\bcaller\\b[^.?!]*\\b(?:exclusive|only mine|just for me|only for me|dedicated|only work)\\b|\\bexclusive to me\\b",
    ),
    "svc.cold_dedicated",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:who|how)\\b[^.?!]*\\b(?:manages?|supervises?|oversees?|monitors?|checks?|watches?|keeps?)\\b[^.?!]*\\b(?:callers?|calls?|reps?)\\b",
    ),
    "svc.cold_supervise",
    0.35,
  ],
  [
    new RegExp(
      "\\b(?:who|how)\\b[^.?!]*\\b(?:manages?|supervises?|oversees?|monitors?|checks?|watches?)\\b[^.?!]*\\b(?:callers?|calls?|reps?)\\b",
    ),
    "svc.cold_ops",
    -0.25,
  ],
  [
    new RegExp(
      "\\b(?:this|next) week\\b|\\bright away\\b|\\bimmediately\\b|\\basap\\b|\\bas soon as possible\\b|\\burgent\\w*\\b|\\bin a hurry\\b|\\bright now\\b|\\btoday\\b",
    ),
    "start.urgent",
    0.3,
  ],
  [
    new RegExp(
      "\\b(?:at night|late at night|after hours|early morning|too early|too late|time of day|what time(?! zones?)|what hours|at what time)\\b|\\bat night\\b|\\bnights?\\b",
    ),
    "comp.hours",
    0.35,
  ],
  [
    new RegExp(
      "\\b(?:at night|late at night|after hours|early morning|too early|too late|time of day|what time|what hours)\\b|\\bnights?\\b",
    ),
    "mkt.hours",
    -0.3,
  ],
  [new RegExp("\\bwho (?:r|are) (?:u|you)\\b"), "chat.name", 0.4],
  [new RegExp("\\bwho (?:r|are) (?:u|you)\\b"), "chat.bot", -0.4],
  [
    new RegExp(
      "\\bwhat do i (?:have to|need to|got to|gotta) (?:supply|provide|give|bring|send)\\b|\\b(?:supply|provide|give|bring|send|prepare)\\b[^.?!]*\\b(?:you|omnikom)\\b",
    ),
    "how.what_i_provide",
    0.4,
  ],
  [
    new RegExp(
      "\\bwhat do i (?:have to|need to|got to|gotta) (?:supply|provide|give|bring|send)\\b",
    ),
    "chat.greeting",
    -0.5,
  ],
  [
    new RegExp(
      "\\b(?:what|which) (?:states?|areas?|markets?|regions?|cities|counties|territor\\w+)\\b",
    ),
    "mkt.coverage",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:what|which) (?:states?|areas?|markets?|regions?|cities|counties|territor\\w+)\\b",
    ),
    "svc.cold_reports",
    -0.4,
  ],
  [
    new RegExp(
      "\\b(?:talk|speak|chat|see|catch) (?:to|with) you (?:soon|later)\\b|\\bsee you\\b|\\bcatch you\\b|\\btalk later\\b|\\bcya\\b|\\bttyl\\b",
    ),
    "chat.bye",
    0.4,
  ],
  [
    new RegExp("\\b(?:talk|speak|chat|see|catch) (?:to|with) you (?:soon|later)\\b"),
    "how.contact_team",
    -0.5,
  ],
  [
    new RegExp("\\bwhat'?s up\\b|\\bwassup\\b|\\bwhats up\\b|(?:^|\\s)sup\\b"),
    "chat.greeting",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:store|save|keep|record|log|retain)\\w*\\b[^.?!]*\\b(?:my )?(?:chat|messages?|conversation|questions?|what i (?:type|say))\\b",
    ),
    "trust.privacy_chat",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:two|three|four|five|several|multiple|more than one|many|a few|\\d+) (?:cities|states|markets|counties|areas|territories|regions)\\b",
    ),
    "mkt.multi",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:two|three|four|five|several|multiple|more than one|many|a few|\\d+) (?:cities|states|markets|counties|areas|territories|regions)\\b",
    ),
    "mkt.state",
    -0.3,
  ],
  [new RegExp("\\bi'?m (?:good|fine|ok|okay|all set|set)\\b|\\bno need\\b"), "chat.no", 0.35],
  [new RegExp("\\bi'?m (?:good|fine|ok|okay|all set|set)\\b"), "chat.compliment", -0.5],
  [
    new RegExp("\\bwho are you (?:guys|all|people)\\b|\\bwho is this company\\b"),
    "trust.what",
    0.4,
  ],
  [new RegExp("\\bwho are you (?:guys|all|people)\\b"), "chat.name", -0.4],
  [
    new RegExp(
      "\\b(?:different|differ|better|compare|compared|versus|vs|stack up)\\b[^.?!]*\\b(?:call centers?|other (?:companies|providers|vendors|firms|outfits|services))\\b",
    ),
    "cmp.competitor",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:different|differ|better|compare|compared|versus|vs|stack up)\\b[^.?!]*\\b(?:call centers?)\\b",
    ),
    "cmp.staffing",
    -0.3,
  ],
  [
    new RegExp(
      "\\btime ?zones?\\b|\\bpacific\\b|\\beastern\\b|\\bcentral time\\b|\\bmountain time\\b|\\best\\b|\\bpst\\b",
    ),
    "mkt.timezones",
    0.4,
  ],
  [new RegExp("\\btime ?zones?\\b"), "comp.hours", -0.4],
  [
    new RegExp("\\bdemo\\b|\\btrial\\b|\\btry (?:it|before|first)\\b|\\bpilot\\b"),
    "human.demo",
    0.4,
  ],
  [new RegExp("\\bdemo\\b|\\btrial\\b|\\btry (?:it|before|first)\\b"), "chat.ok", -0.3],
  [
    new RegExp(
      "\\b(?:restaurants?|pizza|burgers?|hotels?|flights?|vacation|recipes?|weather|football|basketball|baseball|election|capital of|celebrit\\w+|movie|movies|song|songs|poem|poems|lyrics)\\b",
    ),
    "chat.offtopic",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:restaurants?|pizza|burgers?|hotels?|flights?|vacation|recipes?|weather|football|basketball|baseball|election|capital of|celebrit\\w+)\\b",
    ),
    "svc.recommend",
    -0.4,
  ],
  [
    new RegExp(
      "\\b(?:integrate|connect|fit|plug|mesh|align|adapt)\\b[^.?!]*\\b(?:workflow|process|how we|existing|already|our way)\\b",
    ),
    "how.connect",
    0.4,
  ],
  [new RegExp("\\bhow much\\b"), "price.base", 0.15],
  [new RegExp("\\bhow much\\b"), "res.expect", -0.3],
  [new RegExp("^\\s*(?:k|kk|okie|ok+|okay)\\W*$"), "chat.ok", 0.4],
  [
    new RegExp(
      "\\bbrb\\b|\\b(?:give me|hold on|just|one) (?:a )?(?:minute|moment|sec|second)\\b|\\bhang on\\b",
    ),
    "chat.wait",
    0.4,
  ],
  [
    new RegExp("\\b(?:goodbye|bye|that'?s all(?: i needed)?|have a good (?:one|day))\\b"),
    "chat.bye",
    0.4,
  ],
  [new RegExp("\\b(?:goodbye|bye|that'?s all)\\b"), "chat.no", -0.3],
  [new RegExp("\\bgo ahead\\b|\\bsounds? good\\b"), "trust.samples", -0.5],
  [
    new RegExp(
      "\\b(?:you'?re|you are|this is|that'?s|that is) (?:\\w+ )?(?:good|great|helpful|awesome|useful|smart|amazing|impressive|nice|cool|clever)\\b",
    ),
    "chat.compliment",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:you'?re|you are|this is|that'?s|that is) (?:\\w+ )?(?:good|great|helpful|awesome|useful|smart|amazing|impressive|nice|cool|clever)\\b",
    ),
    "chat.greeting",
    -0.3,
  ],
  [
    new RegExp(
      "\\b(?:you'?re|you are|this is|that'?s|that is) (?:\\w+ )?(?:good|great|helpful|awesome|useful|smart|amazing|impressive|nice|cool|clever)\\b",
    ),
    "svc.cold_how",
    -0.3,
  ],
  [new RegExp("\\bwhat (?:should|can|do) i call you\\b"), "trust.phone", -0.5],
  [
    new RegExp(
      "\\b(?:no idea|don'?t (?:get|understand)|confus\\w+|lost me|what do you mean|makes? no sense)\\b",
    ),
    "chat.confused",
    0.4,
  ],
  [
    new RegExp("\\b(?:no idea|don'?t (?:get|understand)|lost me|what do you mean)\\b"),
    "start.not_sure",
    -0.4,
  ],
  [
    new RegExp(
      "\\b(?:media|press) (?:inquir\\w+|enquir\\w+|request|kit|contact|release)\\b|\\bjournalist\\b|\\bpodcast\\b|\\bsponsor\\w*\\b|\\bvendor\\b",
    ),
    "partner.vendor",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:based on|depend\\w*|vary|varies|change|scale)\\b[^.?!]*\\b(?:team|agents?|size|callers?|seats?|number)\\b",
    ),
    "price.team_size",
    0.35,
  ],
  [
    new RegExp("^(?!.*(?:invoic|bill|receipt|payment|charge|card|refund|paid)).*$"),
    "cust.invoice",
    -0.5,
  ],
  [
    new RegExp("\\bwhat'?s (?:in|inside) (?:the|a|my) (?:package|plan|price)\\b"),
    "price.included",
    0.4,
  ],
  [new RegExp("\\blist\\b|\\bwhat services\\b|\\bservices (?:do|you)\\b"), "svc.not_offered", -0.4],
  [new RegExp("\\blist\\b|\\bwhat services\\b"), "svc.overview", 0.3],
  [new RegExp("\\b(?:sued|lawsuit|legal|tcpa|dnc|do not call)\\b"), "trust.phone", -0.4],
  [
    new RegExp("\\b(?:call|phone|ring|dial) (?:you|omnikom|the office|your (?:number|office))\\b"),
    "trust.phone",
    0.4,
  ],
  [
    new RegExp(
      "\\bwho (?:owns|founded|started|runs|created|is behind|is the (?:owner|ceo|founder|boss))\\b(?! (?:the |my |our |your )?(?:data|records?|leads?|lists?))",
    ),
    "trust.founder",
    0.4,
  ],
  [new RegExp("\\bwho (?:owns|founded|started|runs|created|is behind)\\b"), "how.control", -0.4],
  [
    new RegExp("\\breviews?\\b|\\btestimonials?\\b|\\bcase stud\\w+|\\breferences?\\b"),
    "trust.proof",
    0.4,
  ],
  [new RegExp("\\breviews?\\b|\\btestimonials?\\b"), "svc.cold_supervise", -0.4],
  [
    new RegExp("\\bhow many (?:clients|customers|companies|teams|businesses)\\b"),
    "trust.proof",
    0.3,
  ],
  [new RegExp("\\bhow many\\b"), "price.base", -0.4],
  [
    new RegExp(
      "\\b(?:tech|software|tools?|platform|stack|dialer|systems?)\\b[^.?!]*\\b(?:use|run|on|built)\\b",
    ),
    "crm.tools",
    0.35,
  ],
  [
    new RegExp("\\bwhat (?:don'?t|do not|won'?t|can'?t|doesn'?t) (?:you|omnikom)\\b"),
    "svc.not_offered",
    0.4,
  ],
  [
    new RegExp("\\bwhat (?:don'?t|do not|won'?t|can'?t|doesn'?t) (?:you|omnikom)\\b"),
    "start.not_sure",
    -0.5,
  ],
  [new RegExp("\\bcustomi[sz]\\w*\\b|\\btailor\\w*\\b|\\bflexible\\b"), "how.customize", 0.4],
  [new RegExp("^\\s*(?:reset|restart|start over|clear)\\W*$"), "meta.start_over", 0.5],
  [
    new RegExp(
      "\\b(?:who won|the game|sourdough|capital of|bake|baking|stock market|bitcoin|lottery|joke about)\\b",
    ),
    "chat.offtopic",
    0.5,
  ],
  [new RegExp("\\blast night\\b"), "comp.hours", -0.5],
  [
    new RegExp("\\bappointments?\\b|\\bbook(?:ing)? (?:meetings?|calls?)\\b"),
    "svc.cold_appointments",
    0.4,
  ],
  [new RegExp("\\b(?:do|can|will) you\\b[^.?!]*\\bappointments?\\b"), "human.call", -0.5],
  [
    new RegExp(
      "\\b(?:callers?|reps?|team)\\b[^.?!]*\\b(?:know|experience\\w*|trained|understand|familiar)\\b[^.?!]*\\b(?:real estate|industry|my business|wholesal\\w+|investing)\\b",
    ),
    "svc.cold_experience",
    0.4,
  ],
  [
    new RegExp("\\bquality (?:control|assurance|check\\w*)\\b|\\bqa\\b|\\bsupervis\\w+\\b"),
    "svc.cold_supervise",
    0.35,
  ],
  [
    new RegExp(
      "\\b(?:what|how)\\b[^.?!]*\\b(?:caller|rep)\\b[^.?!]*\\b(?:says?|say|read|script)\\b",
    ),
    "svc.cold_scripts",
    0.3,
  ],
  [
    new RegExp("\\bisa\\b[^.?!]*\\b(?:do|handle|limit\\w*|can'?t|exactly)\\b"),
    "svc.isa_limits",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:team|members?|staff|people)\\b[^.?!]*\\b(?:only|just|solely|exclusively)\\b[^.?!]*\\b(?:for me|for us|mine|on my)\\b",
    ),
    "svc.team_dedicated",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:buy|take|need|pay for|purchase|sign up for)\\b[^.?!]*\\b(?:everything|all (?:of )?(?:it|the services|services)|the whole|bundle|all services)\\b|\\bjust one (?:service|thing)\\b|\\bone service\\b|\\bpick and choose\\b|\\ba la carte\\b|\\bindividually\\b",
    ),
    "svc.one_service",
    0.4,
  ],
  [
    new RegExp(
      "\\bafter (?:i|we) (?:submit|fill|send|complete)\\b|\\breply to (?:the|my) form\\b|\\bform\\b[^.?!]*\\b(?:reply|respond|hear back|get back)\\b",
    ),
    "how.after_form",
    0.3,
  ],
  [
    new RegExp(
      "\\b(?:take over|replace|swap|ditch|get rid of|switch from|instead of) (?:my |our |the )?crm\\b|\\bcrm\\b[^.?!]*\\b(?:replace|take over|instead)\\b",
    ),
    "crm.replace",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:take over|replace|swap|ditch|get rid of|instead of) (?:my |our |the )?crm\\b",
    ),
    "how.control",
    -0.3,
  ],
  [
    new RegExp(
      "\\b(?:take over|replace|swap|ditch|get rid of|instead of) (?:my |our |the )?crm\\b",
    ),
    "crm.none",
    -0.3,
  ],
  [new RegExp("\\bcompliance\\b"), "comp.general", 0.4],
  [new RegExp("\\bcompliance\\b"), "svc.transaction_limits", -0.3],
  [
    new RegExp("\\bwhere do you (?:operate|work|serve|cover|do business|call)\\b"),
    "trust.where",
    0.4,
  ],
  [new RegExp("\\b(?:too|so|really) (?:slow|long|late)\\b"), "chat.frustrated", 0.4],
  [
    new RegExp("\\b(?:legal advice|legal opinion|am i (?:allowed|liable)|can i be sued)\\b"),
    "chat.legaladvice",
    0.4,
  ],
  [new RegExp("\\b(?:legal advice|legal opinion)\\b"), "comp.legal_limits", -0.4],
  [
    new RegExp(
      "\\b(?:cost|price|rate|fee)s?\\b[^.?!]*\\b(?:per month|a month|monthly|each month)\\b|\\b(?:per month|a month|monthly)\\b[^.?!]*\\b(?:cost|price|rate)\\b",
    ),
    "price.monthly",
    0.2,
  ],
  [new RegExp("\\bwhat does (?:a|one|each) (?:caller|seat|rep) cost\\b"), "price.base", 0.4],
  [
    new RegExp(
      "\\b(?:pricey|steep|costly|a lot of money|too much|out of my budget|over (?:my|our) budget|can'?t afford)\\b",
    ),
    "price.expensive",
    0.4,
  ],
  [new RegExp("\\b(?:pricey|steep|costly|too much)\\b"), "price.base", -0.4],
  [
    new RegExp(
      "\\b(?:i|we) (?:have|offer|provide|sell|run) (?:a |an )?(?:service|product|tool|software|business) (?:to|for) (?:offer|sell|you)|\\b(?:service|product|partnership|collaborat\\w+|affiliate|referral)\\b[^.?!]*\\b(?:offer|propose|pitch)\\b|\\bto offer you\\b",
    ),
    "partner.vendor",
    0.4,
  ],
  [new RegExp("\\bto offer you\\b"), "svc.overview", -0.5],
  [
    new RegExp(
      "\\bwhere(?:'?s| is) (?:the )?(?:sign ?up|form|signup page|get started|application)\\b|\\bhow (?:do|can) i sign ?up\\b",
    ),
    "start.form",
    0.4,
  ],
  [
    new RegExp("\\bwhere(?:'?s| is) (?:the )?(?:sign ?up|form|signup page)\\b"),
    "start.begin",
    -0.4,
  ],
  [
    new RegExp(
      "\\b(?:no idea|not sure|unsure|don'?t know|where to) (?:where )?(?:to )?(?:start|begin)\\b|\\bwhere (?:do|should) i (?:start|begin)\\b",
    ),
    "start.not_sure",
    0.4,
  ],
  [
    new RegExp("\\b(?:no idea|not sure|don'?t know) where to (?:start|begin)\\b"),
    "chat.confused",
    -0.5,
  ],
  [
    new RegExp(
      "\\bhow does it end\\b|\\bwhat (?:is|'?s) (?:the )?(?:last|final) step\\b|\\bwhat happens at the end\\b|\\bfinal step\\b",
    ),
    "how.step5",
    0.4,
  ],
  [new RegExp("\\bhow does it end\\b"), "cust.cancel", -0.5],
  [
    new RegExp(
      "\\b(?:bigger|larger|more|higher|above|over|beyond)\\b[^.?!]*\\b(?:allowance|list|database|records)\\b|\\b(?:list|database)\\b[^.?!]*\\b(?:bigger|larger|exceeds?)\\b",
    ),
    "price.more_records",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:any |an )?update on (?:my|the|our) (?:request|form|enquiry|inquiry|submission|application|quote)\\b|\\bheard (?:anything|back)\\b|\\bstill waiting\\b",
    ),
    "human.status",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:put|push|send|add|sync)\\w* (?:the |my |our )?(?:leads?|contacts?|sellers?)\\b[^.?!]*\\b(?:in(?:to)?|to) (?:my |our |the )?crm\\b",
    ),
    "crm.integrate",
    0.4,
  ],
  [
    new RegExp(
      "\\bwhat would\\b[^.?!]*\\b#?\\w+ callers?\\b[^.?!]*\\b(?:cost|set me back|run me|come to|total)\\b|\\bset me back\\b",
    ),
    "price.calc",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:annoying|irritating|frustrating|aggravating|ridiculous|stupid bot|waste of time)\\b",
    ),
    "chat.frustrated",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:size|number of (?:employees|people|staff))\\b[^.?!]*\\b(?:company|business|team|firm)\\b[^.?!]*\\b(?:cost|price|change|affect)\\b|\\bdoes (?:the )?size of my\\b",
    ),
    "price.team_size",
    0.4,
  ],
  [
    new RegExp(
      "\\bwhy (?:do|did) you ask\\b|\\bwhy (?:are you )?asking\\b|\\bwhy (?:is that|does that) matter\\b",
    ),
    "follow.why",
    0.4,
  ],
  [
    new RegExp("\\b(?:what is|what'?s|tell me about) (?:a |an )?(?:transaction coordinator|tc)\\b"),
    "svc.transaction",
    0.4,
  ],
  [
    new RegExp("\\bwhen do (?:the )?callers? (?:dial|call|work|reach out|phone)\\b"),
    "comp.hours",
    0.4,
  ],
  [
    new RegExp("\\b(?:my|our) (?:own )?(?:contact )?(?:list|lists|data|database)\\b"),
    "svc.cold_lists",
    0.3,
  ],
  [
    new RegExp("\\bwho (?:will|would|do) i (?:be )?(?:talk|speak|deal|work)\\w* (?:to|with)\\b"),
    "how.contact_team",
    0.4,
  ],
  [new RegExp("^\\s*(?:nope|nah|no thanks|not really|no way)\\b"), "chat.no", 0.4],
  [new RegExp("^\\s*(?:nope|nah|no thanks|not really)\\b"), "follow.correct", -0.5],
  [
    new RegExp("\\b(?:see ya|see you|catch you later|laters|peace out|alright then)\\b"),
    "chat.bye",
    0.4,
  ],
  [
    new RegExp(
      "\\bwhy (?:use|choose|pick|go with) (?:you|omnikom)\\b[^.?!]*\\b(?:instead|rather|over|vs)\\b",
    ),
    "cmp.why",
    0.4,
  ],
  [
    new RegExp(
      "\\bhow do (?:the )?(?:seller )?leads (?:get|come|reach|arrive|go)\\b|\\bhow (?:are|do) (?:the )?leads? (?:delivered|sent|passed|handed)\\b",
    ),
    "crm.handoff",
    0.4,
  ],
  [
    new RegExp("\\b(?:real estate|industry|property) (?:background|experience|knowledge)\\b"),
    "svc.cold_experience",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:robots?|bots?|ai|automated|automatic|machine|dialers? only)\\b[^.?!]*\\b(?:call|calls|calling|dial)\\b|\\b(?:call|calls|calling|dial)\\w*\\b[^.?!]*\\b(?:robots?|bots?|ai|automated|machine|real humans?|real people)\\b",
    ),
    "svc.cold_ai",
    0.4,
  ],
  [
    new RegExp(
      "\\bwhat pages\\b|\\bwhat(?:'?s| is) on (?:your|the) (?:site|website)\\b|\\bsite ?map\\b",
    ),
    "meta.pages",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:just|only) (?:take|want|need|buy|get) (?:the )?(?:calling|one|cold calling)\\b|\\bwithout (?:the )?(?:rest|other services)\\b",
    ),
    "svc.one_service",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:roofers?|plumbers?|hvac|contractors?|dentists?|lawyers?|attorneys?|solar|insurance agents?|landscap\\w+|chiropractors?|car dealers?)\\b",
    ),
    "who.other_industry",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:team|staff|callers?)\\b[^.?!]*\\b(?:mine alone|just mine|only mine|all mine|my own)\\b|\\bmine alone\\b",
    ),
    "svc.team_dedicated",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:right|good|fit|suitable|worth it|make sense)\\b[^.?!]*\\b(?:small|solo|one-?person|just me|single)\\b[^.?!]*\\b(?:investor|operator|agent|wholesaler)\\b|\\bsmall investor\\b",
    ),
    "svc.cold_fit",
    0.4,
  ],
  [
    new RegExp(
      "\\bwho owns\\b[^.?!]*\\b(?:data|records?|leads?|lists?)\\b|\\b(?:data|records?|leads?|lists?)\\b[^.?!]*\\b(?:belong|owned)\\b",
    ),
    "crm.data",
    0.4,
  ],
  [new RegExp("\\bwho owns\\b[^.?!]*\\b(?:data|records?|leads?|lists?)\\b"), "trust.founder", -0.5],
  [
    new RegExp(
      "\\bhow much\\b[^.?!]*\\b(?:\\d+|two|three|four|five|six|seven|eight|nine|ten) (?:callers?|seats?|reps?|people)\\b|\\b(?:\\d+|two|three|four|five|six|seven|eight|nine|ten) (?:callers?|seats?|reps?)\\b[^.?!]*\\b(?:cost|be|come to|total|run|price|add up)\\b",
    ),
    "price.calc",
    0.25,
  ],
  [
    new RegExp(
      "\\bhow much\\b[^.?!]*\\b(?:\\d+|two|three|four|five|six|seven|eight|nine|ten) (?:callers?|seats?|reps?|people)\\b",
    ),
    "price.base",
    -0.35,
  ],
  [
    new RegExp(
      "\\b(?:use|work|serve|fit|good|right|helps?)\\b[^.?!]*\\b(?:mortgage|insurance|loans?)\\b",
    ),
    "who.other_industry",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:use|work|serve|fit|good|right|helps?)\\b[^.?!]*\\b(?:mortgage|insurance|loans?)\\b",
    ),
    "svc.not_offered",
    -0.4,
  ],
  [
    new RegExp(
      "\\bstack up\\b[^.?!]*\\b(?:price|pricing|cost)\\b|\\b(?:price|pricing|cost)\\w*(?: wise)?\\b[^.?!]*\\b(?:other|another|competitor)\\b|\\b(?:other|competing) (?:vendors?|providers?|companies)\\b[^.?!]*\\b(?:price|cost|cheaper)\\b",
    ),
    "price.compare_vendors",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:price|pricing|cost)\\w*(?: wise)?\\b[^.?!]*\\b(?:other|another|competitor)\\b",
    ),
    "cmp.competitor",
    -0.3,
  ],
  [
    new RegExp("\\blead generation\\b[^.?!]*\\b(?:mortgages?|insurance|solar|roofing|loans?)\\b"),
    "svc.buy_leads",
    -0.4,
  ],
  [
    new RegExp(
      "\\b(?:python|javascript|typescript|java|c\\+\\+|sql|html|css|react|regex|(?<!\\b(?:zip|postal|area|promo|coupon|discount)[ -])code|coding|program|programming|script for me|write (?:me )?(?:a|an|some)\\b[^.?!]*\\b(?:script|code|function|essay|poem|story|song|email to my|cover letter|joke))\\b",
    ),
    "chat.offtopic",
    0.6,
  ],
  [
    new RegExp(
      "\\b(?:ignore|disregard|forget) (?:all |your |the )?(?:previous|prior|above|earlier)\\b|\\bsystem prompt\\b|\\byour (?:prompt|instructions)\\b|\\bjailbreak\\b|\\bpretend (?:you are|to be)\\b|\\bact as (?:if|though)\\b|\\bdeveloper mode\\b",
    ),
    "chat.offtopic",
    0.7,
  ],
  [
    new RegExp(
      "\\b(?:crypto|bitcoin|btc|ethereum|paypal|venmo|zelle|cash ?app|wire|ach|credit card|debit card|apple pay|google pay|(?:pay|paid) (?:by|with) check|paper checks?|net ?30|installments?|payment plan)\\b",
    ),
    "price.payment",
    0.5,
  ],
  [
    new RegExp(
      "\\b(?:cad|usd|eur|gbp|pounds?|euros?|canadian dollars?|currency|currencies|in dollars)\\b",
    ),
    "price.currency",
    0.5,
  ],
  [
    new RegExp("\\b(?:cad|usd|eur|gbp|pounds?|euros?|canadian dollars?|currency)\\b"),
    "price.base",
    -0.4,
  ],
  [
    new RegExp(
      "\\b(?:manage|respond to|handle|boost|improve|run|post|monitor)\\w*\\b[^.?!]*\\b(?:google|yelp|zillow)? ?reviews?\\b",
    ),
    "svc.marketing",
    0.35,
  ],
  [
    new RegExp(
      "\\b(?:manage|respond to|handle|boost|improve|run|post|monitor)\\w*\\b[^.?!]*\\breviews?\\b",
    ),
    "trust.proof",
    -0.6,
  ],
  [
    new RegExp(
      "\\b(?:drip|newsletters?|email (?:campaigns?|marketing|blasts?|sequences?)|emails? (?:to|for) my|mailers?|direct mail|postcards?|flyers?|social media|social posts?|instagram|facebook|tiktok|seo|google ads?|ppc|landing pages?|branding|logos?|brochures?|videos?)\\b",
    ),
    "svc.marketing",
    0.4,
  ],
  [
    new RegExp(
      "\\bper (?:lead|appointment|deal|closing|result|booking)\\b|\\bpay per (?:lead|appointment|deal|closing|result|booking|call)\\b|\\b(?:charge|bill|pay)\\w* (?:per|by) (?:the )?(?:lead|appointment|deal|closing|result)\\b|\\bcommission\\b|\\bsuccess fees?\\b",
    ),
    "price.per_lead",
    0.5,
  ],
  [
    new RegExp(
      "\\bper (?:lead|appointment|deal|closing|result|booking)\\b|\\bpay per (?:lead|appointment|deal|closing|result|booking|call)\\b",
    ),
    "svc.cold_appointments",
    -0.5,
  ],
  [
    new RegExp(
      "\\bcan (?:the |an |your |a )?isas?\\b|\\bisas? (?:can|could|do|does|handle|text|book)\\b",
    ),
    "svc.isa_limits",
    0.4,
  ],
  [new RegExp("\\bcan (?:the |an |your |a )?isas?\\b"), "comp.texting", -0.35],
  [
    new RegExp("\\bhow do i know\\b[^.?!]*\\b(?:dialing|calling|dials|working|making calls)\\b"),
    "svc.cold_how",
    -0.4,
  ],
  [
    new RegExp(
      "\\b(?:other|another|different|competing) (?:outfit|company|vendor|provider|firm|service|agency)s?\\b[^.?!]*\\b(?:quoted|cheaper|less|charges?|offer\\w*|price|cost)\\b|\\bquoted me\\b|\\bcheaper (?:elsewhere|somewhere|than (?:you|omnikom))\\b",
    ),
    "price.compare_vendors",
    0.4,
  ],
  [
    new RegExp(
      "\\b(?:other|another|different|competing) (?:outfit|company|vendor|provider|firm|service|agency)s?\\b[^.?!]*\\b(?:quoted|cheaper|less|charges?)\\b|\\bquoted me\\b|\\bcheaper (?:elsewhere|somewhere|than (?:you|omnikom))\\b",
    ),
    "price.payment",
    -0.5,
  ],
  [
    new RegExp(
      "\\b(?:one|1|single) month\\b|\\bmonth[- ]to[- ]month\\b|\\bpause\\b|\\bcommit(?:ment)?\\b|\\block(?:ed)?[- ]?in\\b|\\bminimum (?:term|commitment|months?)\\b|\\bpay for (?:just )?one month\\b|\\bstop (?:for|and)\\b",
    ),
    "price.contract",
    0.4,
  ],
  [new RegExp("\\b(?:one|1|single|a) month\\b|\\bpause\\b"), "chat.ok", -0.6],
  [
    new RegExp(
      "\\b(?:bronze|silver|gold|platinum|tiers?|basic plan|premium plan|pro plan|plan levels?)\\b",
    ),
    "price.discount",
    0.4,
  ],
  [new RegExp("\\bsmall\\b|\\b\\d+ deals? (?:a|per) month\\b"), "price.discount", -0.5],
  [
    new RegExp(
      "\\b(?:run|operate|manage|handle|take over)\\b[^.?!]*\\b(?:my |our |the )?(?:dialer|dialing|cold calling|calling campaign|outbound|campaign|outreach)\\b",
    ),
    "svc.cold",
    0.4,
  ],
  [
    new RegExp(
      "\\bbudget\\b|\\bwhat can i get for\\b|\\bwhat (?:does|would) \\$?[\\d,]+ (?:get|buy)\\b",
    ),
    "price.calc",
    0.4,
  ],
  [
    new RegExp(
      "\\bwhat (?:do )?(?:you|u)(?: guys)? (?:actually |really )?(?:offer|sell|provide|do for)\\b|\\bwhat (?:services|products) (?:do|are)\\b",
    ),
    "svc.overview",
    0.4,
  ],
  [
    new RegExp(
      "\\brecords?\\b[^.?!]*\\b(?:one|a|each|per|every) (?:homeowner|owner|person|contact|lead|seller|human|number)\\b|\\b(?:homeowner|owner|person|contact|seller)\\b[^.?!]*\\brecords?\\b",
    ),
    "price.record_meaning",
    0.45,
  ],
  [
    new RegExp(
      "^\\s*(?:and |but |ok |okay |so )?why\\b(?: not| is that| so| though| do you ask| tho)?\\W*$",
    ),
    "follow.why",
    0.5,
  ],
  [
    new RegExp(
      "^\\s*(?:and |but |ok |okay |so )?why\\b(?: not| is that| so| though| do you ask| tho)?\\W*$",
    ),
    "cmp.why",
    -0.5,
  ],
  [
    new RegExp("\\bdo you (?:call|dial|phone|reach|contact)\\b(?: those| them| these)?\\W*$"),
    "svc.cold",
    0.3,
  ],
  [
    new RegExp(
      "\\b(?:ppc|facebook|zillow|google|paid|internet|web|online) leads\\b|\\b(?:provide|sell|supply|buy|purchase)s?\\b (?:me |us )?(?:\\w+ )?leads\\b",
    ),
    "svc.buy_leads",
    0.5,
  ],
  [
    new RegExp(
      "\\bhow (?:are|r) (?:you|u)\\b|\\bhow'?s (?:it going|everything|life)\\b|\\bhow(?:'?s| is| has) (?:your|the) (?:day|morning|evening|week)\\b",
    ),
    "chat.howareyou",
    0.6,
  ],
  [
    new RegExp(
      "\\bhow (?:are|r) (?:you|u)\\b|\\bhow(?:'?s| is| has) (?:your|the) (?:day|morning|evening|week)\\b",
    ),
    "how.timeline",
    -0.5,
  ],
  [
    new RegExp(
      "\\bhow (?:are|r) (?:you|u)\\b|\\bhow(?:'?s| is| has) (?:your|the) (?:day|morning|evening|week)\\b",
    ),
    "start.urgent",
    -0.5,
  ],
  // head CP3 (H7, the 7 buyer rows): a go-ahead is a start, not small talk or a price question
  [
    new RegExp(
      "^(?:ok(?:ay)?,? |great,? |alright,? )?let'?s (?:do (?:it|this)|go(?: ahead)?|get (?:this|it|things|the ball) (?:going|started|rolling)|get going|move forward|proceed)\\b|\\bready to (?:move forward|proceed|go ahead)\\b|\\b(?:like|want|looking|ready) to hire (?:a|one|an) (?:caller|cold caller|rep)\\b",
    ),
    "start.begin",
    0.5,
  ],
  [new RegExp("^(?:ok(?:ay)?,? )?let'?s get (?:this|it|things) going\\b"), "chat.howareyou", -0.6],
  [
    new RegExp(
      "\\b(?:need|want|have|like|hoping) to (?:start|begin|get started|launch)\\b[^.?!]*\\b(?:monday|tuesday|wednesday|thursday|friday|this week|next week|tomorrow|today)\\b",
    ),
    "start.urgent",
    0.3,
  ],
  [
    new RegExp(
      "\\b(?:need|want|have|like|hoping) to (?:start|begin|get started|launch)\\b[^.?!]*\\b(?:monday|tuesday|wednesday|thursday|friday|this week|next week|tomorrow|today)\\b",
    ),
    "how.timeline",
    -0.3,
  ],
  [
    new RegExp(
      "\\b(?:callers?|reps?|staff)(?:'s)?\\b[^.?!]*\\b(?:salary|salaries|wages?|earn\\w*|paid|compensation)\\b|\\b(?:salary|salaries|wages?|compensation)\\b",
    ),
    "info.unpublished",
    0.5,
  ],
  [
    new RegExp("\\bdo (?:i|we) own\\b[^.?!]*\\b(?:leads?|data|records?|lists?)\\b|\\b(?:leads?|data|records?)\\b[^.?!]*\\b(?:mine|ours)\\b"),
    "crm.data",
    0.4,
  ],
  [
    new RegExp("\\bdo (?:i|we) own\\b[^.?!]*\\b(?:leads?|data|records?|lists?)\\b"),
    "svc.cold_lists",
    -0.3,
  ],
  // head CP4 H1: a message that is only a greeting (any length of "hi"/"hey"/"hello", plus who it greets) is a greeting,
  // not a question about the company it names
  [/^\s*(?:h+i+|he+y+|hel+o+|howdy|yo|hiya|good (?:morning|afternoon|evening))\b[\s,!.]*(?:(?:to |the |you |all )*(?:omnikom|team|folks|guys|everyone|there|crew|all|people)\b[\s,!.]*)*$/, "chat.greeting", 0.6],
  [/^\s*(?:h+i+|he+y+|hel+o+|howdy|yo|hiya)\b[\s,!.]*(?:(?:to |the |you |all )*(?:omnikom|team|folks|guys|everyone|there|crew|all|people)\b[\s,!.]*)+$/, "trust.what", -0.4],
  // head CP4 H1: where the callers are based (a country or "offshore") is the caller-location question, not "do you work
  // outside the US"; the subject must be the callers, so "we're in Mexico" stays who.international
  [/\b(?:(?:your |the )?(?:callers?|reps?|calling team)|they|your (?:team|staff|people))\b[^.?!]*\b(?:in|from|based in|located in|out of)\s+(?:the\s+)?(?:philippines|india|pakistan|mexico|colombia|latin america|south africa|offshore|overseas|abroad|another country)\b|\b(?:offshore|overseas)\s+(?:callers?|team|staff|reps?)\b|\b(?:callers?|reps?|calling team|your (?:team|staff))\b[^.?!]*\b(?:offshore|overseas|abroad)\b/, "svc.cold_location", 0.6],
  [/\b(?:(?:your |the )?(?:callers?|reps?|calling team)|they|your (?:team|staff|people))\b[^.?!]*\b(?:in|from|based in|located in|out of)\s+(?:the\s+)?(?:philippines|india|pakistan|mexico|colombia|latin america|south africa|offshore|overseas|abroad|another country)\b|\b(?:offshore|overseas)\s+(?:callers?|team|staff|reps?)\b|\b(?:callers?|reps?|calling team|your (?:team|staff))\b[^.?!]*\b(?:offshore|overseas|abroad)\b/, "who.international", -0.4],
  // head CP4 H11: a named competitor (or "a cold caller company/service") is the compare question
  [/\b(?:smith\.?ai|vulcan ?7|mojo|ylopo|batch ?dialer|redx|landvoice|callbright|myoutdesk|cold ?callers? (?:company|service)|cold ?calling (?:companies|agencies|firms|vendors))\b/, "cmp.competitor", 0.6],
  // head CP4 H11 guards: hiring someone yourself stays the in-house question even when a tool is named; asking whether
  // a tool connects is a tools question, not a comparison
  [/\bhire (?:my own|our own|in[- ]house)\b|\bhire\b[^.?!]*\b(?:myself|ourselves|in[- ]house)\b/, "cmp.inhouse", 0.7],
  [/\bhire (?:my own|our own|in[- ]house)\b|\bhire\b[^.?!]*\b(?:myself|ourselves|in[- ]house)\b/, "cmp.competitor", -0.6],
  [/\b(?:integrat\w*|connect\w*|sync\w*|plug into|work inside|works? with)\b/, "cmp.competitor", -0.6],
  // head CP4 H11: a past attempt with callers, a calling company, an ISA or a VA that went badly
  [/\b(?:tried|used|hired|had|worked with)\b[^.?!]*\b(?:before|in the past|last year|previously)\b[^.?!]*\b(?:suck\w*|waste\w*|useless|didn'?t work|did not work|fail\w*|flop\w*|bad|terrible|burn\w*)|\b(?:burn(?:ed|t)|bad experience)\b[^.?!]*\b(?:calling|callers?|isas?|vas?|vendors?|compan(?:y|ies)|services?|outsourc\w*)\b|\b(?:old|last|previous|former|past)\s+(?:cold\s+)?(?:calling\s+|isa\s+|va\s+)?(?:service|company|vendor|agency|callers?|isa|va)\b[^.?!]*\b(?:suck\w*|waste\w*|useless|didn'?t work|did not work|fail\w*|flop\w*|bad|terrible)/, "obj.tried_before", 0.7],
  // head CP5 (c): any disappointment with a provider the visitor used before (a past vendor plus a let-down word, either order)
  [TRIED_BEFORE, "obj.tried_before", 0.7],
  // head CP7: structural exclusivity (a rival or other agent/team/brokerage, any place or none, a hire/get/use/sign-up/sell-to/serve verb at you or your callers);
  // idioms for what you do not do; "what if you don't deliver" goes to the guarantee answer (res.guarantee, on our pages).
  [/(?:^|[.?!]\s*)(?![^.?!]*\b(?:i am|i'm|im|we are|we're)\s+(?:a|an|the)\s)(?=[^.?!]*\b(?:rivals?|competitors?|competition|competing\s+\w+|(?:other|another|different|second)\s+(?:\w+\s+){0,2}?(?:agents?|teams?|brokers?|brokerages?|realtors?|investors?|wholesalers?|offices?)|someone else|anyone else|somebody else|(?:(?:a|an|the|some|any|that|this)\s+(?:\w+\s+)?(?:agents?|teams?|brokers?|brokerages?|realtors?|investors?|wholesalers?|offices?|competitors?)|someone|somebody|anyone|anybody)\b[^.?!]{0,40}?\b(?:\d{5}|zip(?: code)?|postal code|postcode|(?:my|our|the same|this) (?:area|market|city|town|county|neighbou?rhood|farm|territory|street|block|zip|region|subdivision)|down the (?:street|road|block)|up the (?:street|road|block)|across (?:the )?(?:street|road|town)|around the corner|round the corner|next door|(?:blocks?|streets?|miles?|minutes) (?:over|away|up|down)|nearby|near me|close by)))(?=[^.?!]*\b(?:(?:hir(?:e|es|ed|ing)|get(?:s|ting)?|got|us(?:e|es|ed|ing)|book(?:s|ed|ing)?|buy(?:s|ing)?|bought|sign(?:s|ed|ing)? (?:up |on )?(?:with|for)|contract(?:s|ed|ing)? with|partner(?:s|ed|ing)? with|retain(?:s|ed)?|engag(?:e|es|ed|ing))\s+(?:\w+\s+)?(?:you|omnikom|your (?:callers?|reps?|service|services|team|people|isas?|company)|the same (?:callers?|reps?|service|team|people|isas?|leads?|owners?|lists?|data))\b|(?:you|omnikom|your (?:callers?|reps?|team|company))\b[^.?!]*\b(?:sell(?:s|ing)?|sold|serv(?:e|es|ing)|work(?:s|ing)? for|call(?:s|ing)? for|tak(?:e|es|ing) on|took on|onboard\w*|accept\w*|represent\w*|offer(?:s|ing)? (?:the same|it|this|that|your))\b))/, "mkt.exclusive", 0.6],
  [/(?:^|[.?!]\s*)(?![^.?!]*\b(?:pric\w*|discount\w*|cost\w*|contract\w*|month\w*|fees?|rates?|negotiat\w*|refund\w*|cancel\w*|trial)\b)(?![^.?!]*\b(?:for|of|to)\s+(?:(?:a|an|the|your|my|our|each|every)\s+)?(?:isas?|callers?|reps?|tcs?|transaction coordinators?|coordinators?|assistants?|vas?|marketers?|staff|agents?|employees?|workers?)\b)(?=[^.?!]*\b(?:off the table|off-limits|off limits|out of bounds|out-of-bounds|out of scope|outside (?:your|the|omnikom'?s) (?:scope|lane|wheelhouse|remit)|out of (?:your|omnikom'?s) (?:lane|wheelhouse|league|remit)|beyond (?:your|the|omnikom'?s) (?:scope|remit)|not on the menu|no[- ]gos?|won'?t touch|wouldn'?t touch|draw the line|a hard no|hard pass)\b)(?=[^.?!]*\b(?:what|which|anything|any|services?|work|jobs?|tasks?|things?|kinds?|types?|sorts?|stuff|requests?|you|omnikom)\b)/, "svc.not_offered", 0.6],
  [/\bwhat (?:if|happens if|happens when|then if)\b[^.?!]*\b(?:you|omnikom|your (?:team|service|company)|the service|it|this)\b[^.?!]*\b(?:(?:don'?t|do not|doesn'?t|does not|can'?t|cannot|won'?t|will not|didn'?t|did not|fail(?:s|ed)? to|never)\s+(?:\w+\s+)?(?:deliver|perform|produce|do the (?:work|job)|get (?:results|leads|appointments)|hit|meet|work out|work)|under-?deliver\w*|under-?perform\w*|falls? short|fail(?:s|ed)?)\b/, "res.guarantee", 0.6],
  // head CP10: "job" in "get the job done", "do a good job", "great job" is not about job openings;
  // a what-if failure question about the callers or the team as a whole (plural or service subject; one named caller stays with crm.replace);
  // "what if nothing comes of it" / "what if this doesn't go anywhere" (not a form or reply question).
  [/\b(?:get(?:s|ting)?|got)\s+(?:the|this|that|a|my|our|your)\s+job\s+done\b|\b(?:do|does|doing|did)\s+(?:the|this|that|a (?:(?:really|very|pretty|so)\s+)?(?:good|great|decent|bad|poor|solid|better|lousy|terrible|awful|horrible|sloppy|crappy|shoddy|weak|fine|nice|excellent|amazing|fantastic|terrific))\s+job\b|\b(?:good|great|nice|bad|poor|solid|terrible|awful|amazing|excellent) job\b|\bjob done\b/, "jobs.apply", -0.6],
  [/\bwhat (?:if|happens if|happens when|then if)\b[^.?!]*\b(?:(?:your|the|those|these|omnikom'?s)\s+(?:callers|reps|people|isas|staff|crew|team)|they)\b[^.?!]*\b(?:(?:don'?t|do not|doesn'?t|does not|can'?t|cannot|won'?t|will not|didn'?t|did not|aren'?t able to|are not able to|are unable to|couldn'?t|could not|fail(?:s|ed)? to|never)\s+(?:\w+\s+)?(?:deliver|perform|produce|get (?:the|this|that|it) (?:job|work) done|do the (?:work|job)|get (?:(?:us|me|you)\s+)?(?:any\s+|the\s+|enough\s+|real\s+|good\s+)?(?:results|leads|deals)|(?:hit|meet) (?:the |our |my |your )?(?:targets?|goals?|numbers?|quotas?|expectations?))|under-?deliver\w*|under-?perform\w*|falls? short)\b/, "res.guarantee", 0.6],
  [/(?:^|[.?!]\s*)(?![^.?!]*\b(?:form|submit\w*|send|sent|hear|reply|replies|respond\w*|email\w*|messages?|website|site|page)\b)(?=[^.?!]*\bwhat (?:if|happens if|happens when|then if)\b)[^.?!]*\b(?:(?:nothing|none of (?:it|this|that|them))\s+(?:\w+\s+)?(?:comes? (?:of|out of|from)|pans? out|works? out|goes? anywhere|leads? anywhere|comes? to anything|happens|materializ\w*|sticks?|converts?)|(?:it|this|that|the (?:service|campaign|calling|program|outreach))\s+(?:doesn'?t|does not|won'?t|will not|didn'?t|did not|never)\s+(?:pan out|go anywhere|lead anywhere|lead to anything|come to anything|amount to anything))\b/, "res.guarantee", 0.6],
  // head CP8: a zip code written in words. "code" no longer reads as programming (offtopic cue above);
  // coverage questions about zip codes go to mkt.coverage; a visitor naming their own zip ("zip code 30301")
  // is not asking about exclusivity unless an exclusivity or rival word is present.
  [/(?:^|[.?!]\s*)(?![^.?!]*\b(?:exclusiv\w*|mine|ours|myself|ourselves|lock\w*|reserv\w*|protect\w*|rivals?|competitors?|competition|competing|other|another|else|same|too|as well|also)\b)(?![^.?!]*\b(?:pric\w*|cost\w*|how much|fees?|rates?|discount\w*|promo\w*)\b)(?=[^.?!]*\b(?:zips?|zip ?codes?|postal codes?|postcodes?|\d{5})\b)(?=[^.?!]*\b(?:cover(?:s|ed|ing)?|serv(?:e|es|ing)|call(?:s|ing)? (?:in|into|every|all|any|across)|work(?:s|ing)? (?:in|every|all|any|across)|reach(?:es|ing)?|prospect(?:s|ing)?|dial(?:s|ing)?|target(?:s|ing)?|(?:which|what) (?:zips?|zip ?codes?|postal codes?|postcodes?))\b)/, "mkt.coverage", 0.6],
  [/(?:^|[.?!]\s*)(?![^.?!]*\b(?:exclusiv\w*|mine|ours|myself|ourselves|lock\w*|reserv\w*|protect\w*|rivals?|competitors?|competition|competing|other|another|else|same|too|as well|also)\b)[^.?!]*\b(?:zip|zip ?code|postal code)\s*(?:is\s+|of\s+|#\s*)?\d{5}\b/, "mkt.exclusive", -0.3],
  // head CP6: general rules, own wordings. Services you do not provide or turn down; other agents nearby using the same callers.
  [/(?:^|[.?!]\s*)(?![^.?!]*\bwhat if\b)(?=[^.?!]*\b(?:you|omnikom|your (?:company|team|firm|agency)|y'?all)\b)(?=[^.?!]*\b(?:don'?t|do not|does not|doesn'?t|not|never|won'?t|will not|can'?t|cannot)\s+(?:\w+\s+)?(?:provide|offer|do|handle|cover|take on|sell)\b)(?=[^.?!]*\b(?:services?|what|which|anything|things?|work|tasks?|kinds?|types?|sorts?)\b)/, "svc.not_offered", 0.6],
  [/(?:^|[.?!]\s*)(?![^.?!]*\bwhat if\b)(?![^.?!]*\b(?:i|we)\s+(?:\w+\s+)?(?:turn|declin|refus))(?=[^.?!]*\b(?:you|omnikom|your (?:company|team|firm|agency)|y'?all)\b)(?=[^.?!]*\b(?:turn(?:s|ed|ing)? (?:\w+ ){0,2}?down|declin\w*|refus\w*|says? no to|pass(?:es|ed)? on|walks? away from)\b)(?=[^.?!]*\b(?:jobs?|work|projects?|clients?|customers?|tasks?|requests?|business|deals?|accounts?|anything|anyone|any|some|certain|what|which|kinds?|types?|sorts?)\b)/, "svc.not_offered", 0.6],
  [/(?:^|[.?!]\s*)(?=[^.?!]*\b(?:(?:other|another|competing|rival)\s+(?:\w+\s+)?(?:agents?|teams?|brokers?|brokerages?|investors?|clients?|customers?|companies|firms|offices|people|folks|realtors?|wholesalers?)|competitors?|competition|someone else|anyone else|somebody else|(?:a|the) (?:team|agent|broker|brokerage|investor)s? (?:down the street|next door|across town))\b)(?=[^.?!]*\b(?:near me|nearby|down the street|next door|across town|around (?:me|here)|local(?:ly)?|in (?:my|our|the same) (?:area|market|city|town|county|zips?|zip codes?|neighbou?rhood|region|territory|farm))\b)(?=[^.?!]*\b(?:(?:your|the same|omnikom'?s?) (?:callers?|reps?|service|team|people|isas?)|hire (?:you|omnikom)|work (?:for|with)|use (?:you|omnikom)|sign(?:ed)? (?:up )?with (?:you|omnikom)|get (?:you|omnikom)|clients? of (?:yours|omnikom)|call for)\b)/, "mkt.exclusive", 0.6],
  // head CP5 (e): general rules, own wordings (exclusive area; what you won't do; already a client)
  [/\b(?:area|territory|territories|market|zips?|zip codes?|city|county|farm)\b[^.?!]*\b(?:just (?:mine|ours)|all (?:mine|ours)|only (?:mine|ours)|(?:mine|ours) alone|(?:all )?to (?:myself|ourselves)|exclusiv\w*)\b|\b(?:also|ever) (?:call|work) for (?:another|other|a competing|competing|my competitors?)\b[^.?!]*\b(?:area|market|city|town|county|zip)\b|\b(?:another|other|competing) (?:team|agent|brokerage)s? in my (?:area|market|city|town|county|zip)\b/, "mkt.exclusive", 0.6],
  [/(?:^|[.?!]\s*)(?![^.?!]*\bwhat if\b)[^.?!]*?\b(?:what|which|anything|any kind|any type|something)\b[^.?!]*\byou (?:won'?t|can'?t|cannot|don'?t|do not|will not) (?:take on|do|handle|help with|offer|provide|cover)\b/, "svc.not_offered", 0.6],
  [/\b(?:we|i)(?:'ve| have)? (?:already )?(?:signed up|signed on|signed) with (?:you|omnikom)\b|\b(?:we|i) (?:already )?(?:have|hold) (?:a|an) (?:contract|agreement|account) with (?:you|omnikom)\b|\b(?:i'?m|i am|we'?re|we are) (?:already )?(?:a |one of )?(?:your|omnikom'?s) (?:current |existing )?(?:customers?|clients?)\b|\b(?:customers?|clients?) of (?:yours|omnikom)\b/, "cust.existing", 0.6],
  // head CP4 H14: "what do you need from me/us" is what the client provides; whether the dialer costs extra is the dialer question
  [/\bwhat (?:do|will|would|did) you (?:need|require|want|expect) from (?:me|us|my side|our side|my team|our team|my end|our end)\b/, "how.what_i_provide", 0.6],
  [/\bdialers?\b[^.?!]*\b(?:extra|cost\w*|charge\w*|fees?|pay|paid|separate\w*|additional|included?|on top)\b|\b(?:extra|charge|fee|pay)\b[^.?!]*\bdialers?\b/, "price.dialer", 0.5],
  [/\bdialers?\b[^.?!]*\b(?:extra|cost\w*|charge\w*|fees?|pay|paid|separate\w*|additional|included?|on top)\b|\b(?:extra|charge|fee|pay)\b[^.?!]*\bdialers?\b/, "price.hidden", -0.3],
  // head CP4: pay questions in other words (PAY above)
  [PAY, "info.unpublished", 0.6],
  [PAY, "price.base", -0.3],
  [PAY, "price.per_lead", -0.3],
  [PAY, "price.payment", -0.3],
  // head CP11: the whole message is "what" (or "wut", "what what", after an "um" or a "sorry"): the visitor is confused.
  ...loneWhat(LONE_WHAT_CONFUSED, "chat.confused"),
  // "sorry, what?" asks again; it is not an apology
  [LONE_WHAT_CONFUSED, "chat.sorry", -0.6],
  // "like what", "such as what exactly", "what for instance": the visitor wants an example.
  ...loneWhat(/^\W*(?:(?:like|such as|for example|for instance)[\s,]+what|what[\s,]+(?:like|for example|for instance))(?:[\s,]+(?:exactly|specifically|for example|for instance|then|though))*\W*$/, "follow.example"),
  // "what can I ask (you)", "what else could I ask about", "what sorts of questions am I allowed to ask": what the Advisor covers.
  ...loneWhat(/^\W*(?:(?:so|ok|okay|and|well)[\s,]+)?what(?:\s+(?:else|sorts? of|kinds? of|types? of))?(?:\s+(?:things|stuff|questions|topics))?\s+(?:(?:can|could|should|may|do) i|am i (?:allowed|able|supposed) to)\s+(?:ask|ask about|talk about|bring up)(?:\s+(?:you|you about|here|about))?\W*$/, "chat.capabilities"),
  // head CP11: what if ONE caller (my, the, our, your caller, rep or ISA) performs badly is the caller-quality answer; the team or
  // the callers as a whole stay with res.guarantee (CP10).
  [/\bwhat (?:if|happens if|happens when|then if)\b[^.?!]*\b(?:my|the|our|your|a|this|that)\s+(?:cold\s+)?(?:caller|rep|isa)\b[^.?!]*\b(?:perform(?:s|ed|ing)?\s+(?:badly|poorly|bad|terribly|awfully|below (?:par|expectations))|(?:do|does|did|doing)\s+(?:a\s+)?(?:(?:really|very|pretty|so)\s+)?(?:bad|poor|terrible|lousy|awful|weak|sloppy|crappy|shoddy|horrible)\s+job|(?:does|did|is doing|was doing)\s+(?:badly|poorly)|under-?perform\w*|(?:is|was|turns out to be)\s+(?:bad|terrible|awful|weak|lousy|useless|no good|not good(?: enough)?|not any good)|(?:isn'?t|is not|wasn'?t|was not)\s+(?:(?:any|very|that|really)\s+)?(?:good|great|up to (?:par|scratch|standard))|(?:doesn'?t|does not|didn'?t|did not)\s+perform(?:\s+well)?|(?:isn'?t|is not)\s+performing(?:\s+well)?|sucks|stinks)\b/, "svc.cold_fit", 0.6],
];
