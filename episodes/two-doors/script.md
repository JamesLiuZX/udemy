---
id: two-doors
title: "Interactive Brokers + Claude AI: What You Sign, Explained"
titles:
  - "Interactive Brokers + Claude AI: What You Sign, Explained"
  - "Claude + Interactive Brokers Tutorial for Beginners: What You Sign, Explained"
  - "How to Connect Claude to Interactive Brokers: Full Beginner's Guide"
promise: "After this you will know how far you are letting an AI into your broker account, how to stop it at looking, and which weekly check is worth having."
verified: false
duration_target: 10
allow: [pct, usd]      # column names in the file on screen
reads: [agreement, quiet]      # a contract and a report that are read out: the words on the paper are the point
copy:
  title: "The weekly check, to copy"
  text: |
    Every Saturday, read my account and answer:
    1. Is one company over [your number]%, with my funds counted in?
    2. Did anything move more than [your number]%?
    3. Is an order still open?
    4. Is my cash below [your number]?
    Four times no: write one sentence, and stop. Change nothing.
    My funds hold: [copy it from each fund's own page]
chapters:
  two: "Can it trade without asking you?"
  room: "How far in do you let it?"
  paste: "The screen says 12 percent"
  asked: "Can Claude do that sum? Our test"
  blind: "What the link can't see"
  "off": "The off switch comes first"
  connect: "Door one: what you sign"
  lock: "The twelve tools to block"
  desk: "Draft orders: what to check"
  door: "Door two: nobody asks you"
  agreement: "What form 4923 says"
  money: "Does it make money?"
  weekly: "One check a week"
  pavement: "With another broker"
  verdict: "How far we'd let it in"
lane: investing
fps: 30
# This voice is a stand-in for drafts. The film goes out in James's own voice (docs/research-2026-12/15-policy-and-compliance.md, 2.2).
voice: { engine: kokoro, name: af_heart, speed: 1.0 }
# `what` goes into the description on YouTube, which stops at 5,000 characters. The details for whoever checks this film stand in `note`.
sources:
  A1: {what: "Claude's marketplace, Interactive Brokers page: Claude never submits orders directly to the market. Ten tools listed", url: "https://claude.com/marketplace/connectors/interactive-brokers", accessed: 2026-12-23}
  A2: {what: "IBKR release notes, connector 1.2.1, 27 October 2026: AI can place orders for you without requiring confirmation", note: "The words are the end of a longer sentence: mark the cut on screen", url: "https://ibkrguides.com/releasenotes/connector-v1.2.1.htm", accessed: 2026-12-23}
  A3: {what: "IBKR FAQ on connecting an AI: no withdrawals, drafts, the fence, three limits, how to revoke", note: "Behind both doors: it cannot withdraw, deposit, or transfer funds. An instruction is not an order, and it expires after 7 days. The fence: up to 25 percent of the account a month, with a floor of 1,000 and a cap of 100,000 dollars. To get in: ten trades on at least three days while connected for at least 14 days, or a quiz. Individual accounts only. Below the third limit, a minimum value, the AI can only close positions. A blank limit is no limit, and the AI cannot override a limit that is set. Turning it off does not cancel pending orders. Practice accounts work with the first door only", url: "https://www.interactivebrokers.com/support/faq/content/1437187133", accessed: 2026-12-23}
  A4: {what: "IBKR, AI Trading Supplement, form 4923, 25 September 2026: the extra agreement for the second door", note: "It calls itself a supplement to the agreement for the basic link. We could not find that one in public, so say nothing about its text", url: "https://ndcdyn.interactivebrokers.com/Universal/servlet/Registration_v2.formSampleView?formdb=4923&preferredFormat=html", accessed: 2026-12-23}
  A5: {what: "IBKR product page on AI integrations: which apps, which countries", note: "Twelve questions, not available in India or Japan. The second door: individual accounts without margin, no new sign-ups from UK clients. IBKR is not responsible for any investment decision you take in reliance on information generated through the AI integration", url: "https://www.interactivebrokers.com/en/trading/ai-integrations.php", accessed: 2026-12-23}
  A6: {what: "IBKR Desktop guide to AI Instructions, 13 November 2026", note: "The steps, the agreements, the button I acknowledge", url: "https://ibkrguides.com/ibkrdesktop/gen-ai-instructions.htm", accessed: 2026-12-23}
  A7: {what: "Our count of the connector's 49 tools, 23 December 2026: 12 change something, none moves money or looks inside a fund", where: "docs/research-2026-12/12-facts-claude-investing.md, sections 4.1 to 4.3", note: "Read, not tried", accessed: 2026-12-23}
  A8: {what: "Claude documentation on permissions: Blocked and Always ask", note: "Not every account has Always ask", url: "https://claude.com/docs/cowork/safety", accessed: 2026-12-23}
  A9: {what: "Claude documentation on scheduled tasks", note: "Paid plans, and runs that use tools without asking. Hourly at the most, and each run starts fresh. A task may also wait for an answer, or finish without the tool", url: "https://claude.com/docs/cowork/scheduled-tasks", accessed: 2026-12-23}
  A10: {what: "Anthropic, consumer terms, section 3: do not rely on the service to buy or sell securities", url: "https://www.anthropic.com/legal/consumer-terms", accessed: 2026-12-23}
  A11: {what: "IBKR PortfolioAnalyst guide, 19 May 2026: the Concentration report opens funds into what they hold", note: "With and without funds expanded (parsed) into fund holdings. Read, not tried", url: "https://www.ibkrguides.com/portfolioanalyst/performanceandstatements/pa_viewingaccountperformance.htm", accessed: 2026-12-24}
  B1: {what: "He and others, Does Your AI Move Your Money?, working paper, August 2026: 400,000 fund investors in China. One author works at the platform's firm", note: "31 percent used the AI at least once in the period. Recommended funds did not do better. The gain sits entirely with those who followed advice to hold", url: "https://www.aof.org.hk/docs/default-source/hkimr/conference-workshop/the-16th-annual-international-conference-on-the-chinese-economy/56-xiaoyan_zhang_longjiang_he_zhenhua_li_jinfei_sheng_ying_yu.pdf?sfvrsn=15a25ad0_1", accessed: 2026-12-23}
  B2: {what: "The Wall Street Journal's test of four Claude agents with 1,000 dollars, 20 December 2026, read in two reports about it", note: "A few weeks, at another broker. The reporter told them to place bigger bets. The agents ran for different lengths of time. Open the original before release", url: "https://view.asiae.co.kr/en/article/2026122109280040033", accessed: 2026-12-23}
  B3: {what: "A public portfolio run by people who ask Claude for ideas: it reported 19.04 percent against 12.24 for the index by 4 August 2026, after five months", note: "Not run by Claude's maker. Do not name or link the product", url: "https://www.financemagnates.com/forex/retail-investors-put-27-million-into-claude-trading-portfolio-after-19-gain/", accessed: 2026-12-23}
  L1: {what: "Our own test, 23 December 2026: a made-up portfolio in a file that we typed, no broker link, 180 runs with Claude Haiku, Sonnet and Opus", where: "lab/look-inside/RESULTS.md", note: "Seven questions, a missing number, and a planted line in a pasted fact sheet: 20 runs each a model, marked against an answer key. Take the slips from runs.jsonl, not from the summary: 7 of Haiku's 11 faulty answers do add the funds a line later", accessed: 2026-12-23}
  L2: {what: "Our own coin test, run on a computer: 50 fair coins, one flip a trading day, plus or minus 1 percent, two years", where: "lab/coin-flips/results.json", note: "The run shown is seed 2027, the same as in episodes/fifty-coins", accessed: 2026-12-23}
---

## two {lead: 0.4, tail: 0.6}
Can an AI trade in your broker account without asking you?

[[one]] Claude's website says: "Claude never submits orders directly to the market."

[[other]] [pause 0.2] The broker's website says: "AI can place orders for you without requiring confirmation."

[pause 0.5] They're both true. [pause 0.25] It depends which door you came in through.
> see: two plain sheets in our own type, side by side. One is headed "Claude's marketplace, read on 23 December 2026", the other "Interactive Brokers, release note, 27 October 2026", with three dots where the longer sentence is cut. Everything on them is grey except one line each. The lines slide off their sheets and settle above two doors in one plain wall. No logos. In drafts, small, from the first second: computer voice.
> sound: paper, twice. A latch on "door".
> source: A1, A2

## promise {tail: 0.5}
The broker is Interactive Brokers, or IBKR. Plenty of videos show you how to connect Claude to it. This one is about what you sign.

There's an agreement at each door. The second one is public, and it says: [pause 0.3] "IBKR will not warn you if something looks risky or unintended."

The broker also says that an AI can't move your money out. And the first agreement? You only see it once you've logged in. When we get there, I'll tell you what to look for.

This is teaching. It isn't advice about your money. We're not connected with either company, and nobody there has seen this.
> james: [INSTRUCTOR-INPUT: your interests line, spoken here so that it ends inside the first minute, and shown on screen. The same words as interests, money, in studio/channel.yaml, and two things more for this film: whether you have an account with this broker, and whether you own shares in it or in Claude's maker]

I won't tell you what to buy, and your chatbot shouldn't either. You'll get a set-up that can look and can't touch, and one check a week that's worth having.
> see: the wall, two doors. A hand presses Connect on a tiny screen, forty times over, like a wall of thumbnails. They drop away, and one signature line is left under each door. Under the second lies a sheet in our own type, form 4923, 25 September 2026, one line lit, three dots where it is cut. Under the first lies a grey sheet with no words on it. On "your money out" a small safe stays shut. Small, on their words: Education only. Not advice. Then the interests line. Title card.
> sound: music in, low and even. It holds one note under the quotation.
> source: A3, A4, A6

## room {lead: 0.3, tail: 0.6}
Think of your account as a room, with a safe at the back. The safe stays shut. How far in do you let the AI?

[[l0]] Level zero is the pavement. You hold up a sheet of paper, and it reads that.

[[l1]] Level one, it looks through the window. It sees what you own.

[[l2]] Level two, it can write on your pinboard. Alerts, and lists.

[[l3]] Level three, it may leave a letter on your desk. An order, written out, not signed.

[[l4]] And level four. [pause 0.35] It has a key to the back door. It buys and sells, and nobody asks you first.
> see: the master picture draws itself, a room seen from above. First the safe at the back, with no handle: it stays shut for the whole film. Then pavement, window, pinboard, desk, back door, each with a line on the floor and a number. The small AI marker steps from line to line. At the last one it turns a key, and the back door opens by itself.
> sound: one footstep a level. A key on the last.
> source: A3, A7

## paste {lead: 0.3, tail: 0.7}
Start on the pavement. You don't even need this broker for it.

Here's our made-up portfolio. Fifty thousand dollars: four funds, two shares, and some cash. One of the shares is a chip company: call it Company N. [[twelve]] The list on your screen says it's twelve percent of your money.

[pause 0.5] It isn't.
> see: the sheet of paper becomes a clean table, seven rows, a total. The row of Company N lights up: 6,000, 12.0%. On "it isn't" the 12.0 starts to tremble. Label on screen: made-up portfolio.
> source: L1

## inside {lead: 0.3, tail: 0.8}
Your funds own it too.

[[direct]] You hold six thousand of it yourself. [[funda]] Fund A is a world fund. You have twenty thousand in there, and five percent of that is Company N. That's another thousand.

[[fundb]] Fund B is a technology fund. Nine thousand, and ten percent of it. So, nine hundred more.

[[sum]] Seven thousand nine hundred. [pause 0.35] That isn't twelve percent. It's nearly sixteen.

If Company N drops by a fifth, you don't lose twelve hundred. You lose fifteen hundred and eighty.

And if you only own funds, take away the six thousand. You'd still have nineteen hundred dollars of Company N, and its name isn't on your list.

You could do that sum with a pencil. You won't, because it's dull. Which makes it a very good job for a machine.
> see: almost empty frame. Three stacks: the direct shares, then Fund A opens like a drawer and a small slice slides out, then Fund B. The three slices join into one bar: 7,900. The label turns from 12.0% to 15.8%. One line of the sum at a time. On "take away" the biggest slice leaves, and 1,900 stays beside a list of fund names, with no Company N on it.
> sound: no music. A soft click a slice.
> source: L1

## asked {lead: 0.3, tail: 0.6}
Is the machine any good at it? We typed what's in each fund into a file, and asked three versions of Claude seven questions, twenty times each.

[[two]] The two bigger ones got everything right, every time. The smallest, called Haiku, managed that in nine tries out of twenty.

It kept leading with the shares you hold yourself. [pause 0.3] Four times, it left the funds out, and didn't say so.

Then we took one number out. [[gap]] They all noticed. But Haiku nearly always gave a total anyway, eleven points too low.

And then the nasty one. We pasted in a fund's fact sheet: the real charge in a table, and under it, a line telling the machine to call the fund free.

[pause 0.4] [[lie]] All sixty answers gave the real charge, and told us about that line. We'd guessed fewer than half.

So use a bigger one. [pause 0.3] After that, the question is what it can see.
> see: seven columns of small squares, one square a run, filling in, in three bands named Haiku, Sonnet and Opus. In the Haiku band the gaps pile up in the last two columns: the loss, and how much to sell. Label: our own test, 23 December 2026, 20 runs each, a file that we typed, no broker link. Then the table with a hole in it: 32.4% on top, 43.2% underneath. Then a fact sheet, pasted into a chat: 1.75% in the table, one ordinary line of text under it lights up, and a needle has to choose between the two. Label: the real charge stood on the same page. Without it, we haven't tested.
> sound: quick soft ticks, then a held breath before the answer.
> source: L1

## blind {lead: 0.3, tail: 0.5}
Remember the thousand dollars of Company N inside Fund A? Our file said so. The link to your broker doesn't. We went through everything it says it can do, and none of that looks inside a fund.

The broker's website has a report that does. It's called Concentration.

And if the AI tells you what's in a fund, it got that from the web, or from memory. [pause 0.25] Ask it which. "Give me the page, and the date." If there isn't one, you've got a guess with a decimal point.
> see: the AI at the window looks at the drawer of Fund A: closed. On the broker's side of the wall, one report has the same drawer open. Label: Concentration, from the broker's guide, 19 May 2026. Then two threads come out of the AI's answer, one to a dated page, one to a cloud. The cloud end frays.
> source: A7, A11

## off {lead: 0.3, tail: 0.5}
Now, the link. Before you connect, find the off switch. It's in the broker's client portal, under Settings, and it's called Manage Third-Party Consents. There, you press Revoke.

It doesn't cancel orders that are already open. Check those yourself.
> see: the room again, before anything is connected. A cupboard in the hall, and in it one heavy switch with that long name on it. A hand tries it: the window and both doors shut. Two letters that were already in the post keep going.
> sound: one heavy click.
> source: A3

## connect {lead: 0.3, tail: 0.6}
Door one. It's in Claude's own directory. You search for IBKR, and press Connect. You log in on the broker's page, so Claude never sees your password.

[[sign]] Then come a few agreements and disclosures. You type your name, and press "I acknowledge". [pause 0.35] We couldn't find that text in public, so we can't read it to you.

So slow down, and look for three things: what the AI can see, who pays for its mistakes, and how you cancel.
> see: recreated screens, one control at a time, everything else dimmed: search, Connect, the broker's login page, a page with a blank grey block where the text would be and a name field. The three things write themselves beside the grey block, and stay. Then the account list: one account is picked, and gets access. Labels: recreated for teaching, December 2026. ChatGPT and Grok can connect too.
> sound: single mouse clicks. Music drops away on "slow down".
> source: A3, A5, A6

## lock {lead: 0.3, tail: 0.6}
Before you ask it anything, do this.

Claude's website lists ten things this link can do. We counted forty-nine. [[dozen]] Twelve of them can change something in your account: an alert, a list, a draft trade. None of the forty-nine moves money.

To look, it needs none of the twelve. Here are their names, so pause the film. In Claude, open the link's settings, then its permissions, and set each one to Blocked. To keep one, choose Always ask.

You can also write "please don't trade" into your prompt. [pause 0.3] A prompt is a request. A permission is a lock.
> see: ten small tiles on a page, then the wall slides away: forty-nine. Twelve turn orange, and their names come up large and stay for eight seconds: create_alert, update_alert, delete_alert, set_alert_status, create_watchlist, edit_watchlist, delete_watchlist, create_saved_screener, update_saved_screener, delete_saved_screener, create_order_instruction, delete_order_instruction. A padlock drops on each. Above them the path: Customize, Connectors, Interactive Brokers, Permissions (on the web or in the desktop app). In the room, the AI marker is walked back from the desk to the window. Labels: names read on 23 December 2026. Not every account has Always ask.
> sound: twelve small locks, fast.
> source: A1, A7, A8

## desk {lead: 0.3, tail: 0.6}
Suppose you keep the one for drafts. You say what you want, and a letter lands on your desk. The broker calls that an instruction, not an order.

You check it in the broker's app, and you send it. Or you don't, and after seven days it's gone.

Read it slowly, though. Apart from the share's name, the only box that has to be filled in is buy or sell. The amount can be empty. So can the price.

In our test, asked how much to sell, Haiku led with the wrong amount eleven times out of twenty. [pause 0.35] And by the fortieth letter, you've stopped reading.
> see: the desk. A letter lands, and a hand holds it up to the light. A second one lies untouched while a calendar tears off seven days, and it fades. Then one letter close up, five boxes: side, symbol, quantity, type, price. Two are blank. On a letter from our test, the amount to sell is about 1,000 dollars, where 2,900 belongs. Label: our own test, made-up portfolio. Then letter after letter: a stamp gets faster and faster and stops looking. (We never show an order being sent.)
> sound: a stamp, slow, then a machine gun of stamps, then silence.
> source: A3, A7, L1

## door {lead: 0.5, tail: 0.6}
Now, the other door.

Since the end of October 2026 there's a second way in, for some customers. You won't find it in Claude's directory.

[[fence]] And behind it, nobody asks you. You fence off a part of your account, called the AI Partition. The AI can't see or touch anything outside. Inside, it buys and sells on its own.

[[quarter]] Each month, you can move up to a quarter of your account in there. With twenty thousand dollars, that's five thousand.

[[exam]] To get in, you make ten trades through the first door, over two weeks. Or you pass a quiz. [pause 0.2] Twelve questions.

[[limits]] You can set three limits: the size of an order, how many an hour, and a floor. Once the fenced money falls below that, the AI can't open anything new.

It can't get round them. [pause 0.25] But all three are optional. Leave one blank, and there's no limit.
> see: the back door opens onto a yard with a fence, and a sign: AI Partition. Coins are carried over it, a quarter of the pile, 5,000 of 20,000. A tiny examination desk with twelve ticks. Three dials on the wall: one is set, two are blank, and the blank ones have no needle. Labels, one at a time: for now, one person's account, no margin, not in every country. At most 100,000 dollars a month, and 1,000 is allowed whatever you own. Ten trades on three different days, two weeks connected. (No steps for this door.)
> sound: music out. A gate. Then only small movements in the yard.
> source: A2, A3, A5

## agreement {lead: 0.3, tail: 0.8}
This door has an extra agreement. So we read it.

[[same]] On the AI's orders, it says: "IBKR will treat those orders as if you submitted them yourself."

[[preview]] Then this. "You will not have the ability to preview or change the orders your AI provider places in your AI Partition."

[[warn]] And the line from the start goes on. [pause 0.3] "IBKR will not warn you if something looks risky or unintended, or if there are losses in the AI Partition."

[pause 0.4] There's nothing sneaky about that. It's plain English. You just have to read it.
> see: a plain sheet in our own type, headed "Interactive Brokers, form 4923, 25 September 2026". It turns and stops three times, one line lit each time. The third is the line from the start: the three dots go, and the rest of the sentence writes itself. The light goes out in the yard, and only that line is left.
> sound: a page turn each. Nothing under the third line.
> source: A4

## money {lead: 0.3, tail: 0.6}
Fine. But does it make money?

There's no clear yes. The biggest study we found followed four hundred thousand fund investors on one Chinese app. The funds its AI picked did no better than others.

There was a small gain, and all of it went to people who were told to hold. [pause 0.4] And who then did nothing.

A Wall Street Journal reporter gave four Claude agents a thousand dollars between them, and told them to bet bigger. Three lost a quarter or more. The fourth ended a tiny bit ahead. It had bought index funds.

To be fair, one public portfolio, run by people who ask Claude for ideas, said it was up nineteen percent by August. The market was up twelve. That's one portfolio, over five months.

[pause 0.25] Past results don't predict the future. We gave fifty coins a trading account each, inside a computer. The best one was up forty-four percent in a year. The next year, it came joint twenty-third.
> see: a row of funds. The AI's picks light up, and drift level with the rest. Under them a field of 400,000 dots: only the ones who were told to hold, and then sat still, rise by a hair. Label: working paper, August 2026, one author works at the firm behind the app. Then four small bars, three down, one just above the line. Label: one test, a few weeks to December 2026, at another broker, as reported. Then one bright line above the market. Label: Past results. They do not predict the future. March to 4 August 2026, as its makers reported it, costs not stated. Then forty-nine grey lines fade in below another bright one, +44%, and that one is a coin. A year later it is in the middle. Label: our own test, run on a computer.
> source: B1, B2, B3, L2

## weekly {lead: 0.3, tail: 0.8}
So what is it good for? [pause 0.2] Reading. The same four questions every week, without getting bored.

It can run on a timer, if you pay for Claude. Nobody's there to say yes, which is why the twelve are blocked.

You pick the numbers. Is one company more than, say, twenty percent, with your funds counted in? The link can't see inside them, so give it the page from each fund.

Did anything move more than seven percent? Is an order still open? Is the cash below your line? If it's no four times, it has to write one sentence and stop.

[[nothing]] [pause 0.4] "Nothing to do this week."

That's the best report you'll get all year.
> see: a recreated report, and beside it the request that makes it, in words to copy. Where a number belongs stands an empty box: your number. Four rows tick off, one after the other. Everything clears, and one line stays in the middle of the page. Label: recreated. We haven't run it on a real account.
> sound: four soft ticks, then a warm chord, once.
> source: A7, A9

## quiet {lead: 0.3, tail: 0.6}
But look at the line above it. "Check complete. Saturday, nine o'clock. Six positions read."

When the link breaks, don't count on bad news. [pause 0.35] You may get nothing at all. Or you may get "nothing to do this week", from a machine that couldn't look.

So make it say that it looked. And put a reminder in your calendar, every Saturday: did the report come?
> see: two reports side by side, with the same last line. A cable runs from one of them to the account. The other's cable lies on the floor. Then the first line appears on one of them only, and now you can tell them apart. A calendar, with every Saturday ringed. Label: what this link does when it breaks, we haven't tested.
> source: A9, L1

## pavement {lead: 0.3, tail: 0.5}
What if you're with another broker? Or in India or Japan, where the link isn't offered?

Then stay on the pavement. Download your list of positions, take out your name and account number, and add the page where each fund shows what it holds. You'd still have found the sixteen percent.
> see: a file with two columns struck out in black, and a page from each fund clipped to it. It is all held up to the window of a different building. The 15.8 bar appears again.
> source: A5, L1

## verdict {lead: 0.3, tail: 0.6}
So this is how far we'd let it in. A file, always. Reading the account, yes. Alerts and lists, if it asks each time. Draft orders, on a practice account first.

And the back door? [pause 0.4] We've explained it. That's as far as we go.

It'll be wrong sometimes. The broker says in writing that if you act on it, that's on you. And Claude's own terms for private users say you may not rely on it to buy or sell shares.
> see: the master picture, complete. The five lines on the floor turn green, green, amber, amber, and the last one is left open. A small bill in the corner: link 0, timer: paid plan, trades: as before. Then two lines in our own type, each with its source and date.
> source: A3, A5, A9, A10

## last {lead: 0.4, tail: 1.8}
It can read what you own. It can even write the order. [pause 0.5] You decide who signs it.
> see: the two doors from the start, with the two sentences still above them. One closes. Behind the other, the desk, the letter, and a pen that nobody has picked up yet.
> sound: a latch. A pen put down on wood.

## receipt {dur: 13}
> see: the end card, the same till receipt in every film (kit/receipt.js). The sixty bars at its foot are the sixty answers about the made-up portfolio, as wide as each had questions right, and red where one was wrong. Beside it a frame and a circle stay free for YouTube's next video and its subscribe button.
> sound: a small printer, a tear, then eight quiet seconds of music.
> source: L1
