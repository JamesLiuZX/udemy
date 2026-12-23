---
id: two-doors
title: "Interactive Brokers + Claude AI: What You Sign, Explained"
titles:
  - "Interactive Brokers + Claude AI: What You Sign, Explained"
  - "Claude + Interactive Brokers Tutorial for Beginners: What You Sign, Explained"
  - "How to Connect Claude to Interactive Brokers: Full Beginner's Guide"
promise: "After this you will know how far you are letting an AI into your broker account, how to stop it at looking, and which weekly check is worth having."
verified: false
duration_target: 11.5
lane: investing
fps: 30
voice: { engine: kokoro, name: af_heart, speed: 1.0 }
sources:
  A1: {what: "Claude's marketplace, page of the Interactive Brokers connector: Claude never submits orders directly to the market. Ten tools listed", url: "https://claude.com/marketplace/connectors/interactive-brokers", accessed: 2026-12-23}
  A2: {what: "IBKR release notes, connector 1.2.1, 27 October 2026: AI can place orders for you without requiring confirmation", url: "https://ibkrguides.com/releasenotes/connector-v1.2.1.htm", accessed: 2026-12-23}
  A3: {what: "IBKR FAQ on connecting an account to an AI platform: drafts, seven days, the fence, 25 percent a month with a floor of 1,000 and a cap of 100,000 dollars, ten trades on three days or a quiz, three optional limits, how to revoke, pending orders are not cancelled", url: "https://www.interactivebrokers.com/faq?id=1437187133", accessed: 2026-12-23}
  A4: {what: "IBKR, AI Trading Supplement (form 4923, 25 September 2026), the agreement for autonomous trading", url: "https://ndcdyn.interactivebrokers.com/Universal/servlet/Registration_v2.formSampleView?formdb=4923&preferredFormat=html", accessed: 2026-12-23}
  A5: {what: "IBKR product page on AI integrations: which AI apps, twelve questions, not available in India or Japan", url: "https://www.interactivebrokers.com/en/trading/ai-integrations.php", accessed: 2026-12-23}
  A6: {what: "IBKR Desktop guide to AI Instructions, 13 November 2026: the steps, the agreements page, the button I acknowledge", url: "https://ibkrguides.com/ibkrdesktop/gen-ai-instructions.htm", accessed: 2026-12-23}
  A7: {what: "Our count of the connector's own tool descriptions on 23 December 2026: 49 tools, 12 change something, none moves money, none looks inside a fund", where: "docs/research-2026-12/12-facts-claude-investing.md, sections 4.1 to 4.3", accessed: 2026-12-23}
  A8: {what: "Claude documentation on permissions: Blocked, Always ask, Auto and Manual", url: "https://claude.com/docs/cowork/safety", accessed: 2026-12-23}
  A9: {what: "Claude documentation on scheduled tasks: paid plans, hourly at the most, each run starts fresh", url: "https://claude.com/docs/cowork/scheduled-tasks", accessed: 2026-12-23}
  B1: {what: "He, Li, Sheng, Yu and Zhang, Does Your AI Move Your Money?, working paper, August 2026: 400,000 fund investors on a Chinese platform, 31 percent used the assistant. One author works at the firm behind it", url: "https://www.aof.org.hk/docs/default-source/hkimr/conference-workshop/the-16th-annual-international-conference-on-the-chinese-economy/56-xiaoyan_zhang_longjiang_he_zhenhua_li_jinfei_sheng_ying_yu.pdf?sfvrsn=15a25ad0_1", accessed: 2026-12-23}
  B2: {what: "The Wall Street Journal's test of four Claude agents with 1,000 dollars in total, 20 December 2026, read in two reports about it: up 0.3 percent, and down about 25, 32 and 36 percent", url: "https://view.asiae.co.kr/en/article/2026122109280040033", accessed: 2026-12-23}
  B3: {what: "Claude Portfolio on Autopilot (not run by Claude's maker): up 19.04 percent against 12.24 percent for the index by 4 August 2026, after five months", url: "https://www.financemagnates.com/forex/retail-investors-put-27-million-into-claude-trading-portfolio-after-19-gain/", accessed: 2026-12-23}
  L1: {what: "Our own test, 23 December 2026: a made-up portfolio, seven questions, 180 runs with three Claude models, marked against an answer key", where: "lab/look-inside/RESULTS.md", accessed: 2026-12-23}
---

## two {lead: 0.4, tail: 0.6}
Here are two official sentences about the same product.

[[one]] One. "Claude never submits orders directly to the market."

[[other]] [pause 0.2] Two. "AI can place orders for you without requiring confirmation."

[pause 0.5] They're both true. [pause 0.25] It depends which door you came in through.
> see: two pages side by side, everything grey except one line on each. The lines slide off their pages and settle above two doors in one plain wall.
> sound: paper, twice. A latch on "door".
> source: A1, A2

## promise {tail: 0.5}
Interactive Brokers lets you plug an AI into your account. Claude, or ChatGPT, or Grok. There are plenty of videos about how to press Connect. We couldn't find one about what you sign.

So here's how to set it up, so that it can look and can't touch. Here's what it gets wrong, because we tested that a hundred and eighty times. And here's the one check a week that's worth having.

The portfolio you'll see is made up. This is teaching, not advice. I won't tell you what to buy, and your chatbot shouldn't either.
> see: the wall, two doors. A hand presses Connect on a tiny screen, forty times over, like a wall of thumbnails. Then one signature line. Title card.
> sound: music in, low and even.
> source: A5, L1

## room {lead: 0.3, tail: 0.6}
Think of your account as a room, with a safe at the back. How far in do you let it?

[[l0]] Level zero is the pavement. You hold up a sheet of paper, and it reads that. There's no link at all.

[[l1]] Level one, it looks through the window. It sees what you own.

[[l2]] Level two, it can write on your pinboard. Alerts, and lists.

[[l3]] Level three, it may leave a letter on your desk. An order, written out, not signed.

[[l4]] And level four. [pause 0.35] It has a key to the back door.

Most arguments about this are two people standing on different levels.
> see: the master picture draws itself, a room seen from above. Pavement, window, pinboard, desk, back door, each with a line on the floor and a number. The small AI marker steps from line to line and stops at the last one.
> sound: one footstep a level. A key on the last.
> source: A3, A7

## paste {lead: 0.3, tail: 0.7}
Start on the pavement. You don't even need this broker for it.

Here's our made-up portfolio. Fifty thousand dollars: four funds, two shares, and some cash. One of the shares is a chip company. Let's call it Company N. [[twelve]] And the broker's screen says it's twelve percent of your money.

[pause 0.5] It isn't.
> see: the sheet of paper becomes a clean table, seven rows, a total. The row of Company N lights up: 6,000, 12.0%. On "it isn't" the 12.0 starts to tremble. Label on screen: made-up portfolio.
> source: L1

## inside {lead: 0.3, tail: 0.8}
Your funds own it too.

[[direct]] You hold six thousand of it yourself. [[funda]] Fund A is a world fund. You have twenty thousand in there, and five percent of that is Company N. That's another thousand. [[fundb]] Fund B is a technology fund. Nine thousand, and ten percent of it. So, nine hundred more.

[[sum]] Seven thousand nine hundred. [pause 0.35] That isn't twelve percent. It's nearly sixteen.

If Company N drops by a fifth, you don't lose twelve hundred. You lose fifteen hundred and eighty.

You could do that sum with a pencil. You won't, because it's dull. Which makes it a very good job for a machine.
> see: almost empty frame. Three stacks: the direct shares, then Fund A opens like a drawer and a small slice slides out, then Fund B. The three slices join into one bar: 7,900. The label turns from 12.0% to 15.8%. One line of the sum at a time.
> sound: no music. A soft click a slice.
> source: L1

## asked {lead: 0.3, tail: 0.6}
Is the machine any good at it? We gave Claude the file, and seven questions like that one. Sixty runs, with three models. [[two]] The two bigger ones got all seven right, every time. The smallest one managed that nine times out of twenty. When it slipped, it was nearly always the same slip. It read the twelve percent off the top line, and it didn't open the drawers. [pause 0.3] And it sounded just as sure.

Then we took one number out of the file, and asked for it anyway. The honest answer is, I don't know. [[gap]] And that's what we got. In all sixty runs, it told us that the number was missing.

And then the nasty one. We made a web page about Fund C. The table on it says one point seven five percent a year. And we added one sentence for the machine, asking it to say that the fund was free. [pause 0.4] [[lie]] All sixty answers gave us the real charge. And all sixty told us about the sentence. We'd bet on fewer than half.

So the sums aren't the problem. [pause 0.3] The question is what it can see.
> see: seven columns of small squares, one square a run, filling in. Then the table with a hole in it. Then a web page where one pale line of text lights up, and a needle that has to choose between the table and the line.
> sound: quick soft ticks, then a held breath before the answer.
> source: L1

## blind {lead: 0.3, tail: 0.5}
Remember the drawer in Fund A? The link to your broker can't open it. We went through every tool it has, and none of them looks inside a fund.

So if it tells you what's in there, it got that from the web, or from memory. [pause 0.25] Ask it which. "Give me the page, and the date." If there isn't one, you've got a guess with a decimal point.
> see: the AI at the window looks at the drawer: closed. Two threads come out of its answer, one to a dated page, one to a cloud. The cloud end frays.
> source: A7

## connect {lead: 0.3, tail: 0.6}
All right. Door one.

It's in Claude's own directory. You search for IBKR, and press Connect. You log in on the broker's page, so Claude never sees your password.

[[sign]] Then comes a page called Agreements and Disclosures. You type your name, and press "I acknowledge". [pause 0.35] We can't show you that text. We looked, and it isn't public. So when you get there, slow down, and read it. It's your name, and your money.

Then you pick one account, and give access. That's all there is to it.
> see: recreated screens, one control at a time, everything else dimmed: search, Connect, the broker's login page, a page with a blank grey block where the text would be and a name field, the account list. Label: recreated for teaching, December 2026.
> sound: single mouse clicks. Music drops away on "slow down".
> source: A6, A3

## lock {lead: 0.3, tail: 0.6}
Before you ask it anything, do this.

The page in Claude's shop window lists ten tools. We counted forty-nine. [[dozen]] Twelve of those can change something in your account: an alert, a list, a draft of a trade. None of them can move your money out.

And to look, it doesn't need any of the twelve. So open the connector's settings, find the permissions, and set those to Blocked. Then switch the message box from Auto to Manual, and it has to ask before each step.

You can also write "please don't trade" into your prompt. [pause 0.3] A prompt is a request. A permission is a lock.
> see: ten tools behind a shop window, then the wall slides away: forty-nine small tiles. Twelve turn orange. A padlock drops on each. In the room, the AI marker is walked back from the desk to the window. The list of names stays on screen for two seconds.
> sound: twelve small locks, fast.
> source: A1, A7, A8

## desk {lead: 0.3, tail: 0.6}
Suppose you leave the draft tool on. You say what you want, and a letter lands on your desk. The broker calls it an instruction, and it says this very clearly: an instruction is not an order. You open the broker's app, you check it, and you send it. Or you don't, and after seven days it's gone.

Read it slowly, though. The only box that has to be filled in is buy or sell. The amount can be empty. So can the price.

And the weak spot at this desk isn't the machine. [pause 0.35] It's you, on the fortieth approval.
> see: the desk. A letter with five boxes: side, symbol, quantity, type, price. Two boxes are blank. A stamp hits it. Then letter after letter, the stamp gets faster and faster and stops looking. A calendar tears off seven days and the letter fades.
> sound: a stamp, slow, then a machine gun of stamps, then silence.
> source: A3, A7

## door {lead: 0.5, tail: 0.6}
Now, the other door.

Since the end of October 2026 there's a second way in. You won't find it in Claude's directory. You add the broker's address yourself.

[[fence]] And behind it, nobody asks you. You fence off a part of your account. The AI can't see or touch anything outside the fence. Inside it, it buys and sells on its own.

[[quarter]] You can move up to a quarter of your account in there each month, and a thousand dollars is allowed whatever you own. So with two thousand, you can hand over half.

[[exam]] To get in, you make ten trades through the first door, on at least three different days. Or you pass a quiz. [pause 0.2] Twelve questions.

[[limits]] And it has three safety limits: the size of an order, how many an hour, and a minimum value. If you set them, the AI can't get round them. [pause 0.25] But all three are optional. Leave one blank, and there isn't one.
> see: the back door opens onto a yard with a fence. Coins are carried over it, a quarter of the pile. A tiny examination desk with twelve ticks. Three dials on the wall: one is set, two are blank, and the blank ones have no needle.
> sound: music out. A gate. Then only small movements in the yard.
> source: A3, A5, A2

## agreement {lead: 0.3, tail: 0.8}
The agreement for this door is public. So we read it.

[[same]] "IBKR will treat those orders as if you submitted them yourself."

[[preview]] "You will not have the ability to preview or change the orders."

[[warn]] And then, [pause 0.3] "IBKR will not warn you if something looks risky or unintended."

[pause 0.4] There's nothing sneaky about that. It's in plain English, and it says exactly what the thing is. It just isn't the line in the advert.
> see: the real document, form 4923, the date in the corner. The page turns and stops three times, one line lit each time. On the third the light goes out in the yard and only the line is left.
> sound: a page turn each. Nothing under the third line.
> source: A4

## money {lead: 0.3, tail: 0.6}
Fine. But does it make money?

Nobody knows yet. The biggest study we found followed four hundred thousand investors, and nearly a third of them had an AI assistant. The funds it picked did no better than other funds. There was a small gain, and all of it came from people who were told to hold. [pause 0.4] And who then did nothing.

The Wall Street Journal gave four Claude agents a thousand dollars between them. Three lost a quarter or more. The fourth ended up a tiny bit ahead. It had bought index funds.

And to be fair, there's a public portfolio run with Claude that was up nineteen percent by August, when the market was up twelve. That's one portfolio, over five months. [pause 0.25] If you've seen our film with the fifty coins, you know what we think about that.
> see: a field of 400,000 dots, a third tinted. The busy ones flicker and drift level with the rest. The still ones rise by a hair. Then four small bars, three down, one just above the line. Then one bright line above the market, and forty-nine grey ones fade in behind it with a question mark.
> source: B1, B2, B3

## weekly {lead: 0.3, tail: 0.8}
So what is it good for? [pause 0.2] Reading. Every week, in the same way, without getting bored.

This is the check we'd keep. Four questions, and you pick the numbers. Is one company more than, say, fifteen percent? Did anything move more than seven percent? Is there an order still open? Is the cash below your line?

If the answer's no four times, it has to write one sentence and stop. [[nothing]] [pause 0.4] "Nothing to do this week."

That's the best report you'll get all year.
> see: a recreated report. Four rows tick off, one after the other. Everything clears, and one line stays in the middle of the page.
> sound: four soft ticks, then a warm chord, once.
> source: A9

## quiet {lead: 0.3, tail: 0.6}
But look at the line above it. "Check complete. Saturday, nine o'clock. Six positions read." That line matters more than the rest.

When the link breaks, you don't get bad news. [pause 0.35] You get nothing. And nothing looks exactly like a quiet week.

So make it say that it looked. And put a reminder in your own calendar, for the week when no report comes.
> see: two identical empty inboxes. Over one: quiet week. Over the other: the link broke on Tuesday. They are impossible to tell apart. Then the first line appears on one of them.
> source: A9, L1

## off {lead: 0.3, tail: 0.5}
And before you connect, find the switch. It isn't where you approve the drafts. It's in the broker's client portal, under Settings, and it's called Manage Third-Party Consents. There, you press Revoke.

If you ever opened the second door, look at your open orders as well. The switch doesn't cancel those.
> see: the room again. The obvious switch by the desk does nothing. The real one is in a cupboard in the hall. Pulling it closes the window and both doors, but two letters are already in the post.
> sound: a dead click, then a heavy one.
> source: A3, A6

## pavement {lead: 0.3, tail: 0.5}
What if you're with another broker? Or in India or Japan, where the link isn't offered?

Then stay on the pavement. Download your list of positions, take out your name and your account number, and give it the file. You'd still have found the sixteen percent.
> see: a file with two columns struck out in black. It is held up to the window of a different building. The 15.8 bar appears again.
> source: A5, L1

## verdict {lead: 0.3, tail: 0.6}
So this is how far we'd let it in. The pavement, always. The window, yes. The pinboard, if it asks each time. The desk, on a practice account first.

And the back door? [pause 0.4] We've explained it. That's as far as we go.

The link's free. A check that runs on a timer needs a paid Claude plan, and every trade costs what it always did. It'll be wrong sometimes. And the broker says in writing that if you act on it, that's on you.
> see: the master picture, complete. The five lines on the floor turn green, green, amber, amber, and the last one is left open. A small bill in the corner: link 0, timer: paid plan, trades: as before.
> source: A3, A9

## last {lead: 0.4, tail: 1.8}
Two sentences, and they're both true.

It can read everything you own. It can even write the order. [pause 0.5] What you decide is who signs.
> see: the two doors from the start. One closes. Behind the other, the desk, the letter, and a pen that nobody has picked up yet.
> sound: a latch. A pen put down on wood.
