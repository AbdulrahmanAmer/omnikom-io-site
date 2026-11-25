// Intent library, part 2: pricing. Sources: pricing page, v2 doc sections 08 and 14, brief pricing section.
// Seat totals (2 / 3 / 4 callers) come from v2 L55-59 (claims register C-26, PROPOSED); the engine gates them
// behind QUOTE_SEAT_TOTALS. Placeholders: {callers} {callers_noun} {total} {market} {crm} {team}.

export const DATA_PRICE = String.raw`
## price.base
+ label: What does it cost?
+ next: price.included | price.team | price.calc
+ svc: cold-calling
> Dedicated cold calling starts from $1,299 a month for one dedicated caller. Final scope, hours and data allowance are set in your agreement.
>n> Dedicated cold calling is $1,299 per caller, per month, so for {callers} {callers_noun} that's {total} per month.
- what are your prices
- how much do you charge
- what does cold calling cost
- pricing
- price
- what do your services cost
- how much would this run me
- what are your rates
- what is the fee
- how much per month
- hw much does it cost
- whats the pricing
- how much does omnikom cost
- how pricey is it
- what will i pay
- give me the price
- how much for a dedicated caller
- is it expensive

- cost per month
- ballpark price
- what does a caller cost
- how much does a caller cost
- what are the costs
- what does it run
- what's the monthly cost
- what do i pay
- what's the monthly price for a full-time caller
- how much is a dedicated caller each month
## price.starting
+ label: Starting price
+ next: price.included | price.calc | price.team
+ svc: cold-calling
> Pricing starts from $1,299 per month for one dedicated caller.
- what's the starting price
- what is the lowest price
- what is the minimum cost
- starting at how much
- lowest you offer
- cheapest plan
- smallest package price
- what is the least i can spend
- price to start
- what's the base price
- minimum monthly cost
- how little can i spend

- what's the lowest price
- what is the minimum spend
- what's the least i can pay
- what do prices start at
## price.per_caller
+ label: Per caller or per team?
+ next: price.calc | price.included | price.team
+ svc: cold-calling
> The price is per dedicated caller per month, from $1,299 a month for one dedicated caller. Two callers are $2,598 per month and three are $3,897.
>n> The price is per dedicated caller per month, so {callers} {callers_noun} would be {total} per month.
- is that per caller or per team
- is the price per person
- is that per seat
- per caller or per company
- is it a flat rate or per caller
- is that price for one caller
- does that price cover the whole team
- is it per agent
- per head pricing
- is that per user
- one price for everyone or per caller
- is the fee per month per caller
- does each caller cost 1299
- is it per seat per month
- do i pay per caller

- per seat or total
- is that per caller
- is it per agent or flat
- price per rep
## price.calc
+ label: Price for my team size
+ next: price.included | price.more_callers | human.talk
+ svc: cold-calling
+ form
> Cold calling starts from $1,299 a month for one dedicated caller. Pricing for more callers is scoped with you; the Get Started form puts your numbers in front of the team.
>n> For {callers} {callers_noun} that's {total} per month, at $1,299 for each dedicated caller.
- how much for 3 callers
- what would 2 callers cost
- price for five callers
- cost of four callers
- what's the total for 2 callers
- how much is two callers a month
- what would three dedicated callers cost me
- how much for a couple of callers
- total monthly cost for 4 callers
- calculate the price for 3 seats
- what if i want 2 callers
- how much would 5 callers be
- what about 3
- price for two callers
- 3 callers pricing
- what would it cost for 6 callers
- cost for ten callers
- what's the monthly price with 2 callers
- 2 to 4 callers cost
- how much for 1 caller
- i need 3 callers what's the price
- quote for several callers
- cost for 3 reps

- total for 3 callers
- what do 4 callers come to
- 5 callers cost
- if i hire 2 callers what's the total
- monthly cost for 3 callers
- what would 6 seats be
## price.multiple
+ label: Several callers
+ next: price.calc | price.more_callers | price.included
+ svc: cold-calling
+ form
> Cold calling starts from $1,299 a month for one dedicated caller. Pricing for more callers is scoped with you; the Get Started form puts your numbers in front of the team.
- can i get more than one caller
- can i hire multiple callers
- do you offer more than one caller
- what's the price for a team of callers
- how does pricing work with multiple callers
- is there a multi caller price
- can i hire a few callers
- multiple callers pricing
- can i add callers
- do i pay the same for each extra caller
- how does the price scale
- pricing tiers for more callers
- is each additional caller the same price

## price.more_callers
+ label: Adding more callers
+ next: price.calc | human.talk | how.timeline
+ svc: cold-calling
+ form
> Cold calling starts from $1,299 a month for one dedicated caller. Pricing for more callers is scoped with you; the Get Started form puts your numbers in front of the team.
- what if i need more than four callers
- can i scale up
- how do i add capacity
- can i grow the team over time
- can i expand later
- is there a limit on callers
- can i start with one and add more
- scaling up the calling
- how fast can i add another caller
- adding seats later
- can i go from 1 caller to 5
- add capacity as we grow

- can i grow the team later
- add callers as we grow
- scale up later
- add a second caller
- increase the number of callers
- can i scale to more callers
- can i expand the team later
- add callers later
- can i grow beyond one caller
- can extra callers be added after launch
## price.team
+ label: Production Team price
+ next: svc.production_team | human.talk | price.base
+ svc: production-team
+ form
> There is no flat Production Team price. Your proposal defines the roles, schedules, specialist support, markets, and CRM and reporting needs, and you get one clear monthly scope.
- what does a managed production team cost
- production team pricing
- price for the complete team
- how much for the full team
- cost of the whole package
- how is the managed team priced
- what do the four services cost together
- what does a full team cost
- price for isa marketing and transaction coordination together
- is there a package price for everything
- how much for all four services
- team plan pricing
- pricing for a managed team
- what's the monthly cost of a production team
- how much to build my team

- how much for the managed team
- price of the managed production team
## price.other_services
+ label: ISA, marketing, TC prices
+ next: price.team | svc.overview | human.talk
+ form
> I don't see a published price for ISA, Marketing, or Transaction Coordination. Those are scoped in your proposal around your roles and workload, and the team can quote them.
- how much is an isa
- what does isa cost
- how much is a transaction coordinator
- what does marketing support cost
- how much do you charge for marketing
- cost of lead conversion
- price of the isa service
- how much for a tc
- pricing for real estate marketing
- what would an isa cost per month
- how much is lead follow up
- cost for coordinating transactions
- pricing for social media posts
- do you have a price for transaction support
- is there a set price for marketing

- what does marketing cost
- pricing for transaction coordination
- what do your other services cost
## price.included
+ label: What is included?
+ next: price.records | price.dialer | price.hidden
+ svc: cold-calling
> The standard service includes a dedicated full-time real estate caller, agreed market and campaign setup, calling technology and scripts, training, supervision, quality reviews, documented conversations, CRM handoff, and reporting. The monthly record allowance and scope are defined by the agreement.
- what is included
- what do i get
- what's included in the price
- what exactly do i get for 1299
- what does the monthly fee include
- list what is included
- what am i paying for
- what do you provide with a caller
- is everything included
- what is covered
- whats included
- what do i get for my money
- included in the standard service
- what comes with the service
- what does the seat include
- break down what's included

- what's included
- what's part of the monthly price
- what's covered by the fee
- what is in the monthly fee
- what do i get with a caller
## price.records
+ label: Records allowance
+ next: price.record_meaning | svc.cold_lists | price.included
+ svc: cold-calling
+ form
>records> The standard allowance is up to 10,000 skip-traced records per caller each month, within agreed criteria and lawful use. Scope and eligibility are confirmed before you start.
> Data scope and eligibility are confirmed with you before you start.
- are property records included
- do you provide the phone numbers
- do you provide property owner data
- how many leads per caller
- is skip tracing included
- do i need to buy data
- do i need my own lead lists
- how many skip traced records
- what's the 10000 records
- is data included in the price
- do you provide the lists
- how many contacts per month
- monthly data allowance
- are the owner records free
- is there a limit on records
- 10k records per caller
- who provides the data

- what's the records limit
- is there a records cap
- how many contacts per caller
- records per month
- how many records do I get with one caller
- how much calling data is included per caller
- how much data do I get per caller
## price.more_records
+ label: More records
+ next: price.records | human.talk
+ form
> I don't have a published price for records beyond the standard allowance. The team can scope that with you.
- can i get more than 10000 records
- what if i need more records
- extra records cost
- can i buy additional data
- what happens if i use all the records
- more skip tracing
- additional records pricing
- do you charge for extra data
- can i increase the data allowance
- beyond the monthly records
- records above the limit
- data overage

## price.record_meaning
+ label: Is each record a callable owner?
+ next: comp.lists | price.records
> No. A data record does not necessarily represent a unique, reachable, or legally callable homeowner. List eligibility, criteria, and lawful use are agreed before service.
- is each record a real homeowner
- does a record mean a callable person
- are all records reachable
- will every record pick up the phone
- are the numbers all valid
- are the records good quality
- how accurate is the data
- are the phone numbers verified
- are all the records legal to call
- what counts as a record
- is a record the same as a lead
- do you guarantee the data is accurate
- will they all be reachable
- what is a skip traced record
- are some records bad numbers
- how good is your data

- does a record equal a reachable owner
- is a record a person i can talk to
- every record has a working number
- records versus contacts
- are the records real homeowners
- is each record a property owner we can reach
- are all the records actual homeowners
- can I call every homeowner on the list
## price.dialer
+ label: Is the dialer included?
+ next: price.included | price.hidden
+ svc: cold-calling
> Yes. Appropriate calling technology and scripts are part of the service. The final scope is set in your agreement.
- is the dialer included
- do i need to buy a dialer
- does the price include the calling software
- is there a separate charge for the dialer
- do you provide the dialer
- what dialer do you use
- is calling technology included
- do i need my own phone system
- do i pay for the phone line
- are calling tools included
- do you have your own dialer
- is there a charge for the calling software
- do i need to get a power dialer
- calling system included
- who pays for telecom

- who pays for the phone system
- is the phone software covered
- do i pay for the dialer separately
- phone tech included
- is calling software part of the price
- do i supply the dialer
## price.hidden
+ label: Any extra charges?
+ next: price.included | price.contract | human.talk
> Appropriate calling technology and scripts are part of the service. The final scope is set in your agreement.
- are there hidden fees
- any extra charges
- are there additional costs
- is there anything else i have to pay for
- what costs extra
- what's not included
- any add on fees
- will i get surprise charges
- additional fees
- what else will i be charged
- is there any overage
- anything outside the price
- other costs besides the monthly fee
- do i pay for anything on top of 1299
- are there extra costs for data or dialer

## price.setup_fee
+ label: Setup fee?
+ next: price.contract | how.timeline | price.included
+ form
> No setup fee is published on our pages. Scope, start dates and commercial terms are confirmed with you before activation.
- any onboarding fee
- how much is setup
- is there a startup cost
- upfront cost
- do i pay anything to get started
- is onboarding free
- initial fee
- what's the activation fee
- do i pay a deposit
- sign up fee

- do you charge to get set up
- setup charge
- onboarding charge
- one time fee
- is there an activation fee
- do i pay anything to start
- is there a setup cost
- is there an initial fee
- are there startup fees
- one-time charge to begin
## price.contract
+ label: Contract and cancellation
+ next: price.setup_fee | price.monthly | human.talk
+ form
> We explain the current billing, term, cancellation, staffing coverage, and data policies before you activate your service. Written service terms govern.
- what are your contract terms
- do i have to sign a long term contract
- what's the cancellation policy
- is there a minimum commitment
- is it month to month
- am i locked in
- what is the minimum term
- notice period to cancel
- is there a lock in period
- do you require an annual contract
- contract length
- terms and cancellation
- what happens if i want to stop
- can i pause the service
- are there cancellation fees

- lock-in period
- minimum commitment
- annual contract
- can i quit whenever
- month to month
- how long do i have to stay
- termination terms
- is it a yearly agreement
- do i have to sign a contract
- how long is the term
- how do i cancel the service
- can i leave anytime
- what's the minimum term
- is there a long-term commitment
## price.monthly
+ label: Is that monthly?
+ next: price.contract | price.calc
+ svc: cold-calling
> Yes. Cold calling starts from $1,299 a month for one dedicated caller. Billing, term, and cancellation details are explained before you activate.
- is that a monthly price
- is it per month or per year
- is that price monthly or one time
- do i pay monthly
- monthly or annual
- is that a one time payment
- how often do i pay
- billed monthly
- is it a recurring charge
- per month right
- is that every month
- monthly subscription
- when do i get billed

- is it billed every month
- is that a monthly fee
- monthly charge
- is that per month
- monthly rate
- is 1299 a month
## price.per_lead
+ label: Pay per lead?
+ next: price.included | res.guarantee
+ svc: cold-calling
> No. You hire dedicated prospecting capacity and a managed operation, with transparent reporting, not a batch of leads bought from a marketplace.
- is this pay per lead
- is it pay per appointment
- pay per result
- commission based
- do you take a percentage of deals
- do you get paid when i close
- cost per lead
- is it performance based
- success fee
- do i pay for each lead
- do you take a cut

- do you bill per lead
- charged per lead
## price.roi
+ label: Is it worth it?
+ next: res.expect | res.guarantee | human.talk
> I can't promise returns. Results depend on owner response, data availability, market conditions, and your team's follow-up, so we agree what a useful seller opportunity is before outreach and report against it.
- return on investment
- is it worth it
- how long to break even
- how many deals to pay for it
- cost per lead estimate
- what is the cost per appointment
- will this pay for itself
- how profitable is this
- what return can i expect
- is cold calling worth 1299
- how many leads for the price
- what's the cost per seller conversation

- payback period
- is it a good investment
- does it pay off
- worth paying for
- is this worth the cost
- what's the return
- what return will i get
- does this pay for itself
- will the caller cover the cost of the service
- does a caller cover its cost
## price.discount
+ label: Discounts
+ next: price.multiple | price.contract | human.talk
+ form
> I don't see discounts published. There are no bronze, silver, or gold packages: every full-time caller is backed by the same operating model. The team can talk through terms with you.
- do you offer discounts
- volume discount
- is there a discount for more callers
- can i get a better price
- is the price negotiable
- do you have a coupon
- any deals right now
- can you lower the price
- cheaper if i commit longer
- bulk pricing
- special pricing
- discount for annual
- do you do packages
- any sales going on
- can we negotiate the price

- any special pricing
- reduced rate
- price break
- cut the price
- coupon
- any coupon codes
- is there a promotion
- any deals available
- can i get a lower price
## price.expensive
+ label: Too expensive
+ next: price.included | cmp.inhouse | human.talk
> I understand. $1,299 covers a dedicated full-time caller plus the operation behind them, including the agreed data allowance, calling technology, supervision, QA, and CRM handoff.
- it's a lot of money
- too much for me
- out of my budget
- that seems high
- i have a small budget
- is there anything cheaper
- can't pay that much
- it costs too much
- that is more than i expected
- i was hoping for something cheaper
- budget is tight
- seems expensive for what it is

- i can't afford this
- that's too much money
- it costs more than i thought
- bit pricey
## price.payment
+ label: How do I pay?
+ next: price.contract | human.talk
+ form
> I don't have payment methods or billing schedules to share here. The team confirms billing details with you before you activate.
- what payment methods do you accept
- can i pay by ach
- do you accept paypal
- do you take wire transfer
- invoice or card
- how is billing done
- can i pay by check
- what forms of payment
- do you bill automatically
- payment options
- when is payment due
- do you accept zelle

- what payment methods
- can i pay by card
- how is billing handled
- pay by invoice
- do you take paypal
- wire transfer
- do you accept cards
- how can i pay
- what payment types do you take
## price.hours
+ label: Hours per week
+ next: mkt.hours | price.included
> Scheduled hours, holidays, replacement coverage, and service details are specified in the agreement. I don't have a published weekly-hours number to quote.
- how many hours a week
- what are the caller's hours
- does the caller work holidays
- what if the caller is on vacation
- how many calling hours per month
- how many hours do i get
- is it 40 hours a week
- what if the caller is sick
- hours of coverage
- full time or part time
- what about holidays and pto

- how many hours a day does the caller work
- caller schedule
- does the caller work full time
## price.currency
+ label: Currency
+ next: price.base | price.monthly
> Prices are shown in US dollars: cold calling starts from $1,299 a month for one dedicated caller.
- is that in dollars
- what currency
- usd or other currency
- is the price in us dollars
- can i pay in another currency
- dollar price
- do you charge in dollars
- price in euros
- is that american dollars

## price.compare_vendors
+ label: Compared with other companies
+ next: cmp.inhouse | price.included | cmp.why
> I can't compare named providers. What I can do is show exactly what $1,299 covers: a dedicated full-time caller and the operation behind them.
- how does your price compare to other companies
- are you cheaper than competitors
- other companies charge less
- i found a cheaper provider
- how do you compare on price
- what makes you worth the price
- competitor is cheaper
- are you the cheapest
- better price elsewhere
- why pay you instead of someone else
- price comparison with others
- how is your pricing different

## price.quote
+ label: Get a quote
+ next: how.after_form | price.base
+ form
> Great. Share a few details on the Get Started form and our team will contact you to scope your campaign. Anything you've told me here is already filled in.
- send me a quote
- i want a proposal
- give me a custom quote
- request pricing
- can i get a proposal
- i'd like an estimate
- quote for my business
- custom pricing
- can you send pricing details
- can i get the full pricing
- i want a price estimate
- price proposal

## price.team_size
+ label: Does team size change the price?
+ next: price.calc | price.base | human.talk
+ svc: cold-calling
> Cold calling is from $1,299 a month for one dedicated caller. A Managed Production Team has no flat price: the proposal defines roles and scope.
- i have 10 agents what would it cost
- we are a team of 15 how much
- does the number of agents change the price
- pricing for a team with 20 agents
- price for my brokerage
- how much for a large team
- cost for my team of 8 agents
- does team size affect pricing
- how much would this be for a team of 5
- pricing based on agent count
- we're a big brokerage what's the cost
- price for 50 agents
- pricing for small teams

- does agent count affect cost
- price depend on team headcount
- bigger team higher price
- pricing tied to my number of agents
- does my team size matter for price
## price.why
+ label: Why that price?
+ next: price.included | price.base
> I don't have published reasoning beyond what's included: a dedicated full-time caller plus the data allowance, calling technology, supervision, QA, CRM handoff, and reporting. The team can walk through it with you.
- why is it 1299
- why that price
- how did you come up with that price
- what justifies the price
- why so much
- explain the price
- break down the 1299
- where does the money go
- why is it priced like that
- why is it so expensive
- why that much
- why is it priced that way
- what's behind the price
- how do you justify the price
`;
