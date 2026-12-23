---
title: "Two index funds, two names, the same top ten"
titles:
  - "The 12% on your screen may really be 15.8%"
  - "Your diversified portfolio may be one big bet"
  - "What do you own when you own the whole world?"
dek: "A world fund and an America fund look like two different things. On 30 November 2026, their ten biggest holdings were the same ten, in the same order. Here is how to open your own funds in twenty minutes."
lane: investing
shape: steps
verified: false
cover: cover-drawers
covers: [cover-twins, cover-iceberg]
teaser: "One fund for the world. One fund for America. On 30 November, their ten biggest holdings were the same ten, in the same order. In a few hours: how to find out what you really own, with one sum, one prompt, and the question that your broker's screen can't answer."
quotes:
  - {kind: proof, picture: fig-open, text: "A made-up portfolio of seven holdings. The screen says 12% in Company N. Two of the funds hold it as well. Add them up, and it is 15.8%."}
  - {kind: idea, text: "Your broker shows you what you bought. It doesn't show you what you own."}
  - {kind: news, picture: fig-top-ten, text: "The MSCI World index has 1,249 stocks. On 30 November 2026, ten of them were 26% of the money. In the MSCI USA index, the same ten were 36%."}
  - {kind: limit, text: "What this sum can't tell you: everything. Fund fact sheets list the ten biggest holdings and stop there. So your number is a floor. The real one is a bit higher."}
  - {kind: praise, text: "MSCI publishes the ten biggest holdings and their exact weights for its main indexes every month, free, on two pages. It may be the least read useful page in investing."}
allow: [MSCI, Nvidia, Broadcom, Lilly, Tesla, Haiku, Sonnet, Opus, SUMPRODUCT]
sources:
  S1: {what: "MSCI World Index factsheet, 30 November 2026", url: "https://www.msci.com/documents/10199/255599/msci-world-index-gbp-net.pdf", accessed: 2026-12-23}
  S2: {what: "MSCI USA Index factsheet, 30 November 2026", url: "https://www.msci.com/documents/10199/255599/msci-usa-index-net.pdf", accessed: 2026-12-23}
  S3: {what: "Interactive Brokers, prompt library for its AI connection", url: "https://www.interactivebrokers.com/support/faq/content/1688603819", accessed: 2026-12-23}
---

You own a fund for the whole world, and another one for America. Two names, two fact sheets, two lines on your screen. It feels nicely spread out.

On 30 November 2026, the ten biggest holdings in the [world index](S1) and the ten biggest in the [America index](S2) were the same ten. In the same order.

That is not a scandal. It may be exactly what you want. But if you own both, you have probably never seen the two lists side by side. Your broker does not show them to you.

So this is how to find out what you really own. It takes one sum, twenty minutes, and a machine that can multiply.

## The same ten names, twice

![The ten biggest holdings of two indexes on 30 November 2026, and what half and half gives you.](fig-top-ten)

The world index holds [1,249 stocks. Those ten are 26.4% of the money](S1). The America index holds [513 stocks, and the same ten are 36.25%](S2).

For example, put half your money in each, and 31% of it sits in ten lines. Alphabet has two of them, so that is nine companies.

Apple alone is [6.0% of the first](S1) and [8.2% of the second](S2). Half and half, that is 7.1%.

You did not choose that. You chose two funds. **Your broker shows you what you bought. It does not show you what you own.**

## Open the drawers

Let us do it properly, with a small example. The portfolio is made up, and so are the names.

Someone has 50,000 dollars in seven things. A world fund, 20,000. A technology fund, 9,000. Shares in one company, which we will call Company N, 6,000. A bank share, 5,000. An Asia fund, 4,000. A bond fund, 3,500. Some cash, 2,500.

The screen says: Company N, 12%.

Now open the funds, in our example.

- The world fund keeps 5% of its money in Company N. That is another 1,000.
- The technology fund keeps 10% in it. That is another 900.
- So it is not 6,000. It is 7,900 out of 50,000: **15.8%**.

![A made-up portfolio. The top line says 12%. The drawers say 15.8%.](fig-open)

It gets clearer on a bad day. Company N falls by a fifth, and nothing else moves. The screen in your head says that you have lost 1,200. In this example, you have lost 1,580.

And if you once promised yourself "never more than 10% in one company", you are not 1,000 over that line. You are 2,900 over.

## Then ask the same thing about an industry

One company is the easy case. The same sum works for anything that can hide in a drawer.

In our example, there is one fund with "technology" in its name, for 9,000. That looks like 18%. But Company N is a chip maker. The world fund holds plenty of technology, and the Asia fund holds some.

Add it all up, and technology is 43.2%.

Nobody bought 43% technology. It came in through the side door, four times.

## We asked AI to do it. Sixty times

This is a sum that machines should be good at. So we gave that portfolio, with the share of each fund in Company N, to three Claude models. Seven questions, twenty runs each, in December 2026.

In our test, the two larger models got all seven right, in 40 runs out of 40.

The smallest one managed that in 9 runs out of 20. When it slipped, it nearly always slipped in the same place. It read 12% off the top line, and it did not open the drawers.

It sounded just as sure of itself as when it was right.

Then we took one number out of the file, and asked for the technology share anyway. All 60 answers told us that the number was missing. That is good to know. If it can see the hole, it says so.

**The trouble is the hole that it cannot see.** If you do not mention that your world fund holds Company N, nothing in your file says so.

## Your broker's AI cannot see it either

You can now connect some brokers to an AI and ask it questions about your account. In December, we went through every tool in one of those links, from Interactive Brokers. We found none that looks inside a fund.

The broker knows it. In its own list of ready-made prompts, it tells the AI to look through funds ["if the data allows it"](S3).

So if such a tool tells you how much of a company you own through your funds, ask one more thing: "Which page did you get that from, and what is the date on it?" If there is no page, you have a guess with a decimal point.

## Do it yourself in twenty minutes

1. **Write down your holdings and their values.** All of them, also the ones at the other bank.
2. **Get the fact sheet of each fund.** Search for the fund's name and "factsheet". It is usually two pages long. You want the ten largest holdings, and the date.
3. **Pick the name you see most often.** It is often a very large technology company.
4. **For every fund, multiply.** The value of your holding times the share of that company. Add the shares that you hold directly. Divide by everything.

In a spreadsheet, that is one line. Column B holds the values, column C the share of that company in each holding, in per cent, and 100 for the company's own shares.

```
=SUMPRODUCT(B2:B8, C2:C8) / SUM(B2:B8)
```

With our example, it says 15.8.

Or let a machine do it. Take your name and your account numbers out first.

```
Here are my holdings, and the ten biggest positions of each fund
with the date of its fact sheet.

1. Add up the total first, and show me the sum.
2. For each company that appears more than once, add up what I
   hold directly and through the funds. Show the working.
3. Do the same for technology, and for each country.
4. List what you could not open, and what that does to the result.
5. What happens to the total if the biggest company falls by 20%?

Use only the numbers I gave you. If one is missing, say so.
Don't suggest any trades. End with three questions I should
think about.
```

Then check one of the sums by hand. Just one. Pick the biggest.

## What to do with the number

Perhaps nothing.

A world fund holds a lot of Apple because Apple is a very large part of the world's stock market. If you bought the market, that is what the market looks like. Nothing in this article says that it is too much, and nobody can tell you that it will fall.

But there is a difference between a bet that you took and a bet that you found.

So here are three better questions than "should I sell?".

- Did I know this before today?
- If that one name lost half its value, would I still be able to do what the money is for?
- Is there something in my life that is the same bet again?

The third one is the one that people miss. If you work for a chip company, then your salary belongs in this sum as well. It may be the biggest holding you have. It is not on any screen.

## Where this falls short

**The sum is a floor.** Fact sheets stop after the ten biggest holdings. If your company is number eleven, you will not see it. The real figure is a little higher.

**The numbers move.** The [index weights above](S1) are from one day, 30 November 2026. By the time you read this, they have changed.

**An index is not a fund.** We used the index lists because they are public. Your fund may follow a slightly different one, so use its own sheet.

**A name is not a risk.** Two companies with different names can fall on the same day for the same reason. Counting names is where this starts, not where it ends.

## Today, before you close this

Open the fact sheet of the biggest fund you own. Read the ten names out loud.

Then look at your other lines, and see how many of the ten you already have.

## How this was made

The portfolio, Company N and the seven questions are our own invention. The 180 runs of our test took place on 23 December 2026, and what we expected was written down first. Claude ran the test and helped with the draft. The index numbers come from the two fact sheets, and we read both.

This is about counting, not about what to buy.

What did you think was your biggest holding, and what was it when you opened the funds?
