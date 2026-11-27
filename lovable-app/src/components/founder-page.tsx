import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { BookButton } from "@/components/book-button";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

/**
 * The founder page (owner order 2026-11-27 23:38, copy: head-of-operations founder-page-copy.md, sections 1-11 as
 * written; section 12 is the page's title, description and Person JSON-LD in src/lib/site-seo.ts). One hero, then one
 * idea per section, each laid out differently. Every word below is checked against the copy file by
 * src/test/founder-page.test.tsx and deploy/check-founder-copy.mjs. Styles: "Founder page" block in styles.css.
 */
export function FounderPage() {
  return (
    <SiteShell>
      <section className="founder-hero">
        <div className="site-container founder-hero-grid">
          <div className="founder-hero-head">
            <p className="eyebrow">MEET THE FOUNDER</p>
            <h1>Ahmed (Dave) Hany Abdelrahman</h1>
            <p className="founder-hero-line">Building the team behind your next deal.</p>
          </div>
          <figure className="founder-portrait">
            <picture>
              <source
                type="image/avif"
                srcSet="/img/dave-portrait-430.avif 430w, /img/dave-portrait-854.avif 854w"
                sizes="(max-width: 640px) 20rem, 430px"
              />
              <source
                type="image/webp"
                srcSet="/img/dave-portrait-430.webp 430w, /img/dave-portrait-854.webp 854w"
                sizes="(max-width: 640px) 20rem, 430px"
              />
              <img
                src="/img/dave-portrait-430.jpg"
                width={430}
                height={644}
                alt="Ahmed (Dave) Hany Abdelrahman, Founder and CEO of Omnikom"
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </figure>
          <div className="founder-hero-body">
            <p>
              Founder & CEO of <strong>Omnikom</strong>, Dave brings together hands-on sales
              experience, team leadership, entrepreneurship, and technology to help real estate
              businesses operate with greater consistency.
            </p>
            <p>
              His belief is simple: producing agents, brokerages, wholesalers, and investors should
              spend more time on the relationships and decisions that move deals forward—and less
              time building, training, and managing every function behind them.
            </p>
            <div className="founder-actions">
              <Button asChild>
                <Link to="/get-started" search={{ interest: "production-team" }}>
                  Build My Team <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
              <BookButton variant="outline" label="Book a Conversation" />
            </div>
            <p className="founder-hero-tags">
              <em>
                Sales leadership · Real estate operations · Managed teams · Technology & automation
              </em>
            </p>
          </div>
        </div>
      </section>
      <section className="founder-section">
        <div className="site-container founder-split">
          <h2>An Operator First. An Entrepreneur by Design.</h2>
          <div className="founder-prose">
            <p className="founder-lead">
              Dave's career has been built where business development, people, and execution meet.
            </p>
            <p>
              He has worked from the front lines of outbound calling and customer conversations to
              managing sales teams, building acquisition systems, leading commercial relationships,
              and launching technology-enabled businesses. Those experiences shaped a practical view
              of growth: more tools and more hires do not necessarily create a better operation. A
              clear process, skilled people, responsible management, and accountability do.
            </p>
            <p>
              Across telecommunications, customer operations, advertising technology, digital
              marketing, software, and real estate, he saw the same recurring challenge. Businesses
              could identify opportunities, but too often the work required to reach, qualify,
              nurture, and support those opportunities was fragmented across people, vendors,
              spreadsheets, and disconnected systems.
            </p>
            <p className="founder-statement">
              Omnikom was built to bring those moving parts together.
            </p>
            <p>
              Today, the company is focused on supporting producing real estate businesses with
              managed prospecting, inside sales, marketing execution, and transaction
              administration—working alongside the client's existing team and tools.
            </p>
          </div>
        </div>
      </section>
      <section className="founder-section founder-tint">
        <div className="site-container">
          <div className="founder-head">
            <h2>Built on Real Sales Floors, Commercial Teams, and Operating Experience.</h2>
            <p className="founder-intro">
              Dave's background spans hands-on outbound selling, sales coaching, account leadership,
              campaign management, and business development across international markets.
            </p>
          </div>
          <p className="founder-list-lead">
            His professional journey includes work associated with:
          </p>
          <dl className="founder-roles">
            <div className="founder-role">
              <dt>Vodafone International Services / UK market:</dt>
              <dd>
                Early experience in customer-facing communication, service, retention, and
                commercial conversations.
              </dd>
            </div>
            <div className="founder-role">
              <dt>Centro Global Solutions:</dt>
              <dd>
                Front-line telemarketing, sales leadership, coaching, quality oversight, and
                management of a team of more than 20 agents.
              </dd>
            </div>
            <div className="founder-role">
              <dt>SiriusXM Canada:</dt>
              <dd>
                Sales operations and coaching in high-volume customer acquisition environments,
                including experience supporting a large sales floor.
              </dd>
            </div>
            <div className="founder-role">
              <dt>Eskimi AdTech:</dt>
              <dd>
                Regional business development and programmatic advertising, connecting audience
                strategy, marketing execution, and measurable commercial goals.
              </dd>
            </div>
            <div className="founder-role">
              <dt>Microsoft-related advertising engagements through InMobi:</dt>
              <dd>
                Exposure to advertising technology, consultative commercial work, and enterprise
                marketing requirements. This was a partner/engagement context, not a claim of direct
                Microsoft employment.
              </dd>
            </div>
            <div className="founder-role">
              <dt>Brandology, MediaSci, and Eco Associates:</dt>
              <dd>
                Experience in account management, digital marketing, project coordination, business
                development, and technical or services-oriented commercial operations.
              </dd>
            </div>
          </dl>
          <div className="founder-after">
            <p>
              That range matters because a real estate operation needs more than someone who can
              make calls. It needs the ability to recruit and coach people, coordinate campaigns,
              maintain lead quality, communicate with clients, track work, and keep multiple teams
              moving toward the same outcome.
            </p>
            <figure className="founder-quote">
              <blockquote>
                <p>
                  “A good operation is not one that depends on a single talented person. It is one
                  where the right people, process, and tools work together every day.”
                </p>
              </blockquote>
              <figcaption>— Dave</figcaption>
            </figure>
          </div>
        </div>
      </section>
      <section className="founder-section">
        <div className="site-container founder-narrow">
          <h2>A Builder's Mindset.</h2>
          <div className="founder-prose">
            <p className="founder-lead">
              Long before Omnikom's current real estate focus, Dave was building businesses around
              technology, distribution, and solving operational problems.
            </p>
            <p>
              He co-founded <strong>FiberApps</strong>, a digital marketing and software venture
              helping businesses improve how they build and use technology. He later co-founded{" "}
              <strong>Atabaa.com</strong>, a B2B commerce and procurement venture in the electronics
              market, where he worked on commercial strategy, partnerships, and growth.
            </p>
            <p>
              With <strong>Omnikom</strong>, he brought together experience in outbound sales,
              managed operations, prospecting data, workforce training, and technology-enabled
              execution. The company began with hands-on seller outreach and lead generation, and
              its direction has evolved into a broader managed real estate production model.
            </p>
            <p>
              His work has extended beyond traditional service delivery into data, digital media,
              AI-enabled workflows, and experience-led hospitality. Across these initiatives, the
              recurring theme is the same: combine specialized people, thoughtful technology, and
              reliable execution.
            </p>
            <p>
              Within Omnikom, that includes <strong>OmniSkipX</strong>-related data experience,{" "}
              <strong>OmniSuite</strong>-connected workflow and integration concepts, and{" "}
              <strong>MARY</strong>, an AI revenue-workforce initiative for engaging and following
              up with leads. Their role is to support execution around the client’s existing CRM—not
              replace it or licensed real estate professionals.
            </p>
            <p className="founder-statement">
              The central idea has remained consistent:{" "}
              <strong>
                make capable teams and dependable execution easier for growing businesses to access.
              </strong>
            </p>
          </div>
        </div>
      </section>
      <section className="founder-section founder-ventures-section">
        <div className="site-container">
          <div className="founder-head founder-head-centered">
            <h2>One Operating Philosophy. Different Industries.</h2>
            <p className="founder-intro">
              Dave's entrepreneurial interests reach beyond the daily work of a real estate
              production company. They span data infrastructure, AI, real estate media, and curated
              hospitality experiences. Each venture explores a different part of the same question:{" "}
              <strong>
                How can the right people, information, technology, and experience create more
                lasting value?
              </strong>
            </p>
            <p className="founder-intro">
              Rather than treating these projects as unrelated businesses, Dave sees a shared
              operating discipline behind them—understand the market, organize the work, build
              useful infrastructure, and create something people can trust.
            </p>
          </div>
          <div className="founder-ventures">
            <article className="founder-venture">
              <h3>OmniSkipX — Better Data for Better Decisions.</h3>
              <div className="founder-prose">
                <p>
                  <strong>OmniSkipX</strong> grew from the practical challenges of reaching property
                  owners and building reliable prospecting campaigns. Its focus is skip tracing and
                  contact-data workflows that help real estate professionals, investors, and other
                  outreach-driven businesses organize records and identify people they may need to
                  contact, subject to appropriate data-use and outreach rules.
                </p>
                <p>
                  The product reflects an operational lesson from the calling floor: good teams are
                  limited by poor inputs. Prospecting is not just a matter of making more calls;
                  usable information, repeatable processing, and thoughtful quality controls shape
                  the work that follows.
                </p>
                <p>
                  Dave has been involved in developing OmniSkipX as a technology-focused venture,
                  extending the team's knowledge of data operations into a product direction of its
                  own. The platform is currently being rebuilt for <strong>OmniSkipX 2.0</strong>,
                  with a broader cross-industry focus.
                </p>
                <p className="founder-link">
                  Website link:{" "}
                  <a
                    href="https://www.omniskipx.com/"
                    target="_blank"
                    rel="noopener"
                    aria-label="OmniSkipX (opens in a new tab)"
                  >
                    OmniSkipX
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </p>
              </div>
            </article>
            <article className="founder-venture">
              <h3>Matter of Place — Real Estate Beyond the Listing.</h3>
              <div className="founder-prose">
                <p>
                  <strong>Matter of Place</strong> is an editorial real estate media and
                  property-exposure platform built around a simple idea: an exceptional home
                  deserves more than a generic listing description.
                </p>
                <p>
                  Focused on existing residential properties in{" "}
                  <strong>California, New York, and Florida</strong>, Matter of Place brings
                  together property stories, architecture, design, place, and considered
                  distribution. It helps distinctive properties be presented with greater context
                  and care, while respecting the role of the listing professional.
                </p>
                <p>
                  Dave's involvement connects his experience in real estate, digital media, and
                  programmatic advertising with a longer-term interest in how property is
                  discovered, understood, and presented online. Matter of Place is a{" "}
                  <strong>product of Omnikom LLC</strong>, with Omnikom providing supporting media
                  and distribution infrastructure while the publication maintains its own editorial
                  point of view.
                </p>
                <p>
                  It is <strong>not a brokerage</strong>, does not represent buyers or sellers, and
                  does not promise a purchaser or a sale. Its purpose is editorial exposure, not
                  replacing the professionals involved in a transaction.
                </p>
                <p className="founder-link">
                  Website link:{" "}
                  <a
                    href="https://matterofplace.com/"
                    target="_blank"
                    rel="noopener"
                    aria-label="Matter of Place (opens in a new tab)"
                  >
                    Matter of Place
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </p>
              </div>
            </article>
            <article className="founder-venture">
              <h3>The World of ESTATES — Hospitality, Place, and Human Experience.</h3>
              <div className="founder-prose">
                <p>
                  Through <strong>The World of ESTATES</strong>, Dave is also pursuing a hospitality
                  and experience-led business direction that brings together extraordinary places,
                  curated journeys, wellness, culture, and private gatherings.
                </p>
                <p>The brand's experience architecture has two expressions:</p>
                <ul className="founder-points">
                  <li>
                    <strong>ESTATES ATSEA</strong> — privately chartered yachts and vessels,
                    especially curated Red Sea voyages in Egypt, designed around exceptional
                    hospitality, time on the water, movement, wellbeing, and meaningful connection.
                  </li>
                  <li>
                    <strong>ESTATES EXPERIENCES</strong> — thoughtfully arranged land and river
                    experiences, including Cairo, Nile journeys, historical and cultural
                    exploration, boutique hospitality, and bespoke programs.
                  </li>
                </ul>
                <p>
                  Rather than simply arranging travel, the intention is to design the guest
                  experience as a whole: the environment, hospitality, logistics, atmosphere,
                  programming, and the people who bring it together. Qualified hospitality, vessel,
                  and service partners deliver the relevant regulated and operational components.
                </p>
                <p>
                  The longer-term <strong>hospitality investment vision</strong> extends from
                  designing experiences toward exploring partnerships and opportunities involving
                  distinctive hospitality properties, hotels, retreats, residences, and,
                  potentially, marine assets. This is a direction for evaluation and development—not
                  a claim that specific properties, yachts, resorts, or investment funds have been
                  acquired or established.
                </p>
                <p>
                  For Dave, The World of ESTATES reflects another side of entrepreneurship: creating
                  value not only through technology and transactions, but through spaces,
                  experiences, and human connection.
                </p>
              </div>
            </article>
            <article className="founder-venture">
              <h3>SLO Wellness — Where the Wellness Thinking Began.</h3>
              <div className="founder-prose">
                <p>
                  An earlier initiative, <strong>SLO Wellness</strong>, explored wellness- and
                  longevity-led experiences through movement, recovery, nutrition, thoughtful
                  hospitality, and time away from routine. It helped shape the guest-care philosophy
                  behind the hospitality work that followed.
                </p>
                <p>
                  That thinking has since been <strong>absorbed into The World of ESTATES</strong>.
                  Wellness remains an important part of the experience, but SLO Wellness is{" "}
                  <strong>not presented as a separate current guest-facing brand</strong>. The
                  current hospitality identity is The World of ESTATES, through ESTATES ATSEA and
                  ESTATES EXPERIENCES.
                </p>
              </div>
            </article>
            <article className="founder-venture">
              <h3>AI Infrastructure — Making Skilled Teams More Capable.</h3>
              <div className="founder-prose">
                <p>
                  Across his work, Dave has also directed the development of{" "}
                  <strong>AI-enabled operating infrastructure</strong> intended to connect
                  prospecting, customer engagement, marketing, and service execution.
                </p>
                <p>Within the Omnikom ecosystem, this includes:</p>
                <ul className="founder-points">
                  <li>
                    <strong>OmniSuite</strong> — a CRM-agnostic orchestration and workflow layer
                    designed to connect with a client's existing tools, coordinate execution, and
                    support oversight, reporting, and integrations.
                  </li>
                  <li>
                    <strong>MARY</strong> — an AI revenue-workforce initiative structured around
                    three recurring jobs: <strong>Convert</strong> new inquiries,{" "}
                    <strong>Cultivate</strong> existing opportunities, and <strong>Recover</strong>{" "}
                    missed or dormant conversations, with human review and the appropriate
                    permissions.
                  </li>
                  <li>
                    <strong>OMNIWORKFORCE</strong> — the broader direction for specialized
                    AI-assisted roles supporting employees and business operations.
                  </li>
                  <li>
                    <strong>Website, marketing, and automation systems</strong> — practical
                    infrastructure for digital presence, lead capture, routing, follow-up, and
                    repeatable delivery.
                  </li>
                </ul>
                <p>
                  The philosophy is not to replace the customer's CRM or pretend that software alone
                  produces results. It is to make trained people more effective, reduce repetitive
                  work, and help information move reliably between the parts of a business.
                </p>
                <p>
                  These are technology directions and operating capabilities at different stages of
                  development; the founder page should not imply that every platform is a separately
                  launched product or included in every Omnikom engagement.
                </p>
              </div>
            </article>
          </div>
        </div>
        <div className="founder-thread">
          <div className="site-container founder-thread-inner">
            <h3>The Thread That Connects Them.</h3>
            <p>
              Data helps businesses understand who they can reach. Outreach creates conversations.
              Marketing brings context and visibility. AI can improve coordination. Hospitality
              turns careful planning into memorable experiences.
            </p>
            <p className="founder-statement">
              They are different markets, but they reflect one philosophy:{" "}
              <strong>
                great execution happens when people, systems, and experience work together.
              </strong>
            </p>
            <p>
              For clients visiting Omnikom.io, the immediate promise stays focused: a{" "}
              <strong>fully managed real estate production team</strong> that supports prospecting,
              lead follow-up, marketing, and transaction administration. Dave's wider ventures
              explain the experience and long-term perspective behind that work; they do not change
              what Omnikom is selling today.
            </p>
          </div>
        </div>
      </section>
      <section className="founder-section founder-tint">
        <div className="site-container">
          <div className="founder-head">
            <h2>
              Real Estate Doesn't Need More Moving Parts. It Needs the Right Ones Working Together.
            </h2>
            <div className="founder-prose">
              <p>
                Real estate professionals already carry enough responsibility: building
                relationships, understanding their markets, evaluating opportunities, advising
                clients, negotiating, and moving transactions forward.
              </p>
              <p>
                Yet many productive teams still rely on individual agents or owners to solve every
                operational problem—finding sellers, following up, maintaining marketing, organizing
                records, and coordinating the administration around a transaction.
              </p>
              <p className="founder-statement">
                Dave saw an opportunity to make that work more connected.
              </p>
            </div>
          </div>
          <p className="founder-list-lead">
            Omnikom's approach is to provide <strong>managed execution capacity</strong> around the
            client's business:
          </p>
          <div className="founder-services">
            <p>
              <strong>Seller Prospecting</strong> — Dedicated cold callers, targeting workflows,
              prospecting data, and quality assurance that support consistent conversations with
              property owners.
            </p>
            <p>
              <strong>ISA & Lead Follow-Up</strong> — People and workflows that organize incoming
              interest, nurture appropriate prospects, and coordinate appointments and next steps.
            </p>
            <p>
              <strong>Marketing Support</strong> — Specialists to help teams maintain campaign
              execution, listing materials, content, and marketing operations.
            </p>
            <p>
              <strong>Transaction & Administrative Support</strong> — Coordinated file, deadline,
              document, and stakeholder follow-up that helps licensed professionals stay focused on
              their clients.
            </p>
          </div>
          <div className="founder-after">
            <p>
              These services connect to the client's existing workflows and CRM. The real estate
              business continues to own its client relationships, professional decisions,
              negotiations, and closings.
            </p>
            <figure className="founder-quote">
              <blockquote>
                <p>
                  “Our job is to build the operation around the people who are already good at
                  winning business.”
                </p>
              </blockquote>
              <figcaption>— Dave</figcaption>
            </figure>
          </div>
        </div>
      </section>
      <section className="founder-section">
        <div className="site-container">
          <div className="founder-head founder-head-centered">
            <h2>Science, Sport, and the Discipline of Execution.</h2>
          </div>
          <div className="founder-prose founder-columns">
            <p>Dave's interest in building systems started before his career in sales.</p>
            <p>
              As a young researcher, he pursued chemistry and applied science, including a project
              exploring the synthesis of octane fuel using ionized carbon. His published
              professional profile records a{" "}
              <strong>
                first-place Chemistry and Biochemistry award at the 2012 Intel Science Competition
                for the Arab World
              </strong>{" "}
              in Dubai. That early work strengthened his interest in experimentation, structured
              thinking, and solving problems through evidence rather than assumptions.
            </p>
            <p>
              He also spent years competing in wrestling at the Egyptian national-team level, an
              experience he credits with building discipline, resilience, preparation, and
              responsibility under pressure.
            </p>
            <p>
              Those influences still inform his approach to business: establish standards, train
              deliberately, review the work, improve the process, and keep showing up consistently.
            </p>
            <p>
              His formal studies at <strong>October 6 University</strong> in tourism guidance and
              languages added a further foundation in communication and understanding people across
              markets.
            </p>
          </div>
        </div>
      </section>
      <section className="founder-section founder-dark">
        <div className="site-container">
          <div className="founder-head founder-head-centered">
            <h2>People First. Systems Behind Them. Accountability Throughout.</h2>
          </div>
          <div className="founder-principles">
            <p>
              <strong>People are the service.</strong> Recruiting, communication, training, and
              ongoing coaching matter as much as the software around them.
            </p>
            <p>
              <strong>Technology should remove friction.</strong> Use AI and automation to help
              teams work faster, stay organized, and deliver better context—not to bury customers in
              another platform.
            </p>
            <p>
              <strong>Quality is managed, not assumed.</strong> Define expectations, review
              activity, correct problems, and communicate clearly.
            </p>
            <p>
              <strong>One business, one connected operation.</strong> Cold calling, follow-up,
              marketing, and transaction support should not operate as unrelated departments when
              they are serving the same client.
            </p>
            <p>
              <strong>The client stays in control.</strong> Omnikom works with existing CRMs,
              business processes, and licensed professionals. The customer owns the relationships
              and final decisions.
            </p>
            <p>
              <strong>Growth should be sustainable.</strong> The objective is not activity for its
              own sake. It is an operation clients can understand, use, and rely on over time.
            </p>
          </div>
        </div>
      </section>
      <section className="founder-section">
        <div className="site-container founder-letter">
          <h2>“I Built Omnikom Around a Problem I'd Seen Too Many Times.”</h2>
          <div className="founder-prose">
            <p className="founder-lead">
              “I've worked in sales, coached teams, managed operations, and built businesses. One
              thing became clear: talented people often lose an enormous amount of time trying to
              coordinate the work around their actual job.
            </p>
            <p>
              “In real estate, that means agents and acquisition professionals can spend their days
              sourcing contacts, chasing follow-ups, managing vendors, supervising assistants, or
              correcting disconnected workflows instead of working with sellers and moving
              transactions forward.
            </p>
            <p>
              “I wanted Omnikom to be the partner that takes that operational pressure off their
              plate.
            </p>
            <p>
              “Not just a person to make calls. Not another CRM to learn. A real team, with the
              right specialists, management, data, and workflows already connected to the way the
              client operates.
            </p>
            <p>
              “My other projects—from data and AI tools to real estate media and carefully curated
              hospitality experiences—come from the same instinct: find what is unnecessarily
              complicated, build a better operating system around it, and make the experience better
              for the people involved. But Omnikom has a specific commitment to its clients:
              dependable people and execution behind their real estate business.
            </p>
            <p>
              “We believe the best partnerships are built on clear expectations, honest
              communication, disciplined execution, and continuous improvement.
            </p>
            <p>
              “If you're building a serious real estate business, our role is to support the
              production engine behind it—so your people can do more of the work that only they can
              do.”
            </p>
          </div>
          <p className="founder-signature">
            <strong>Ahmed (Dave) Hany Abdelrahman</strong> <em>Founder & CEO, Omnikom</em>
          </p>
        </div>
      </section>
      <section className="founder-section founder-tint">
        <div className="site-container">
          <div className="founder-head founder-head-centered">
            <h2>An Extension of Your Team, Not Another Vendor to Manage.</h2>
          </div>
          <div className="founder-steps">
            <p>
              Every real estate business has a different operating rhythm. A producing agent may
              need help keeping seller prospecting consistent. A brokerage may need a coordinated
              ISA and marketing function across multiple agents. An investor may need dedicated
              acquisition outreach and organized follow-up across several territories.
            </p>
            <p>
              Omnikom starts by understanding the existing business: the markets it serves, how
              opportunities enter the pipeline, who handles follow-up, what systems are already in
              place, and which work is holding the team back.
            </p>
            <p>
              From there, the company helps assemble and manage appropriate capacity—dedicated roles
              where they are needed, shared specialists where practical, and workflows that connect
              the work instead of fragmenting it.
            </p>
          </div>
          <p className="founder-aim">
            The aim is straightforward:{" "}
            <strong>
              make the client's operation easier to run while giving producing professionals more
              room to focus on their core business.
            </strong>
          </p>
        </div>
      </section>
      <section className="founder-section founder-dark founder-final">
        <div className="site-container founder-final-inner">
          <h2>Build a Stronger Operation Behind Your Real Estate Business.</h2>
          <p>
            Tell us what your team is producing today, where your bottlenecks are, and what you want
            to build next. We'll explore how Omnikom's managed prospecting, ISA, marketing, and
            transaction support can fit your existing operation.
          </p>
          <div className="founder-actions">
            <Button asChild>
              <Link to="/get-started" search={{ interest: "production-team" }}>
                Build My Team <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
            <BookButton variant="outline" label={"Book a Growth & Strategy Call"} />
          </div>
          <p className="founder-final-line">
            <em>Your business. Your CRM. Your clients. Our team behind the work.</em>
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
