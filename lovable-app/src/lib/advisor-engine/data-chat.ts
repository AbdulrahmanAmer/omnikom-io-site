// Intent library, part 1: small talk, the Advisor itself, trust questions, people to talk to, off-topic.
// Format (parsed by library.ts): "## id", ">" reply (">n,market>" = variant used when those slots are known),
// "+ key: value" settings, "- " phrasing. Every reply is pre-written; the engine never generates facts.
// Contact: hello@omnikom.io is the team address the site shows.

export const DATA_CHAT = String.raw`
## chat.greeting
+ label: Say hello
+ next: price.base | svc.overview | how.overview
> Hi, I'm the Omnikom Advisor, an automated assistant. Ask me about pricing, our services, or how working with us would look.
- hey
- good afternoon
- good evening
- sup
- hello omnikom
- hi there
- helo
- hellooo
- heyy

- anybody there
- is anyone there
- hello there
- hey you
- greetings
- hi again
- hello again
- hey hey
- heya
- good day
- hey friend
- hi hi
- greetings to you
- hey, anyone around
- hi omnikom folks
- hello to the omnikom crew
## chat.howareyou
+ label: How are you
+ next: price.base | svc.overview | chat.capabilities
> I'm doing fine, thanks for asking. What would you like to know about Omnikom?
- how are you
- how are you doing
- how is your day
- hows your day going
- you good
- how do you do
- how r u
- whats going on
- hope you're well
- how are things

- how are you doing today
- how have you been
- how is your day going
- how's your day
- how are you feeling
- you doing ok
- how's your morning
- what's new with you
- how are you today
## chat.thanks
+ label: Thanks
+ next: price.base | how.overview | human.talk
> You're welcome. If anything else comes up about pricing, services, or setup, just ask.
- thank you
- thank you so much
- ty
- appreciate it
- thanks for the help
- thanks that helps
- awesome thanks
- thankyou
- tnx

- thanks so much
- many thanks
- great, thanks
## chat.bye
+ label: Goodbye
+ next: price.base | human.talk
> Thanks for stopping by. If you want to pick this up with the team later, the Get Started form is always there.
- bye
- see you
- see ya
- cya
- i have to go
- gotta go
- that's all
- that is all i needed
- have a good one
- take care
- im leaving now
- nothing else
- no more questions

- bye bye
- catch you later
- i'm heading out
- that's all for now, bye
- later
- ciao
- good night
## chat.ok
+ label: Okay
+ next: price.base | svc.overview | how.overview
> Sounds good. Ask me anything else about pricing, services, or how setup works whenever you like.
- okay
- i see
- understood
- fine
- great
- good to know
- noted
- ok cool
- that works
- right
- okey dokey

- that makes sense
- fair enough
- sure thing
- gotcha
- okay got it
- alrighty
- understood, thanks
- yeah ok
- i see, ok
- sounds great
- works for me
## chat.lol
+ label: Laugh
+ next: price.base | svc.overview
> Ha, fair enough. If you want to get back to pricing or services, I'm ready.
- lol
- funny
- hehe
- rofl
- nice one
- good one
- you made me laugh
- lolol

- ha
- ha ha ha
## chat.yes
+ label: Yes
+ next: price.base | svc.overview | how.overview
> Good. Pick a topic and I'll take it from there: pricing, services, or how setup works.
- yes
- yeah
- yup
- sure
- of course
- definitely
- please do
- ya
- uh huh
- correct

- go ahead
- do it
- let's do it
- yes go on
- yes sure
- okay yes
## chat.no
+ label: No thanks
+ next: price.base | human.talk
> No problem. I'm here if you think of anything else.
- no
- nah
- no thank you
- not now
- maybe later
- not right now
- no im good
- not interested
- pass
- no that's it

- that is everything
- no that's it thanks
- no, not now
- no need
- i'm fine thanks
## chat.compliment
+ label: Compliment
+ next: price.base | svc.overview
> Thank you. I keep my answers close to what Omnikom has published, so ask away.
- you're helpful
- nice
- great answer
- good bot
- you're good at this
- that was helpful
- impressive
- you're smart
- that's a good answer
- well done
- love it
- perfect
- brilliant

- pretty good bot
- good job
- that was a great answer
- that's awesome
- this is pretty neat
- cool tool you have here
- pretty cool stuff
## chat.bot
+ label: Are you a person
+ next: chat.llm | human.talk | chat.capabilities
> I'm Omnikom's automated Advisor, not a person. I answer from what's published on this site, and I can pass you to the team whenever you want.
- is this a robot
- is this automated
- am i chatting with a real person
- are you a person or a machine
- who am i talking to
- are you real
- r u a bot
- is this a chatbot
- who are you
- what are you
- is a human typing this

- am i talking to a human or a robot
- is this a human
- is this a real person or a bot
- are you human
- am i chatting with a machine
- are you an actual person
- is a person typing this
- are you a robot
- are you automated
- is this an automated chat
- am i chatting with a bot
- are you an automated assistant
## chat.llm
+ label: Are you AI
+ next: chat.bot | human.talk | chat.capabilities
> I'm Omnikom's automated Advisor, not a person. I'm not a generative AI model either: every reply is pre-written from Omnikom's own published pages.
- are you chatgpt
- are you ai
- is this ai
- are you powered by gpt
- are you artificial intelligence
- do you use ai
- which ai model are you
- are you an llm
- are you claude
- how were you built
- how do you know all this
- are you generative ai
- is this gpt
- do you learn from me

- who built you
- who created you
- what are you built with
- what technology are you
## chat.name
+ label: Your name
+ next: chat.capabilities | price.base
> I'm the Omnikom Advisor, an automated assistant on this site. I don't have a personal name.
- what is your name
- who should i say i talked to
- your name
- tell me your name
- what do they call you
- are you called something
- name please

- who am i speaking to
- what do i call you
- do you have a nickname
- what's your name again
- what are you called
## chat.capabilities
+ label: What can you do
+ next: price.base | svc.overview | how.overview
> I can answer questions about pricing, the four services, how setup works, CRMs, compliance basics, and who we work with. I can also carry what you tell me into the Get Started form so you don't retype it.
- what can you help with
- help
- what do you know
- what can i ask
- what are you able to do
- what topics do you cover
- can you help me
- i need help
- what are your features
- what questions can you answer
- show me what you can do
- menu
- options

- what are you for
- what kind of questions work
- how do you help
- what are you good for
- what do you know about
## chat.repeat
+ label: Say that again
> Here it is once more.
- repeat that
- can you repeat that
- what did you say
- repeat please
- one more time
- can you say that again
- i missed that
- pardon
- sorry what was that

- what was that again
## chat.confused
+ label: I don't get it
+ next: price.base | svc.overview | human.talk
> Let me make it simpler. I can tell you what it costs, what the services are, or how it starts, and the team can take anything else.
- what
- huh
- i don't understand
- i do not get it
- that doesn't make sense
- confused
- what do you mean
- i'm lost
- im confused
- can you explain that simply
- explain it like i'm five
- that was unclear
- not following
- can you simplify that

- i'm not following
- it makes no sense
- what do you mean by that
- i don't follow
- explain that more simply
- say it simpler
- use simpler words
- can you rephrase that
- too confusing
- that went over my head
- not getting this
## chat.sorry
+ label: Sorry
+ next: price.base | svc.overview
> No need to apologize. What would you like to know?
- sorry
- oops
- apologies
- excuse me
- my mistake
- i apologize
- sorry i meant something else

- oops my mistake
- excuse me, sorry
- pardon me
- sorry for the confusion
## chat.wait
+ label: One moment
+ next: price.base | svc.overview
> Take your time. I'm here when you're ready.
- wait
- one sec
- hold on
- hang on
- just a moment
- one moment
- let me think
- let me check
- hold up
- gimme a sec

- wait a sec
- hold on a second
- just a minute
- bear with me
- one second
## chat.test
+ label: Testing
+ next: price.base | svc.overview
> I'm here and working. Ask me about pricing, services, or setup.
- test
- testing
- hello is anyone there
- can you hear me
- are you there
- ping
- are you online
- check
- anyone home

- is this working
- hello is this on
- mic check
- just testing
- is this on
- hello, testing
- just seeing if this works
- checking if the chat works
## chat.joke
+ label: Tell a joke
+ next: price.base | svc.overview
> I'll leave the comedy to people. I'm better with pricing and services, so ask me about those.
- say something funny
- make me laugh
- joke
- tell me something interesting
- sing a song
- write me a poem
- tell me a story
- entertain me
- do you have a sense of humor

- know any good jokes
- tell me a funny story
- got a joke for me
- crack a joke
- make me smile
- joke please
## chat.offtopic
+ label: Something else
+ next: price.base | svc.overview | human.talk
> That's outside what I can help with. I stick to Omnikom's pricing, services, setup, and who we work with.
- what's the weather
- what is the weather in paris
- what's your favorite color
- tell me about the president
- how do i cook pasta
- what's the best restaurant nearby
- can you help me with my homework
- translate this into spanish
- what's bitcoin at
- recommend a movie
- who is the best football team
- what's the meaning of life
- write me some code
- do you like pizza
- where is the nearest gas station
- can you book me a flight
- what is two plus two

- write a song
- what's the stock price
- bitcoin price
- what's in the news
- teach me to code
- translate this for me
- what's 2 plus 2
- who is the president
- movie recommendations
- sports scores
- who won the election
- what's the best pizza
- give me a recipe
- how tall is mount everest
- what's the score of the game
- tell me about the stock market
- who is the richest person
## chat.legaladvice
+ label: Legal advice
+ next: comp.general | human.talk
> I can't give legal advice. For questions about what is allowed in your situation, a qualified professional is the right person, and we review responsibilities with you before any outreach.
- can you give me legal advice
- is that legal for me
- give me a legal opinion
- will i get sued
- am i liable
- do i need a lawyer
- is it legal in my situation
- should i talk to an attorney first
- what are my legal risks
- can you tell me if this is legal for my business
- are you a lawyer
- legal opinion please

## chat.abuse
+ label: Frustrated
+ next: human.talk | price.base
> I'd rather keep this useful. If something frustrated you, tell me what, or I can pass you to the team.
- you suck
- you are stupid
- this is garbage
- you're an idiot
- worthless bot
- screw you
- what a dumb bot
- you're useless
- go away
- you are terrible
- idiot
- stupid bot
- f you

- shut your mouth
- you're stupid
- you are garbage
- piss off
- you're a useless bot
- this bot is terrible
- this is the worst chatbot
## chat.frustrated
+ label: Not helping
+ next: human.talk | price.base
+ form
> Sorry I'm not getting it. I can't answer everything, and the team can, so the Get Started form is the quickest way to put your question to them.
- you're not helping
- that's not what i asked
- this is not useful
- you keep repeating yourself
- wrong answer
- that is not what i meant
- not smart at all
- this bot is dumb
- you are not getting it
- you didn't answer my question
- thats not an answer
- useless

- you're not understanding me
- this is a waste of time
- you keep not answering
- useless answers
- i asked something else
- that doesn't answer my question
- this is frustrating
- stop repeating yourself
- that's not helping
- stop dodging my question
- still not what i asked
- you are not listening
## trust.what
+ label: What is Omnikom
+ next: svc.overview | who.general | price.base
> Omnikom provides fully managed real estate production support: Cold Calling & Seller Prospecting, ISA & Lead Conversion, Real Estate Marketing, and Transaction Coordination. Start with one function or connect them in a managed Production Team around your existing business.
+ svc: production-team
- what does omnikom do
- tell me about omnikom
- what is this company
- what do you guys do
- what's your business
- who is omnikom
- what does your company do
- explain omnikom
- what is omnikom io
- what's this site about
- what is this
- what do you offer exactly
- omnikom meaning

- what is omnikom exactly
- describe your company
- give me an overview of omnikom
- introduce yourselves
- what's this company about
- what is this site
- what is omnikom about
- what's omnikom
- what does omnikom do for agents
- tell me what you are
- who is omnikom and what do you do
- what is your company and what does it do
- what's omnikom's registered business name
- the legal name of your business
## trust.real
+ label: Is it a real company
+ next: trust.contact | cmp.staffing | human.talk
> Omnikom is a managed real estate production-support partner. We combine people, workflows, and technology to deliver scoped services. For anything you want confirmed before you commit, the team is at hello@omnikom.io.
- is this a real company
- is omnikom legit
- can i trust you
- is this a scam
- are you legitimate
- is this for real
- how do i know you're real
- is omnikom a legitimate company
- can i trust omnikom
- sounds too good to be true
- is it a scam
- are you trustworthy
- do you really exist

- are you a legit company
- is omnikom real
- are you a genuine business
## trust.where
+ label: Where are you based
+ next: trust.contact | human.talk
> I don't have an office address to share here. The team can answer that directly at hello@omnikom.io.
- where is your office
- where is omnikom headquartered
- do you have an office
- where is your company
- hq location
- are you a us company
- where are you guys from
- physical address

- which city are you in
- what's your location
- where's your head office
## trust.contact
+ label: Contact details
+ next: human.talk | price.base
+ form
> You can reach the team at hello@omnikom.io, or send your details through the Get Started form and they will contact you.
- contact information
- how do i reach omnikom
- how do i get in touch
- where can i email you
- give me your contact info
- contact
- contact us
- how can i reach someone
- whats the best way to contact you
- do you have an email

- what's your email address
- can i email you
- how can i reach someone by email
- best way to contact omnikom
- contact details please
## trust.phone
+ label: Phone number
+ next: trust.contact | human.talk
+ form
> I don't have a phone number to share here. Email hello@omnikom.io, or use the Get Started form and the team will contact you.
- can i call you
- number to call
- is there a phone line
- can i phone you
- do you have a hotline
- telephone number
- whats ur number
- customer service number
- is there a number i can call

- call you on the phone
- what's your phone line
- telephone number for sales
- do you pick up the phone
- is there a number i can ring
- do you have a phone line
- phone number please
- can i ring you
## trust.founder
+ label: Who founded it
+ next: trust.history | trust.contact
> I don't have verified details about the founders to share here. The team can tell you directly at hello@omnikom.io.
- who founded omnikom
- who is the ceo
- who started the company
- who's behind omnikom
- tell me about the founder
- who is the owner
- who is the founder
- meet the team
- who is on your team
- who are the people behind this
- can i talk to the owner
- leadership team

- who owns the company
- who is in charge there
## trust.history
+ label: How long in business
+ next: trust.proof | trust.contact
> I don't have verified company numbers to share here, such as years in business or how many clients we've served. The team can speak to that at hello@omnikom.io.
- how long have you been in business
- how many years of experience do you have
- how old is the company
- when was omnikom founded
- how many agents have you worked with
- how big is the company
- how many people work there
- what's your track record
- how established are you
- how many customers do you serve
- how many companies have you helped
- years in business
- company size

- how long have you been operating
- when did you start
- how long have you existed
- how many customers do you have
- how big is omnikom
- how many agents use you
- when was omnikom started
- how long has omnikom been around
## trust.proof
+ label: Testimonials and results
+ next: trust.samples | res.expect | human.talk
> I can't share client names, testimonials, or results here, and I won't make any up. Ask the team what they can show you at hello@omnikom.io.
- do you have testimonials
- can i see case studies
- any reviews
- can i talk to a past client
- show me results from other clients
- do you have references
- got any success stories
- who have you worked with
- customer reviews
- proof that this works
- can you name some customers
- client list
- social proof
- what do your clients say

- who else do you work with
- other clients you serve
- any customers i can ask about
- reference customers
- success stories
- examples of past clients
- who uses omnikom
- who are some of your clients
- can i see your clients
- any customer references
- names of your customers
## trust.samples
+ label: Hear a caller
+ next: trust.proof | human.talk
+ form
> Our pages do not offer call samples. The Get Started form puts that request in front of the team.
- can i hear a caller
- any call samples
- can i hear how your callers sound
- audio samples
- do you have a demo call
- can i hear a call before i start
- sample recordings
- what do your callers sound like
- listen to calls
- see a sample lead
- can i see what a lead looks like
- sample report

- audio of a call
- call recordings i can hear
- sample audio
- call samples
- hear what a call sounds like
- play a call
- can i hear a recording
- do you have sample call audio
- can i listen to a call
- can i hear how calls sound
- any example call recordings
## trust.privacy_chat
+ label: Is this chat private
+ next: trust.privacy_policy | human.talk
> This chat runs in your browser, and what you type here isn't sent to anyone. The team only gets your details if you submit the Get Started form.
- do you save my messages
- who sees what i type here
- is this conversation recorded
- does the team see this chat
- are you storing my answers
- is this chat saved
- do you keep my info from this chat
- will the team read this
- is anyone reading this
- what happens to what i type
- does this chat send my data anywhere
- is this being logged

- is this conversation private
- do you save what i type
- are my chats saved
- is anything i say here stored
- is this chat confidential
## trust.privacy_policy
+ label: Privacy policy
+ next: trust.privacy_chat | trust.contact
> Our [Privacy Policy](/privacy) explains how information is handled and what choices you have. For a specific question, the team is at hello@omnikom.io.
- what is your privacy policy
- how do you handle my data
- is my information safe
- do you sell my information
- where can i read the privacy policy
- how do you protect my data
- privacy
- do you share my details
- terms and privacy
- gdpr
- cookie policy

- what do you do with my personal information
- how is my personal data used
## trust.credentials
+ label: Licenses and insurance
+ next: trust.contact | human.talk
> I don't have licensing, insurance, or accreditation details to share here. The team can answer that at hello@omnikom.io.
- are you insured
- are you bonded
- do you have a real estate license
- are you accredited
- are you bbb accredited
- are you registered
- is omnikom a registered company
- what is your legal entity
- are you an llc
- business license
- do you carry insurance

- any licenses or certifications
- what certifications do you hold
- do you have any accreditations
- do you carry liability coverage
- does omnikom have business insurance
- is omnikom covered by liability insurance
## human.talk
+ label: Talk to someone
+ next: price.base | how.after_form
+ form
> Of course. Share a few details on the Get Started form and our team will contact you to talk it through. Anything you've told me here is already filled in.
- talk to someone
- talk to a person
- i want to speak to a human
- can i talk to your team
- let me talk to a real person
- connect me with someone
- speak with someone
- i need to talk to a person
- can a human help me
- put me through to your team
- talk to sales
- speak to a representative
- i'd like to talk to somebody
- real person please
- human please

- connect me to your team
- put me through to sales
- talk with your sales team
- have someone contact me
- a person from omnikom to reach out
- i'd like someone to call me
- speak with a representative
- can i talk to a rep
- have your team email me
- i want a human
- let me speak to a person
- can a real person help me
- i'd rather talk to a human
- get me a real person
- connect me with a person
- talk to sales
- speak with your sales team
- reach your sales department
- sales team contact
## human.call
+ label: Book a call
+ next: how.after_form | trust.contact
+ form
> I can't book a time from here. The Get Started form is the way to ask for a call, and the team will contact you using the details you give.
- can someone call me
- call me
- schedule a call
- book a call
- i want a call back
- can i set up a meeting
- can we hop on a call
- set up a call with your team
- request a callback
- can i book a demo
- can we talk on the phone
- i'd like a call
- when can we talk
- arrange a call

- i want to book a meeting
- schedule a meeting
- book a time with you
- set up a call
- find a time to talk
- meeting with the team
## human.demo
+ label: Demo or trial
+ next: human.talk | price.base
+ form
> I don't see a demo or free trial in what's published. The Get Started form is a request, and the team contacts you to discuss scope, onboarding, and commercial terms before activation.
- do you offer a demo
- is there a free trial
- can i try it first
- do you have a trial period
- can i test the service
- is there a free consultation
- free demo
- do you offer a pilot
- is there a free sample
- trial run
- try for a week
- free audit
- do you do free consultations

- is there a trial period
## human.live
+ label: Live chat
+ next: human.talk | trust.contact
+ form
> This chat is automated. For a live conversation, the team can contact you after you send the Get Started form, or you can write to hello@omnikom.io.
- can i chat with a live agent
- connect me to live support
- is anyone available right now
- can i talk to someone right now
- i need someone now
- is there live support
- is a real person online
- can i get immediate help
- urgent
- i need help right away
- anyone available
- how do i reach a human right now
- live agent

## human.status
+ label: I already sent the form
+ next: trust.contact | how.after_form
> I can't see form submissions from here. If you've sent the form and haven't heard back, email hello@omnikom.io and mention it, and the team will look into it.
- i filled out the form what now
- i submitted the form but nobody contacted me
- did you get my form
- nobody has called me back
- i sent a request and heard nothing
- did my submission go through
- no response yet
- i'm still waiting to hear back
- i never got a confirmation
- i submitted my details yesterday
- has anyone seen my request
- i already applied
- follow up on my request
- haven't heard back from you

- nobody got back to me
- filled the form and heard nothing
- no one replied to my form
- still no response from the team
- i submitted my details but no reply
- did my form go through
## cust.existing
+ label: I'm a client
+ next: trust.contact | human.talk
> For anything on an existing account, the team is the right place: hello@omnikom.io. I can only answer general questions about Omnikom.
- i'm already a client
- i have a problem with my account
- i need support for my current service
- i'm an existing customer
- my caller didn't show up
- i need to talk about my current campaign
- account question
- how do i contact support
- customer support
- i have an issue with my team
- existing client support
- login problem
- where do i log in
- client portal
- support

- already a client
- current customer here
- i'm an existing client
- existing account question
- i already work with you
## cust.cancel
+ label: Cancel my service
+ next: trust.contact | price.contract
> Cancellation terms are in your service agreement, and I can't see accounts here. Please write to hello@omnikom.io.
- i want to cancel my service
- cancel my account
- stop my subscription
- how can i end my contract
- i want to stop service
- terminate my agreement
- unsubscribe me from the service
- close my account
- how do i quit

- end my service
- terminate my plan
- i'd like to cancel my service
- how do i cancel
- quit the service
## cust.invoice
+ label: Billing question
+ next: trust.contact | price.base
> I can't see accounts or invoices. Please write to hello@omnikom.io for billing questions on an existing service.
- i have a billing question
- i need an invoice
- where is my invoice
- i was charged wrong
- question about my bill
- update my payment method
- i need a receipt
- change my billing info
- billing issue
- payment failed
- dispute a charge

- wrong charge on my account
- question about a charge
- double charged
- charged incorrectly
- i was billed twice
- there's a mistake on my invoice
- my invoice has an error
- problem with my bill
- charged the wrong amount
## jobs.apply
+ label: Jobs
+ next: trust.contact | price.base
> I don't have information on job openings. You can write to hello@omnikom.io.
- how do i apply for a job
- i want to work for omnikom
- do you have job openings
- careers
- i'm looking for a job
- i want to become a caller
- can i work as a cold caller for you
- employment opportunities
- send my resume
- i'm a caller looking for work
- do you hire callers

- looking for a job
- are you taking applications
- work at omnikom
- apply for a position
- caller jobs
- i want a job with you
- can i work for omnikom
## partner.vendor
+ label: Partnerships
+ next: trust.contact | price.base
> For partnerships, vendor offers, or media requests, please write to hello@omnikom.io. I can only answer questions about Omnikom's services.
- i want to partner with omnikom
- do you have an affiliate program
- can i resell your service
- i have a vendor offer for you
- we do seo for companies like yours
- i'm a journalist
- sponsorship request
- joint venture
- i want to sell you something
- advertising opportunity
- are you looking for partners
- referral program

- i want to pitch you a product
- vendor pitch
- become a partner
- affiliate program
- sponsorship
- press request
- reporter here
- advertise with you
- press inquiry
- i represent a media outlet
- affiliate partnership
## meta.pages
+ label: Where to read more
+ next: price.base | svc.overview | how.overview
> You can read more on [Pricing](/pricing), [Solutions](/solutions), [How It Works](/how-it-works), and the [FAQ](/faq).
- do you have a faq page
- where can i see more details
- is there a page about how it works
- show me the faq
- where is the pricing page
- website pages
- where can i learn more
- link me to the services page
- read more
- do you have documentation
- sitemap

- where can i find more information
- show me your pages
- give me the link to pricing
- what's on your website
## meta.start_over
+ label: Start over
+ next: price.base | svc.overview | how.overview
> Starting fresh. What would you like to know?
- new conversation
- clear everything
- restart
- forget everything i said
- wipe this chat
- start again

- let's start over
- restart the chat
- clear this chat
- start again from the top
- begin again please
## privacy.pii
+ next: human.talk | trust.privacy_chat
+ form
> Please don't share personal contact details in this chat. The Get Started form is the right place for them, and I'll carry over everything else you've told me.
- my email is
- my phone number is
- here's my number
- you can reach me at
- call me at
- email me at
- my name is
- this is my contact info
- my cell is
- text me at
## info.unpublished
+ label: Not on our pages
+ next: human.talk | price.base
+ form
> That is not on our pages. The Get Started form puts your question in front of the team.
- how much do you pay your callers
- what do your callers earn
- what is the hourly wage of a caller
- how much does a caller make per hour
- what are your reps paid
- what's the pay for your callers
- caller wages
- what do your reps make
`;
