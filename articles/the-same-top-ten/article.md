---
title: "Two indexes, two names, the same top ten"
titles:
  - "The 12% on your screen may really be 15.8%"
  - "Your diversified portfolio may be one big bet"
  - "What do you own when you own the whole world?"
dek: "A world fund and an America fund look like two different things. On 30 November 2026, the two indexes behind funds like these had the same ten biggest names, in the same order. Here is how to open your own funds in twenty minutes."
lane: investing
shape: steps
verified: false
cover: cover-drawers
covers: [cover-twins, cover-iceberg]
portrait: fig-post
teaser: "One fund for the world. One fund for America. On 30 November, the two indexes behind funds like these had the same ten biggest names, in the same order. In a few hours: how to find out what you really own, with one sum, one prompt, and one question to ask your broker."
quotes:
  - {kind: proof, picture: fig-open, text: "A made-up portfolio of seven holdings. The screen says 12% in Company N. Two of the funds hold it as well. Add them up, and it is 15.8%."}
  - {kind: idea, text: "The list of your holdings shows you what you bought. It doesn't show you what you own."}
  - {kind: news, picture: fig-top-ten, text: "The MSCI World index has 1,249 stocks. On 30 November 2026, ten of them were 26% of the money. In the MSCI USA index, the same ten were 36%."}
  - {kind: limit, text: "What this sum can't tell you: everything. Fund fact sheets list the ten biggest holdings and stop there. So your number is a floor. The real one can be higher."}
  - {kind: praise, text: "MSCI publishes the ten biggest holdings and their exact weights for its main indexes every month, free, on two pages. It may be the least read useful page in investing."}
allow: [MSCI, Nvidia, Broadcom, Lilly, Tesla, Haiku, Sonnet, Opus, SUMPRODUCT]
sources:
  S1: {what: "MSCI World Index factsheet, 30 November 2026: 1,249 constituents, the ten largest 26.40%", url: "https://www.msci.com/documents/10199/255599/msci-world-index-gbp-net.pdf", accessed: 2026-12-23}
  S2: {what: "MSCI USA Index factsheet, 30 November 2026: 513 constituents, the ten largest 36.25%", url: "https://www.msci.com/documents/10199/255599/msci-usa-index-net.pdf", accessed: 2026-12-23}
  S3: {what: "Interactive Brokers, prompt library for its AI connection", url: "https://www.interactivebrokers.com/support/faq/content/1688603819", accessed: 2026-12-23}
  S4: {what: "Interactive Brokers, PortfolioAnalyst guide, updated 19 May 2026: the Concentration report shows exposure with and without funds expanded into their holdings", url: "https://www.ibkrguides.com/portfolioanalyst/performanceandstatements/pa_viewingaccountperformance.htm", accessed: 2026-12-24}
---

The screen said 12% in one company. The real number was 15.8%, because two of the funds held it as well.

That portfolio is made up. This part is not. On 30 November 2026, the ten biggest names in the [world index](S1) and the ten biggest in the [America index](S2) were the same ten. In the same order.

If you own a fund for each, you have probably never seen the two lists side by side. And one of your biggest holdings may not be on any screen at all.

So this is how to find out what you really own. It takes one sum, twenty minutes, and a machine that can multiply.

## The same ten names, twice

![The same ten names in the same order on 30 November 2026: 26.4% of one index, 36.25% of the other.](fig-top-ten)

The world index holds [1,249 stocks. Those ten are 26.4% of the money](S1). The America index holds [513 stocks, and the same ten are 36.25%](S2).

For example, put half your money in a fund for each, and about 31% of it sits in nine companies. The list has ten names, but two of them are Alphabet, which owns Google.

You did not choose that. You chose two funds. **The list of your holdings shows you what you bought. It does not show you what you own.**

## Open the drawers

Back to the screen in the first line. The portfolio is made up, and so are the names.

Someone has 50,000 dollars in seven things. Three of them matter here. A world fund, 20,000. A technology fund, 9,000. And 6,000 in the shares of one company, which we will call Company N.

The screen says: Company N, 12%.

Now open the funds, in our example.

- The world fund keeps 5% of its money in Company N. That is another 1,000.
- The technology fund keeps 10% in it. That is another 900.
- So it is not 6,000. It is 7,900 out of 50,000: **15.8%**.

![A made-up portfolio. The top line says 12%. The drawers say 15.8%.](fig-open)

It gets clearer on a bad day. Company N falls by a fifth, and nothing else moves. Going by the screen, you have lost 1,200. Count the two funds as well, and you have lost 1,580.

And if you once promised yourself "never more than 10% in one company", the screen says that you are 1,000 over. You are 2,900 over.

## Then ask the same thing about an industry

The same sum works for anything that can hide in a drawer.

In our example, there is one fund with "technology" in its name, for 9,000. That looks like 18%. But Company N is a chip maker, so its 6,000 belongs in there as well. And the world fund and a small Asia fund hold another 6,600 of technology between them.

That is 21,600 out of 50,000. Technology is 43.2%.

Nobody bought 43% technology. It came in through four doors, and only one of them has the word on it.

## Do it yourself in twenty minutes

1. **Write down your holdings and their values.** All of them, also the ones at the other bank.
2. **Get the fact sheet of each fund.** Search for the fund's name and "factsheet". It is usually two pages long. You want the ten largest holdings, and the date. If the fund's own page has the full list, use that.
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

## We asked AI to do it. Sixty times

This is a sum that machines should be good at. So we gave our made-up portfolio, with the share of each fund in Company N, to three Claude models. Seven questions, twenty times each.

In our test, the two larger models got all seven right, 40 times out of 40.

The smallest one managed that 9 times out of 20. When it slipped, it nearly always slipped in the same place: it gave the 12% from the top line first. Seven of the eleven weak answers then added the 15.8%. The other four never opened the drawers, and none of them said so.

Then we took one number out of the file, and asked for the technology share anyway. All 60 answers told us that the number was missing. That is not a rule, though. In another test of ours, a row was missing from a list, and 55 of 60 plain answers did not mention it.

**The trouble is the hole that it cannot see.** If you do not mention that your world fund holds Company N, nothing in your file says so.

## The AI link that we checked cannot see it either

You can now connect an AI to some brokers, and ask it questions about your account. In December, we took one of them, Interactive Brokers, and went through everything that the AI can ask it for. Nothing there looks inside a fund.

One of the broker's own ready-made prompts tells the AI to look through funds to the sector or country ["if the data allows it"](S3), and to say so if it cannot.

On its own site, that broker does have [a report that opens the funds](S4), called Concentration. Yours may have one too, so ask.

So if an AI tells you how much of a company you own through your funds, ask one more thing: "Which page did you get that from, and what is the date on it?" If there is no page, you have a guess with a decimal point.

## What to do with the number

Perhaps nothing.

A world fund holds a lot of Apple because Apple is a very large part of the world's stock market. If you bought the market, that is what the market looks like. Nothing in this article says that it is too much.

But there is a difference between a bet that you took and a bet that you found.

So here are three better questions than "should I sell?".

- Did I know this before today?
- If that one name lost half its value, would I still be able to do what the money is for?
- Is there something in my life that is the same bet again?

The third one is easy to miss. If you work for a chip company, then your salary belongs in this sum as well. It may be the biggest holding you have. It is not on any screen.

## Where this falls short, and how it was made

**The sum is a floor.** Fact sheets stop after the ten biggest holdings. If your company is number eleven, you will not see it. The real figure can be higher.

**The numbers move.** The [index weights above](S1) are from one day, 30 November 2026. By the time you read this, they have changed.

**An index is not a fund.** We used the index lists because they are public. Your fund may follow a slightly different one, so use its own sheet.

**A name is not a risk.** Two companies with different names can fall on the same day for the same reason. Counting names is where this starts, not where it ends.

**How our test was made.** The portfolio and the questions are our own invention. Claude ran it on 23 December 2026, after we had written down what we expected.

This is about counting, not about what to buy.

*Advice about dividing money between broad kinds of asset is not regulated under Singapore's Financial Advisers Act. You may want to speak to a financial adviser before you rely on it to buy, sell or hold any investment.*

## Today, before you close this

Open the fact sheet of the biggest fund you own. Read the ten names out loud.

Then look at your other lines, and see how many of the ten you already have.

What did you think was your biggest holding, and what was it when you opened the funds?
