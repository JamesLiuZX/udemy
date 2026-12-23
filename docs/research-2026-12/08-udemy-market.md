# The Udemy market and quality bar, December 2026

Track 08. Researched 24 December 2026, Singapore time. Rules, news and company filings were opened and read that day, unless the sources table says otherwise. Udemy's own course pages are blocked, so their figures come from a search engine's copy. A second reader checked the riskiest claims against their sources the same day and corrected the text. Section 14 lists what was checked and what changed.

Tags such as [P1] point to the sources table in section 12. The other labels are explained at the end of section 1.

## 1. What this means for us

1. **Do not submit the three finished courses as they are.** Udemy lists "Video content which is limited to a static image or presentation slide" as low quality [P3]. Ours are runs of still slides, so a reviewer could well see them that way (Judgement). One instructor reported in May 2026 that a lecture with a stock synthetic voice was turned down as "not natural enough" [C1]. All three subtitles are over the 120-character limit and two titles are over 60 [P13].
2. **Ask James to reopen one decision: his voice and his face.** In August 2026 he chose a stock synthetic voice and no camera. Udemy allows synthetic voice, but it restricts courses where "the instructor's role is not apparent" [P1]. The safest minimum, in my judgement, is James on camera in the promo and the section openers, narrating in his own voice or in a clone of it that he approves. Udemy's pages do not say that a face is required, so let a Test Video decide (section 2.1). Then the screen fills the frame. A face window that never leaves also draws complaints [R1] [R2].
3. **Move the AI sentence to the first line of every description.** Udemy's page now says "at the beginning" [P2]. Our docs, the new-course skill, `qc.py`, the three older `course.yaml` files and one of this month's research files still put it last. The new course, `courses/claude-at-work`, already has it both first and last (section 2.2).
4. **Build two flagships, one at a time. Do not build a library.** Udemy says that using AI to "rapidly generate multiple low-quality courses" may lead to removal [P1]. More than 6,300 new courses arrived every month in 2025 [M1], so one more average course is easy to miss.
5. **The flagship we could own: "Claude for Investors".** YouTube shows strong interest: one guide to a Claude plus Interactive Brokers bot has 276,278 views [Y1]. But the two biggest films build trading bots, so demand for a calm monitoring course is untested. Six searches of Udemy's index, three more by Track 02, and a check of 1,216 course titles on Comidoc found no course that connects Claude to a brokerage account without code. Teach the process, never the pick. Settle the name first: Anthropic wants to approve uses of its trademarks [A2] (section 10, concept 1).
6. **The flagship that is safest to ship first: "Claude at Work".** It raises no financial-advice question. Aim for about six hours. Several big ChatGPT and Claude courses run 19 to 45 hours, and learners complain about repetition, speed and shallow demos (section 5). The rival closest in name, "Claude AI for Work", has only about 600 ratings so far. But a general Claude course for business users has 4,874, so we would not be alone (section 4.1).
7. **Crypto: one broad course, with stablecoins and tokenisation as its best sections.** Do not build a tokenisation-only course. Supply is tiny, but so is demand on Udemy: the largest course on tokenised assets that I found has about 5,400 students.
8. **Rebuild `ai-agents-for-work` and `ai-for-pms`. Add no other titles yet.** The biggest AI product management course has about 8,800 ratings, but it dates from 2020, before ChatGPT, and learners report missing the projects it promised (section 4.4). The general leader was first published in 2016. Courses with nearly our angles appeared during 2026, and none has more than a dozen ratings yet. That can mean an open shelf or little demand, so test before building (section 10).
9. **Win on clarity, motion and freshness, not on length.** One independent scorer gives 19 leading or rival courses a median of 8.0 out of 10 for depth and for practice, but 5.0 for clarity and 5.0 for being current [K2]. A two-hour course holds 103,844 ratings. I looked at 34 preview frames from 14 leading or rival courses: mostly slides, crowded desktops and webcams. None shows a designed animation that explains an idea, though a still cannot prove that nothing moved (section 6.4).
10. **Treat Udemy as a shop window, not as the business.** Single-course revenue fell 30% in the first quarter of 2026 [M2]. Before tax, a web sale through our own link pays about 94% of the price. A sale Udemy finds pays about 36%, or about 26% in its phone app [M5]. Make separate YouTube and X pieces for each course, because a paid course may not be free anywhere else [P12].

### Only James can do these

- Decide voice and face (line 2). Options and their risks are in section 2.1.
- Ask his employer's compliance team what he may teach in public about investing and crypto (section 2.5).
- Email policy@udemy.com with the outline of the investing course before we film it. Udemy invites policy questions at that address [P21].
- Ask Anthropic whether the name "Claude" may go in the title of a paid course. Its guidelines ask for approval first [A2]. A draft letter is in `15-policy-and-compliance.md`, section 6.4.
- Look up both flagship topics in Marketplace Insights. It needs his login. It reports "student demand, search volume, and revenue for a particular topic" [P12].
- Read the GenAI Program policy before the first upload. Taking part is the default (section 2.4).
- Prove his identity, apply to be a premium instructor and set up payouts (section 2.8). None of this can be done for him.
- Choose "tokenisation" or "tokenization" for the public title. Most rivals use the z.

### Where this file overrules another track

- **The AI sentence goes first, not last.** Udemy's own page says "at the beginning" [P2]. `06-creators-craft.md` (section 10) still repeats our old rule. `02-demand-investing.md` has since been corrected. `15-policy-and-compliance.md` (section 13.3) says first, and last as well until Udemy answers. That works: it meets the rule and raises no warning in `qc.py`.
- **AI for managers is not an empty shelf.** The first version of `04-demand-career-money.md` found rivals with 3 to 108 ratings. It has since been corrected, and it found the biggest one, which I had missed. Three large courses hold about 68,700, 52,591 and 18,775 ratings (section 4.1).
- **Not now: "Claude in Excel for finance staff"**, Track 02's second course. The bestseller already has about 600 ratings, and the course needs a teacher who builds financial models for a living. I have seen nothing that says James does. Put its best idea, proving that a model is right, into section 6 of "Claude at Work".

### How to read this file

- Tags such as [P1] point to the sources table in section 12. Each winner in section 4 carries its own link.
- **Rule** means Udemy's own page says it. **Market** means listings, company filings or reviews show it. **Judgement** means it is my reading. **UNVERIFIED** means do not rely on it and do not say it on camera.
- Udemy's shop, blog and older help sites block direct reading. The rules come from its new help centre, which I read word for word. Course figures come from three places: Udemy's own pages as shown in a search index (December 2026 snapshots), Comidoc (a coupon tracker that republishes Udemy data under CC BY 4.0, https://comidoc.com), and one editor-checked affiliate site. Counts differ by a few per cent between snapshots.
- Prices are US dollars. "Ratings" means how many people rated the course.

## 2. The rules, in Udemy's own words

### 2.1 AI, synthetic voice and instructor presence

All quotes in this table come from Udemy's "Use of AI" page [P1] unless tagged. All are **Rule**.

| Topic | Udemy's exact words | What we do |
|---|---|---|
| AI instruction is allowed | "Udemy accepts courses with audio and video instruction created using quality text-to-speech (TTS) and artificial intelligence (AI) programs." | The studio is legitimate. Quality and presence decide the outcome. |
| Fully AI-made courses are not | "Udemy does not accept courses that are entirely AI-generated. AI tools may be used to enhance and support the expertise of the instructor, but cannot replace the instructor's subject matter knowledge and expertise." | James supplies the argument, the examples and the opinions. Keep his notes as proof. |
| Presence | "Even high-quality video and audio content can lead to a poor learner experience if it lacks meaningful instructor participation, engagement, or presence." | Beautiful motion graphics alone do not pass. He must be there. |
| What gets restricted | "Courses where the instructor's role is not apparent, leaving the content feeling impersonal or disconnected from the learner's needs." | First person, real decisions, real mistakes, his name and face. |
| Speed | "Using AI to rapidly generate multiple low-quality courses can result in poor learner experiences and may even lead to removal from the platform." | One course at a time. Never upload several together. |
| Animation | "AI-generated visuals or animations that enhance learner engagement are permitted, if they are high quality and clearly relevant to the audio instruction." | Every moving thing on screen must explain the sentence being spoken. |
| Bad visuals | "AI-generated graphics with pixelation or irrelevant visuals" are restricted. | No filler images. No blurry upscales. |
| Bad narration | "Course narration with inconsistent phrasing, unnatural language, or abrupt transitions between concepts." is restricted. | A human listens to every lecture end to end. |
| Voice quality | "please ensure the audio quality is clear, easy to understand, and that your program can properly pronounce any acronyms and technical jargon used in your course." [P4] | Keep a pronunciation list. Test IBKR, ETF, DeFi, USDC, MCP and every name. |
| Voice plus stills | "These courses must be accompanied by dynamic and clearly relevant visuals in accordance with the Video Standards." [P4] | A synthetic voice over still slides breaks this rule, however good the voice is. |
| Quizzes written by AI | Allowed when they "are reviewed and edited by a human hand". | James or a named reviewer signs off each quiz. |
| Punishment | "Decline to approve your course when it is submitted for review." Then: "Disable content after it has been published, if it is identified as part of an internal review." Then: "Repeated violations may result in account suspension or removal from the platform." | Passing review once is not the end. Udemy looks again. |

Udemy has also given instructors a tool that looks again. Its Content Quality Dashboard, for members of the GenAI Program, reads reviews, Q&A posts and direct feedback, and shows which lectures learners flag as outdated [N6]. In August 2026 it gained a "Low Quality AI-Generated Content" signal to "help flag content that may appear to be low-quality AI-generated material", with "clear guidance on next steps" [N5]. Udemy presents it as help, "not a warning". It does not say how the signal works, or whether it affects approval or ranking (UNVERIFIED).

**The voice decision, with options (Judgement).** Our checklist records that James chose full synthetic narration on 12 August 2026, knowing it would cost some sales. The evidence since then suggests it also raises the approval risk.

| Option | Review risk | Learner risk | Work for James |
|---|---|---|---|
| A. James on camera for promo and section openers, and his own recorded voice throughout | Lowest | Lowest | High: about six hours of finished speech per course |
| B. James on camera for promo and openers, and a clone of his own voice for the rest (recommended) | Low to medium, and untested. A Test Video decides | Low to medium | About one hour of filming, a voice sample, and listening to everything |
| C. A stock synthetic voice, and James on camera for promo and openers | Medium | Medium | About one hour of filming |
| D. A stock synthetic voice and no James (today's build) | High | High | None, which is the problem |

**Option B is allowed, but do not call it safe.** Udemy's policy accepts good synthetic voice for whole courses [P1] [P4]. Its production guide, though, talks about a cloned voice for repairs: "Use AI avatars or voice clones to fix mistakes without reshooting." It calls clones "surprisingly accurate, especially for short fixes and fill-ins", and adds "Let AI assist, not replace" and "Learners watch your courses because of you." [G1] (September 2025, older). I found no public case of a full course in a cloned voice that passed or failed. One instructor in the forum thinks clones of your own voice are accepted mainly "for video patching" [C1] (an opinion). So option A is the safest, and the Test Video settles B.

**Test before you build.** Udemy offers a free, optional Test Video review: "A real person on our team will review it". Each sample should run one to three minutes, and you may send "as many test videos as needed". Feedback takes about two business days [P28]. Send a two-minute sample with our real voice, motion and screen style before producing any full course. A good answer is advice on that sample. It is not a promise that the course will pass (Judgement).

### 2.2 The AI sentence goes first now

**Rule.** The page "Course description: Rules and guidelines" [P2] says:

> If you use any such content in your course, you must use the following phrase at the beginning of your course description:
>
> "This course contains the use of artificial intelligence."

- **It must be disclosed when AI wrote scripts or lecture content, made images or diagrams, produced video or speech "meant to emulate human instruction", generated substantial code, translated or dubbed a course, or wrote quizzes.** Udemy's own AI tools count too. The page names voice cloning only "for multi-language versions". But a clone of James's voice is still artificial speech, so disclose it (my reading).
- **It does "not typically" need disclosing for** spelling and grammar help, finding topics or background, noise reduction, or outlining from your own ideas.
- **The end of the description is for a different sentence.** If a lecture or the Bonus Lecture carries an advert in its video, add "this course contains a promotion". Udemy counts promotions for our other courses, content outside Udemy, affiliate links, and discounted software taught in the course. It recommends the end for that sentence. Our Bonus Lecture will almost certainly need it.
- **Conflicting report:** one instructor wrote in November 2025: "I was told by Udemy to add it at the end of the course description" [C9]. Earlier in the same thread a fellow instructor, who is a forum moderator, wrote that it must be "the FIRST thing in a course description, even if it is ONLY Udemy's AI" [C9]. Follow the page.

**Our files say the opposite. Someone with permission to edit them should change all of these together:** `CLAUDE.md` (section 1 item 3, section 10 item 4), `docs/00-strategy.md` (section 2), `docs/01-compliance-checklist.md` (sections A and D), `.claude/skills/new-course/SKILL.md` (line 89), `pipeline/qc.py` (`check_policy`, which warns when the sentence is not last), and the description in the three older `course.yaml` files. Change `qc.py` first: today it warns whenever the sentence is not at the end. Until then put the sentence first and last, as `courses/claude-at-work` already does, with the promotion sentence just above the last line. One research file, `06-creators-craft.md` (section 10), still repeats the old rule. Ignore that line.

### 2.3 Limits at a glance

| Item | Limit or standard | Status | Our target |
|---|---|---|---|
| Video | At least 30 minutes and 5 lectures [P12] | Rule | 5 to 8 hours, 55 to 75 lectures |
| Picture | At least 720p, 16:9, "dynamic and custom presentation visuals" [P3] | Rule | 1080p or better, no still frame unless the viewer is reading |
| Sound | Every video must contain spoken instruction, in both channels, in sync, at an even volume [P4] | Rule | Stereo, one loudness target across the course |
| Title | 60 characters [P13] | Rule, but from an older page that would not open. The data agree: of 1,216 course titles on Comidoc, 196 are exactly 60 and none is longer | 45 to 59, main keyword in the first three words |
| Subtitle | 120 characters [P13] | Rule, but from an older page that would not open. The longest of 27 I measured is exactly 120, and none of 35 on Comidoc is longer | 105 to 119 |
| Learning objectives | At least four [P14] | Rule, older page | Five or six, each a thing the learner can do |
| Description | AI sentence first. No images, external links, coupons, or links to other Udemy courses [P2] | Rule | See section 7 |
| Course image | 750 x 422 pixels minimum, unique, no course name or text [P7] | Rule | James, one object, plain background |
| Promo video | Optional, two minutes or less [P15] | Older page | 75 to 110 seconds |
| Free preview | At least ten minutes, first lecture free [P29] | UNVERIFIED for 2026 | 15 to 25 minutes, including one full working result |
| List price | 29 steps from 19.99 to 199.99. Udemy's own promotions can go down to 9.99 [M5] | Reported by a rival platform that read Udemy's pages in August 2026 | Start at 19.99, as three successful Claude courses do (Judgement, see 3.2) |
| Coupons | Three per course per month [M5]. Free coupons stop at ten uses [N11] | As above. The figure of ten comes from instructors in Udemy's February 2026 thread. Staff there confirm "a significant reduction" and give no number | Do not plan a mass free launch |
| Setup lecture | One, near the start, with "Setup" in the title, stating costs, cards and sign-ups [P8] | Rule | Always include it. State the Claude plan and broker account |
| Bonus lecture | One, last, with "bonus" in the title. No other title may use the word. Not in the free preview. Do not describe its contents in the title or description [P9] | Rule | Name it exactly "Bonus Lecture". The rule asks only for the word "bonus", but an instructor who moderates the forum says he "and others have been given strikes" for any other wording [C7] |
| Review time | "within 2 business days", sometimes longer, then up to 24 hours to appear in search [P5] | Rule | Allow two weeks before any launch date |
| Instructor profile | Bio of at least 50 words, no links in it, up to six skills, two featured courses, a 16:9 video intro [P26]. Headline up to 150 characters [N8], though the premium application still asks for a "60 character headline" [P31] | Rule | A real photo. "Using a profile picture of another person, even if from a stock image or an image that is AI-generated, is not permitted." [P25] |

### 2.4 Practice features: what exists and what we should use

| Feature | What the sources say | Use it for |
|---|---|---|
| Quiz | "reviewed and edited by a human hand" if AI drafted it [P1] | Three to five scenario questions per section. Never recall questions |
| Assignment | One to twelve questions, with a written or video solution [P19] (older page) | One per section, with a finished example file |
| Practice test | Up to two in a normal course, six in a practice-test course [P16] (older page) | Only for the product management course |
| Coding exercise | Runs code in the browser: Python, SQL, web and others [P20] (older page) | Not for our learners. Our promise is no code |
| Role Play | A spoken or typed AI conversation of 3, 5 or 10 minutes. No limit per course [P17] (via search). The video version with an avatar is an add-on for company plans only [P35] | Two to four per course: explain your holding, defend a launch decision, refuse a risky automation |
| Graded Lab | New on 16 October 2026. The learner does one task in a "real-tool workspace", which we pick from Udemy's list, and uploads a screenshot. AI scores it as "Passed, Needs revision, or Not attempted". One retry every 24 hours. Udemy says labs work best for a skill "learners can demonstrate in a workspace, such as a technical task with a clear, checkable outcome" [N7] | A bonus, not a plan. In the same thread an iOS instructor found no fit for his course, and others hoped for something similar for non-technical skills. I found no workspace for Claude or office files (UNVERIFIED), so look at the list in the course editor first. Until then use assignments and role plays |

Two things to know:

- **Udemy's standard is one learning activity in every section** [P18] (older page).
- **Role Plays [P17], Graded Labs [N7] and the Quality Dashboard [N6] sit behind the GenAI Program.** Staff wrote in 2024: "If you want to participate, no action is needed!" That year the window for leaving ran from 21 August to 12 September [N16]. A search copy says the choice is still made once a year [P17]. The next dates, and what a new instructor may do in between, are UNVERIFIED. The same policy governs how Udemy's AI may use course content. I could not open it, so James should read it first.

### 2.5 Finance and crypto

**Udemy (Rule and UNVERIFIED).** The restricted topics page [P6] does not mention finance, trading, investing or crypto. I found no rule on investment advice in the help centre, in the forum, or in six web searches. The full Instructor Terms would not load, so their wording is **UNVERIFIED**. These general rules do apply:

- "Content must be in accordance with any applicable national law." [P6]
- "Instruction which is intentionally misleading or that promotes ideas in opposition to the consensus in scientific, medical, or academic communities should not be posted." "Money manifestation" is on the not-allowed list [P6].
- "Misleading marketing messages" are banned on the landing page [P11]. Promised returns and "10x your money" lines belong here.
- "business customers might be more sensitive to certain topics & presentations" [P6]. A calm investing course can reach Udemy Business. A trading-signals course probably cannot (Judgement).

One warning case: a course called "Zero to Hero Crypto Trading 2024: The Complete Guide" was banned without warning in January 2025. The public thread does not say why. The lead instructor's account was suspended at the same time and an identity check was stuck, so the topic may not be the reason [C5].

**Singapore (James's own exposure. This is not legal advice).**

- In a written reply to Parliament on 4 November 2025, the Monetary Authority of Singapore (MAS) explained its letters to five online creators who offered "one-on-one coaching". Such coaching "may breach MAS' regulations if they constituted recommendations to buy, sell or hold specific investment products or tailored financial advice relating to an individual's circumstances" [S1]. MAS sends such letters when it has not established a breach but sees a risk of one. The same two tests apply to a course (my reading). `15-policy-and-compliance.md` (section 8.1) has MAS's fuller test, with its own examples about courses.
- Its checklist for creators says you may need a licence when you "Recommend to buy, sell or hold specific investment products" or "Tailor the information to an individual's circumstances". It adds: "Simply disclaiming "this is not financial advice" does not absolve you from legal liabilities." [S4]
- **Two lines to put to compliance.** The same checklist says you may need a licence for dealing in capital markets products when you "Help investors submit their buy/sell orders for capital markets products to another person", or when you "Solicit or induce investors to buy/sell capital markets products from/to another person" [S4]. A lesson that walks a learner through sending a real order may come close to the first, and a paid referral link to a broker to the second (my reading). Teach orders on a paper account, take no referral money, and ask first.
- "Persons who continue to provide financial advice without a licence will face enforcement action." [S2]
- MAS and the advertising standards body published a guide for creators on when a licence is needed and how to disclose payment [S2]. Its digital advertising guidelines apply to financial firms "and their appointed third parties, including online content creators", and took effect on 25 March 2026 [S2]. A paid deal with a broker would bring us under them (my reading).
- Crypto firms should not promote their services to the Singapore public "through the engagement of third parties, such as social media influencers" [S3] (17 January 2022, older). On 24 December 2026 MAS still listed these guidelines under that date and showed no revision [S5]. So never name or promote his employer's service, and get compliance to confirm in writing.

| Safe to teach | Do not say or show |
|---|---|
| How to read a filing, check a claim, size a position by rule, write down a reason | "Buy", "sell" or "hold" with the name of a real product |
| A demo account, or a made-up portfolio labelled as made up | James's real portfolio, or a learner's portfolio reviewed one to one |
| "Here is how I test the answer" | "Here is what I would do in your position" |
| Costs, taxes and index funds as the honest benchmark | Returns we or the software "achieved", win rates, countdowns |
| Claude drafts, the learner approves and places the order | Trading without approval switched on, or any hint that Claude will make them money |

So a disclaimer is good manners, not protection. What we say and show is what counts.

### 2.6 Links, promotion and exclusivity

- **Overlap:** "Any overlap in content across your courses must remain minimal." [P10] "you cannot recycle language across your landing pages" [P11]. Each course needs its own examples, files and copy.
- **Paid tools:** you may not link to paid content outside Udemy. "The only exception is you're providing access to a tool/product that is part of the Course Requirements, which is stated in the Course Landing Page." [P10] So a paid Claude plan and a broker account must appear under Requirements.
- **Affiliate links and coupons:** not in lectures [P10]. They belong in the Bonus Lecture [P9].
- **Watermark:** a small one with your site or handle is allowed [P10].
- **Free elsewhere:** "it cannot be offered for free on other platforms if it is paid on Udemy" [P12]. A YouTube film must be a different work, with a different script, not a lecture with the logo changed.
- **Subscriptions:** once Udemy puts a course in a subscription collection, "you agree not to offer on-demand content that directly competes with or injures the sales of that content on any site or platform other than your own." Your own website, coaching and books are exempt. Leaving can take "up to 12 months" [P23]. My advice is to join, because that is where Udemy's growth is, and to keep each YouTube film different enough that it does not compete (Judgement).
- **Reviews:** never trade, reward or script them. Udemy may remove the course and the instructor for good [P22]. Do not count on friends either: "reviews left by friends and family have been hidden by this filter" [P32].
- **Quiet courses can be unpublished.** Udemy removes courses with little recent traction, little past traction and no recent update [N17] [M5].
- **Strikes:** a warning, then a month without messages, then a month without promotions, then a month without new students, then a permanent ban. Strikes "apply at a course level" and hit every instructor on that course. The ban takes the whole account. Udemy may skip steps if the breach is serious. It looks at strikes on a six-month rolling basis [P21].

### 2.7 Who got rejected or banned, and why

Forum reports are one side of a story. They still show what triggers trouble.

| Date | What happened | Lesson for us |
|---|---|---|
| 11 Aug 2026 | A new instructor published two original courses on one day. Hours later Udemy asked for a signed statement of copyright ownership [C8] | Keep project files, licences and voice consent for every asset. Publish one course at a time |
| 12 Aug 2026 | In the same thread, another instructor said he wrapped "a YouTube video on HeyGen AI" in administrative lectures as a 30-minute free course. He ignored the ownership request, and Udemy "eventually banned my course" [C8] | Answer every ownership request. Do not pad a re-used video into a course |
| 29 May 2026 | One lecture was rejected because the AI narration was "not natural enough". It used a stock Clipchamp voice [C1] | Our stock voice may carry the same risk |
| 5 Apr 2026 | A first course was refused for lacking "instructor oversight", though the team wrote the script and used "an AI avatar solely as the delivery mechanism" [C2] | Writing the script was not enough for them. Udemy did not say in public what would have been. Another instructor replied that a face is not strictly needed, but a human voice helps. Being seen or heard is our safest answer (Judgement) |
| 21 Jul 2025 | AI-presenter courses were unpublished. Another instructor tested an AI voice on two lectures and "imediately got bad reviews and my sales dropped that month" [C3] | Learners notice too |
| 8 Nov 2026 | A course went back for text inside its image, then waited a week for its second review [C6] | No words in the image. Udemy allows logos as a limited exception [P7], and at least 14 of the 38 images in section 4.8 carry words inside a logo or a sign. But another instructor warns that these can fail too, so leave them out |
| Staff, 7 Aug 2024 (older) | Rejections happen "when the audio sounds robotic, with an unnatural tone or cadence, mispronunciations" [C4] | This is the test to pass |

### 2.8 The paperwork before the first upload

All **Rule**. Only James can do these. Start them now, because they can hold up a launch.

| Step | What Udemy asks for | Time |
|---|---|---|
| Identity check | "all instructors must verify their identity before they can publish a course on the marketplace." It may ask for a national ID or passport, his place of residence, and confirmation that he owns the content [P30] | "2 -3 business days" |
| Premium instructor application | Needed to charge money. A headline, a short bio, a profile picture, acceptance of the terms, a choice of promotion programmes, and a payout method: PayPal, Payoneer, Tipalti, or direct deposit (US only) [P31] | "usually completed within 2 business days" |
| Where links may go | Coupons and referral links may be used in promotional emails, in the Bonus Lecture, and to his own audience by email or social media. Nowhere else on Udemy [P33] | Plan before launch |
| Udemy's logo | "use of Udemy's logos requires Udemy's written permission." Naming Udemy truthfully in text is fine [P34] (2022, older). Keep the logo out of our YouTube thumbnails | Plan before launch |

## 3. What changed in 2026, and what it does to the money

### 3.1 The changes

| Date | What changed | So what |
|---|---|---|
| 1 January | The pool that pays instructors for subscription viewing fell to 15% of subscription revenue, from 17.5% [M2] | Minutes watched now matter too, not only sales. Cut padding |
| 5 February and 6 August | Udemy launched a Content Quality Dashboard that reads learner feedback and flags dated lectures [N6], then added a "Low Quality AI-Generated Content" signal [N5] | Assume that weak AI work will be noticed. Plan updates from day one |
| 11 February | Udemy opened an app inside ChatGPT, so learners can find courses there [N9] | Titles must say plainly what the learner gets |
| 19 February and 18 June | Google courses and certificates arrived on Udemy [N10] | Do not compete on "AI basics". A famous brand now sits there |
| 24 February | Free coupons are capped at ten uses each, instructors report [N11] | The old launch plan, giving away hundreds of free seats, is dead |
| 18 March and 7 July | Udemy opened a 2.5 million dollar Content Innovation Fund for new formats such as role plays and labs, then picked a second wave of projects [N13] | Watch for another round. Our simulated tools would fit |
| 6 April | For members of its Deals Program, Udemy now sets a special price by itself on instructors' bundles of two or three courses [N12] | Our crypto and investing courses can be paired later, but "Instructors do not set a separate price for bundles" |
| 11 May | Coursera completed its merger with Udemy [N1]. On 1 January 2027 the company becomes "Coursera Learning Group Inc." The Udemy brand and site stay [N2] | Re-read the Instructor Terms in January, before we submit |
| 9 September | Udemy showed "Helix", a skills platform for companies. It will recommend existing courses "from day one, exactly as they are". Reusing single lessons needs the instructor's opt-in. It is due for companies in the first half of 2027 [N4] | Make every lecture stand alone: one idea, a clear title, complete in itself |
| 16 October | Graded Labs opened to instructors [N7] | An early course with a good lab could stand out. The labs may not suit ours (section 2.4) |
| 3 December | New instructor profile page [N8] | James needs a real headline and photo |
| 4 December | Management: "The business isn't where we want it to be and we know many of you are feeling it in your earnings." No change to revenue share is "anticipated" on the existing platforms [N3] | Do not build a business plan on Udemy alone |

### 3.2 The money

| Measure | Value | Source |
|---|---|---|
| Udemy single-course and other consumer revenue, first quarter 2026 | 44.1 million, against 63.3 million a year earlier. Down 30% (my arithmetic) | [M2] |
| Udemy consumer subscriptions, same quarter | 14.4 million, against 9.3 million. Up 55% (my arithmetic) | [M2] |
| Coursera's consumer segment, third quarter 2026 (now includes Udemy) | 175.8 million. That is up 35% as reported, because Udemy is now inside it, but down 9% on Coursera's like-for-like ("normalized") basis. Subscriptions were 130.6 million, up 17% as reported, so not like for like | [M3] |
| What all Udemy instructors earned in 2025 | 168 million, shared by more than 90,000 instructors | [M1] |
| Instructors who earned more than the average annual income in their own country | "nearly 1,600". Fewer than 2 in 100 (my arithmetic) | [M1] |
| Instructors who earned over 1 million | 11 | [M1] |
| Average per instructor for the year | About 1,900 (my arithmetic: 168 million shared by 90,000). Most earn far less, because a few earn so much | [M1] |
| New courses added | More than 6,300 a month in 2025, to a library of more than 290,000 | [M1] |
| What James keeps from one 14.99 sale, before tax | On the web, 14.10 through his own link and 5.38 when Udemy finds the buyer. In the phone app, 3.88 when Udemy finds the buyer | [M5] |
| Days when a marketplace promotion was seen, in one ten-course price panel | 23 of 160 tracked days to 23 December 2026. None in September, and none so far in December. The page does not say whether partial promotions are counted | [M6] |
| What an editor saw, logged out, on 11 December 2026 | The Complete AI Guide at 15.99 (list 79.99) and an Ed Donner course at 13.99 (list 109.99), both with a countdown timer | [R10] |
| The leading AI courses in the December snapshots | Sold at 13.99 to 19.99, whatever the list price | Section 4.1 |
| Three successful Claude courses (Ahmed, Voroniuk, Martínez) | Sold at 13.99 against a list price of only 19.99 | Sections 4.1 and 4.2 |
| The big investing courses | Sold at 24.99 to 29.99 against list prices of 149.99 to 189.99 | Section 4.2 |

Three conclusions (Judgement):

- **Our own audience pays 2.6 times as much per sale.** YouTube and X are the engine. Udemy is the checkout.
- **Plan on 13.99 to 19.99 a sale for an AI course.** The sources disagree on how often Udemy runs sales, because prices change with country, account and day. But in December the same 13.99 bought a course listed at 19.99 and one listed at 109.99. So a high list price gains little, and on days without a sale it may stop people buying. Start low, and review it after 500 ratings.
- **Longer is not safer.** The subscription pool pays by minutes used, not by minutes uploaded.

**How the subscription side works (Rule).** Udemy is steering buyers there. Its leaders told investors in October 2025 that they are "intentionally reducing transactional course sales in favor of recurring subscription revenue" [N22].

- **Getting in.** James must opt in. Udemy then chooses "based on student feedback through things like reviews, refund rate, and reports of inappropriate content or technical issues". It may also weigh how often a course is updated, how engaged learners are and how responsive the instructor is. A course can be dropped if it "falls below the applicable rating threshold" [P23]. The page does not say what the threshold is.
- **Getting paid.** The pool is shared by minutes. A minute counts when the learner is "watching videos or actively using on-site interactive learning tools like practice tests, quizzes, coding exercises or Udemy AI Assistant" [P24]. So a good quiz earns, not only video.
- **Bringing people in.** If his link leads to a new Personal Plan subscriber, he gets "50% of the net revenue from the payment for the new subscriber's first month" [P24].
- **Dubbing does not qualify.** "Courses which have been translated using captions or dubbing would not be eligible" for these collections [P23]. Do not plan a dubbed version for that shelf.
- **The catch.** Exclusivity, explained in section 2.6.

### 3.3 What growing instructors have in common

In October 2026 Udemy studied its fastest-growing instructors (its own data, a **vendor claim**, "Observational, not causal") [N18]. It reports "> 3x" median earnings growth for the group, second quarter 2026 against second quarter 2025. But the group was chosen because it grew fastest, so the figure describes the choice. It is not what a new course can expect. The group's growth rate was "roughly ten times that of AI-focused instructors. The two groups overlap." Three conditions appear together:

- "Changing learner demand meets genuine expertise"
- "The course promises a specific, practical outcome"
- "It reflects current tools and workflows, including AI where relevant"

What else the report says:

- Udemy's own better question is not "should I teach AI?" but "where does AI change the work my learners do?" That is a good test for every title we consider.
- 47% of the group's earnings came from instructors whose top course is about AI. The other 53% did not.
- Many of the topics that sell share "a named exam, a named tool, or a specific job someone needs to get done." The AI topics with the most learner spending from July to September 2026 were AI agents, Claude Code, Claude AI, ChatGPT, Microsoft Copilot and LangChain.
- Two of its example courses, which it calls "hypothetical" and "illustrative only, not recommendations", are close to our method: "Review and validate AI-generated analysis before it reaches a business decision", and a finance course that includes "checking an AI-drafted version for broken links and hardcoded numbers".
- It suggests "Testing a smaller, outcome-focused course" before a larger one.

A human resources instructor added in the same thread: "learners stopped asking what AI is and started asking how to choose it and use it safely." [N18] That is our opening.

**The mood among instructors is hostile to weak AI courses.** One wrote in July 2026 that the marketplace "is becoming a bag of everything with AI generated slop covering a larger and larger part" [N21]. A course that looks machine-made will not get the benefit of the doubt (Judgement).

**On certificates:** exam preparation is a hot category, led by Claude Certified Architect Foundations [N18]. It is not for us now. Anthropic says "Certification is currently available only to organizations in the Claude Partner Network." [A1]

## 4. The winners, lane by lane

Source letters: **U** is Udemy's index snapshot, December 2026. **O** is OnlineCourseing (editor-checked, earns affiliate fees). **C** is Comidoc. A blank cell means I could not find the figure. A date marked (C) comes only from Comidoc, which can lag. For one stock course it showed May 2024 when Udemy's page said December 2026. So read those dates as "not earlier than". Trust ratings more than students: free coupons swell the student count. Before the February cap, one instructor described "3k to 27k (extreme case) free coupons per month per course" [N11].

### 4.1 Lane 1: AI, workflows and productivity

| Course and instructor | Rating | Ratings | Students | Hours | Lectures | Price seen (list) | Updated | Source |
|---|---|---|---|---|---|---|---|---|
| The Complete Prompt Engineering for AI Bootcamp (Mike Taylor, James Phoenix) | 4.6 | 174,562 | 452,691 | 20.5 | 200 | | Oct 2026 | [O](https://onlinecourseing.com/best-udemy-ai-courses/) |
| Generative AI for Beginners (Aakriti E-Learning Academy) | 4.5 | 136,673 | 475,283 | 5 | 33 | 19.99 | Dec 2026 | [U](https://www.udemy.com/course/generative-ai-for-beginners-b/), [C](https://comidoc.com/udemy/generative-ai-for-beginners-b) |
| ChatGPT: Complete ChatGPT Course For Work 2026 (Steve Ballinger) | 4.5 | 131,135 | 287,470 | 19 | 164 | 19.99 (109.99) | Dec 2026 | [U](https://www.udemy.com/course/chatgpt-complete-chatgpt-course-for-work-2023-ethically-chat-gpt/), [C](https://comidoc.com/udemy/chatgpt-complete-chatgpt-course-for-work-2023-ethically-chat-gpt) |
| Productivity and Time Management for the Overwhelmed (Josh Paulsen) | 4.5 | 115,810 | 321,691 | 1.8 | 32 | 13.99 (79.99) | June 2017 | [U](https://www.udemy.com/course/productivity-and-time-management/) |
| Intro to AI Agents and Agentic AI (365 Careers) | 4.5 | 103,844 | 351,657 | 2.2 | 54 | | Aug 2026 | [O](https://onlinecourseing.com/best-udemy-ai-courses/) |
| AI for Business Leaders (Richard Maxwell) | 4.5 | about 68,700 | about 128,400 | 2 | | (49.99) | Sept 2025 (C), first published 2023 | [C](https://comidoc.com/udemy/ai-for-business-leaders) |
| The Complete AI Guide (Julian Melanson, Benza Maman) | 4.5 | 66,190 | 410,674 | 45 | 559 | 17.99 (79.99) | Dec 2026 | [U](https://www.udemy.com/course/complete-ai-guide/) |
| Intro to ChatGPT and Generative AI (365 Careers) | 4.5 | 56,726 | 129,627 | 2.3 | | | Dec 2025 (C) | [U](https://www.udemy.com/course/intro-to-chatgpt-and-generative-ai/), [C](https://comidoc.com/udemy/intro-to-chatgpt-and-generative-ai) |
| AI Engineer Agentic Track (Ed Donner) | 4.7 | 53,326 | 442,650 | 20.9 | | | Sept 2026 | [O](https://onlinecourseing.com/best-udemy-ai-courses/), [C](https://comidoc.com/udemy/the-complete-agentic-ai-engineering-course) |
| Generative AI for Leaders & Business Professionals (Yash Thakker) | 4.5 | 52,591 | 91,318 | 12 | 85 | | has a "Claude for Work (2026 Update)" section | [U](https://www.udemy.com/course/generative-ai-for-leaders/) |
| AI Engineer Core Track (Ed Donner, Ligency) | 4.7 | 46,726 | 386,759 | 33.5 | 210 | 13.99 (109.99) | Sept 2026 | [O](https://onlinecourseing.com/best-udemy-ai-courses/) |
| AI 101 fundamentals for managers & leaders (Axel Rittershaus) | 4.5 | 18,775 | 67,932 | 3 | 51 | | Oct 2026 | [U](https://www.udemy.com/course/ai-for-managers/) |
| The Complete Claude Code & Claude Cowork Masterclass (Prof. Ryan Ahmed) | 4.6 | 14,131 | 126,595 | 38 | 313 | 13.99 (19.99) | 18 Dec 2026 (C) | [U](https://www.udemy.com/course/claude-aiagents-cowork-masterclass/), [C](https://comidoc.com/udemy/claude-aiagents-cowork-masterclass) |
| Claude AI: The AI Assistant You'll Actually Use (Anna Kolenkina) | 4.5 | 4,874 | about 30,600 | 9.3 | | (19.99) | June 2026 (C) | [C](https://comidoc.com/udemy/claude-ai-the-ai-assistant-youll-actually-use) |
| Claude: Master Claude Cowork, Claude Code, Skills & Plugins (Wojtarowicz) | 4.3 | 2,737 | 29,328 | 26.5 | 160 | | Aug 2026 (C) | [U](https://www.udemy.com/course/claude-code-cowork-course/), [C](https://comidoc.com/udemy/claude-code-cowork-course) |
| Claude AI for Work: Learn to Work Faster and Smarter (Anton Voroniuk, Phil Ebiner) | 4.7 | 606 | 5,708 | 9.5 | 90 | 13.99 (19.99) | Dec 2026 (C) | [U](https://www.udemy.com/topic/claude-ai/), [C](https://comidoc.com/udemy/claude-for-work-learn-to-work-faster-and-smarter) |

What it tells us:

- **Short and clear can beat long.** Three of the five most-rated courses here run five hours or less.
- **Evergreen skills age slowly. Tools do not.** A 1.8-hour productivity course last updated in 2017 still holds 115,810 ratings. An AI tool course is called "outdated" within months.
- **A new tool resets the table.** Ryan Ahmed's Claude course launched on 13 March 2026 and had 126,595 students by 18 December. It grew from 22 hours in July to 38 in December.
- **Claude is already crowded, and courses for coders lead it.** Comidoc files 611 courses under Claude alone, about 250 of them exam products, and more under Claude Code and Cowork [K1]. The most-rated are for people who code: Schwarzmüller's Claude Code guide has about 18,900 ratings ([C](https://comidoc.com/udemy/claude-code-the-practical-guide)), Ligency's about 14,300 ([C](https://comidoc.com/udemy/ai-coder-from-vibe-coder-to-agentic-engineer)), and Ahmed's mix of Code and Cowork 14,131.
- **For office people the shelf is smaller, not empty.** The biggest I found is "Claude AI: The AI Assistant You'll Actually Use" (Anna Kolenkina): 4.5 from 4,874 ratings, about 30,600 students, 9.3 hours ([C](https://comidoc.com/udemy/claude-ai-the-ai-assistant-youll-actually-use)). Then come courses with 3,348, 2,840, about 2,800 (dashboards only, [C](https://comidoc.com/udemy/dashboards-with-claude)) and 2,737. The closest to our title has 606. At least eight more sell Claude "at work" or "for work", and three of those launched between 14 November and 10 December 2026 [K1].
- **AI for managers is not an empty shelf on Udemy.** Three of the courses above teach leaders: Maxwell's (about 68,700 ratings, two hours, role plays), Thakker's (52,591) and Rittershaus's (18,775). Track 04 first took this shelf for empty, and has since corrected itself. The gap is in the angle (how to become the AI person without becoming the free help desk), not in supply. Even there, a new course comes close: "AI Champion at Work: Build Workflows and Prove ROI", with 101 students and no ratings ([C](https://comidoc.com/udemy/ai-champion-at-work-build-workflows-and-prove-roi)). Thakker's is big but weak: Comidoc scores it 3.2 out of 10 overall and 0.5 for being current ([C](https://comidoc.com/udemy/generative-ai-for-leaders)).
- **Checking the answer is a lesson, not a thread.** In the outlines I saw, the large general courses give it one lecture. A course devoted to it, "AI Safety at Work: Privacy, Hallucinations & AI Agents", has 310 students and no ratings yet ([C](https://comidoc.com/udemy/ai-safety-at-work-privacy-accuracy-and-risk-controls)). So build checking into every workflow. Do not sell it as the topic.

### 4.2 Lane 2: investing and personal finance

| Course and instructor | Rating | Ratings | Students | Hours | Lectures | Price seen (list) | Updated | Source |
|---|---|---|---|---|---|---|---|---|
| The Complete Foundation Stock Trading Course (Mohsen Hassan) | 4.6 | 65,075 | 300,270 | 9 | 38 | 24.99 (149.99) | Dec 2026 | [U](https://www.udemy.com/course/foundation-course/) |
| Investing In Stocks The Complete Course (Steve Ballinger) | 4.6 | 48,695 | 289,420 | 17.5 | 162 | 27.99 (159.99) | Nov 2026 | [U](https://www.udemy.com/topic/personal-finance/), [O](https://onlinecourseing.com/best-investing-courses/) |
| The Complete Investment Banking Course 2026 | 4.5 | 44,362 | | 13.5 | 210 | | 2026 | [U](https://www.udemy.com/topic/investment-banking/) |
| Complete Financial Analyst Training & Investing (Chris Haroun) | 4.7 | 34,422 | 282,719 | 23 | 230 | | Oct 2026 | [O](https://onlinecourseing.com/best-investing-courses/) |
| Complete Investing Course: Stocks, ETFs, Index Funds (Mohsen Hassan) | 4.7 | 13,040 | 68,112 | 11.9 | | | Dec 2026 | [U](https://www.udemy.com/course/complete-investing-course-stocks-etfs-index-mutual-funds/) |
| The Complete Personal Finance Course (Chris Haroun) | 4.6 | 12,623 | 168,828 | 16.5 | 126 | 29.99 (189.99) | Oct 2026 | [U](https://www.udemy.com/course/the-complete-personal-finance-course-save-protect-make-more/) |
| Personal Finance & Financial Literacy: Easy Beginner Guide | 4.5 | 6,027 | | 7.5 | 180 | 18.99 | | [U](https://www.udemy.com/topic/personal-finance/) |
| The Core Four of Personal Finance | 4.7 | 2,351 | | 5.5 | 160 | 18.99 | | [U](https://www.udemy.com/topic/personal-finance/) |

**AI plus investing is thin for people who do not code.** These are the largest I found. Courses that teach trading in Python are far bigger: Jose Portilla's has about 18,100 ratings ([C](https://comidoc.com/udemy/python-for-finance-and-trading-algorithms)).

| Course | Rating | Ratings | Students | Note | Source |
|---|---|---|---|---|---|
| AI for Finance (Investing & Analysis), Chris Haroun | 4.4 | 2,313 | 17,995 | ChatGPT era | [U](https://www.udemy.com/course/chatgpt-for-finance-professionals-investing-analysis/) |
| Claude AI for Finance, Eduardo Aponte | 3.5 | 663 | 3,503 | 1.7 hours. [Comidoc](https://comidoc.com/udemy/claude-ai-for-finance) shows 4.0 from 163 ratings. The sites seem to count differently, so this may not be a real fall | [U](https://www.udemy.com/course/claude-ai-for-finance/) |
| Claude AI in Excel for Finance, Carlos Martínez and Mercedes Chávez | 4.5 to 4.6 | 576 to 605 | 4,707 | Bestseller. 4.4 hours. Sold at 13.99 (list 19.99). For finance staff, not for private investors | [U](https://www.udemy.com/course/claude-in-excel-for-finance/) |
| ChatGPT for Stock Trading | 4.6 | 555 | 2,270 | Trading | [U](https://www.udemy.com/course/chatgpt-for-stock-trading-boost-your-investments-with-ai/) |
| Stock Market Investing With AI (ChatGPT), Steve Ballinger | 4.4 | 458 | 5,111 | ChatGPT era | [U](https://www.udemy.com/course/stock-market-investing-with-chatgpt-ai-course/) |
| AI Trading: Bitcoin, Stocks & Investing, Arnold Oberleiter | 4.3 | 426 | 4,365 | Trading | [U](https://www.udemy.com/course/ai-trading-bitcoin-stocks-investing-with-chatgpt-llms/) |
| The Complete Claude AI for Financial Analysis Course, Manas Roy | 3.8 | 77 | 383 | Comidoc shows 4.8 from 60 ratings. Again, perhaps not a real fall (section 5.5) | [U](https://www.udemy.com/course/claude-for-finance/), [C](https://comidoc.com/udemy/claude-for-finance) |
| Smart Investing with AI, Starweaver | 4.6 | 23 | 1,534 | 2.1 hours. Leans on fraud warnings | [C](https://comidoc.com/udemy/smart-investing-with-ai) |
| Build Profitable Day Trading with Claude AI | 4.6 | 3 | 22 | Says it has no broker connection | [U](https://www.udemy.com/course/stock-trading-with-claude-ai-day-trading-screener-signals/) |
| AI for Stock Analysis & Company Research With Claude | | | 10 | 21 lectures | [U](https://www.udemy.com/course/ai-for-stock-analysis-company-research-with-claude/) |

**Nearest rival on brokers:** Mayank Rasu's Python course for Interactive Brokers (4.4 from 1,647 ratings on [Comidoc](https://comidoc.com/udemy/algorithmic-trading-using-interactive-brokers-python-api)) was updated in June 2026. It adds a bonus section on an AI terminal with plain-language commands ([U](https://www.udemy.com/course/algorithmic-trading-using-interactive-brokers-python-api/)). It is for programmers who trade by algorithm. New courses also connect Claude to TradingView charts ([one example](https://www.udemy.com/course/ai-trading-assistance-claude/)), and Ed Donner's course builds a make-believe brokerage as a coding project. I found nothing for an ordinary investor who wants Claude to read a real account without code. None of the 1,216 course titles on Comidoc's Claude, agent-connection and algorithmic trading shelves promises it either, though a title does not show everything.

**What the connector does today.** The public page says you can "Ask about positions, balances, P&L, allocations, and open orders, or request real-time quotes and historical market data." It can also draft trade instructions "which are sent to your IBKR account for your review and approval. Claude never submits orders directly to the market." [B1] That page is behind the times. Interactive Brokers' release notes add watchlists and price alerts (July 2026), then saved screeners and building new ones (October) [B4]. The connector's own tool list shows them all.

**That page is not the whole story.** Interactive Brokers now has a second mode. "Autonomous mode: in a dedicated, funded partition you set up, the AI can place orders directly without requiring your approval." [B2] It was announced on 21 October 2026 [B3], and clients of the Singapore company are included at launch [B2]. It needs a separate custom connection and a live account in one person's name. First the client must pass a short quiz, or have been connected for 14 days with ten approved trades on at least three days. The AI cannot use margin or sell short, and the link must be authorised again every seven days [B2]. So "Claude cannot trade for you" is no longer true of every set-up, and our scripts must say which one we use. We teach the first mode, which Interactive Brokers calls "Review & Approve".

**A safe way to film it.** The same page says "Review & Approve trading supports paper accounts." [B2] But when a reader asked to link only a paper account, staff replied on 24 June 2026: "it is not possible to exclusively provide access to a paper trading account" [B5]. So a paper account may work, but perhaps not on its own. Test it before planning any filming around it. Track 02 section 8 has the full fact sheet. These pages change every few weeks: check them on the day of recording.

### 4.3 Lane 3: crypto, stablecoins and tokenisation

| Course and instructor | Rating | Ratings | Students | Hours | Lectures | Updated | Source |
|---|---|---|---|---|---|---|---|
| Blockchain and Bitcoin Fundamentals (George Levy) | 4.5 | 48,012 | 136,530 | 3.3 | 45 | Dec 2026, first published 2017 | [U](https://www.udemy.com/course/blockchain-and-bitcoin-fundamentals/), [C](https://comidoc.com/udemy/blockchain-and-bitcoin-fundamentals) |
| Cryptocurrency Investment Course: Fund your Retirement! (Suppoman) | 4.4 | 25,372 | | 20 | 201 | | [U](https://www.udemy.com/topic/cryptocurrency/) |
| Blockchain A-Z: Build a Blockchain, Crypto, & Smart Contract (Hadelin de Ponteves and team, needs code) | 4.5 | 23,545 | 136,442 | 14.6 | 95 | June 2026 (C), first published 2018 | [U](https://www.udemy.com/course/build-your-blockchain-az/), [C](https://comidoc.com/udemy/build-your-blockchain-az) |
| The Complete Cryptocurrency Course (Chris Haroun) | 4.5 | 19,560 | 167,000+ | 23 | 217 | Sept 2026 | [O](https://onlinecourseing.com/best-cryptocurrency-courses/) |
| The Complete Cryptocurrency Investment Course (Mohsen Hassan) | 4.7 | 9,461 | | 11.5 | 64 | | [U](https://www.udemy.com/topic/cryptocurrency/) |
| Introduction to Cryptocurrencies and Blockchain (free) | 4.6 | 7,965 | | 2 | 11 | | [U](https://www.udemy.com/topic/cryptocurrency/free/) |
| Introduction to Blockchain: Industry Applications + ChatGPT (Kirill Eremenko and team) | 4.7 | 7,088 | 21,817 | 2.4 | 26 | Dec 2023, or Sept 2025 (C) | [U](https://www.udemy.com/topic/blockchain/), [U](https://www.udemy.com/course/blockchain-introduction/), [C](https://comidoc.com/udemy/blockchain-introduction) |
| The Complete Cryptocurrency & Bitcoin Trading Course (Wealthy Education) | 4.2 | 5,906 | | | | Dec 2026 | [U](https://www.udemy.com/course/the-complete-cryptocurrency-trading-course/) |

**Stablecoins, tokenisation and DeFi:**

| Course | Rating | Ratings | Students | Hours | Updated | Source |
|---|---|---|---|---|---|---|
| DeFi Cryptocurrency Course (Suppoman) | 4.5 | 782 | 4,164 | 1.4 | | [U](https://www.udemy.com/course/defi-cryptocurrency/) |
| Tokenization of Real-World Assets with DigiShares | 4.3 | 254 | 2,224 | 4.2 | Apr 2024 | [U](https://www.udemy.com/course/tokenization-of-real-world-assets-on-the-blockchain/) |
| Tokenization: Bringing Crypto to the Real World (Sam Ghosh) | 4.2 | 111 | 5,436 | 1.2 | Mar 2022 | [U](https://www.udemy.com/course/tokenization-by-sam-ghosh/) |
| Tokenization of Real-World Assets: A Complete Guide for 2026 (Nathan, BlockWise) | 4.7 | 95 | 852 | 1.2 | Jan 2026 | [U](https://www.udemy.com/course/tokenisation-of-real-world-assets/) |
| Stablecoins, CBDCs & Commercial Bank Money Tokens Explained (Al Zailskas) | 4.9 | 55 | 1,270 | 0.7 | May 2026 (C) | [C](https://comidoc.com/udemy/stablecoins-cbdc-commercial-bank-money-tokens-explained) |
| Practical Skills on Stablecoin Investment (Kane Deng) | 4.7 | 32 | about 3,100 | 5.8 | Apr 2023 (C) | [C](https://comidoc.com/topic/stablecoins) |
| Stablecoins Mastery (101 Blockchains) | 5.0 | 5 | 13 | 4.5 | July 2026 (C) | [C](https://comidoc.com/topic/stablecoins) |
| Real World Asset (RWA) Tokenization Fundamentals | 3.8 | 8 | 64 | 5.8 | | [U](https://www.udemy.com/course/rwa-tokenization-fundamentals/) |
| Tokenised Funds Mastery (Stewart Southey) | 5.0 | 3 | 12 | 4 | Sept 2025 (C) | [U](https://www.udemy.com/course/tokenised-funds-mastery/), [C](https://comidoc.com/udemy/tokenised-funds-mastery) |
| Real World Assets RWA: The Complete Foundation Course (Jonathan Titley) | 4.7 | 3 | 9 | 0.9 | Oct 2026 (C) | [C](https://comidoc.com/udemy/realworldassetsmasterclass) |
| Mastering Stablecoins, Digital Assets & AML Compliance (Owais Ahmed Qureshi) | | 0 | 10 | 1.4 | Oct 2026 (C) | [C](https://comidoc.com/udemy/mastering-stablecoins-digital-assets-aml-compliance) |
| Stablecoin Returns and Risks Explained (Al Zailskas) | | 0 | 20 | 0.7 | Dec 2026 (C) | [C](https://comidoc.com/udemy/how-to-earn-yield-with-stablecoins) |

What it tells us:

- **Demand sits under "crypto", "Bitcoin" and "blockchain".** The specialist words have almost no buyers on Udemy yet.
- **I found no single course that joins stablecoins, tokenised US Treasury funds and the US GENIUS Act.** Three searches agreed, and so did the public pages of the 17 nearest courses on Comidoc. Two short courses name the Act: Zailskas's 44 minutes has a lecture on it (search copy), and Qureshi's, launched in October 2026, has it in the subtitle. One search copy says that Titley's 51-minute course covers tokenised Treasuries. Its page on Comidoc does not mention them (UNVERIFIED).
- **Most best sellers are built around investing, retirement or trading.** The calm course for a working professional is rare. The best I found is Eremenko's 2.4 hours on industry uses. It has 7,088 ratings, so people do want one. Udemy's copy dates its last update to December 2023, but Comidoc shows one in September 2025.

### 4.4 Lane 4: career and money

| Course and instructor | Rating | Ratings | Students | Hours | Lectures | Updated | Source |
|---|---|---|---|---|---|---|---|
| Become a Product Manager (Cole Mercer, Evan Kimbrell) | 4.4 | 66,290 | 339,709 | 13 | 144 | Dec 2025 (C), first published 2016 | [U](https://www.udemy.com/topic/product-management/) |
| An Entire MBA in 1 Course (Chris Haroun) | 4.4 | 64,133 | 519,768 | | | Oct 2026 | [U](https://www.udemy.com/course/an-entire-mba-in-1-courseaward-winning-business-school-prof/) |
| Successful Negotiation (Chris Croft) | 4.5 | 34,280 | 110,530 | 2.3 | 44 | May 2025 | [U](https://www.udemy.com/course/a-practical-guide-to-negotiating/) |
| Building Influence at Work | 4.5 | about 21,700 | | | | | [U](https://www.udemy.com/topic/career-development/) |
| Boost Your Career Success by Developing Your Soft Skills | 4.5 | about 17,000 | | | | | [U](https://www.udemy.com/topic/career-development/) |
| The Complete Resume, LinkedIn & Get Your Dream Job Course! (Chris Haroun) | 4.6 | 7,512 | 128,827 | 12 | | | [C](https://comidoc.com/udemy/thecompletejobinterviewresumenetworknewcareerguide) |
| English for Job Interviews | 4.8 | 7,313 | | 21 | 190 | | [U](https://www.udemy.com/topic/interviewing-skills/) |
| Complete Job Interviewing Skills with Real Life Examples | 4.5 | 4,869 | | 3.5 | 58 | | [U](https://www.udemy.com/topic/interviewing-skills/) |

**AI product and career courses are small or old. "Make money with AI" courses are smaller still, or poorly rated:**

| Course | Rating | Ratings | Students | Source |
|---|---|---|---|---|
| The Product Management for AI & Data Science Course (365 Careers, first published August 2020, updated September 2025 (C), 4.9 hours). Learners miss the hands-on projects it promised | 4.5 | 8,794 | about 39,300 | [C](https://comidoc.com/udemy/the-product-management-for-data-science-ai-course) |
| Become a 10x Product Manager with ChatGPT & Generative AI (Yash Thakker, 2023) | 4.4 | 1,379 | 7,940 | [C](https://comidoc.com/udemy/become-a-10x-product-manager-with-chatgpt-generative-ai) |
| Product Management & Product Design with Generative AI (Christ Raharja) | 4.5 | 1,190 | 8,973 | [U](https://www.udemy.com/course/product-management-product-design-with-generative-ai/) |
| AI Product Manager Masterclass (2026) | 4.4 | 532 | | [U](https://www.udemy.com/topic/product-management/) |
| AI Product Manager Bootcamp (Gary Schroeder) | 4.1 | 137 | 1,731 | [C](https://comidoc.com/udemy/ai-product-manager-bootcamp) |
| Claude Code Bootcamp 2026, for product managers (Navdeep Yadav) | 4.4 | 70 | 2,652 | [C](https://comidoc.com/udemy/claude-code-for-product-manager) |
| Salary Negotiation: Learn the Negotiation Mindset (Jim Hopkinson, free, 32 minutes, updated 2017 (C)) | 4.5 | 5,799 | 97,926 | [C](https://comidoc.com/udemy/how-to-negotiate-salary-the-negotiation-mindset) |
| Salary Negotiation: How to Ask for and Receive a Pay Raise (TJ Walker) | 4.4 | 670 | 81,700 | [C](https://comidoc.com/topic/salary-negotiation) |
| Learn ChatGPT, Midjourney, AI and Use it For Passive Income (Marcus Menti) | 3.8 | 602 | about 55,100 | [C](https://comidoc.com/udemy/learn-chatgpt-midjourney-ai-and-use-it-for-passive-income) |
| AI Side Hustles: Earn Online with AI Tools | 4.6 | 72 | 911 | [U](https://www.udemy.com/course/make-money-with-ai-beginners-guide/) |
| Make Money with AI in 2026: 15 Passive Income Streams | 2.0 | 2 | | [U](https://www.udemy.com/course/make-money-with-ai-in-2026-15-passive-income-streams/) |

Track 04 also found three general management courses with 28,854, 19,820 and 12,429 ratings. New managers buy.

### 4.5 Supply on Udemy against demand on YouTube

Supply is the number of courses Comidoc lists under a topic [K1]. It indexes courses with coupons, so read it as relative size, not as Udemy's full count. Views were read on 24 December 2026. The date after each film is its upload date: views on the older ones took years to build.

| Topic | Courses indexed | Demand signal on YouTube |
|---|---|---|
| ChatGPT | 2,461 | |
| Career development | 1,430 | |
| AI agents | 967 | |
| Cryptocurrency | 636 | |
| Claude | 611, about 250 of them exam products (Claude Code 337, Cowork 29) | Jeff Su, "Learn 80% of Claude in Under 20 Minutes": 1,675,674 views [Y2] (April 2026). Tina Huang, "Claude Cowork Fundamentals In 22 Minutes": 507,181 [Y3] (May 2026) |
| Product management | 399 | |
| Personal finance | 363 | |
| Salary negotiation | 98 | Full Disclosure, "EXACTLY How To Negotiate Your Salary": 2,822,202 [Y4] (September 2024) |
| Tokenisation | 36. About a third are on tokenised assets. Another third are on language models, compilers or card payments. The rest are general crypto | CNBC on tokenised property: 127,904 [Y5] (April 2024). Blockchain Animations, "BlackRock & Larry Fink: Asset Tokenization Explained": 114,135 [Y6] (January 2024) |
| Stablecoins | 12 | Whiteboard Crypto, "What is a Stablecoin? (How they work - ANIMATED)": 317,994 [Y7] (June 2021). CBS News on the GENIUS Act: 139,877 [Y8] (June 2025) |
| AI for investing | 11 under that label, the largest with 539 ratings | Samin Yasar, "Claude Just Changed the Stock Market Forever! (Tutorial)": 1,936,245 [Y9] (April 2026). It builds trading bots through another broker, Alpaca |
| Interactive Brokers | 3 under that label, two of them bots. Rasu's main course sits elsewhere, so at least 4 | Humbled Trader, "Claude + IBKR API: Complete AI Trading Bot Guide": 276,278 [Y1] (June 2026). Kelvin Learns Investing: 82,779 [Y10] (June 2026). Michael Automates: 59,720 [Y11] (September 2026) |

The widest gap I can see between YouTube interest and Udemy supply is Claude plus investing. The second is salary negotiation. Read the first with care: both of the big Claude films build trading bots, and one of them needs code. They show interest in the subject. They do not show demand for a calm course on monitoring your own account. Two of the six-figure crypto explainers above are animated films. On Udemy animation is still rare (section 4.9).

### 4.6 What to copy and what to beat

These notes combine Comidoc's analysis pages (AI-assisted, built from public previews and sampled reviews) with the reviews in section 5. Treat them as pointers.

| Course | Copy this | Beat this |
|---|---|---|
| Ryan Ahmed, Claude | Real builds: a data plugin, a finance plugin, dashboards. Practice after each concept | Repetition, small screen text, a face window over the screen, 38 hours |
| Ballinger, ChatGPT for Work | Real office tasks and named prompt templates the learner can recall | A 37-lecture "Retired Lectures" block, spelling slips in prompts, broken videos |
| Complete AI Guide | Breadth, tool names, 13 role plays, a 17-page prompt guide | Shallow treatment, visuals that change too fast |
| 365 Careers, AI agents | Plain language, two hours, an illustrated avatar instead of a constant face | A dated tool demo and surprise paid tiers |
| Aakriti, Generative AI for Beginners | One small chatbot project that ties the terms together | Old code libraries, generic examples |
| Hassan, Foundation Trading | Very clear explanations, a quiz at the end of section one | No workbooks, few projects |
| Hassan, Investing | Live use of real finance sites and Excel | Stays high level |
| Haroun, Personal Finance and Crypto | **One spreadsheet that grows through the whole course** | Complex files, fast pace, dated wallet screens |
| Haroun, Career | An interview journal the learner keeps filling in | Nothing on AI or remote interviews |
| Haroun, MBA | A downloadable recap for every section | The presenter covers the text |
| Smart Investing with AI | A final "AI-assisted investment research brief" | Too much fraud warning, not enough doing |
| Levy, Blockchain | Plain words, knowledge checks, a glossary of 100+ terms | Dated details |
| Wojtarowicz, Claude | Builds a real product, updates within a week of launch | Reads aloud from AI-made slides |

The 365 Careers course matters to us. It shows that a drawn, presenter-light course can reach 100,000 ratings at 4.5, if the script is excellent.

### 4.7 One independent score for 19 leaders and rivals

Comidoc scores each course from 0 to 10 on five parts [K2]. It uses AI on public evidence. It does not take the courses. A score near 5.0 is the middle of its scale and can mean mixed signals or thin evidence. Its display also "expands values around the midpoint", so gaps between courses look larger than they are. The "currency" row is the weakest, because Comidoc's update dates can lag. Learners say the same thing in their own words, though: outdated content is their most common complaint (section 5.1).

| Part | Median | Range | Reading |
|---|---|---|---|
| Curriculum depth | 8.0 | 5.8 to 9.5 | Do not try to win on breadth |
| Applied learning | 8.0 | 4.3 to 9.5 | Projects are the entry ticket |
| Clarity and experience | 5.0 | 4.3 to 8.0 | **Win here: motion, pacing, readable screens** |
| Currency and reliability | 5.0 | 1.3 to 7.3 | **Win here: monthly updates** |
| Audience fit | 6.5 | 4.3 to 8.0 | Say who it is not for |

Weakest on currency: Thakker's agents course 1.3. Then 365 Careers' agents course, Oberleiter's n8n course and Haroun's career course at 3.5 each.

### 4.8 Course images

I looked at 38 course images from winners and rivals.

- 29 show a face that appears to be the instructor.
- Of the 15 courses with more than 100,000 students, 14 show a face.
- 16 show logos of the tools taught. Udemy's advice on other companies' brands is to "consult your attorney" [P7].
- None carries the course title as text. But at least 14 carry words inside a logo or on a sign.

So use James's face, one object that means something (a phone alert, a coin, a checklist), and a plain background. Test it at phone size.

### 4.9 Do animated courses work on Udemy?

This question matters most to our studio, so I searched for them. They exist. They are small, old or free, and none of the leaders in this file is one.

| Course | Price | Rating | Ratings | Students | Length | Updated | Source |
|---|---|---|---|---|---|---|---|
| Personal Finance 101: Everything You Need to Know (MoneyCoach.io) | Free | 4.3 | 5,629 | 91,262 | 53 lectures, 3 hours | June 2017 | [U](https://www.udemy.com/course/personal-finance-101/) |
| Ultimate Crypto & Web3 Course (BitcoinTwins Lab) | Paid | 4.5 | 202 | about 15,600 | 5.2 hours | Sept 2023 (C) | [C](https://comidoc.com/udemy/ultimate-crypto-web3) |
| Understanding crypto from scratch (Vladyslav Depeshko) | Paid (list 49.99) | 4.7 | 110 | 1,137 | 56 minutes | Sept 2025 | [U](https://www.udemy.com/course/understanding-bitcoin-and-blockchain-with-animations/), [C](https://comidoc.com/udemy/understanding-bitcoin-and-blockchain-with-animations) |
| Artificial Intelligence Machine Learning Visually Explained | | not found | | | | Nov 2026 | [U](https://www.udemy.com/course/artificial-intelligence-machine-learning-visually-explained-no-coding/) |

- **At least one learner paid for the animation and was glad of it.** "Although there are many free crypto learning materials, I still think this course is worth every penny!!! It uses detailed animation to explain very complex crypto and web3 concepts" [R16].
- **A hard-to-follow voice can undo it.** The same course drew this: "The lecturer is hard to comprehend due to their strong accent." (3 stars, 11 Apr 2024) [R16]. Good pictures do not rescue narration that is hard to follow. This is one more reason to test James's voice, or its clone, on strangers first.
- **The format suits short lectures.** The free animated finance course averages 3.4 minutes a lecture (my arithmetic).
- **365 Careers is the only leader I found that leans on drawing.** Its agents course uses "an illustrated avatar to explain complex concepts" ([Comidoc](https://comidoc.com/udemy/intro-to-ai-agents-and-agentic-ai)).
- **So animation looks under-used here, but the evidence that it sells is thin.** Our bet is that excellent motion, with a clear and real human voice, beats both the slide courses and the small animated ones (Judgement).

## 5. What learners praise and complain about

I read 49 different learner comments on eight leading courses, republished without names by Comidoc, plus the reviews of Ryan Ahmed's course on Coursera. Comidoc warns that its sample "does not measure their prevalence", so treat the counts as a guide. One comment can count twice.

### 5.1 Complaints, most common first

| Complaint | Count | In their words | Our rule |
|---|---|---|---|
| Outdated screens, tools or files | 8 | "Many features of Perplexity have changed names or are not available anymore." (3 stars, 22 Apr 2026) [R8] | Check every screen monthly. Fix a broken one within 14 days |
| Too shallow, too generic, too little practice | 7 | "Too generic, needs to get more into the weeds." (2 stars, 19 Jul 2026) [R3] "was looking for better challenge in practicals, it was way too simple" (2 stars, 2 Jul 2026) [R1] | Two levels of exercise: basic and stretch |
| Too fast, skips steps, or thins out later | 6 to 7 | "from video 23 onwards, the depth of explanation thins out significantly" (1 star, 6 Apr 2026) [R7] | The last section gets the same care as the first |
| Stuck at set-up or code | 4 | "I couldn't get past the tech downloads /coding." (3 stars, 29 Jan 2026) [R8] | A no-install path for every build |
| Repetitive or padded | 3 | "the course does not seem to justify the 22 hours of time investment" (1 star, 23 Jul 2026) [R1] | If a lecture has no new skill, cut it |
| Reads slides or documents aloud | 3 | "It feels like the instructor is just reading text directly from AI-generated slides and infographic images. Some of the infographics are actually confusing and contain duplicate information and conflicting figures." (1 star, 27 Jun 2026) [R3] | The voice never reads the screen. Every number on screen is checked |
| Poor sound or editing | 3 | "Without headphone unable to hear properly." (4 stars, 20 Jul 2026) [R8] | One loudness target. Test on a phone speaker |
| Screens in another language | 3 | "Switching to English would improve accessibility." (3 stars, 18 Jul 2026) [R7] | English interface, US date and number formats explained once |
| Face or cursor covers the work | 2 | "the lecturer's face window occupied about a quarter of the display, making the shared pc page and text appear too small" (3 stars, 24 Jun 2026) [R1] "the mouse is constantly moving all over the screen in circles" (3 stars, 4 May 2026) [R3] | No face over a demo. The cursor moves only when it has a job |
| No workbook or no solution | 2 | "I would love to have workbooks or worksheets to go with the lectures." (5 stars, 12 Jun 2026) [R4] | A workbook page and a solution file per section |

### 5.2 Praise

- **Real builds (11 comments).** "seeing real examples built from scratch makes it much easier to understand how to apply these tools to actual business problems rather than just watching theory" (5 stars, 3 Jul 2026) [R1]. "you see the tutor operating all the websites and excel sheets frequently" (5 stars, 11 Oct 2025) [R5].
- **Clear, structured explanation (about 10).** "All the concepts are very well explained in a structured manner" (5 stars, 10 Feb 2026) [R4].
- **Something that works at the end.** "it's not just theory, you come away with working setups (dashboards, automated workflows, agent skills) rather than just watching demos" (5 stars, 12 Jul 2026) [R1].
- **Used at work at once.** "I was able to build new skills and plugins in Claude and directly apply what I learned to my job" (5 stars, 15 Oct 2026) [R2].
- **Kept up to date (2).** "I love that it's still being updated" (5 stars, 20 Apr 2026) [R3].

### 5.3 Five comments that should shape our studio

1. **On reading slides:** "Reading the whole thing from AI generated slide is not ideal." The same learner wrote: "I completely lost my motivation to continue to it" (3 stars, 15 Jul 2026) [R3]. This is the closest match to our current three courses.
2. **On hype:** "it felt a bit like a YouTube video, with too much hype" (3 stars, 29 Sep 2026) [R2]. YouTube energy can annoy a paying learner. Write two different scripts.
3. **On the face:** "it is very annoying to have the instructor's face constantly in the videos, it is really distracting". The learner then gave our format: "you can show up at the beginning and after that allow the content to take the full screen while we listen to you" (1 star, 9 Oct 2026) [R2].
4. **On running costs:** "Giving such a long context and instruction to Claude consumed my Pro plan tokens in no time." (4 stars, 3 Sep 2026) [R2]. Show the usage cost of each workflow, and give a light version.
5. **On too much warning:** "Its more explaining on how to stay away and find fraud in AI and trustworthy research which isnt what i wanted" (3 stars, 12 Aug 2026) [R9]. Teach checking inside the task. Do not make a safety section the main event.

### 5.4 What learners say about the closest rivals to "Claude at Work"

These comments are not in the count above.

- **Mike Wheeler's Claude tour (4.3 from 2,840 ratings, 3.7 hours) is called too basic.** "not very useful. too easy to learn this info on my own without needing to pay" (2 stars, 4 Jan 2026). "The pace is inconsistent - some parts too slow, others rushed" (1 star, 6 Jan 2026) [R17]. A tour of buttons is free on YouTube. **Teach a finished job.**
- **365 Careers' ChatGPT course (4.5 from 56,726 ratings) is loved for assuming nothing.** "I consider myself technologically-challenged and the information does not assume prior knowledge." (5 stars, 22 Apr 2026). It is marked down for age, "it is good, but it's 2 years out of date" (3 stars, 24 Nov 2025), and for praise without limits: "a bit too pro-GPT, no alternate tools mentioned, no learning limits touched on" (3 stars, 3 Apr 2026) [R18]. **Showing where the tool fails is a selling point.**
- **Angela Yu's "Succeed in the Age of AI" (4.6 from 4,775 ratings) drifts off its promise.** "The course fully achieved this goal up to video number 9." The learner then calls the rest life coaching (3 stars, 11 Jul 2026). Another learner wrote "The embedded subtitles in the videos were very distracting" and asked for "a project from start to finish" (3 stars, 2 Mar 2026) [R19]. **In a course, keep captions as a separate file. Burn them in only for short clips on X and YouTube.**

### 5.5 What critics tell buyers to look for

- "If the audio is poor or the instructor reads slides, no rating will fix that for you." [R10]
- "If the course is all slides and no code, skip it." [R12]
- "Avoid courses that spend more time on AI history than on showing you what to actually do with these tools." [R12]
- "Recycled content, outdated frameworks, instructors who've clearly never shipped anything to production." [R11]
- "No 20-minute tangents about his morning routine. Just clear, practical teaching." [R11] (praise for one course)
- One buyer guide, quoting Reddit habits second-hand, says to look for 4.5 stars or more, 1,000 reviews or more, and a recent update date [R13]. So the first 1,000 ratings are the hard part (Judgement).

**Early scores are shaky.** Manas Roy's Claude finance course shows 4.8 from 60 ratings on Comidoc and 3.8 from 77 in Udemy's copy. Eduardo Aponte's shows 4.0 from 163 and 3.5 from 663. That looks like a fall, but do not call it one. Even seventeen one-star ratings in a row would only bring Roy's 4.8 down to about 4.0 (my arithmetic), so the two sites probably count in different ways. What is safe to say: a score that rests on a few dozen ratings tells a buyer little (Judgement).

## 6. Structure: how the best ones are built

### 6.1 The first 15 minutes

| Course | Opening section | What it does |
|---|---|---|
| Levy, Blockchain | 6 lectures, about 7 minutes | Gets to the subject at once |
| 365 Careers, AI agents | 3 lectures, 9 minutes | Quick promise, then concepts |
| Ryan Ahmed, Claude | 4 lectures, 19 minutes | Includes a course outline of nearly 7 minutes |
| Ryan Ahmed, Build 10 AI Agents | 5 lectures, 26 minutes | Opens with a "Claude Superpowers Showcase": results first |
| Hassan, Foundation Trading | 5 lectures, 30 minutes | Ends with a quiz |
| Mercer, Become a Product Manager | 11 lectures, about 32 minutes | Explains the job |
| Thakker, AI agents | 6 lectures, 49 minutes | Slow |
| Donner, AI Engineer Core | Week one is 37 lectures, 5 hours 42 minutes, called "Build Your First LLM Product" | A working website summariser early on. One listing shows a 37-second opening lecture |

**Our beat sheet for minutes 0 to 15 (Judgement):**

| Time | Beat |
|---|---|
| 0:00 to 0:40 | The finished result, working, with no greeting. James's voice says what we are looking at |
| 0:40 to 2:30 | James on camera. Who this is for, who it is not for, what they will have by the end |
| 2:30 to 10:00 | The learner makes the smallest useful version. No sign-up if possible |
| 10:00 to 12:00 | It gets something wrong. We catch it and fix it |
| 12:00 to 15:00 | The course map in one picture, then the Setup lecture with every cost stated |

### 6.2 Length

- **Lectures.** For the 30 courses in sections 4.1 to 4.4 that show both hours and a lecture count, the average lecture runs from 2.1 to 14.2 minutes. The median is 6.2. Twenty-two of the 30 average under eight minutes (arithmetic from the tables, redone in the second check).
- **Udemy's own older guidance** is 2 to 6 minutes and "1 main concept" per lecture. For company learners it suggests under 5 minutes and one practice activity per section [P27].
- **An instructor's view:** learners "like the way I divide the lecture into 3-7 minute videos (or under 10 minutes), because it helps them follow more easily and is less boring." [R14]
- **Whole courses.** The same 30 have a median of 12.5 hours. Length does not decide rank: courses of 1.8, 2.2 and 3.3 hours hold 115,810, 103,844 and 48,012 ratings.

### 6.3 Projects, quizzes and resources

- **Donner:** eight weeks, eight products, then a trading-floor capstone.
- **Ryan Ahmed:** a property model, a sprint tracker, a morning brief, an expense processor. Practice after each concept.
- **Haroun:** one spreadsheet that grows from the first section to the last.
- **Levy:** knowledge checks and a glossary of more than 100 terms.
- **What is missing almost everywhere:** a worked solution, a harder second exercise, and a way for the learner to prove the result works.

### 6.4 What the leaders look like on screen

Udemy's players are blocked, so I could not watch full lectures. Comidoc publishes still frames from the public preview clips, with times. I looked at all 34 frames it holds for 14 leading or rival courses.

| Course (time in the clip) | What is on screen | Lesson |
|---|---|---|
| Oberleiter, n8n (0:16) | A finished automation running, with the caption "One of the apps built in this course". Later frames show German menus | **Copy the opening.** It is the best in the set: a result within 16 seconds. Beat the menus and the row of open browser tabs |
| Hassan, Investing (0:13) | PowerPoint in editing view, with the toolbar showing. His cut-out covers a corner | Never show the authoring tool |
| Hassan, Investing (2:34) | A real Interactive Brokers screen in tiny type. The account number and cash balance can be read, and the chart is from 2020 | Use a demo account, zoom in, and hide every identifier |
| Thakker, AI agents (2:28) | His webcam fills more than a third of the page he is explaining | No face over the work |
| Haroun, MBA (4:47) | A 2016 Amazon page with large red text. This course has 519,768 students | A famous name can sell a dated look. We do not have the name yet |
| Haroun, Personal Finance (0:24, 1:34) | He sits at a casino table, then stands on a rooftop, while words such as "Saving" and "Years of Experience" animate beside him | Cinematic and warm. The words decorate. They do not explain |
| Haroun, Crypto (0:44) | A leather wallet stamped "E-WALLET" | One good object makes an idea stick |
| Levy, Blockchain (1:22, 1:33) | He stands in a suit beside a globe of dots, then beside a blue bullet slide | Trust comes from the person, not from the slide |
| Mercer, Product Manager (0:46) | He writes a user story on a whiteboard by hand | Drawing an idea live still works |
| Donner, AI Engineer (1:18, 2:43, 3:40) | Logos on black, then code in small type, then a 3D chart of document vectors with his cut-out head on top | Good energy, hard to read on a phone |
| Aakriti, Generative AI (1:17) | A table-of-contents slide | Never spend preview time on this |

- The presenter is visible in 29 of the 34 frames, and in 12 of the 14 courses.
- **None of the 34 frames shows a designed animation that explains an idea.** Slides, desktops and webcams are the norm. The nearest is Donner's 3D chart (3:40). A still frame cannot show movement, so this is a strong hint and not proof.
- The picture quality of Udemy's leaders is well below good YouTube. A studio that animates the idea itself, and rebuilds clean zoomed screens instead of filming a messy desktop, would stand out at once (Judgement, from still frames only).

### 6.5 Updates

- Udemy says instructors updated several of its top Claude courses within 48 hours of a model release [N19]. This is the company's own claim, and I have it only from a search copy, because the page would not open (UNVERIFIED).
- Ryan Ahmed added about 16 hours to his Claude course between July and December 2026.
- Do not copy the "Retired Lectures" habit. Replace old lectures. One analysis says it "introduces ambiguity regarding the active learning path" ([Comidoc](https://comidoc.com/udemy/chatgpt-complete-chatgpt-course-for-work-2023-ethically-chat-gpt)).
- Udemy: "Proactive updates prevent negative reviews, protect your ratings, and can keep learners engaging with your course." [N5]

### 6.6 A six-beat recipe for one lecture (Judgement, built from section 5)

1. **Result** (10 seconds): show what the learner will have at the end.
2. **Purpose** (one sentence): "This saves the hour you spend on Friday's report." Learners complained when a demo's purpose was "not clearly stated at the beginning of the demo" [R3].
3. **Do it** (2 to 3 minutes): full screen, zoom to the control, one click at a time.
4. **Break it** (45 seconds): one real mistake, on screen.
5. **Check it** (45 seconds): how a careful person would catch that mistake.
6. **Your turn** (20 seconds): the file to open, the basic task, the stretch task.

## 7. Landing copy that sells

**What the winners do.** I measured 27 listings.

- The median title is 58 characters and the median subtitle 114. They use the space.
- "Complete" appears in 12 titles. A year appears in 7.
- **Named tools** in the title or subtitle: "Learn ChatGPT, Claude & Generative AI".
- **Counted output:** "Build and deploy 8 LLM apps", "Deploy 10 Automation Blueprints", "build 8 real-world projects".
- **A time frame:** "in 30 days", "in 8 weeks".
- **Authority:** "By an Award Winning MBA Professor".
- **Freshness:** "Continuously Updated!"

**What we should not copy:** "10x" claims, "#1", "award winning", "passive income". They are weak, or they break the misleading-marketing rule [P11].

**Our description template:**

```
This course contains the use of artificial intelligence.

[One sentence that names the learner's Tuesday problem.]
By the end you will have:
- [Thing 1 they can open and use]
- [Thing 2]
- [Thing 3]
What you will build, section by section: [five short lines]
What this course will not do: [two honest lines]
What you need: [Claude plan and cost, broker account if any, no code]
Who is teaching: [two true sentences about James, approved by him]
Last checked: [month and year], and what changed
[If any video, the Bonus Lecture included, promotes something: This course contains a promotion.]
[Until `qc.py` is fixed, repeat the AI sentence here as the last line.]
```

**A 90-second promo (Judgement):** 0 to 8 seconds, the finished result. To 25 seconds, the problem in the learner's words. To 60 seconds, three things they will build, each shown working. To 75 seconds, James on camera: who he is and how he checks the machine. To 90 seconds, what the first free lecture gives them.

## 8. The quality bar

Mark each line **R** (Udemy's rule), **M** (what the market shows) or **J** (our judgement). A course ships only when every line is true.

**Trust and approval**

- [ ] J (our own rule): James reads, corrects and signs off every script. No invented story, number or credential. R: his part in the course is plain to see.
- [ ] R: The AI sentence is the first line of the description. J: until `qc.py` is fixed, it is the last line too.
- [ ] J: A two-minute sample has passed Udemy's Test Video before full production.
- [ ] M: James is on camera in the promo. J: also in every section opener, about 10% of the run time.
- [ ] R: The narration is clear and natural, and every acronym is said correctly. J: it is his own voice, or a clone he has approved.
- [ ] J: Signed voice consent, music, font and image licences, and project files are stored together.

**Picture and sound**

- [ ] R: 16:9 and at least 720p. J: 1080p, with text readable on a phone.
- [ ] R: No lecture is one still slide. J: nothing on screen stays frozen for more than about six seconds unless the learner is reading it.
- [ ] M: Every demo states its purpose first, zooms to the control and uses a calm cursor and an English interface.
- [ ] M: No face window over a demo.
- [ ] R: Stereo, in sync, one loudness level from first lecture to last.
- [ ] J: Watched once on a phone, with captions, at 1.25 times speed. Udemy's own guide suggests this test [G2].

**Teaching**

- [ ] M: A median lecture of 5 to 7 minutes. J: none over 10, and 5 to 8 hours in 55 to 75 lectures.
- [ ] M: A working result by minute 10. No history of AI.
- [ ] M: One asset the learner grows through the whole course, plus three to five separate builds.
- [ ] R (older page): At least one practice activity in every section. J: with a basic task, a stretch task and a solution.
- [ ] J: Three to five scenario questions and one assignment per section. Two to four role plays per course. A graded lab only if Udemy's list of tools fits the task (section 2.4).
- [ ] J: Every workflow shows its cost, its failure and its check.
- [ ] J: At least one honest "do not use this when" in each section.

**Listing**

- [ ] R (older page): Title of 60 characters or fewer, subtitle of 120 or fewer.
- [ ] R: Image has no words. M: it shows James's face and one object.
- [ ] R: Costs, card and sign-ups stated under Requirements and in the Setup lecture.
- [ ] J: 15 to 25 free minutes, including one full working result.
- [ ] R: Only the last lecture has the word "bonus" in its title. J: it is called exactly "Bonus Lecture".
- [ ] R: If any video promotes something, the Bonus Lecture included, the description says "This course contains a promotion".
- [ ] J: The owner of every brand name in the title has said yes, or the title starts with our own words.

**After launch**

- [ ] J: A dated "What changed" lecture is replaced every month.
- [ ] J: A broken screen is fixed within 14 days. Questions get an answer within one working day.
- [ ] J: The target rating is 4.6. At 4.4 we stop promoting and fix the lowest-rated section first.

## 9. The gap map

| Lane | Crowded | Thin | What James could own | Watch out for |
|---|---|---|---|---|
| 1. AI, workflows, productivity | General ChatGPT, prompt and beginner AI courses (2,461 ChatGPT courses indexed, leaders at 66,000 to 175,000 ratings) | A short, current Claude course for office people that carries the same files from start to finish. Agents a non-coder can test, limit and switch off | He builds agents with approvals and logs. Large rivals give checking one lecture. We put a check in every workflow | Fast decay. Several strong Claude courses already exist, and "Claude for work" is filling up |
| 2. Investing with AI | Stock basics, chart reading, trading bots | Claude plus a broker account, for research and monitoring, without code. Demand for a calm version is untested | He works on trading products, so he knows orders, alerts, limits and what goes wrong | MAS rules, employer approval, connector changes. No picks, ever |
| 3. Crypto, stablecoins, tokenisation | Bitcoin basics, trading, and how to get rich from coins | One current, joined-up explanation of stablecoins, tokenised funds and custody, for people who need to understand it at work | He knows exchanges, custody and settlement from the inside | Small demand for the specialist words. Never use employer facts or promote its service |
| 4. Career and money | CVs, interviews, the 2016 product manager course, and a 2020 AI product course with 8,794 ratings | AI product management that builds one feature and proves it works, in plain words. New courses now promise this, but none has more than a dozen ratings. That may also mean little demand | A working product owner who ships AI features | "Make money with AI" is a low-trust shelf. Promise skills, not income |

Two topics to make for YouTube and X first, not for Udemy:

- **Salary negotiation.** Demand on YouTube is huge. Udemy's most-rated course on it is free, 32 minutes long and, per Comidoc, last updated in 2017. But a course needs James's own story, and we may not invent one.
- **"The AI person at work" (Track 04's idea).** It has a strong angle. On Udemy it meets three large AI-for-leaders courses (about 68,700, 52,591 and 18,775 ratings) and a new one with nearly the same promise (section 4.1). Test it as a film and an article, then fold it into "Claude at Work" as the closing section.

## 10. Five course concepts

All minutes, lecture counts and claims of advantage here are **Judgement**. Each title is under 60 characters and each subtitle under 120. Version B is there so James can choose. Every concept ends with a "What changed this month" section, which we replace instead of adding to, and a lecture named exactly "Bonus Lecture".

**Order of work.** Start with concept 2, because it raises no financial-advice question and it tests the whole studio. Clear concept 1 with compliance at the same time, and film it as soon as the answer is yes. Then 4, 3 and 5. If compliance says no to concept 1, keep sections 5 and 6 (reading a company, catching errors) as a research-skills course with no brokerage link. Udemy itself suggests testing small first [N18]. So build only the first two or three sections of concept 2, put a sample through the Test Video review, and watch three outsiders use it before making the rest.

| Concept | Proof of demand | Strongest rival | What we add that I did not find | Main risk | Build order |
|---|---|---|---|---|---|
| 1. Claude for investors | YouTube interest: 1,936,245 [Y9] and 276,278 views [Y1]. Both films build trading bots, so our calmer idea is untested | Without code, AI for Finance: 2,313 ratings, ChatGPT era. With Python, Portilla: about 18,100 | A broker link without code, and a calm monitoring habit | Singapore rules, employer approval, connector changes, the name | Second, once permission arrives |
| 2. Claude at work | 611 Claude courses indexed. Ahmed's reached 126,595 students in nine months | Ryan Ahmed: 14,131 ratings, 38 hours. For business users: Kolenkina, 4,874. Closest in name: Voroniuk, 606 | Six hours, one set of files, and a check inside every workflow | The most crowded lane. Monthly upkeep | First |
| 3. Crypto explained | Levy: 48,012 ratings. Animated stablecoin film: 317,994 views [Y7] | Levy, and Haroun with 19,560 | Stablecoins, tokenised funds and the new law in one well-animated course | Small demand for the specialist words | Fourth |
| 4. AI agents without code | 365 Careers: 103,844 ratings | The same course | Testing, limits and an off switch in every build, not in one closing section | Overlap with concept 2. A new course has nearly the same idea | Third |
| 5. AI product manager | General product course: 66,290 ratings | Biggest AI version: 365 Careers, 8,794, first published in 2020 | One feature followed from idea to rollback, with evals in plain words | Smaller audience, more jargon. A new course has nearly the same idea | Fifth |

**The closest rivals, new ones included.** Our angles are being discovered. The newest courses for concepts 4 and 5 have a dozen ratings at most. That can mean an open shelf, or it can mean little demand. Only a small test will tell (Judgement).

| For | Rival | Rating (ratings) | Length | What to know | Source |
|---|---|---|---|---|---|
| 1 | Claude AI in Excel for Finance (Martínez, Chávez) | 4.5 to 4.6 (576 to 605) | 4.4 h, 30 lectures | Bestseller. One tool, one job. For finance staff. No broker link mentioned | [U](https://www.udemy.com/course/claude-in-excel-for-finance/) |
| 1 | Claude AI for Finance (Eduardo Aponte) | 3.5 (663) | 1.7 h, 15 lectures | Short and general, and marked down for it | [U](https://www.udemy.com/course/claude-ai-for-finance/) |
| 1 | AI Trading Assistance with Claude & TradingView MCP | 2.0 (1) | 2.3 h | Connects Claude to charts, not to an account | [U](https://www.udemy.com/course/ai-trading-assistance-claude/), [C](https://comidoc.com/udemy/ai-trading-assistance-claude) |
| 2 | Claude AI for Work (Voroniuk, Ebiner) | 4.7 (606) | 9.5 h, 90 lectures | Sections on prompting, skills, agents, documents, adverts and job search | [U](https://www.udemy.com/course/claude-for-work-learn-to-work-faster-and-smarter/) |
| 2 | Claude AI: The AI Assistant You'll Actually Use (Anna Kolenkina) | 4.5 (4,874) | 9.3 h | The largest I found for business users. Leans on product management examples. Learners mention her accent and long waits on screen. Updated June 2026 (C) | [C](https://comidoc.com/udemy/claude-ai-the-ai-assistant-youll-actually-use) |
| 2 | Claude AI at Work: Chat, Projects and Cowork Essentials (RPATech) | 4.5 (143, or 230 on Comidoc) | 1.5 h, 42 lectures | For Microsoft 365 teams. Tracks by job role, scheduled tasks, and a last section on checking output | [U](https://www.udemy.com/course/claude-ai-at-work/) |
| 2 | Claude, Claude Code, Claude Cowork, and Claude in MS Office (Mike Wheeler) | 4.3 (2,840) | 3.7 h | A quick tour. Learners call it too basic | [U](https://www.udemy.com/course/claude-ai/) |
| 3 | Introduction to Blockchain: Industry Applications (Eremenko) | 4.7 (7,088) | 2.4 h, 26 lectures | Calm and businesslike. Last updated December 2023 in Udemy's copy, September 2025 on Comidoc | [U](https://www.udemy.com/course/blockchain-introduction/), [C](https://comidoc.com/udemy/blockchain-introduction) |
| 3 | Stablecoins, CBDCs & Commercial Bank Money Tokens Explained (Al Zailskas) | 4.9 (55) | 44 minutes, 14 lectures | Has a lecture on the GENIUS Act. Qureshi's tiny new course names the Act too (section 4.3) | [U](https://www.udemy.com/course/stablecoins-cbdc-commercial-bank-money-tokens-explained/), [C](https://comidoc.com/udemy/stablecoins-cbdc-commercial-bank-money-tokens-explained) |
| 4 | AI Agents at Work: Find, Build and Supervise No-Code Agents (Satyam Kumar) | 4.7 (9) | 3.1 h, 48 lectures | Launched 19 November 2026. Has tests, approval gates, a scorecard and a stop rule. **Nearly our idea** | [U](https://www.udemy.com/course/ai-agents-at-work-find-build-and-supervise-no-code-agents/), [C](https://comidoc.com/udemy/ai-agents-at-work-find-build-and-supervise-no-code-agents) |
| 4 | AI Agents Fundamentals: Understand, Use and Supervise (School of AI) | none yet | 6.5 h | Launched 28 October 2026. 777 students | [C](https://comidoc.com/udemy/ai-agents-fundamentals-understand-use-and-supervise) |
| 5 | AI Product Management: Ship and Prove a Real AI Feature (Akbar Khan) | none yet | 8.5 h, 76 lectures | New, listed at 39.99. A product document, evals with AI judges, pricing, trust and a launch plan. **Nearly our idea**. Seen only in a search copy | [U](https://www.udemy.com/topic/product-management/) |
| 5 | Building & Managing AI Product Features: Evals to Launch | none yet | 2.5 h, 30 lectures | New, listed at 39.99. Seen only in a search copy | [U](https://www.udemy.com/topic/product-management/) |
| 5 | The Product Management for AI & Data Science Course (365 Careers) | 4.5 (8,794) | 4.9 h | The biggest AI version. First published in 2020. Learners miss the projects it promised | [C](https://comidoc.com/udemy/the-product-management-for-data-science-ai-course) |
| 5 | AI Product Management: Build What Actually Works (Siam Hossain) | 4.6 (12) | 9.4 h | 2,929 students. On sale since 21 January 2026, and still only 12 ratings | [C](https://comidoc.com/udemy/ai-product-management-build-what-actually-works) |

**An idea worth borrowing.** One new ChatGPT course gives learners deliberately flawed files so that they can practise catching mistakes ([U](https://www.udemy.com/course/chatgpt-openai-masterclass-2027-work-codex-ai-agents/), 4.3 from 12 ratings). We should do that in every course.

### Concept 1. Claude for investors

- **Title A:** Claude for Investors: Research, Monitor, Decide
- **Title B:** Invest With Claude: Research and Portfolio Monitoring
- **The name needs a yes first.** Anthropic's guidelines say: "You may only use our trademarks as specifically permitted by us and only in materials we approve beforehand." [A2] Many Udemy courses put "Claude" in the title anyway, but that is not permission. `15-policy-and-compliance.md` has a draft letter (section 6.4) and safer titles (section 2.4). It drops "Claude for Investors", because Anthropic sells "Claude for Financial Services". Until Anthropic answers, start the title with our own words. The same goes for concept 2.
- **Subtitle:** Read filings, track your portfolio and set alerts with Claude and your broker. No code, no tips. You place the trades.
- **Learner:** an employed person with a brokerage account and 5 to 30 holdings. They check prices too often and cannot say why they own half of it. No code.
- **Transformation:** from "I own twelve things and cannot say why" to one written reason and one rule for each holding, an alert when a rule breaks, and a 20-minute weekly review that Claude prepares and they decide.
- **First 40 seconds:** the weekly review runs on a demo account. Claude flags one holding whose reason has gone. Then we show the one number it got wrong.

| Section | Minutes | Lectures | What the learner makes |
|---|---|---|---|
| 1. See it work first | 15 | 4 | A first question to a demo portfolio, and a checked answer |
| 2. Setup | 25 | 5 | A connected broker, or a CSV export from any broker. The three permission levels: read, draft, trade alone |
| 3. Know what you own | 45 | 7 | One sheet: weights, currencies, sectors, funds that overlap |
| 4. A rule for every holding | 40 | 6 | A rule card: why I own it, what would change my mind, next check date |
| 5. Read a company in an hour | 60 | 9 | A one-page company note with page references |
| 6. Catch Claude being wrong | 40 | 6 | A seven-point check: source, date, unit, currency, sum, missing risk, second opinion |
| 7. Monitor without staring at prices | 50 | 8 | Alerts, a results calendar, a filtered news digest |
| 8. Decide and write it down | 40 | 6 | A decision journal. An order draft that only the learner can approve |
| 9. The boring parts that matter most | 35 | 5 | Fees, tax questions to ask, and an honest index-fund comparison |
| 10. Capstone: your weekly review | 30 | 4 | The full 20-minute routine on their own holdings |
| 11. What changed this month | 10 | 2 | Connector and screen updates |
| **Total** | **390** | **62** | About 6.5 hours |

- **Why it can beat the field:** I found no course that connects Claude to a broker without code. The AI investing courses that need no code peak at 2,313 ratings, and that one dates from the ChatGPT era. YouTube's two biggest films on Claude and investing build trading bots. We sell a calm weekly habit. Nobody has shown yet that people will pay for that, so test it with a film first. A learner on a rival course asked for exactly this: "actual investment, how to measure them" [R5].
- **Risks:** Singapore's advice rules, employer approval, and a connector that will change. Use a paper account on screen (section 4.2 says what to test first). Never show James's own portfolio or name a product to buy. We use "Review & Approve" only. Trading without approval gets one lecture on its dangers, never a demo.
- **Merge with Track 02.** It reached the same course from the demand side. Take three things from it: the permission levels as the spine of section 2, its portfolio check-up (which needs no connector at all) as section 3, and its fact sheet on the connector.
- **Free siblings (different works):** a YouTube film, "I let Claude review a portfolio. Here is what it got wrong." An X article, "The 20-minute weekly review".

### Concept 2. Claude at work

- **Title A:** Claude at Work: 10 Workflows You Will Really Use
- **Title B:** 10 Claude Workflows for Office Work, No Code Needed
- **Choosing:** RPATech already sells "Claude AI at Work". If that feels too close, use title B
- **Subtitle:** Meetings, reports, inbox, spreadsheets and research done faster and checked properly. No code. Works with ChatGPT too.
- **Learner:** an office professional who tried AI, got bland answers and went back to the old way.
- **Transformation:** from "I sometimes ask a chatbot" to ten saved routines, each with a check, and a sheet that shows their own minutes saved.
- **First 40 seconds:** a messy page of meeting notes becomes a clean list of decisions and owners. One owner is wrong. We catch it.

| Section | Minutes | Lectures | What the learner makes |
|---|---|---|---|
| 1. One real win | 12 | 3 | Workflow zero: notes to decisions, using our file or their own |
| 2. Setup | 15 | 4 | The right plan, the privacy settings, the same steps in ChatGPT |
| 3. The four-part brief | 30 | 5 | A reusable brief: goal, background, example, check |
| 4. Meetings and inbox | 45 | 7 | Workflow 1: decisions and owners. Workflow 2: a sorted inbox and three hard replies |
| 5. Reports and slides | 50 | 8 | Workflow 3: the weekly report. Workflow 4: a memo turned into five slides |
| 6. Spreadsheets | 55 | 9 | Workflow 5: a cleaned sheet with formulas. Workflow 6: numbers turned into a chart and a paragraph |
| 7. Long documents and research | 50 | 8 | Workflow 7: a contract summary with page references. Workflow 8: a brief whose sources they opened |
| 8. Make it sound like you | 35 | 5 | Workflow 9: a saved style guide used by every other workflow |
| 9. Hands-free | 35 | 5 | Workflow 10: a morning brief that arrives on schedule |
| 10. Check it, and keep it private | 25 | 4 | A one-page rule sheet: what to paste, what never to paste |
| 11. Make it stick, and tell your boss | 20 | 3 | A before-and-after time sheet and a one-page case |
| 12. What changed this month | 10 | 2 | Screen and plan updates |
| **Total** | **382** | **63** | About 6.4 hours |

- **Why it can beat the field:** six hours against 9.5 for the closest rival and 19 to 45 for the giants. As far as their outlines show, the rivals mostly tour features. We finish ten jobs. One made-up company's files run through all ten, the trick Haroun uses with one spreadsheet. Each workflow is broken and checked on screen, where RPATech, the rival I found that teaches checking, leaves it to the last section. The learner measures their own time saved, so we never have to claim a number.
- **Risks:** it is the most crowded lane, and screens change monthly. Budget one update day a month.
- **Free siblings:** ten separate short films, one per idea, with a different example. An X article, "Ten things I stopped doing by hand" (only if James's own list is true).

### Concept 3. Crypto, stablecoins and tokenisation

- **Title A:** Crypto, Stablecoins and Tokenization, Explained
- **Title B:** Crypto Explained: Stablecoins, Tokenization, DeFi
- **Subtitle:** How digital money works, who earns what, and how it fails. Follow one dollar on chain. No hype, no coins to buy.
- **Learner:** people in finance, payments, tech and law who are asked for a view, and owners of crypto who cannot explain it.
- **Transformation:** from nodding along in meetings to drawing the whole system on one page and reading a transaction themselves.
- **The device:** follow one dollar. Bank account, stablecoin, blockchain, exchange, lending pool, tokenised Treasury fund, and home again. Each section is one stop. This is made for 3D and motion.

| Section | Minutes | Lectures | What the learner makes |
|---|---|---|---|
| 1. Follow one dollar | 15 | 4 | A test payment on a test network, and its public receipt |
| 2. Setup | 10 | 3 | A test wallet with no real money |
| 3. Build a tiny blockchain | 45 | 7 | A paper chain of blocks that breaks when you cheat |
| 4. Bitcoin and Ether, and what each is for | 40 | 6 | A one-page comparison |
| 5. Stablecoins | 70 | 11 | A money map: who holds the dollars, who earns the interest, what happens in a run, what the law now says |
| 6. Tokenised funds, bonds and property | 70 | 11 | A rights checklist: what you own, who can freeze it, how you get out |
| 7. Exchanges, custody and wallets | 40 | 6 | A diagram of where your coins really are |
| 8. DeFi in plain words | 40 | 6 | A worked example of who pays the yield |
| 9. How it fails: five case files | 40 | 6 | A failure checklist |
| 10. Read the chain yourself | 30 | 5 | A one-page brief on one real token, with sources |
| 11. What changed this month | 10 | 2 | Law and market updates |
| **Total** | **410** | **67** | About 6.8 hours |

- **Why it can beat the field:** the calm leader (Levy, 48,012 ratings) began in 2017 and is noted for dated details. The broad leader (Haroun, 23 hours) scores 4.3 out of 10 for being current [K2]. I found no course that joins stablecoins, tokenised Treasuries and the new US law, though short ones now cover parts of it. The largest paid animated crypto course I found has 202 ratings. One learner praised its animation, and another found its voice hard to follow.
- **Risks:** specialist demand is still small on Udemy, so the title must lead with "Crypto". All facts must come from the crypto research track. No employer data, products or promotion.
- **Free siblings:** a YouTube film, "Follow one dollar into crypto and back". An X article, "Who earns the interest on your stablecoin?"

### Concept 4. AI agents without code (rebuild of `ai-agents-for-work`)

- **Title A:** AI Agents Without Code: Build, Test, Trust
- **Title B:** Build AI Agents You Can Trust: No Code Required
- **Subtitle:** Build five working agents with plain English, then learn to test them, limit them and switch them off.
- **Learner:** operations, finance, support and admin people, and small business owners, who have seen the demos and do not trust them.
- **Transformation:** from watching agent demos to running two or three small agents they have tested and can stop.
- **First 40 seconds:** an agent sorts twenty emails, then asks before sending one. We show the log and the off switch.

| Section | Minutes | Lectures | What the learner makes |
|---|---|---|---|
| 1. A working agent in 12 minutes | 12 | 3 | A small agent that reads and sorts, and never sends |
| 2. Setup | 15 | 4 | Accounts, costs, a test inbox |
| 3. What an agent is, shown not told | 25 | 4 | A labelled drawing: goal, tools, memory, limits |
| 4. Build 1: the inbox sorter | 45 | 7 | Sorted mail and drafts only |
| 5. Build 2: the weekly report builder | 45 | 7 | A report with sources attached |
| 6. Build 3: the watcher | 40 | 6 | An alert when a page, a price or a policy changes |
| 7. Build 4: the invoice chaser | 45 | 7 | Reminders that wait for a human yes |
| 8. Build 5: the research desk | 45 | 7 | Two agents: one writes, one checks |
| 9. Test it: the 20-case sheet | 40 | 6 | Twenty test cases and a pass mark |
| 10. Limits, logs, costs and the off switch | 30 | 5 | A one-page control sheet per agent |
| 11. When not to automate | 15 | 3 | A decision tree |
| 12. What changed this month | 10 | 2 | Tool updates |
| **Total** | **367** | **61** | About 6.1 hours |

- **Why it can beat the field:** the two-hour leader (365 Careers) explains well but scores 5.8 for practice and 3.5 for being current [K2]. A learner on Thakker's agents course found it "Difficult to follow if you're not a programmer" (3 stars, 10 Apr 2026) [R8]. As far as their public outlines show, none of the leaders makes testing, limits and stopping the main thread. One small course does: Kumar's, three hours, launched in November 2026. We go deeper, with five builds, a 20-case test sheet, and an off switch shown working in each build.
- **The shelf is busier than the two-hour leader suggests:** Ahmed's Microsoft 365 Copilot and agents course has about 10,700 ratings, a Copilot Studio course about 6,900, and two n8n courses about 5,800 and 5,700 ([C](https://comidoc.com/topic/ai-agents)).
- **Risks:** overlap with concept 2. Use different files, a different company and different jobs, or Udemy's overlap rule bites [P10]. A good assignment: a screenshot of the agent's log with the approval step.
- **What we can keep from today's course:** the ten downloads and the checked scripts. Not the slides, and not the voice.
- **Free siblings:** a YouTube film, "I gave an agent my inbox for a week" (only if James does it). An X article, "The 20-case test every agent should pass".

### Concept 5. AI product manager (rebuild of `ai-for-pms`)

- **Title A:** AI Product Manager: Specs, Evals and Safe Launches
- **Title B:** AI Product Management: Prototype, Test, Launch
- **Avoid:** "Ship Real AI Features". It is too close to Akbar Khan's new title
- **Subtitle:** From idea to evals to launch: specs, prototypes, test sets, costs and safe rollouts for features people can trust.
- **Learner:** product managers, product owners and analysts who now answer for an AI feature. People moving into the role.
- **Transformation:** from "it looked good in the demo" to a working prototype, a test set with a pass mark, a cost sheet and a launch plan for one feature.
- **First 40 seconds:** a support assistant answers four questions well and one dangerously. "Would you ship it? Here is how you decide."

| Section | Minutes | Lectures | What the learner makes |
|---|---|---|---|
| 1. Ship it, then watch it fail | 15 | 4 | A small AI feature and its first bug report |
| 2. Setup | 10 | 3 | Tools and costs |
| 3. Should this be AI at all? | 35 | 6 | A one-page yes or no |
| 4. Specify behaviour, not screens | 45 | 7 | A spec with examples of good, bad and refuse |
| 5. Prototype it with Claude | 60 | 9 | A clickable working prototype |
| 6. Evals: the test set and the pass mark | 75 | 12 | Fifty test cases, a scoring guide, a pass mark |
| 7. Cost, speed and model choice | 40 | 6 | A cost sheet per 1,000 users |
| 8. Design for being wrong | 40 | 6 | Fallbacks, sources, undo, a human route |
| 9. Launch, watch, roll back | 45 | 7 | A staged launch plan with a stop rule |
| 10. When the feature is an agent | 40 | 6 | A permissions table |
| 11. The interview and the portfolio | 40 | 6 | One case study, written up |
| 12. What changed this month | 10 | 2 | Model and price updates |
| **Total** | **455** | **74** | About 7.6 hours |

- **Why it can beat the field:** the general leader proves demand (66,290 ratings) but began in 2016, and its raw average is 3.9 ([Comidoc](https://comidoc.com/udemy/become-a-product-manager-learn-the-skills-get-a-job)). The biggest AI version (365 Careers, 8,794 ratings) dates from 2020, before ChatGPT, and learners miss the hands-on projects it promised. The next two have 1,379 and 1,190. Akbar Khan's new course makes almost the same promise as ours and has no ratings yet, so ours must be visibly better. It follows one feature from idea to rollback, on screen, with a working prototype that fails and gets fixed. The learner leaves with a portfolio piece.
- **Risks:** the word "evals" means nothing to newcomers, so show the failure first and name it second. No examples from James's employer.
- **What we can keep:** the twelve downloads and the checked scripts.
- **Free siblings:** a YouTube film, "Would you ship this AI feature?" An X article, "The pass mark: how to decide an AI feature is good enough".

## 11. What would get a course or the account rejected

### 11.1 The hard list

**Likely to be refused at review.** Udemy states these as requirements. It does not say that each one alone ends in a refusal.

1. Less than 30 minutes of video, or fewer than five lectures [P12].
2. Lectures that are one still slide, or sound with no picture [P3].
3. A voice that sounds unnatural or says terms wrongly [P4] [C1].
4. No AI sentence [P2]. The sentence in the wrong place is a risk too, though Udemy does not say what follows (my reading).
5. Words in the course image, an image reused from another course, or sensational visuals [P7]. Udemy calls image problems "one of the most common issues that cause a course to be rejected".
6. Coupons, external links, images, or links to other Udemy courses in the description [P2].
7. Copy recycled from another landing page [P11].
8. A profile photo that is stock, AI-made or someone else [P25].
9. Affiliate links, coupon codes or links to paid extras inside lectures [P10].
10. A second Bonus Lecture, one that is not last, or the word "bonus" in another title [P9].

**Taken down after publishing**

11. A course that is entirely AI-generated, or has "no clear or minimal involvement from the instructor" [P1].
12. Several weak AI-made courses uploaded quickly [P1].
13. Content repeated across our own courses [P10].
14. Music, footage, logos or screenshots we cannot prove we may use [P7] [C8].
15. The same course free on YouTube or anywhere else [P12], or competing on-demand content elsewhere while it sits in a subscription collection [P23].
16. An advert, affiliate mention or discount in any video, the Bonus Lecture included, without the promotion sentence [P2].
17. Misleading claims: promised returns, income promises, fake scarcity [P11]. "Money manifestation" teaching [P6].
18. Content that breaks national law, such as unlicensed financial advice in Singapore [P6] [S1].
19. High refund or unsubscribe rates, which Udemy may treat as a breach [P10].
20. No traction and no updates [N17].

**Account at risk**

21. Reviews that are bought, traded, rewarded or scripted [P22].
22. Repeated breaches of the AI rules [P1].
23. Ignoring an ownership request from Trust & Safety [C8].
24. Any further breach after the third strike [P21].

### 11.2 Our three finished courses against this list

| Course | Title | Subtitle | AI sentence | Voice and picture | Verdict |
|---|---|---|---|---|---|
| `ai-for-pms` | 71 characters, 11 over | 303, far over | Last. Must be first | Stock voice over still slides | Hold. Rebuild as concept 5 |
| `ai-agents-for-work` | 67 characters, 7 over | 238, far over | Last. Must be first | The same | Hold. Rebuild as concept 4 |
| `ai-ugc-ads` | 60 characters, at the limit | 213, far over | Last. Must be first | The same | Park it. It sits outside the four lanes and needs the most screenshots |

Uploading all 259 lectures at once could also look like the mass production Udemy warns about.

## 12. Sources

Every page was read on 24 December 2026, Singapore time. **Opened** means I read the page itself. The three company filings (M1 to M3) refuse plain downloads, so a fetch tool opened them and returned the lines I asked for. **Search copy** means the site blocked me and I read a search engine's copy or summary of it. **Older** means published more than six months ago, before 24 June 2026. Live pages from Udemy and the brokers carry no date, so they have no such mark. **Page data** means view counts and dates read from the video page by a tool. The course figures in sections 4, 5.4 and 10 carry their own links, marked U, O or C (section 4 explains the letters). The newer help-centre versions of P14, P16, P17 and P18 ask for a sign-in, so only James can read them. Comidoc data is used under CC BY 4.0, with credit to Comidoc, https://comidoc.com ([licence](https://comidoc.com/data-license)).

| Tag | What it supports | Value | Address | How read | Date read |
|---|---|---|---|---|---|
| P1 | What Udemy accepts and restricts in AI-made courses | "Udemy does not accept courses that are entirely AI-generated." | https://success.udemy.com/s/article/30999984483607 | Opened | 24 Dec 2026 |
| P2 | Where the AI and promotion sentences go, and what a description may contain | "at the beginning of your course description" | https://success.udemy.com/s/article/33490280024087 | Opened | 24 Dec 2026 |
| P3 | Video standards | 720p or better, 16:9. A still slide is listed as low quality | https://success.udemy.com/s/article/229232767 | Opened | 24 Dec 2026 |
| P4 | Audio standards, and rules for synthetic voice | Spoken instruction in every video, in both channels | https://success.udemy.com/s/article/229232367 | Opened | 24 Dec 2026 |
| P5 | Review time | "within 2 business days", then up to 24 hours to appear in search | https://success.udemy.com/s/article/229605348 | Opened | 24 Dec 2026 |
| P6 | Restricted topics | Finance and crypto are not mentioned. National law applies | https://success.udemy.com/s/article/229233027 | Opened | 24 Dec 2026 |
| P7 | Course image | At least 750 x 422 pixels, no course name or text | https://success.udemy.com/s/article/229232347 | Opened | 24 Dec 2026 |
| P8 | Setup lecture | One, near the start, stating costs and sign-ups | https://success.udemy.com/s/article/22111573582487 | Opened | 24 Dec 2026 |
| P9 | Bonus lecture | One, last, with "bonus" in the title | https://success.udemy.com/s/article/229232847 | Opened | 24 Dec 2026 |
| P10 | Links, overlap, watermarks, refund rates | "Any overlap in content across your courses must remain minimal." | https://success.udemy.com/s/article/229232927 | Opened | 24 Dec 2026 |
| P11 | Landing page rules | No misleading marketing, no recycled copy | https://success.udemy.com/s/article/229233007 | Opened | 24 Dec 2026 |
| P12 | Minimums, exclusivity from free sites, Marketplace Insights | 30 minutes and 5 lectures. Not free elsewhere if paid on Udemy | https://success.udemy.com/s/article/360003469994 | Opened | 24 Dec 2026 |
| P13 | Title and subtitle limits | 60 and 120 characters. The page would not open. Comidoc's data agree: none of 1,216 titles is over 60, and none of 35 subtitles is over 120 | https://teach.udemy.com/clp-checklist-1-titles-subtitles-and-overall-tips/ | Search copy, older | 24 Dec 2026 |
| P14 | Learning objectives | At least four | https://support.udemy.com/hc/en-us/articles/229605208 | Search copy, older | 24 Dec 2026 |
| P15 | Promo video | Optional, two minutes or less | https://teach.udemy.com/publishing/promo-video/ | Search copy, older | 24 Dec 2026 |
| P16 | Practice tests | Two per normal course, six per practice-test course | https://support.udemy.com/hc/en-us/articles/231954647-Practice-Test-FAQ | Search copy, older | 24 Dec 2026 |
| P17 | Role Play | 3, 5 or 10 minutes, no limit per course. For GenAI Program members, who choose once a year | https://support.udemy.com/hc/en-us/articles/31519972848791<br>https://teach.udemy.com/frequently-asked-questions-role-play/ | Search copy | 24 Dec 2026 |
| P18 | Practice in every section | One learning activity per section | https://support.udemy.com/hc/en-us/articles/229605248-Practice-Activities-Quality-Standards | Search copy, older | 24 Dec 2026 |
| P19 | Assignments | One to twelve questions | https://support.udemy.com/hc/en-us/articles/115008174307-How-to-create-assignments-for-your-course | Search copy, older | 24 Dec 2026 |
| P20 | Coding exercises | Python, SQL, web and others, in the browser | https://support.udemy.com/hc/en-us/articles/115002883587-How-to-create-a-coding-exercise | Search copy, older | 24 Dec 2026 |
| P21 | Strikes, and the address for policy questions | Six-month rolling record. policy@udemy.com | https://success.udemy.com/s/article/229233047 | Opened | 24 Dec 2026 |
| P22 | Review manipulation | Course and instructor may be removed | https://success.udemy.com/s/article/360007512653 | Opened | 24 Dec 2026 |
| P23 | Subscriptions: getting in, exclusivity, leaving | "up to 12 months" to leave. Dubbed courses are not eligible | https://success.udemy.com/s/article/6682709917207 | Opened | 24 Dec 2026 |
| P24 | How subscription money is shared | 15% of revenue, shared by minutes consumed | https://success.udemy.com/s/article/115013221767 | Opened | 24 Dec 2026 |
| P25 | Identity and profile photo | No stock or AI-made photo | https://success.udemy.com/s/article/360006290314 | Opened | 24 Dec 2026 |
| P26 | Instructor profile | Bio of at least 50 words | https://success.udemy.com/s/article/1500004119901 | Opened | 24 Dec 2026 |
| P27 | Udemy on lecture length | 2 to 6 minutes, "1 main concept". Under 5 minutes for company learners | https://teach.udemy.com/wp-content/uploads/2016/01/Quality-Standards.pdf<br>https://teach.udemy.com/course-creation/outline-your-course/<br>https://teach.udemy.com/drive-engagement-on-ufb/ | Search copy, older | 24 Dec 2026 |
| P28 | Test Video | Free and optional, one to three minutes, reviewed by a person (guide, 12 September 2025). About two business days (forum, 10 March 2025) | https://productionhub.udemy.com/learning/check-your-quality-with-test-video<br>https://community.udemy.com/en/discussion/159618/ensure-your-course-meets-udemy-s-standards-with-a-test-video | Opened, older | 24 Dec 2026 |
| P29 | Free preview minimum | Ten minutes. UNVERIFIED for 2026 | https://community.udemy.com/t5/First-time-course-creation/Course-Preview/td-p/28692 | Search copy, old | 24 Dec 2026 |
| P30 | Identity check | "2 -3 business days" | https://success.udemy.com/s/article/229234067 | Opened | 24 Dec 2026 |
| P31 | Premium instructor application | "usually completed within 2 business days" | https://success.udemy.com/s/article/229604948 | Opened | 24 Dec 2026 |
| P32 | Hidden reviews | Reviews by friends and family are filtered out | https://success.udemy.com/s/article/229605048 | Opened | 24 Dec 2026 |
| P33 | Where coupons and referral links may go | Promotional emails, Bonus Lecture, own audience | https://success.udemy.com/s/article/229605888 | Opened | 24 Dec 2026 |
| P34 | Udemy trademarks | Written permission needed for the logo (19 Sept 2022) | https://success.udemy.com/s/article/8926753692567 | Opened, older | 24 Dec 2026 |
| P35 | Video role play | Add-on for company plans | https://success.udemy.com/s/article/39274391346455 | Opened | 24 Dec 2026 |
| N1 | Coursera and Udemy merger completed | 11 May 2026 | https://community.udemy.com/en/discussion/163338/big-news-udemy-coursera-combination-complete | Opened, older | 24 Dec 2026 |
| N2 | New legal name | "Coursera Learning Group Inc." from 1 January 2027 (posted 18 Dec 2026) | https://community.udemy.com/en/discussion/164639/an-update-on-udemy-inc-s-legal-name-what-instructors-need-to-know | Opened | 24 Dec 2026 |
| N3 | Management on earnings and revenue share | 4 December 2026 | https://community.udemy.com/en/discussion/164564/see-what-we-discussed-in-the-december-front-row-recap | Opened | 24 Dec 2026 |
| N4 | Helix skills platform | 9 September 2026. Due for companies in the first half of 2027 | https://community.udemy.com/en/discussion/164032/a-first-look-at-the-ai-skills-platform-were-building-and-what-it-means-for-you | Opened | 24 Dec 2026 |
| N5 | Dashboard gains a signal for weak AI content | 6 August 2026 | https://community.udemy.com/en/discussion/163860/new-content-quality-dashboard-updates | Opened | 24 Dec 2026 |
| N6 | Content Quality Dashboard launched, for GenAI Program members | 5 February 2026 | https://community.udemy.com/en/discussion/162684/new-ai-powered-content-quality-dashboard | Opened, older | 24 Dec 2026 |
| N7 | Graded Labs, for GenAI Program members | 16 October 2026. One task, one retry every 24 hours | https://community.udemy.com/en/discussion/164248/graded-labs-are-now-available-let-learners-prove-what-they-can-do | Opened | 24 Dec 2026 |
| N8 | New instructor profile page | 3 December 2026. Headline up to 150 characters | https://community.udemy.com/en/discussion/164552/introducing-the-new-and-improved-instructor-profile-page | Opened | 24 Dec 2026 |
| N9 | Udemy app inside ChatGPT | 11 February 2026 | https://community.udemy.com/en/discussion/162720/introducing-the-udemy-app-on-chatgpt | Opened, older | 24 Dec 2026 |
| N10 | Google content on Udemy | 19 February and 18 June 2026 | https://community.udemy.com/en/discussion/162799/a-message-to-our-instructor-community-expanding-learning-opportunities-together<br>https://community.udemy.com/en/discussion/163572/new-opportunities-for-our-enterprise-customers | Opened, older | 24 Dec 2026 |
| N11 | Free coupons capped | Ten uses each, by instructors' accounts. Staff say "a significant reduction" (24 February 2026) | https://community.udemy.com/en/discussion/162834/update-for-instructors-improving-free-coupons-better-targeting-higher-quality-learning | Opened, older | 24 Dec 2026 |
| N12 | Course bundles, priced by Udemy | Two or three courses (6 April 2026) | https://community.udemy.com/en/discussion/163146/new-course-bundles-pricing-feature-new-pricing-feature | Opened, older | 24 Dec 2026 |
| N13 | Content Innovation Fund | 2.5 million dollars (18 March). Second wave (7 July 2026) | https://community.udemy.com/en/discussion/162996/application-now-open-for-the-udemy-content-innovation-fund<br>https://community.udemy.com/en/discussion/163671/big-news-we-re-excited-to-announce-the-second-wave-of-supported-content-innovation-fund-projects | Opened | 24 Dec 2026 |
| N16 | GenAI Program is opt-out | "no action is needed" to take part (21 August 2024). That year the window closed on 12 September | https://community.udemy.com/en/discussion/157835/genai-opt-out-window-is-now-open | Opened, older | 24 Dec 2026 |
| N17 | Quiet courses can be unpublished | 22 July 2021 | https://community.udemy.com/en/discussion/84777/supporting-marketplace-health-with-a-new-program | Opened, older | 24 Dec 2026 |
| N18 | What growing instructors have in common | More than 3x median growth on their own prior year, in a group picked for fast growth (vendor data, 20 October 2026) | https://productionhub.udemy.com/reports/trends-q4<br>https://community.udemy.com/en/discussion/164273/what-do-instructors-growing-faster-than-their-peers-have-in-common | Opened | 24 Dec 2026 |
| N19 | Several top Claude courses updated within 48 hours of a model release | Vendor claim. The page would not open. UNVERIFIED | https://about.udemy.com/udemy-news/2026-year-in-review-most-popular-content-on-udemy/ | Search copy | 24 Dec 2026 |
| N21 | An instructor on weak AI courses | 28 July 2026 | https://community.udemy.com/en/discussion/163789/from-marni-where-we-are-and-where-were-headed-together | Opened | 24 Dec 2026 |
| N22 | Shift from single sales to subscriptions | Third quarter 2025 call, quoted on 31 October 2025 | https://community.udemy.com/en/discussion/161826/questions-about-udemy-s-shift-toward-subscriptions | Opened, older | 24 Dec 2026 |
| M1 | Udemy annual report for 2025 | 168 million to instructors, over 90,000 of them. 290,000 courses | https://www.sec.gov/Archives/edgar/data/1607939/000160793926000034/udmy-20251231.htm | Opened, older | 24 Dec 2026 |
| M2 | Udemy first quarter 2026 | Transactions 44.1 million, was 63.3. Pool share 15%, was 17.5% | https://www.sec.gov/Archives/edgar/data/1607939/000160793926000061/udmy-20260331.htm | Opened, older | 24 Dec 2026 |
| M3 | Coursera third quarter 2026 | Consumer segment 175.8 million. Up 35% as reported, down 9% like for like | https://www.sec.gov/Archives/edgar/data/1651562/000165156226000068/cour-20260930xshareholde.htm | Opened | 24 Dec 2026 |
| M5 | Price steps, fees, coupon limits, net pay per sale | 14.99 sale pays 14.10 or 5.38. A rival platform, updated 1 November 2026 | https://www.ruzuku.com/compare/udemy-pricing | Opened, secondary | 24 Dec 2026 |
| M6 | Sale days | 23 of 160 tracked days, ten-course panel. Not clear if partial promotions count | https://comidoc.com/udemy-sale-calendar | Opened | 24 Dec 2026 |
| C1 | Stock voice rejected | "not natural enough" (29 May 2026) | https://community.udemy.com/en/discussion/163469/has-anyone-successfully-used-clipchamp-text-to-speech-voice | Opened, older | 24 Dec 2026 |
| C2 | Avatar course refused for lack of oversight | 5 April 2026 | https://community.udemy.com/en/discussion/163135/whats-the-definition-of-instructor-oversight | Opened, older | 24 Dec 2026 |
| C3 | AI-presenter courses unpublished | 21 July 2025 | https://community.udemy.com/en/discussion/160841/can-someone-tell-me-why-my-course-was-banned-in-udemy | Opened, older | 24 Dec 2026 |
| C4 | Staff on why AI voices fail | 7 August 2024 | https://community.udemy.com/en/discussion/157642/ai-voices-for-lectures | Opened, older | 24 Dec 2026 |
| C5 | Crypto trading course banned | 28 January 2025. Reason not public | https://community.udemy.com/en/discussion/159227/urgent-course-banned-without-warning-verification-issues | Opened, older | 24 Dec 2026 |
| C6 | Course returned for text in its image | 8 November 2026 | https://community.udemy.com/en/discussion/164384/no-answer-regarding-course-approval | Opened | 24 Dec 2026 |
| C7 | An instructor who moderates the forum, on strikes for the wording of a bonus lecture | 10 October 2025 | https://community.udemy.com/en/discussion/161584/regarding-acceptable-content-in-courses | Opened, older | 24 Dec 2026 |
| C8 | Ownership statement demanded on day one | 11 August 2026 | https://community.udemy.com/en/discussion/163884/affidavit-of-rights-requested-on-the-same-day-my-original-courses-were-published | Opened | 24 Dec 2026 |
| C9 | Instructors disagree on where the AI sentence goes | 6 to 20 November 2025 | https://community.udemy.com/en/discussion/161910/ai-policy-clarification-course-quality-standards-and-new-disclosure-requirements | Opened, older | 24 Dec 2026 |
| R1 | Reviews of Ryan Ahmed's Claude course | Quoted in section 5 | https://comidoc.com/udemy/claude-aiagents-cowork-masterclass | Opened | 24 Dec 2026 |
| R2 | Reviews of the same course on Coursera | Quoted in section 5 | https://www.coursera.org/specializations/complete-claude-code-claude-cowork-masterclass/reviews | Opened | 24 Dec 2026 |
| R3 | Reviews of Wojtarowicz's Claude course | Quoted in section 5 | https://comidoc.com/udemy/claude-code-cowork-course | Opened | 24 Dec 2026 |
| R4 | Reviews of Hassan's stock course | Quoted in section 5 | https://comidoc.com/udemy/foundation-course | Opened | 24 Dec 2026 |
| R5 | Reviews of Hassan's investing course | Quoted in sections 5 and 10 | https://comidoc.com/udemy/complete-investing-course-stocks-etfs-index-mutual-funds | Opened | 24 Dec 2026 |
| R7 | Reviews of Oberleiter's n8n course | Quoted in section 5 | https://comidoc.com/udemy/ai-automation-build-llm-apps-ai-agents-with-n8n-apis | Opened | 24 Dec 2026 |
| R8 | Reviews of Thakker's agents course | Quoted in sections 5 and 10 | https://comidoc.com/udemy/ai-agents-course | Opened | 24 Dec 2026 |
| R9 | Reviews of Smart Investing with AI | Quoted in section 5 | https://comidoc.com/udemy/smart-investing-with-ai | Opened | 24 Dec 2026 |
| R10 | Buyer guide, editor-checked, earns affiliate fees | Prices seen on 11 December 2026 | https://onlinecourseing.com/best-udemy-ai-courses/ | Opened | 24 Dec 2026 |
| R11 | Critic on AI courses | Quoted in section 5.5 | https://travis.media/blog/top-selling-ai-courses-udemy/ | Opened | 24 Dec 2026 |
| R12 | Critic on AI courses | Quoted in section 5.5 | https://www.turbogeek.co.uk/best-ai-courses-udemy-2026/ | Opened | 24 Dec 2026 |
| R13 | Buyer habits, second-hand from Reddit | 4.5 stars, 1,000 reviews, recent update | https://www.aitooldiscovery.com/guides/udemy-vs-coursera-ai-reddit | Opened, secondary | 24 Dec 2026 |
| R14 | An instructor on lecture length | 3 to 7 minutes | https://community.udemy.com/en/discussion/160530/whats-your-ideal-lecture-length-for-complex-topic | Opened, older | 24 Dec 2026 |
| R16 | Reviews of an animated crypto course | Quoted in section 4.9 | https://comidoc.com/udemy/ultimate-crypto-web3 | Opened | 24 Dec 2026 |
| R17 | Reviews of Wheeler's Claude tour | Quoted in section 5.4 | https://comidoc.com/udemy/claude-ai | Opened | 24 Dec 2026 |
| R18 | Reviews of 365 Careers' ChatGPT course | Quoted in section 5.4 | https://comidoc.com/udemy/intro-to-chatgpt-and-generative-ai | Opened | 24 Dec 2026 |
| R19 | Reviews of Angela Yu's AI course | Quoted in section 5.4 | https://comidoc.com/udemy/the-age-of-ai | Opened | 24 Dec 2026 |
| K1 | Courses indexed per topic, and the check of 1,216 titles on the Claude, agent-connection (MCP) and algorithmic trading shelves | Table in section 4.5. Claude showed 608 at first and 611 later the same day | https://comidoc.com/topic/claude-ai (the other topics follow the same pattern) | Opened | 24 Dec 2026 |
| K2 | Five-part course scores and how they are made | Table in section 4.7 | https://comidoc.com/course-review-methodology | Opened | 24 Dec 2026 |
| A1 | Claude certification | Claude Partner Network organisations only | https://anthropic-partners.skilljar.com/page/faq-certifications | Opened | 24 Dec 2026 |
| A2 | Anthropic's trademark guidelines | "only in materials we approve beforehand" (1 August 2024) | https://www.anthropic.com/legal/trademark-guidelines | Opened, older | 24 Dec 2026 |
| G1 | Udemy on voice clones and presence | September 2025 | https://productionhub.udemy.com/learning/best-ai-tools-course-video-editing | Opened, older | 24 Dec 2026 |
| G2 | Udemy on testing a video before release | September 2025 | https://productionhub.udemy.com/learning/editing-tips-for-course-creators | Opened, older | 24 Dec 2026 |
| S1 | MAS reply in Parliament on unlicensed advice | 4 November 2025. Letters to five online creators | https://www.mas.gov.sg/news/parliamentary-replies/2025/content-creators-providing-unlicensed-financial-advice | Opened, older | 24 Dec 2026 |
| S2 | MAS measures on online financial content | 25 September 2025. Guidelines apply from 25 March 2026 | https://www.mas.gov.sg/news/media-releases/2025/initiatives-to-promote-responsible-online-financial-content | Opened, older | 24 Dec 2026 |
| S3 | MAS on promoting crypto to the public | 17 January 2022 | https://www.mas.gov.sg/news/media-releases/2022/mas-issues-guidelines-to-discourage-cryptocurrency-trading-by-general-public | Opened, older | 24 Dec 2026 |
| S4 | MAS and ASAS checklist for creators | "does not absolve you from legal liabilities" | https://www.mas.gov.sg/-/media/content-creators/7-mustknows-when-sharing-financial-information-online-enhanced-font.pdf | Opened, older | 24 Dec 2026 |
| S5 | MAS guideline PS-G02 on crypto promotion, as listed today | Dated 17 January 2022. No revision shown | https://www.mas.gov.sg/regulation/guidelines/ps-g02-guidelines-on-provision-of-digital-payment-token-services-to-the-public | Opened, older | 24 Dec 2026 |
| B1 | What the Claude connector for Interactive Brokers does | "Claude never submits orders directly to the market." | https://claude.com/connectors/interactive-brokers | Opened | 24 Dec 2026 |
| B2 | The two trading modes, paper accounts, who can use them | "Review & Approve trading supports paper accounts." | https://www.interactivebrokers.com/support/faq/content/1437187133 | Opened | 24 Dec 2026 |
| B3 | Autonomous trading announced | 21 October 2026 | https://www.interactivebrokers.com/en/general/about/mediaRelations/10-21-26.php | Opened | 24 Dec 2026 |
| B4 | Release notes for the broker's connector | Watchlists and price alerts (July 2026), screeners and autonomous trading (October 2026) | https://ibkrguides.com/releasenotes/connector-v1.1.3.htm<br>https://ibkrguides.com/releasenotes/connector-v1.1.6.htm<br>https://ibkrguides.com/releasenotes/connector-v1.2.0.htm<br>https://ibkrguides.com/releasenotes/connector-v1.2.1.htm | Opened | 24 Dec 2026 |
| B5 | Broker staff on linking only a paper account | "it is not possible to exclusively provide access to a paper trading account" (24 June 2026) | https://www.interactivebrokers.com/campus/traders-insight/ibkr-toolbox/how-to-connect-claude-ai-and-chatgpt-to-your-ibkr-account/ | Opened | 24 Dec 2026 |
| Y1 | Humbled Trader, Claude and IBKR bot guide (20 June 2026) | 276,278 views | https://www.youtube.com/watch?v=UgWQtQ3MEVE | Page data, older | 24 Dec 2026 |
| Y2 | Jeff Su, Claude in 20 minutes (7 April 2026) | 1,675,674 views | https://www.youtube.com/watch?v=z9rdrNrkvDY | Page data, older | 24 Dec 2026 |
| Y3 | Tina Huang, Claude Cowork (10 May 2026) | 507,181 views | https://www.youtube.com/watch?v=uGwDuvSqgYI | Page data, older | 24 Dec 2026 |
| Y4 | Full Disclosure, salary negotiation (24 September 2024) | 2,822,202 views | https://www.youtube.com/watch?v=kBIN2h16Rc4 | Page data, older | 24 Dec 2026 |
| Y5 | CNBC, tokenised property (4 April 2024) | 127,904 views | https://www.youtube.com/watch?v=6cCkimumA6Y | Page data, older | 24 Dec 2026 |
| Y6 | Blockchain Animations, tokenisation (21 January 2024) | 114,135 views | https://www.youtube.com/watch?v=NtE661v-J1k | Page data, older | 24 Dec 2026 |
| Y7 | Whiteboard Crypto, stablecoins (12 June 2021) | 317,994 views | https://www.youtube.com/watch?v=pGzfexGmuVw | Page data, older | 24 Dec 2026 |
| Y8 | CBS News, GENIUS Act (25 June 2025) | 139,877 views | https://www.youtube.com/watch?v=PWMiF5aCYAI | Page data, older | 24 Dec 2026 |
| Y9 | Samin Yasar, Claude and the stock market, through the broker Alpaca (6 April 2026) | 1,936,245 views | https://www.youtube.com/watch?v=lH5wrfNwL3k | Page data, older | 24 Dec 2026 |
| Y10 | Kelvin Learns Investing, prompts for IBKR (9 June 2026) | 82,779 views | https://www.youtube.com/watch?v=QZ2_d0NyLbs | Page data, older | 24 Dec 2026 |
| Y11 | Michael Automates, Claude and IBKR through a third-party service (27 September 2026) | 59,720 views | https://www.youtube.com/watch?v=J5DqR1DZrFw | Page data | 24 Dec 2026 |

Other files in this folder that I checked against: `02-demand-investing.md`, `04-demand-career-money.md` and `06-creators-craft.md`. The second check also used `12-facts-claude-investing.md` and `15-policy-and-compliance.md`.

## 13. What I could not confirm

Do not say any of these on camera or on a landing page until someone checks them.

**Rules**

- **Udemy's Instructor Terms.** The page would not load. I do not know if it says anything about financial advice. James should read it, and read it again after 1 January 2027, when the company name changes.
- **Limits taken from older pages.** Title and subtitle length, practice tests, role plays, assignments, coding exercises, promo length, learning objectives and the ten-minute free preview. The course editor will show the live limits.
- **Price steps, coupon limits and the pay per sale.** These come from a rival platform that read Udemy's pages in August 2026. The cap of ten uses on a free coupon comes from instructors.
- **What the GenAI Program may do with a course.** I read the forum posts, not the full policy. I also do not know when the next yearly window opens, or what a new instructor can use before it.
- **Whether a whole course in a cloned voice passes review.** I found no public case either way. The Test Video is the way to ask.
- **How Udemy's low-quality AI signal works**, and whether it affects approval or ranking.
- **Which tools a Graded Lab offers**, and whether a course about Claude or office files can use one.
- **Whether Anthropic will let us put "Claude" in the title of a paid course.** Ask before any title card, thumbnail or landing page is made.
- **The rating a course needs to enter or stay in the subscription collections.** Udemy does not state it on the page I read.
- **What else in Singapore law touches a crypto course.** MAS still lists its 2022 promotion guidelines without a revision [S5], but there is newer law on digital token services. See `15-policy-and-compliance.md`, section 8.1, and ask compliance.

**Market**

- **"No course connects Claude to a broker without code."** This rests on nine searches of an index and on 1,216 course titles. A title does not show everything, and a new course could exist. Check Udemy's own search on the day of launch, and never say "the first" or "the only".
- **Whether people want a calm investing course.** The large YouTube numbers belong to films about trading bots.
- **Why the newest rivals are small.** They may be too new, or few people may want them.
- **Full course outlines.** Udemy's course pages are blocked, so I saw section lists and summaries, not every lecture title.
- **What the lectures look like.** I saw 34 still frames from public previews. I did not watch full lectures. The claim that no leader explains an idea with motion comes from those frames only, so say "in the previews we saw".
- **Ratings move.** The same course shows different scores in different places. "Introduction to Blockchain" is 4.7 from 7,088 ratings on one Udemy page and 4.5 from 6,957 on another. Comidoc's stars look like a plain average and Udemy's like a weighted one. That is my reading, not a published fact.
- **Update dates marked (C).** Comidoc can lag Udemy by months or more. It can also be ahead: Udemy's copy dates Eremenko's blockchain course to December 2023, and Comidoc to September 2025. Check the live page before saying that a rival is out of date.
- **Comidoc's five-part scores** are produced with AI from public evidence. Use them to spot a pattern, never as a quote about a rival.
- **How a Udemy instructor gets a course onto Coursera.** Ryan Ahmed's is there. I found no public route.
- **Whether Udemy's search treats "tokenisation" and "tokenization" as the same word.**

**Tools**

- **Paper accounts with the Interactive Brokers link.** Its FAQ says yes for "Review & Approve" [B2]. In June its staff wrote that you cannot link only a paper account [B5]. Both can be true. Test it before we plan any filming around it.
- **Alerts, watchlists and screeners through the link.** The broker's release notes confirm them [B4]. Claude's public page for the connector does not mention them yet. Check them on the day of recording.

## 14. Verification log

A second reader tried to refute the claims below on 24 December 2026, by opening the sources and counting again. "Not refuted" means that nothing I found speaks against it. That is weaker than proof.

| Claim | Verdict | Source checked |
|---|---|---|
| The AI sentence goes "at the beginning" of the description | Confirmed, word for word. File 06 and `qc.py` still say the end | [P2], `06-creators-craft.md`, `qc.py`, all four `course.yaml` files |
| A promotion sentence is needed when a lecture carries an advert | Corrected. The Bonus Lecture counts too | [P2] [P9] |
| Udemy refuses fully AI-made courses, restricts those where the instructor's role is "not apparent", and calls a still slide low quality | Confirmed, word for word. That our courses fit the description is our reading | [P1] [P3] |
| A stock voice was rejected as "not natural enough" | Confirmed as one instructor's report. Udemy has not said so in public | [C1] |
| James on camera is "the minimum fix" | Softened. No Udemy page I read requires a face | [P1] [P4] [C2] |
| Udemy's guide supports a cloned voice for a whole course | Corrected. The guide speaks of repairs. The policy allows good synthetic voice in general | [G1] [P1] [P4] |
| The Test Video is free, read by a person, and takes two business days | Confirmed. It advises. It does not approve a course | [P28], both pages |
| Udemy scans lectures for weak AI work | Softened. The dashboard reads learner feedback. How the AI signal works is UNVERIFIED | [N5] [N6] |
| Titles stop at 60 characters and subtitles at 120. Ours run to 71 and 303 | Confirmed by counting. Udemy's own page would not open | [P13], 1,216 titles and 35 subtitles on Comidoc, our `course.yaml` files |
| Moderators report strikes for other wording of the Bonus Lecture | Softened. One instructor who moderates the forum says so | [C7] [P9] |
| Free coupons stop at ten uses | Softened. Instructors give the number. Staff confirm only a large cut | [N11] |
| Graded Labs would suit our courses, and a yearly window (credited to a rival platform) decides who gets them | Corrected. Labs run on tools from Udemy's own list. The credit was wrong, and the dates after 2024 are UNVERIFIED | [N7] [N16] [P17] [M5] |
| MAS on advice, licences, disclaimers and crypto promotion | Confirmed, word for word. A second licence trigger and two dates added | [S1] [S2] [S3] [S4] [S5] |
| Single-course revenue fell 30%, subscriptions grew 55% and the pool fell to 15%. In 2025 more than 90,000 instructors shared 168 million | Confirmed and recalculated | [M1] [M2] |
| Coursera's consumer segment is "down 9%" | Corrected. Up 35% as reported, down 9% like for like | [M3] |
| A 14.99 sale pays 14.10 or 5.38. There were 23 sale days in 160 | Confirmed as two other sites' figures, for web sales. In the phone app it is 3.88 | [M5] [M6] |
| Growing instructors earned three times as much | Softened. The group was picked because it grew fastest | [N18] |
| No course connects Claude to a brokerage account without code | Not refuted, with 1,216 more titles read. Never say "the first" | [K1], nine searches |
| "YouTube has proved the demand" | Softened. The views are real, but both big films build trading bots | [Y1] [Y9] |
| View counts and upload dates | Counts confirmed to within 0.1%. One date was wrong [Y11]. Vague or missing dates filled in | Video pages [Y1] to [Y11] |
| The broker link has two modes, includes Singapore clients and supports paper accounts | Confirmed. Its limits, a staff reply on paper accounts, and the release notes added | [B1] [B2] [B3] [B4] [B5] |
| In 34 preview frames nothing explains an idea with motion or 3D | Softened after viewing all 34. One shows a 3D chart, and a still cannot show movement | Comidoc stills |
| 38 course images: 29 faces, no titles, 16 with logos | Confirmed by viewing. At least 14 have words inside a logo or sign | Course images |
| "Claude has one leader, then a gap" | **Wrong.** Two courses for coders are bigger, and one for business users has 4,874 ratings | [K1] and the course pages in section 4.1 |
| The most-rated AI product management course has 1,190 ratings | **Wrong.** One from 2020 has 8,794 | [C](https://comidoc.com/udemy/the-product-management-for-data-science-ai-course) |
| Near twins of our ideas have a dozen ratings at most | Confirmed. One has been on sale since January, so low demand is possible | [C](https://comidoc.com/udemy/ai-product-management-build-what-actually-works) |
| AI for managers is not an empty shelf (52,591 and 18,775 ratings) | Confirmed and strengthened. The biggest, with about 68,700, was missing | [C](https://comidoc.com/udemy/ai-for-business-leaders) and Track 04 |
| Only one course covers the GENIUS Act, and none joins it with stablecoins and tokenised Treasuries | First half **wrong**: a second course names the Act. Second half not refuted | [C](https://comidoc.com/udemy/mastering-stablecoins-digital-assets-aml-compliance) and 16 more pages |
| Eremenko's course was last updated in December 2023 | Removed as an argument. Comidoc shows September 2025 | [C](https://comidoc.com/udemy/blockchain-introduction) |
| "Early scores fall" | **Removed.** The arithmetic does not support it. The two sites seem to count differently | Comidoc and Udemy's copies |
| The median lecture is 6.7 minutes, and length does not decide rank | Recalculated: 6.2 minutes across 30 courses. The point about rank holds | Tables 4.1 to 4.4 |
| Comidoc's medians of 8.0, 8.0, 5.0, 5.0 and 6.5 | Confirmed by recalculating from 18 of the 19 pages | [K2] |
| Learners' and critics' words in sections 4.9 and 5 | Confirmed, word for word | [R1] to [R19] |
| Top Claude courses are updated within 48 hours | UNVERIFIED. The page would not open | [N19] |
| The name "Claude" in a paid title | New risk, missing from the first version | [A2] |
