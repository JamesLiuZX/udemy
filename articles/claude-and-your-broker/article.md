---
title: "Connecting Claude to Interactive Brokers, and where to stop"
titles:
  - "Let Claude read your broker account. Keep the button"
  - "If the AI trades badly, this broker will not warn you"
  - "You may own more of that company than you think"
dek: "What the link can see, what it can touch, and the thirteen tools that we would switch off first. With a weekly check to copy."
lane: investing
shape: guide
verified: false
cover: cover-chain
covers: [cover-pen, cover-ladder]
portrait: fig-doors
teaser: "Two official lines about the same product. One: the AI never sends an order to the market. The other: it can place orders without asking you. Both are true. In a few hours: which one applies to you, and a weekly check to copy."
quotes:
  - {kind: proof, picture: fig-missing, text: "We gave Claude the same invented portfolio 120 times. Of 360 sums, 359 were right. But the list had a gap. When we just asked, 5 replies in 60 noticed it. When we added four lines, starting with \"Read every row first and tell me what looks odd\", 44 did."}
  - {kind: idea, picture: fig-ladder, text: "Five ways to let an AI near your broker account: paste, read, notes, draft, trade. On the fourth, it drafts and you approve. The broker can insist on your thumb. It cannot insist on your attention."}
  - {kind: news, picture: fig-doors, text: "Since October, some Interactive Brokers customers can let an AI trade a separate pot of their money without asking them first. They can set three limits that the AI cannot break. All three are optional. Leave one blank, and \"no limit applies\"."}
  - {kind: limit, text: "We wrote a weekly check for Claude to run on a broker account. We have not run it on a real one. So treat it like a smoke alarm: cut the link at the broker, and run the check again. If it does not say CHECK FAILED, a quiet week tells you nothing."}
  - {kind: praise, text: "Before an AI may trade in your account, Interactive Brokers makes you accept a page of terms. Near the top, it says: \"You could lose all the money and assets you make available for AI trading.\" That is how to write a warning."}
sources:
  S1: {what: "Claude marketplace, Interactive Brokers (IBKR), made by Interactive Brokers, listed May 2026", url: "https://claude.com/marketplace/connectors/interactive-brokers", accessed: 2026-12-23}
  S2: {what: "Interactive Brokers, release notes for the AI connector, version 1.2.1, last updated 27 October 2026", url: "https://ibkrguides.com/releasenotes/connector-v1.2.1.htm", accessed: 2026-12-23}
  S3: {what: "Interactive Brokers, questions and answers: Connecting Your IBKR Account to an AI Platform", url: "https://www.interactivebrokers.com/support/faq/content/1437187133", accessed: 2026-12-23}
  S4: {what: "Interactive Brokers, IBKR Desktop user guide: AI Instructions, last updated 13 November 2026", url: "https://ibkrguides.com/ibkrdesktop/gen-ai-instructions.htm", accessed: 2026-12-23}
  S5: {what: "Claude, plans and prices", url: "https://claude.com/pricing", accessed: 2026-12-23}
  S6: {what: "Anthropic privacy centre: Is my data used for model training?", url: "https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training", accessed: 2026-12-23}
  S7: {what: "Claude documentation: Schedule recurring tasks", url: "https://claude.com/docs/cowork/scheduled-tasks", accessed: 2026-12-23}
  S8: {what: "Claude documentation: Use Cowork safely (approvals, blocked tools, how an attack can reach Claude)", url: "https://claude.com/docs/cowork/safety", accessed: 2026-12-23}
  S9: {what: "Interactive Brokers, AI Trading Supplement, form 4923, 25 September 2026", url: "https://ndcdyn.interactivebrokers.com/Universal/servlet/Registration_v2.formSampleView?formdb=4923&preferredFormat=html", accessed: 2026-12-23}
  S10: {what: "Interactive Brokers, product page: AI Integration and Autonomous Trading", url: "https://www.interactivebrokers.com/en/trading/ai-integrations.php", accessed: 2026-12-23}
  S11: {what: "GOV.UK, Theory test: cars, multiple-choice questions", url: "https://www.gov.uk/theory-test/multiple-choice-questions", accessed: 2026-12-23}
  S12: {what: "He, Li, Sheng, Yu and Zhang, Does Your AI Move Your Money?, working paper, August 2026 (one of the authors works for Ant Group, whose platform was studied)", url: "https://www.aof.org.hk/docs/default-source/hkimr/conference-workshop/the-16th-annual-international-conference-on-the-chinese-economy/56-xiaoyan_zhang_longjiang_he_zhenhua_li_jinfei_sheng_ying_yu.pdf?sfvrsn=15a25ad0_1", accessed: 2026-12-23}
  S13: {what: "Barber and Odean, Trading Is Hazardous to Your Wealth, Journal of Finance, April 2000", url: "https://faculty.haas.berkeley.edu/odean/Papers%20current%20versions/Individual_Investor_Performance_Final.pdf", accessed: 2026-12-23}
  S14: {what: "Interactive Brokers, results call for the third quarter of 2026, transcript by The Motley Fool, 16 October 2026", url: "https://www.fool.com/earnings/call-transcripts/2026/10/16/interactive-brokers-ibkr-q3-2026-earnings-call-transcript/", accessed: 2026-12-23}
  S15: {what: "Anthropic, consumer terms of service, section 3", url: "https://www.anthropic.com/legal/consumer-terms", accessed: 2026-12-23}
  S16: {what: "Claude help centre: Use connectors to extend Claude's capabilities", url: "https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities", accessed: 2026-12-23}
  S17: {what: "Interactive Brokers, IBKR Mobile for iPhone user guide: AI Instructions, last updated 2 December 2026", url: "https://ibkrguides.com/iphone/gen-ai-instructions.htm", accessed: 2026-12-23}
  S18: {what: "Anthropic privacy centre: How do I change my model improvement privacy settings?", url: "https://privacy.claude.com/en/articles/12109829", accessed: 2026-12-24}
---

"Claude never submits orders directly to the market." That is from [the Interactive Brokers page in Claude's marketplace](S1), as it stood on 23 December 2026.

"AI can place orders for you without requiring confirmation." That is from [the broker's own list of new features](S2), last updated on 27 October 2026.

Same broker, same AI. Both are true.

There are now two doors into an account there. Behind the first, Claude writes drafts for you to sign. Behind the second, it trades, and nobody asks you.

Here is how to open the first, and why we would leave the second shut. What to buy is not in here.

## Only one of the two doors asks you first

The first door is called **Review & Approve**. It links Claude to your broker, the company that holds your shares and carries out your orders. Claude sees [what you own, your cash, your orders and your past trades](S3). It can also draft an order for you.

The broker calls that draft an instruction, and needs six words to explain the difference: ["An instruction is not an order."](S3) Nothing reaches the market until you open the draft in the broker's app and submit it yourself.

The second door, **Autonomous Trading**, opened in October. You move some cash into a separate pot, accept an extra page of terms, and add another link by hand. From then on, the AI [sends orders from that pot straight to the market](S3).

Neither door lets the AI [withdraw your money](S3). What can go wrong is the trading itself: orders that you never wanted.

![Both doors, side by side. From the broker's own pages, December 2026.](fig-doors)

## How high do you need to climb?

"Connect" is one word for five rungs of a ladder.

1. **Paste.** You copy a list of what you own into a chat, without your name or account number. It works with any broker.
2. **Read.** The link is on, and everything that can change something is switched off.
3. **Notes.** Claude also keeps your price alerts, and the lists of shares that you follow.
4. **Draft.** Claude fills in the order slip, and you press the button.
5. **Trade.** Claude presses the button.

![Five rungs, and the worst that each one can do to you.](fig-ladder)

We would stop before the fifth. For most people, we think, the second is high enough.

The weak part of the fourth rung is you. The first draft, you will check line by line. The fortieth, you will approve in the queue for coffee.

**The broker can insist on your thumb. It cannot insist on your attention.**

A house rule, then. Would you have placed this order today if Claude had never mentioned it? If not, reject it.

## Opening the first door takes five steps

This is the broker's own route, [on a computer](S4) and [on an iPhone](S17), in December 2026. (India and Japan [have no AI link](S10).)

1. In the broker's app, open **Portfolio**, then **AI Instructions**, and choose Claude.
2. Search for IBKR, the broker's short name, and press **Connect**.
3. Log in on the broker's page. Claude [never sees the password](S3).
4. Read the agreements before you sign them. We looked for the one about AI online, and did not find it.
5. Choose the account, and press **Give Access**. The broker says that [a practice account](S3) works too.

If a video has you paste a web address into Claude instead, stop. That is how [the second door](S3) is added, and a stranger's address can lead anywhere.

The link is [free](S3). The weekly check below needs a paid Claude plan: [20 US dollars](S5) if you pay by the month.

You pay in data, too. The broker ["does not control what an AI platform does with data once it is delivered"](S3). Claude's maker may train on your chats [if you allow it](S6). Find that switch first. It's in Claude's settings, under Privacy, and it's called ["Help improve our AI models"](S18).

## The screen says 12%. You own 15.8%

Suppose that you have 50,000 dollars invested. The broker's screen says that 12% of it is in one chip maker, Company N. But you own two funds as well, and Company N is inside both.

- Your own shares: 6,000 dollars.
- Inside the world fund: 5% of 20,000, so 1,000.
- Inside the technology fund: 10% of 9,000, so 900.

That makes 7,900 dollars, or 15.8%. If Company N falls by a fifth, you lose 1,580 dollars. The screen had you braced for 1,200.

![The same made-up portfolio, from outside and from inside.](fig-inside)

The link knows which funds you own, but not which companies are in them. So use two chats.

In the first, with the link on, ask for everything you own, with the values and the total. In the second, with the link off (press **+**, then [**Connectors**](S16)), paste this:

```
Here is what I own: [paste the list]

For each fund, find its largest holdings on the fund company's own page.
Give me the link and the date. If you cannot find them, write: not found.
How much of [company] do I own in total, directly and inside the funds?
Show every sum. Do not tell me to buy, sell or hold.
```

Why two? A web page [can hide a message](S8) that tells Claude what to do. This way, the chat that reads web pages cannot reach your account.

The answer is an estimate, because many fund pages show only the biggest names.

## To find a gap, ask what looks odd

Can you trust the sums? On 23 December, we gave Claude an invented list 120 times, and asked for three sums each time. In our test, 359 of the 360 were right.

We had also hidden a repeated row in it. Claude caught that every time, and we were slightly disappointed.

Then we found a mistake of our own: a skipped reference number, as if a row had fallen out.

When we just asked, 5 answers in 60 pointed at the gap. When we added four lines, beginning with "Read every row first and tell me what looks odd", 44 did.

![Who noticed the missing number? Our test, 23 December 2026: one tidy list, 120 runs, marked by another Claude.](fig-missing)

Some things never reach the list at all: your pension, your flat, the account at the other bank, and why you bought the thing in the first place.

## Switch off thirteen tools before it runs alone

A tool is one thing that Claude can do through the link, such as looking up your cash. The [marketplace page](S1), listed in May, names ten. [More have come since](S2), and in our count there are now 49.

Of those, 36 only read. Twelve change something: alerts, watchlists, saved searches, drafts. The last one sends feedback to the broker. None of them moves money or, behind the first door, sends an order. Why bother, then?

Because a scheduled task, a job that Claude does at a set time, normally [uses its tools without asking](S7). It is Saturday morning, you are asleep, and you do not want to wake up to a freshly tidied watchlist.

On a computer, open **Customize** in Claude, then **Connectors**, the broker's name, and **Permissions**. Set these to [**Blocked**](S8). (If you want drafts, leave the fourth line on.)

```
create_alert, update_alert, delete_alert, set_alert_status
create_watchlist, edit_watchlist, delete_watchlist
create_saved_screener, update_saved_screener, delete_saved_screener
create_order_instruction, delete_order_instruction
provide_customer_feedback
```

You could write "please do not change anything" in your prompt instead. But a line in a prompt is a request. A blocked tool is a lock.

## A quiet week and a dead link look the same

Links die. The broker allows [one AI per account](S3). Connect ChatGPT one evening, and on Saturday Claude finds the door locked. If it only writes when something is wrong, you hear nothing, just as in a good week.

That is why the first line of this check has to prove that it ran.

Start a new chat. Under **+** and **Connectors**, switch off everything except the broker. A task made in that chat [keeps them off](S7).

Then paste this, with your own numbers in the brackets. To try it by hand first, leave out the top line.

```
Every Saturday at 9:00, do this.

Line one: CHECK COMPLETE or CHECK FAILED, the date and time, the
connection mode, how many positions you read, prices live or delayed.
If a tool fails, or the mode is AUTONOMOUS, write CHECK FAILED, say
why, and stop. Never fill a gap from memory. Do not search the web.

Read every row of my positions, cash, open orders and waiting drafts.
Then tell me only about these, and show the sum behind every number:
1. Anything odd: a row that repeats, an old price, a total that is off.
2. A single company above [15]% of the total, my funds counted in.
   What they hold is at the end of this message. Say how old it is.
3. Anything that moved more than [7]% this week.
4. An order or a draft that is still waiting.
5. Cash below [1,000 dollars].
If there is nothing, write: Nothing to do this week.

Change nothing. Never tell me to buy, sell or hold.

My funds: [each fund's largest holdings, with the date on the page]
```

Anybody can write "complete". So the line also says how many positions (things that you own) it read. If it says eleven and you own twelve, stop there. The mode says which door the link uses.

The check asks what looks odd first, because that worked in our test. It cannot see inside your funds, so the last line is yours to fill: copy each fund's largest holdings from its own page, and do it again every month.

Without that line the check reads 12% for Company N and says nothing. With it, 15.8% is over the limit.

Now the awkward part. Claude's own page says not to schedule tasks that [touch sensitive files](S7). If that makes you uneasy, run the check by hand, with a reminder in your calendar.

## Practise the off switch while nothing is wrong

Treat the check like a smoke alarm, and test it once.

1. Log in to Client Portal, the broker's website. Click the head and shoulders at the top right, then **Settings**, **Manage Third-Party Consents**, [**Revoke**](S3).
2. Run the check again. It should say CHECK FAILED. If it does not, a quiet Saturday tells you nothing.
3. Look at your open orders. Switching off [does not cancel](S3) an order that is already on its way.

To come back, open the first door again. To leave for good, also press [**Disconnect**](S16) under **Connectors** in Claude, and delete the scheduled task.

## Behind the second door, the broker will not warn you

Parts of it are well made. The AI [cannot see or touch](S3) anything outside its pot.

You may move in [a quarter of your account each month](S3) (or 1,000 dollars, if that is more), up to 100,000. If the AI loses it, you wait for the next month. Somebody at the broker has met people.

You can also set three limits that the AI [cannot override](S3): the size of an order, the number of orders an hour, and a floor below which it may start nothing new. All three are optional. Leave one blank, and ["no limit applies"](S3).

To get in, you need [a cash account](S10) (one that cannot borrow), in one person's name, at the broker's [American, Australian, Irish or Singapore company](S3). Then it takes ten trades through the first door, over two weeks, or [a quiz of 12 questions](S10). The British driving theory test [has 50](S11).

Then comes a page to accept, the [AI Trading Supplement](S9). Near the top, it says: ["You could lose all the money and assets you make available for AI trading."](S9) And further down:

> "IBKR will not warn you if something looks risky or unintended, or if there are losses in the AI Partition."

The partition is the pot. You get a message after every trade, but nobody will ring to say that it was a strange one.

If you open this door anyway, set all three limits first, and move in only what you could lose to the last dollar.

## Why we would stop before the fifth rung

None of the reasons is that the AI is stupid.

**The busiest traders earned the least.** The broker [expects more trading](S14) as more people use AI. An older study, of [66,465 American households](S13) at one broker, shows what that can cost. From 1991 to 1996, after costs, the fifth that traded most made 11.4% a year. The fifth that traded least made 18.5%. (Trading was dearer then.)

And AI advice? A draft paper from August 2026 looked at [400,000 fund investors](S12) on a Chinese app with an AI assistant. (One author works for the company behind it.) The only advice that went with better returns was to hold.

For that, you do not need a machine that can trade. One that writes "Nothing to do this week" will do.

**Claude's own terms go further than we do.** They say that you may not rely on it ["to buy or sell securities or to provide or receive advice about securities"](S15), which means shares, bonds, funds and the like. The reason they give: its maker is not a broker or a registered adviser.

Yet the same maker lists this broker's link in its marketplace. We are not lawyers, and cannot tell you how the two fit together.

So let it read, and let it draft what you would have written anyway. Keep the button.

## What we have not tested

We opened every page that is linked here, and read the description of every tool. We ran none of it on a real account. The weekly check is our own wording, and has never met a live link.

Claude helped with the research and the draft. In a piece about Claude, you should know that.

If you do one thing today, open **Manage Third-Party Consents** and see who already has a key to your account.

Which rung are you on now, and which one would you never climb?
