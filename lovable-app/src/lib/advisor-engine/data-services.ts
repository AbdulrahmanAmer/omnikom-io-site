// Intent library, part 3: the four services, the Production Team, and the cold-calling operation in depth.
// Sources: site-services.ts (body, helps), site-faqs.ts, v2 doc sections 06, 09, 14, brief section on cold calling.

export const DATA_SERVICES = String.raw`
## svc.overview
+ label: What services are there?
+ next: svc.cold | svc.production_team | svc.isa
+ ask: biz
> We offer four services: Cold Calling & Seller Prospecting, ISA & Lead Conversion, Real Estate Marketing, and Transaction Coordination. You can start with one or connect them in a managed Production Team.
- what do you do
- what are your services
- what can omnikom do for me
- tell me about your services
- what solutions do you have
- what's on offer
- what do you sell
- which services are available
- what kind of support do you offer
- services overview
- what are you offering
- whats your offer
- what types of help do you provide

- which services do you have
- list the services
- what can i buy from you
- show me your services
- what are the four offerings
## svc.cold
+ label: Cold calling
+ next: svc.cold_ops | price.base | svc.cold_how
+ svc: cold-calling
> Omnikom runs a fully managed outbound calling operation built around your markets and criteria. Dedicated, real estate-trained callers start property-owner conversations, document selling interest, and hand off useful next steps to your team.
- what is cold calling and seller prospecting
- how does the cold calling service work
- seller prospecting
- off market seller prospecting
- what does the cold calling cover
- explain your cold calling
- do you do cold calls
- outbound calling
- i want to know about the calling service
- how do you find sellers
- how do you prospect sellers
- dedicated caller service
- what is a dedicated caller
- callers for real estate
- tell me more about the callers
- cold callers

- what is cold calling
- describe cold calling
- cold calling service details
## svc.cold_how
+ label: What does the caller do?
+ next: svc.cold_qualified | svc.cold_leadinfo | price.included
+ svc: cold-calling
> Your caller contacts property owners within the campaign's approved hours and rules, documents seller conversations, and identifies relevant seller interest. When a prospect meets your agreed lead standard, the details and notes are delivered through the agreed process.
- what does the caller actually do
- what will my caller do all day
- walk me through the calling
- how does a caller work
- what happens on the calls
- what do they say to sellers
- who do the callers call
- how do the callers reach owners
- describe a typical day for a caller
- what does the caller do for me
- how do the calls work
- do they call homeowners
- what exactly do callers do
- how does the outreach work
- who are the callers calling
- what is the caller's job

- describe a caller's role
- what do they do on calls
- tasks of a caller
- what exactly does the caller handle
## svc.cold_ops
+ label: What's behind the caller?
+ next: price.included | svc.cold_reports | how.overview
+ svc: cold-calling
> Every caller comes with the operation: prepared prospect data, calling systems, supervisor oversight and QA, a qualified seller handoff, and performance reporting. You don't assemble a dialer, training program, QA process, and data workflow from different providers.
- what comes with the caller
- what's the operation behind the caller
- do i have to manage the caller
- do i need to set up anything myself
- what do i not have to manage
- what's the managed operation
- how is the calling operation run
- what do you handle for me
- do i have to train the caller
- what's the whole setup
- what do i have to do myself
- how hands on do i need to be

- is the caller alone
- caller plus support team
- who supports the caller
- backed by a team
- operation behind callers
- what's behind each caller
- who backs the caller up
- what infrastructure supports callers
## svc.cold_qualified
+ label: What counts as a qualified seller?
+ next: svc.cold_leadinfo | res.guarantee
+ svc: cold-calling
> We use the definition agreed with you. A useful seller opportunity typically involves relevant owner interest and enough context for your team to decide on next steps. Simply answering a call is not enough.
- how do you know a seller is qualified
- what is a qualified lead
- what counts as a lead
- how do you qualify sellers
- what's your lead standard
- how do you decide a seller is interested
- do you qualify the leads
- is an answered call a lead
- what's a seller opportunity
- lead qualification process
- how do you define a good lead
- what's a motivated seller to you
- do you screen the sellers
- qualification criteria

- what's a qualified lead
- what counts as qualified
- what's your definition of qualified
## svc.cold_leadinfo
+ label: What do I get per lead?
+ next: svc.cold_reports | crm.handoff
+ svc: cold-calling
> Callers document selling interest and hand off useful next steps to your team: documented seller conversations, CRM handoff, and reporting.
- what information do i receive about a lead
- what do the leads look like
- what do you send me for each seller
- what will a lead include
- do you give me property details
- what does the handoff contain
- what do i get when a seller is interested
- show me what a lead looks like
- what info do you pass along
- lead format
- do you record call notes

- lead details handed over
- what info comes with a lead
- what do i receive per lead
- what does the handoff include
- what does a lead include
- what do i get on each lead
- what's in the lead details
- what info do you give per lead
## svc.cold_appointments
+ label: Do you book appointments?
+ next: svc.isa | svc.cold_followup
+ svc: cold-calling
> Appointment handling can be aligned to your campaign and permitted role scope. Unless specifically agreed, the core offer is seller-interest prospecting and qualified lead handoff, not a guaranteed booked-appointment service.
- do you book seller appointments
- will the caller set appointments
- can you schedule listing appointments
- do you set meetings for my agents
- can the callers book appointments
- do i get appointments
- appointment setting
- do you put appointments on my calendar
- will you book walkthroughs
- can you set listing presentations
- do callers schedule consultations
- appointment booking included
- do the callers set up meetings with sellers

## svc.cold_followup
+ label: Follow-up after the call
+ next: svc.isa | svc.isa_vs_cold
+ svc: isa
> The cold caller handles the agreed outbound campaign. Dedicated long-term ISA nurturing or advanced acquisition coordination is a separate potential scope and is not automatically included in the $1,299 seat.
- do you follow up with leads after the first call
- who follows up with the sellers
- do the callers nurture leads
- what happens to leads after the first call
- is follow up included
- do you do long term nurturing
- will the caller call them back
- follow up calls with sellers
- do callers keep calling interested sellers
- is lead nurture part of the caller seat
- who handles the second call
- does the caller do follow ups

- follow up after they pick up
- who does follow up
- nurturing after the call
- do callers follow up with sellers
- long term follow up
- what happens to leads that aren't ready
## svc.cold_lists
+ label: Can I use my own lists?
+ next: comp.lists | price.records
+ svc: cold-calling
+ form
> Every list must satisfy the applicable consent, privacy, suppression, and outreach policies before use. List eligibility is set in your agreement, so the team confirms whether your own list fits.
- can i provide my own lists
- can i use my own data
- i already have a list
- can you call my list
- i have my own leads
- can i bring my own records
- do you accept client lists
- use my skip traced list
- call my existing database
- can you call my own contacts
- can i upload my list
- i have my own list of owners
- bring your own data

- bring my own list
- my own leads to call
- use my lists or yours
- own data to call
## svc.cold_dedicated
+ label: Is the caller dedicated to me?
+ next: svc.cold_experience | price.included
+ svc: cold-calling
> Yes. Each dedicated seat is assigned to your campaign under an agreed working schedule and service scope, rather than a rotating shared lead-generation pool.
- is the caller dedicated to my business
- is my caller only working on my campaign
- will the caller work for other clients
- is it a shared caller
- do i get my own caller
- is the caller assigned just to me
- do they work on other accounts
- full time dedicated caller
- is it the same caller every day
- is the caller shared with others
- one caller for my campaign only
- do i get the same person each time

- is the caller only mine
- is my caller dedicated
- does the caller work only for me
- dedicated to my team only
## svc.cold_experience
+ label: Are callers experienced?
+ next: svc.cold_fit | svc.cold_dedicated
+ svc: cold-calling
> Callers are dedicated and real estate-trained. The service is for US markets, in English.
- are the callers experienced
- how are callers trained
- how do you train your callers
- what experience do callers have
- are they trained in real estate
- how good are the callers
- are your callers professionals
- what's the quality of your callers
- do callers have real estate experience
- how do you hire callers
- how do you pick your callers
- who are the callers
- how many years experience do callers have

- caller training
- how well trained are they
- skill level of callers
- seasoned callers
- caller qualifications
- are your callers knowledgeable
- how skilled are the callers
- are callers trained in real estate
## svc.cold_english
+ label: Do callers speak English well?
+ next: svc.cold_experience | svc.cold_dedicated
+ svc: cold-calling
> Callers are dedicated and real estate-trained. The service is for US markets, in English.
- are callers fluent in english
- do callers speak english well
- do the callers have american accents
- is the caller's english good
- do callers speak clearly
- professional english communication
- will sellers understand the callers
- can i understand them on the phone
- is english their first language
- how is the caller's communication

- accent
- how good is their english
- fluent english
- native speakers
- do they speak clearly
- language skills
## svc.cold_location
+ label: Where are callers located?
+ next: svc.cold_experience | human.talk
+ form
> I don't have details on where callers are based. The team can answer that when they contact you.
- where are your callers located
- where are the callers based
- are callers overseas
- are the callers offshore
- are callers american
- do callers work remotely
- where do the callers sit
- are the callers in the philippines

- callers based overseas
- which country are callers in
- callers in the us
- where do the callers work from
- caller geography
- where do callers live
- are callers in the us or abroad
- are your callers based in the philippines
- where are the callers located
## svc.cold_fit
+ label: What if the caller isn't a fit?
+ next: svc.cold_supervise | price.contract
+ svc: cold-calling
> Raise the concern with your Omnikom contact. We review call quality and performance and determine corrective steps, coaching, or reassignment under the agreed service terms.
- what if the caller isn't a good fit
- can i replace my caller
- what if i don't like the caller
- can i change callers
- what if the caller is bad
- caller not performing
- do you replace callers
- what if the caller quits
- what if my caller leaves
- caller replacement policy
- i'm unhappy with the caller
- what happens if the caller doesn't work out
- can i get a different caller
- what if the caller is no good

## svc.cold_supervise
+ label: Who supervises the callers?
+ next: svc.cold_ops | svc.cold_reports
+ svc: cold-calling
> Omnikom oversees the calling operation with campaign management and quality review according to the service scope, including supervisor oversight, coaching, and QA.
- who supervises the callers
- who checks the calls
- how do you monitor call quality
- do you review calls
- is there a supervisor
- who coaches the callers
- how do you make sure calls are good
- who is in charge of the callers
- how is quality managed
- do you do qa on calls
- quality assurance

- call monitoring
- who checks quality
- are calls reviewed
- who watches the callers
- caller management
- who manages the callers day to day
- is there quality assurance
- how do you monitor callers
- who keeps the callers accountable
- is call quality monitored
- does someone oversee the callers' work
- who oversees the reps
- is someone overseeing the callers
## svc.cold_ai
+ label: Are the callers AI?
+ next: svc.cold_how | chat.llm
+ svc: cold-calling
> The dedicated cold-calling service is a dedicated full-time real estate caller, not an AI voice. We combine people, workflows, and technology.
- do you use ai voice callers
- are the callers real people
- are the calls made by robots
- is the calling done by ai
- are the callers humans
- do you use robocalls
- are the calls automated
- do you use ai to call sellers
- ai cold calling
- is it a real person calling homeowners
- do you use pre recorded calls
- are your callers bots
- ai dialer
- human callers or ai
- do you use artificial voices

- robocalls
- are they bots
- automated calling
- are calls made by machines
- ai voice calls
- are real humans calling
- synthetic voices
- wouldn't an AI caller be cheaper
- AI bots could do this for less
## svc.cold_scripts
+ label: Scripts
+ next: how.connect | svc.cold_ops
+ svc: cold-calling
> Calling technology and scripts are part of the service. We agree on approved scripts, data use, qualification, calendars, reporting, and handoffs with you, and your approvals stay with you.
- what scripts do the callers use
- can i approve the script
- can i see the script
- who writes the script
- can i customize the script
- do you have call scripts
- what do callers say
- can we edit the script
- script approval
- do you use scripts or freestyle
- how are scripts created
- my own script

- script control
- my own call script
- call script approval
- who writes the scripts
- do you provide scripts
- can i see the call script
- who creates the call scripts
- are scripts included
- who writes the scripts the callers use
- do callers use a script you write
- do you make the scripts the callers read
## svc.cold_nego
+ label: Do you close or negotiate?
+ next: how.control | svc.cold_appointments
+ svc: cold-calling
> No. Offers, negotiation, licensed representation, legal advice, and closing remain with you and your authorized professionals. Omnikom creates and documents the property-owner conversations.
- do you close deals
- do you negotiate with sellers
- will you make offers
- do you sign contracts for me
- will the caller negotiate
- do you represent me in the deal
- do you handle the closing
- do you list homes
- do you buy and sell properties
- will you talk price with sellers
- do you make offers on my behalf
- do you do the deal
- can the caller make an offer

- do callers negotiate
- can the caller close deals
- contract signing by callers
- do callers talk price with sellers
## svc.cold_reports
+ label: What will I see in reports?
+ next: how.reporting | svc.cold_leadinfo
+ svc: cold-calling
> Available activity and campaign measures, meaningful conversation outcomes, qualified lead handoffs, and observations that help improve the campaign.
- what will i see in reports
- do you send reports
- how do i see call activity
- what metrics do you report
- will i get a dashboard
- how often are reports sent
- do you report on call volume
- what numbers do you share
- reporting details
- can i see call stats
- is there campaign reporting
- how will i track performance
- what does the report look like

- caller stats
- activity reports
- performance reporting
- can i see call numbers
- dashboard for activity
- what metrics do i get
- what do the reports show
- what reporting do i get
- what will the reports include
- what's in a report
- how is activity reported
## svc.isa
+ label: ISA & lead conversion
+ next: svc.isa_vs_cold | svc.overview | price.other_services
+ svc: isa
> Omnikom's Inside Sales Agents help your team respond to inquiries, reconnect with past leads, qualify interest, and coordinate appointments. Notes and next actions are kept in your existing CRM.
- tell me about isa support
- what does the isa service do
- lead conversion service
- what is lead conversion
- do you offer isas
- tell me about isa and lead conversion
- inbound lead follow up
- do you reactivate old leads
- can you nurture my leads
- who responds to my new inquiries
- speed to lead
- do you handle my database
- isa support for my team
- lead follow up service

- what does an isa do
- explain the isa service
- what is inside sales
- isa service details
## svc.isa_limits
+ label: What ISAs can and can't do
+ next: comp.texting | svc.isa
+ svc: isa
> ISAs support inquiry response, permitted database reactivation, nurture, qualification, appointment coordination, and CRM notes. Licensed representation, pricing advice, negotiations, and commitments remain with your authorized professionals.
- can the isa negotiate
- can an isa give pricing advice
- what can't the isa do
- do isas handle licensed work
- will the isa talk about price
- limits of isa service
- can the isa show homes
- can the isa sign anything
- do isas represent my clients
- are isas licensed
- what is the isa not allowed to do
- can an isa close a deal

- isa responsibilities
- isa boundaries
- what does an isa not do
- scope of isa work
- limits of isa
## svc.isa_vs_cold
+ label: Cold caller or ISA?
+ next: svc.cold | svc.isa
+ ask: biz
> Cold callers initiate new property-owner conversations, while ISAs develop incoming or existing interest. Which of those is your bigger gap right now?
- what's the difference between a cold caller and an isa
- cold caller vs isa
- isa or cold caller which do i need
- how is an isa different
- do i need an isa or a caller
- difference between cold calling and lead conversion
- should i start with cold calling or isa
- caller versus isa
- are isas and callers the same
- isa vs cold call
- which one is for new leads
- is an isa the same as a cold caller

## svc.marketing
+ label: Real estate marketing
+ next: svc.marketing_notincl | svc.overview | price.other_services
+ svc: marketing
> Omnikom's marketing specialists coordinate content, prepare branded assets, and support approved listing, social, and email campaigns using your guidelines and tools. Your team keeps factual accuracy, strategy, approvals, and brokerage advertising compliance.
- tell me about marketing support
- what does your marketing service include
- do you do social media
- can you make listing materials
- content calendar
- do you run email campaigns
- real estate marketing service
- can you post on social for me
- do you create branded assets
- marketing for my listings
- do you do flyers
- can you handle my social media
- what marketing do you do
- marketing specialists
- do you help with listing marketing
- email marketing help

- marketing help
- what marketing do you provide
- real estate marketing support
- content and social
- marketing services for agents
## svc.marketing_notincl
+ label: What marketing doesn't include
+ next: svc.marketing | price.team
+ svc: marketing
> Paid media, ad spend, advanced video, photography, new websites, large-scale SEO, and software fees are not automatically included. Those would be scoped separately.
- do you run paid ads
- do you do seo
- do you do photography
- do you do video
- can you run facebook ads
- do you manage google ads
- do you design websites
- is paid media included
- do you shoot listing videos
- is software included in marketing
- what marketing is not included
- drone photos
- do you do ppc

- is ad spend part of it
- does marketing include a website
- do you do paid ads
- does marketing include ad spend
- are websites included
## svc.transaction
+ label: Transaction coordination
+ next: svc.transaction_limits | svc.overview | price.other_services
+ svc: transaction
> Omnikom helps organize active transactions with broker-supervised administration, clear checklists, document follow-up, and deadline visibility. We coordinate authorized routine updates and file status so your agents can focus on clients.
- what is transaction coordination
- tell me about transaction support
- do you offer a transaction coordinator
- what does a tc do
- can you manage my closings
- contract to close help
- do you handle paperwork
- transaction coordinator service
- deadline reminders
- can you chase documents
- help with escrow paperwork
- coordinate my files
- do you manage deals from contract to close
- tc service
- document follow up
- closing coordination

- can your team take care of transaction coordination for us
## svc.transaction_limits
+ label: TC limits
+ next: svc.transaction | comp.licensed
+ svc: transaction
> Responsibilities and file capacity depend on state rules, transaction type, brokerage procedures, and the proposal. Legal advice, contract interpretation, negotiations, and licensed or restricted work remain with authorized professionals.
- can the tc negotiate
- does the tc give legal advice
- how many files can you handle
- unlimited transactions
- can the tc interpret contracts
- what can't the transaction coordinator do
- do you handle my brokerage compliance
- is the tc licensed
- limits on transaction files
- can the tc talk to the other agent
- what are the limits of transaction coordination
- file capacity
- does the tc communicate with clients
- state rules for transaction coordinators

- tc capacity
- tc scope
- what a tc can and can't do
- how many transactions at once
- tc file limits
## svc.production_team
+ label: Managed Production Team
+ next: price.team | svc.team_dedicated | how.overview
+ svc: production-team
+ form
> A managed Production Team connects cold calling, ISA follow-up, marketing, and transaction support around your existing business. Your proposal defines roles, schedules, and specialist support.
- what is a production team
- complete team
- build a full team
- how does the production team work
- what's in a production team
- connect all the services
- all four services together
- a team around my business
- managed team
- full production support
- can i get everything together
- build my team
- do you offer a bundle
- a complete team for my brokerage

- complete team offering
- a whole team not just one role
- bundled team
- everything in one package
- what is the managed production team
- explain the production team
- tell me about the production team
- production team details
- what does the production team include
- the production team, what is it exactly
- what does production team mean
## svc.team_dedicated
+ label: Dedicated or shared team?
+ next: svc.production_team | price.team
+ svc: production-team
> The structure depends on the role and workload. Recurring high-volume functions may use dedicated staff, while specialist work can use agreed shared capacity. Your proposal defines the assignments, schedules, and capacity.
- will our production team be dedicated or shared
- are the team members dedicated to me
- do i get dedicated staff for the team
- are the specialists shared
- is the isa dedicated
- is the marketing person dedicated
- shared capacity
- dedicated vs shared staff
- are the team members full time
- do they work for other clients too
- who is on my production team
- how big is the production team

## svc.one_service
+ label: Start with one service?
+ next: svc.recommend | svc.overview | price.base
+ ask: biz
> Yes. Start with your most important operational need and expand into additional functions when it makes sense. Some clients start with prospecting; others need a coordinated Production Team.
- can we start with one service
- can i pick just one service
- can i start small
- can i start with only isa
- do i need all four services
- can i try one service first
- is it all or nothing
- can i choose what i need
- do i have to take the whole package
- just one function please
- one service only
- can i add services later
- can i mix and match

- can i buy just one service
- must i take everything
- can i choose a single service
- do i need to take the full package
## svc.recommend
+ label: Which should I start with?
+ next: svc.cold | svc.isa | svc.production_team
+ yes: svc.cold
+ ask: biz
> It depends on your biggest bottleneck: finding sellers points to cold calling, slow follow-up points to ISA support, and several gaps point to a Production Team. What are you struggling with most?
>biz=wholesaler> Wholesalers usually start with cold calling to find off-market owners and hand documented opportunities to the acquisition team. Want to hear how that works?
>biz=investor> Investors usually start with cold calling aligned to their buy box, and add other functions later. Want to hear how that works?
>biz=brokerage> Brokerages often start with dedicated cold callers for agent teams, or a Production Team for a broader setup. Which sounds closer to what you need?
>biz=team> Agent teams often start with cold calling for listing opportunities, or add ISA support if leads are slipping. Which is the bigger gap for you?
- what do you recommend
- what's best for me
- where should i start
- which one do i need
- help me pick a service
- what would you suggest for my business
- i'm not sure which service fits
- which service is most popular
- what do most people start with
- recommend a starting point
- what should i buy first
- which is right for me
- what's the best option for me

- what should i start with
- what service is right for me
- which one do you recommend
- what would you suggest for me
- where should i begin
## svc.not_offered
+ label: What you don't do
+ next: svc.overview | svc.cold_nego
> Omnikom is a managed production-support partner, not a generic virtual assistant task list. I only see four services: Cold Calling, ISA & Lead Conversion, Marketing, and Transaction Coordination.
- do you do web design
- do you build crms
- do you do bookkeeping
- do you provide leads
- do you offer property management
- can you do my taxes
- do you do data entry
- can you do admin tasks
- do you do mortgage services
- do you offer insurance
- can you do general virtual assistant work
- is there anything you don't offer

- things you don't offer
- what's outside your service
- services you don't provide
- can you handle my listings
- what is not included in your services
- what do you not offer
- what services do you not provide
- do you offer lists
- what's outside your scope
- what's outside your services
- what can't you do for us
- which services are not available
- what can't you help us with
- tell me what you don't handle
## svc.buy_leads
+ label: Do you sell leads?
+ next: svc.cold | price.per_lead
+ svc: cold-calling
> No. We're not selling a spreadsheet of names or marketplace leads. We help you establish repeatable direct-to-owner outreach with people, quality management, and a defined handoff.
- are you a lead generation company
- do you provide lead lists
- do you sell data
- are you a lead vendor
- is this a lead gen service
- do you sell seller leads
- can i just buy a list
- are the leads shared with other buyers
- do you sell exclusive leads
- do you resell leads
- bought leads or generated
- lead lists for sale
- buy a list
- purchase leads from you
- do you sell contact lists
- can i buy lists from you
- are leads for sale
`;
