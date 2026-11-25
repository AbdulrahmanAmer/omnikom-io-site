// Intent library, part 5: compliance, who we work with, markets and time zones, comparisons, results, and the
// slot-statement intents (the visitor tells us about themselves). Sources: site-faqs.ts, v2 doc sections 09, 11, 14,
// brief section on in-house hiring, privacy.tsx (property owners).

export const DATA_FIT = String.raw`
## comp.general
+ label: Compliance
+ next: comp.dnc | comp.lists | comp.legal_limits
+ svc: cold-calling
> Campaigns are subject to applicable telemarketing, privacy, calling-hour, consent, recording, and opt-out rules, along with client and market-specific restrictions. We review responsibilities with you before outreach and don't promise a campaign is lawful without the required checks.
- is cold calling legal
- are you compliant
- compliance questions
- do you follow the rules
- how do you stay compliant
- what compliance do you have
- telemarketing rules
- legal compliance
- is it legal to cold call homeowners
- how do you make sure calls follow the law
- compliance process
- is this above board
- rules for calling

- compliance question
- rules and regulations
- is it lawful
- regulatory questions
- what about compliance
- is this lawful
- do you follow the law
- how compliant are you
- is omnikom compliant with fair housing law
## comp.dnc
+ label: Do Not Call
+ next: comp.general | comp.optout
+ svc: cold-calling
> Campaigns are subject to applicable calling, consent, and opt-out rules, and list eligibility and lawful use are agreed before service. We review responsibilities with you before outreach and don't promise a campaign is lawful without the required checks.
- do you follow the do not call list
- what about dnc
- do you scrub against the national do not call registry
- are numbers checked against dnc
- do you call people on the dnc list
- dnc scrubbing
- what about do not call lists
- do you respect do not call
- is the data scrubbed
- national dnc list
- state dnc lists
- dnc compliance

- dnc list
- national do not call registry
- scrub for dnc
- donotcall
- do you check the dnc
- what about the do not call list
- do you honor dnc
- dnc registry
## comp.tcpa
+ label: TCPA
+ next: comp.general | comp.legal_limits
> We don't promise a campaign is lawful without the required checks, and we won't claim blanket compliance. Responsibilities are reviewed with you before outreach, and for legal questions a qualified professional is the right person.
- what about tcpa
- do you follow tcpa
- ftc telemarketing sales rule
- will i get a tcpa violation
- tcpa risk
- are you 100 percent compliant
- do you guarantee compliance
- telephone consumer protection act
- fcc rules for cold calling
- tcpa lawsuits
- can i get sued for cold calling

- is this tcpa compliant
- tcpa compliance
- how do you handle tcpa
- do you autodial mobile numbers
- is it legal to use an autodialer on cell phones
## comp.recording
+ label: Call recording
+ next: comp.general | trust.samples
+ form
> Our pages do not mention call recording. Callers document seller conversations, and approved calling depends on agreed scope, consent, opt-outs, and applicable rules. For a legal question, a qualified professional is the right person.
- call recording laws
- is call recording legal
- do you tell people they're being recorded
- recording consent
- can i get call recordings
- do i get recordings of the calls
- one party consent
- two party consent states
- do you record conversations
- will the calls be recorded

- are the calls recorded
- are conversations recorded
- call recording policy
- is there a tape of each call
- do you tape the conversations
## comp.texting
+ label: Texting and email
+ next: comp.general | svc.isa
> Approved calling, text, and email depend on agreed scope, consent, opt-outs, and applicable rules. Licensed professionals handle representation and closing activities.
- do you send texts
- can you text leads
- do you do sms
- do you send emails to leads
- can you text my database
- do you do text message follow up
- is texting included
- what about sms rules
- do you do email outreach
- mass texting
- can isas text leads
- cold texting
- do you do email campaigns to sellers

- do you send emails
- sms outreach
- text messaging
- emails too
- do you also do text
- text and email outreach
- do you send ringless voicemails
- ringless voicemail drops
## comp.lists
+ label: Where does the data come from?
+ next: price.record_meaning | svc.cold_lists | comp.general
> Every list must satisfy the applicable consent, privacy, suppression, and outreach policies before use, and list eligibility, criteria, and lawful use are agreed before service. I don't have details on specific data sources.
- where does the data come from
- is the data legally sourced
- how do you get the property owner records
- is the list legal
- are the phone numbers obtained legally
- where do you get your lists
- who is your data provider
- is the data lawfully obtained
- data sourcing
- how are lists built
- how do you skip trace
- are the lists compliant
- what data vendor do you use

- where do the numbers come from
- source of data
- where does the data originate
- where do you get phone numbers
- where do you get the data
- how do you source owner contact info
- what's the source of your data
## comp.optout
+ label: Can owners opt out?
+ next: comp.general | trust.privacy_policy
> Yes. Owners can ask us to stop contacting them at any time, and opt-out rules apply to every campaign.
- can owners opt out
- how do you handle opt outs
- what if a homeowner asks not to be called
- remove from list requests
- do you honor stop requests
- suppression list
- what if someone is annoyed by the call
- do not contact requests
- how do people unsubscribe
- what if the owner complains
- opt out process

- what happens if someone asks to stop
- what if an owner opts out
- what if they ask me to stop calling
## comp.hours
+ label: Calling hours
+ next: mkt.timezones | comp.general
> Callers contact owners within the campaign's approved hours and rules. Exact hours and coverage are agreed in the engagement.
- what hours do you call
- do you call early in the morning
- when do callers make calls
- calling hours rules
- are calls made at reasonable times
- do you call on weekends
- what time of day do you call
- calling windows
- do you respect time zones when calling
- will callers call during dinner time
- when are calls made

- time of day for calls
- call windows
- earliest and latest call time
- what time do you call
- what hours do callers dial
- do you call late
- what times are callers allowed to call
- are there limits on what time you can call
- restrictions on calling hours
## comp.licensed
+ label: Who does licensed work?
+ next: how.control | svc.cold_nego
> Licensed professionals handle representation and closing activities, and those stay with your authorized team. Omnikom's role is the agreed operational execution.
- who does the licensed work
- do you need a license
- are your people licensed agents
- is licensed activity handled by me
- who handles the licensed tasks
- do your people do licensed activity
- licensing requirements for your staff
- who is the licensed professional
- do i need to be licensed
- real estate license required

- do callers hold a license
- are callers licensed
- do your callers have real estate licenses
- does the caller need a license
- are callers licensed agents
## comp.responsibility
+ label: Who is responsible?
+ next: comp.general | human.talk
+ form
> Responsibilities are reviewed with you before outreach, and written service terms govern. I can't speak to liability, so the team is the right place for that question.
- who is responsible if a call breaks the rules
- who is liable
- who takes the risk
- am i responsible for compliance
- what if something goes wrong legally
- who is accountable
- what's your liability
- do you take responsibility for compliance
- what if there is a complaint
- who handles legal issues
- what if there's a violation
- liability for calls

## comp.legal_limits
+ label: Legal questions
+ next: comp.general | human.talk
> I can't give legal advice. Responsibilities are reviewed with you before outreach, and a qualified professional is the right person for questions about your situation.
- is this legal in my state
- what are the legal requirements in my state
- state law cold calling
- state telemarketing registration
- do i need a telemarketing license
- do i need to register in my state
- are there state restrictions
- what laws apply
- legal requirements for cold calling real estate
- is wholesaling cold calling legal
- is it allowed in my state
- does my state allow cold calls

- is my campaign lawful
- need a lawyer's opinion
- legal opinion
- legal counsel
- can you give legal advice
- do you provide legal advice
- is your answer legal advice
- do you offer legal guidance
## comp.security
+ label: Data security
+ next: trust.privacy_policy | comp.lists
+ form
> We use reasonable technical and organizational measures to protect information, but no system is perfectly secure. The [Privacy Policy](/privacy) has the details.
- how secure is my data
- do you protect my information
- is my business data safe
- data security
- do you encrypt my data
- is my crm data safe with you
- what security do you have
- security measures
- is my lead information protected

- how do you keep our data secure
- is my data secure with you
- what security do you have for client information
- do you have SOC 2
- any security certifications like SOC 2 or ISO
- what do you do to protect client data
- how safe is client information with omnikom
- is our information safe
## who.general
+ label: Who do you work with?
+ next: who.agents | who.investors | svc.overview
+ ask: biz
> Producing agents, established teams, brokerages, real estate investors, wholesalers, and acquisition companies that want consistent execution without managing every support function internally.
- who do you work with
- who is your target client
- is this for me
- what types of businesses do you work with
- who benefits from this
- are you for agents or investors
- who is the ideal client
- do you work with people like me
- what businesses do you serve
- who can hire you

- what kind of customers do you have
- what type of business is this for
- who are your typical clients
## who.agents
+ label: For agents
+ next: price.base | svc.cold
+ svc: cold-calling
> For agents, we provide a dedicated caller to reach property owners in your chosen market and identify relevant seller interest. We handle the calling operation, and you handle the relationship.
- do you work with real estate agents
- i'm a realtor can you help
- i'm a listing agent
- do you help agents find listings
- is this good for a solo agent
- i'm an agent looking for listings
- help for real estate agents
- i sell homes can you help me
- cold calling for agents
- agent prospecting help
- i'm a realtor
- as an agent what would you do for me

- just me, one agent
- individual realtor
- single agent here
- is this for solo agents
- independent agent
- can a single agent use this
- i'm an individual agent
- i work alone as an agent
## who.teams
+ label: For teams and brokerages
+ next: price.calc | svc.production_team
+ svc: production-team
> For brokerages and teams, we provide dedicated outbound capacity supported by a managed calling operation. Add one caller or multiple full-time seats, with a common approach to campaign quality and lead handoff.
- do you work with brokerages
- i run a real estate team
- we're a brokerage
- help for team leaders
- do you work with big teams
- i'm a managing broker
- do you support multiple agents
- i own a brokerage
- support for my agents
- brokerage prospecting
- do you work with multiple offices
- can you support our whole team
- real estate team solutions
- we have agents who need leads

- big brokerage
- large team of agents
- teams with many agents
- multi-agent teams
- brokerage with lots of agents
- does this work for a team of agents
- do you work with real estate teams
- is omnikom a good fit for real estate teams
- good for a real estate team?
## who.wholesalers
+ label: For wholesalers
+ next: price.base | svc.cold
+ svc: cold-calling
> For wholesalers, Omnikom helps your acquisition team reach owners, identify potential selling interest, and hand over documented opportunities matched to your buying criteria. You decide which leads fit your strategy and what offers to make.
- can you help me wholesale houses
- i wholesale real estate
- help for wholesalers
- do you do off market outreach
- i need seller leads for wholesaling
- wholesaling cold calling
- i'm a real estate wholesaler
- i flip contracts
- can you help with my acquisitions
- calling distressed owners
- wholesale deals

- do you serve wholesalers
- is this for wholesalers
- are you good for wholesaling
- we wholesale
## who.investors
+ label: For investors
+ next: price.base | svc.cold
+ svc: cold-calling
> For investors, our team manages the calling and documents seller conversations while you evaluate the assets and make the decisions. You set the direction through your buy box, and we don't promise off-market inventory.
- do you work with investors
- i'm a real estate investor
- can you help me find off market deals
- i buy houses
- i'm a house flipper
- help for investors
- i invest in real estate
- find me motivated sellers
- acquisition company
- we buy rental properties
- do you work with acquisition teams
- i'm an acquisitions manager
- off market properties
- do you help investors find deals

- i invest in houses
- investor here
- rental investor
- buy and hold investor
- i flip houses
## who.small
+ label: Am I too small?
+ next: price.base | price.calc
> One caller is the standard starting point, so you can start small and add capacity as you grow.
- am i too small
- is there a minimum size
- i'm just starting out
- i'm a one person business
- do you work with small businesses
- i'm a solo operator
- is it for small teams
- do i need a big team
- i'm a new business
- can a small team afford this
- is there a minimum number of agents
- do i have to be big to work with you
- small operation

- i'm a small operation
- tiny team
- small business owner
- too small for this
- is it worth it for a small team
- small shop
- is a small brokerage too small for you
- is this just for large teams
- only for big brokerages?
- do you only work with big companies
## who.new
+ label: New agents
+ next: who.general | human.talk
+ form
> Omnikom is built for producing agents and established teams, so a brand-new agent may be early for it. The team can tell you honestly whether it fits your stage.
- i'm not producing yet
- is this for new agents
- i have no deals yet
- i'm just getting started in real estate
- i don't have a pipeline yet
- can a newbie use this
- i'm a rookie agent
- new to real estate

- i just got my license
- brand new agent
- newly licensed
- first year agent
- just starting out in real estate
- rookie agent
- i'm a newer agent
- i just got licensed
- i'm just starting out as an agent
- is it good for a new agent
## who.other_industry
+ label: Other industries
+ next: who.general | human.talk
+ form
> I only see real estate businesses: agents, teams, brokerages, investors, wholesalers, and acquisition companies. For anything else, the team can say whether it's a fit.
- can you help my insurance agency
- do you work with property managers
- can you work with commercial real estate
- we're a roofing company
- do you serve other industries
- can you help a solar company
- do you work with contractors
- can i use this for my other business
- loan officers
- i'm in construction
- do you work with lenders
- home service business

- do you work with solar
- mortgage brokers
- other industries
- non real estate
- insurance agents
- roofing leads
- home services
- do you work with loan officers
- can mortgage brokers use this
- do you work with insurance agents
## who.international
+ label: Outside the US
+ next: mkt.coverage | human.talk
> Omnikom works with US real estate markets, in English. For anything outside that, the team can answer at hello@omnikom.io.
- do you work outside the us
- can you work in the uk
- do you support australia
- international markets
- can you call overseas
- do you work in europe
- do you work in mexico
- non us market
- can i use you in another country
- is this only for america
- do you support spanish speaking markets
- do you call in spanish

- can you serve other countries
- do you operate outside the us
- do you work internationally
- is it only for the us
## mkt.coverage
+ label: Which markets?
+ next: mkt.timezones | mkt.state | how.what_i_provide
+ ask: market
> Tell us your target states and counties. We review the campaign's feasibility, data availability, relevant outreach rules, schedule, and staffing coverage before accepting it.
- what markets can you prospect
- do you cover my area
- what areas do you work in
- which markets do you serve
- are there markets you can't do
- can you call anywhere in the us
- what territories do you cover
- what counties
- is my market available
- do you cover every state
- market coverage
- geographic coverage
- nationwide coverage

- what states do you cover
- areas covered
- where can you call
- list of states
- service area
- where do you work
- which areas do you cover
- what markets do you cover
- what regions do you serve
- which parts of the US do you serve
- what regions do you work in
- what parts of the US do you work in
- which parts of the country are covered
## mkt.state
+ label: My specific market
+ next: mkt.timezones | how.what_i_provide | human.talk
+ form
+ ask: market
> Tell us your target states and counties. We review the campaign's feasibility, data availability, relevant outreach rules, schedule, and staffing coverage before accepting it.
>market> I can't confirm coverage for {market} from here. We review a campaign's feasibility, data availability, relevant outreach rules, schedule, and staffing coverage before accepting it, and the Get Started form puts {market} in front of the team.
- can you call in florida
- do you cover my city
- do you work in ohio
- can you prospect in california
- do you cover phoenix
- are you in atlanta
- can you call homeowners in my county
- is dallas available
- do you serve georgia
- we work in tampa
- my market is nashville
- can you do charlotte
- we operate in arizona
- do you work in the carolinas
- we buy in houston
- can you cover chicago

- can you work texas
- are you in texas
- do you operate in texas
- can you call in texas
## mkt.timezones
+ label: Time zones
+ next: comp.hours | mkt.hours
> We can design schedules for Eastern, Central, Mountain, and Pacific markets, subject to campaign setup, available data, and applicable rules. Exact hours and coverage are agreed in the engagement.
- what time zones do you cover
- can you call in eastern time
- do you work central time
- mountain time markets
- what about different time zones
- which time zones do callers work in
- do callers work my hours
- how do you handle time zones
- can you cover the west coast
- east coast hours
- do you call in my time zone
- est or pst

- do you cover the pacific time zone
- do you cover eastern time
- do you call across time zones
## mkt.hours
+ label: Is it 24/7?
+ next: mkt.timezones | price.hours
> Exact hours and coverage are agreed in the engagement. It isn't a promise of 24/7 service.
- is it 24/7
- do you work around the clock
- do callers work nights
- are you available 24 hours
- do you work weekends
- is there overnight coverage
- 24 hour calling
- is coverage all day
- extended hours
- round the clock service

- around the clock
- night calling
- weekend calling
- overnight coverage
- can callers work saturdays
- do you work saturdays
- do callers work on weekends
- do you call on sundays
- are callers available in the evening
## mkt.exclusive
+ label: Territory exclusivity
+ next: mkt.coverage | human.talk
+ form
> Territory exclusivity isn't automatic. Exact coverage is agreed in the engagement, and the team can speak to your specific market.
- do i get exclusive territory
- will you work with my competitors
- can you work with other agents in my area
- is my market exclusive
- do you call the same owners for others
- territory protection
- do you serve my competitor too
- exclusivity in my area
- will other agents get the same leads
- are the owners shared with other clients
- is my zip code exclusive

- do you work with other agents in my market
- do I get my area exclusively
- am I the only agent you work with in my area
- would I be your only client in this market
- is the territory exclusive
## mkt.multi
+ label: Multiple markets
+ next: price.calc | mkt.coverage
+ form
> We can design schedules for Eastern, Central, Mountain, and Pacific markets, subject to campaign setup, available data, and applicable rules. The team scopes more than one market with you.
- can you cover multiple markets
- we operate in several states
- can one caller cover two markets
- can i call in more than one city
- multi state campaigns
- do you handle several territories
- can we run different campaigns for different markets
- several markets at once
- can i split callers across markets
- one caller for multiple counties
- how do you handle multiple markets

- several states at once
- many counties
- more than one market
- separate campaigns by area
- expand to more states
## cmp.inhouse
+ label: Versus hiring in-house
+ next: price.included | cmp.why
> Hiring a caller is one task. Making the caller productive takes approved prospecting data, dialing tools, oversight, clear qualification standards, and reliable lead delivery, and Omnikom puts those parts together so you don't have to.
- why not just hire my own caller
- is it better than hiring in house
- why not hire someone myself
- what's the difference between you and hiring
- should i hire my own cold caller
- should i build my own call center
- can't i just do this myself
- in house vs outsourced
- why use you instead of an employee
- isn't it cheaper to hire someone
- do it myself or use omnikom
- hiring my own team vs omnikom
- build vs buy
- why outsource calling
- do i need to recruit callers myself

- hire my own caller
- own employee versus omnikom
- in-house caller cost
- hiring staff myself
- why not hire locally
## cmp.va
+ label: Versus a virtual assistant
+ next: cmp.staffing | cmp.inhouse
> Omnikom is a managed real estate production-support partner for established teams, brokerages, wholesalers, investors, and acquisition companies, not a generic virtual assistant task list.
- why not hire a va
- is this just a va service
- va vs omnikom
- cheaper to hire a freelancer
- why not use upwork
- are you like a virtual assistant company
- should i use a va or you
- are you offshore va staffing
- difference between a va and your callers
- why not use fiverr
- is it the same as hiring a virtual assistant

- virtual assistant versus omnikom
- hire a freelancer instead
- offshore assistant
- va from upwork
- cheaper vas
- how are you different from a va
- is this better than a virtual assistant
- what's the difference between your caller and a virtual assistant
- caller vs virtual assistant
- how is a VA different from your caller
- what makes you different from a virtual assistant
- is your caller just a VA
- are callers basically VAs
## cmp.staffing
+ label: Staffing agency or software?
+ next: cmp.why | how.control
> Omnikom is a managed real estate production-support partner. We combine people, workflows, and technology to deliver scoped services, including team oversight, coaching, quality checks, and coordination. We do not ask you to replace your CRM.
- are you a software company
- is omnikom a platform
- is this a call center
- are you a recruiter
- are you a saas
- what type of company are you
- are you an outsourcing company
- are you a bpo
- is this an app or a service
- are you an agency
- is it software or people

- are you a staffing company
- are you a staffing firm
- are you a recruiting agency
## cmp.why
+ label: Why choose Omnikom?
+ next: cmp.inhouse | price.included | how.control
> A caller is a person, and a reliable prospecting team is a system. Omnikom brings training, management, tools, and handoffs together in one managed service so your business can focus on the conversations that matter.
- what makes you different
- what's your advantage
- why omnikom
- what sets you apart
- why work with you
- why should i trust you with my prospecting
- what's special about omnikom
- how are you better
- convince me
- selling points
- what do i get that i can't get elsewhere
- give me a reason to choose you

- why pick omnikom
- why go with omnikom
- why should i choose you
- what's the reason to choose omnikom
- why you
## obj.tried_before
+ label: Tried this before
+ next: price.included | res.guarantee
> Fair concern. We don't guarantee leads, appointments or deals. What you get is a dedicated full-time caller with supervision and quality reviews, documented seller conversations, CRM handoff, and reporting.
- we hired a cold calling service before and got nothing
- our last calling vendor was useless
- we've been burned by a calling company
- had a bad experience with callers in the past
- we used an ISA service before and it flopped
- a VA didn't work out for us
- we already tried outsourcing our calls and it failed
- we paid a calling agency last year and saw no results
## cmp.competitor
+ label: Compared with another provider
+ next: cmp.why | price.included
> I can't compare us with other companies here. Our service is a dedicated full-time real estate caller from $1,299 a month, with calling technology, supervision and quality reviews, documented seller conversations, CRM handoff, and reporting.
- are you better than the other guys
- how do you compare to other cold calling companies
- compare you to another service
- what about other providers
- are you like the other cold calling outfits
- how do you stack up against competitors
- alternative to other companies
- competitor comparison
- why you and not your competitors
- what about the big players
- do you beat other callers
- other cold calling services
- how are you different from the others

- better than other providers
- why not another company
- what sets you apart from call centers
## res.guarantee
+ label: Do you guarantee results?
+ next: res.expect | svc.cold_reports | price.per_lead
+ svc: cold-calling
> No fixed outcome is guaranteed. Results depend on market conditions, contact quality, outreach permissions, seller interest, and your team's follow-up. We focus on organized execution, useful conversations, clear qualification, and transparent reporting, not fixed lead quotas or guaranteed deals.
- can you guarantee appointments
- do you guarantee closed deals
- what if i get no leads
- money back guarantee
- do you promise results
- are results guaranteed
- can you guarantee a number of motivated sellers
- guaranteed closings
- what are the guarantees
- do you guarantee listings
- what if it doesn't work
- risk free

- assured leads
- can you assure deals
- any promises on outcomes
- do you guarantee results
- is anything guaranteed
- will i get deals for sure
## res.expect
+ label: What results to expect
+ next: res.guarantee | svc.cold_reports | human.talk
+ svc: cold-calling
> A good prospecting service should give you visibility into the activity, the conversations, and what gets handed to your team. We agree on what a useful seller opportunity is before outreach starts and report against that standard.
- what kind of results do you get
- how many leads will i get
- how many appointments per month
- what's the success rate
- what should i expect
- how many deals will this produce
- how many seller leads per caller
- typical results
- how many sellers will i talk to
- average leads per month
- performance expectations
- how good are the results

- what outcomes can i expect
- what does a good result look like
- what does success mean here
- what kind of results do people get
- what can I expect to get out of it
- what outcomes do your clients get
- what outcomes can clients expect
## res.volume
+ label: Call volume
+ next: res.expect | svc.cold_reports
+ form
> I don't have published call volumes or conversion rates, and I won't guess. The team can talk about expectations for your market.
- how many calls does a caller make per day
- what's the call volume
- how many dials a day
- what's the contact rate
- conversion rates
- how many calls per month
- how many conversations will happen
- what is the answer rate
- call to lead ratio
- how many calls to get a lead
- dials per hour
- pickup rate

- expected leads per month
- lead volume
- appointments per month
- calls per day per caller
- conversion numbers
- how many conversations
## res.refund
+ label: Refunds
+ next: price.contract | human.talk
+ form
> I don't see refund terms in what's published. Written service terms govern, and the team explains billing and cancellation before you activate.
- what if i'm not satisfied
- refund guarantee
- money back
- can i get a refund if it doesn't work
- satisfaction guarantee
- do you give credits
- what if i want my money back

- do you give refunds
- what's the refund policy
- can i get a refund
- is there a money back guarantee
- can i get my money back if it doesn't work
## slot.callers
+ label: Callers
+ next: price.calc | price.included | human.talk
+ svc: cold-calling
+ form
> Got it, {callers} {callers_noun}. Cold calling starts from $1,299 a month for one dedicated caller, and the team scopes {callers} {callers_noun} with you.
- i want two callers
- we'd like 4 dedicated callers
- looking for 5 callers
- i want a couple of callers
- one caller to start
- we need two seats
- planning on 3 callers
- 2 to 4 callers
- thinking about two callers
- i want to hire 2 callers
- need one caller for now
- i'd start with one
- we want three callers

- i need three callers
- looking for 4 callers
- i'd like 5 callers
- i want one caller
## slot.team
+ label: Team size
+ next: price.team_size | svc.recommend | human.talk
> Thanks, a team of {team}. Cold calling is from $1,299 a month for one dedicated caller. A Managed Production Team has no flat price: the proposal defines roles and scope.
- i have a team of 12 agents
- we have 8 agents
- there are 5 of us
- we're a team of 20
- it's just me
- i work solo
- i have 3 agents on my team
- we're a 15 person brokerage
- team of 4
- i manage 30 agents
- we have 6 acquisition reps
- i'm a one person shop
- our team has 10 people

- 12 people on my team
- team size is 12
## slot.market
+ label: Market
+ next: mkt.state | mkt.timezones | how.what_i_provide
+ form
> Thanks, {market}. I can't confirm coverage from here, since we review a campaign's feasibility, data, and outreach rules for each market, but I'll carry {market} into the Get Started form so you don't retype it.
- i'm in texas
- we work in dallas
- i operate in florida
- we're based in atlanta
- i target ohio
- our market is houston
- i'm in california
- we focus on charlotte
- i buy in nashville
- looking at tampa
- we're in the denver area
- my area is chicago
- i work in georgia and florida

- i'm in phoenix
- we operate in dallas
- our territory is atlanta
- located in denver
- based in austin
- we focus on tampa
- we work in ohio
- our market is dallas
- my area is atlanta
- we operate in austin
- i work in denver
- i'm located in tampa
## slot.biz
+ label: Business type
+ next: price.base | svc.recommend | svc.cold
+ yes: price.base
> Thanks for telling me. That helps me point you to the right place on the site.
>biz=wholesaler> Thanks. For wholesalers, Omnikom helps your acquisition team reach owners and hand over documented opportunities matched to your buying criteria. Want the price?
>biz=investor> Thanks. For investors, Omnikom runs the calling and documents seller conversations while you evaluate the assets. Want the price?
>biz=brokerage> Thanks. For brokerages and teams, Omnikom provides dedicated outbound capacity with a common approach to quality and handoff. Want the price?
>biz=team> Thanks. For agents and teams, Omnikom handles the calling operation while you handle the relationship. Want the price?
- i run a brokerage
- i own a real estate team
- i manage a team of agents
- i own a wholesale business
- i'm a realtor with a team
- we buy houses for cash
- i run an investment company

- we're a brokerage team
- we're an investor group
- we're a team of agents
- i am a team leader
- my company is a brokerage
- we flip houses
## slot.crm
+ label: My CRM
+ next: crm.integrate | crm.replace | human.talk
+ form
> Thanks, I'll note that you use {crm}. Your CRM stays your system of record, and handoff methods are agreed during onboarding.
- i use gohighlevel
- we're on hubspot
- i have kvcore
- we use salesforce
- we use a spreadsheet
- i'm on lofty
- our crm is boomtown
- we run on ghl
- we use real geeks
- we use pipedrive
- i use airtable
- we're on follow up boss
- my crm is gohighlevel
- we run on kvcore
- our system is podio
- we're using hubspot
- our crm is kvcore
- we run gohighlevel
- i use follow up boss for my crm
- we have podio as our crm
`;
