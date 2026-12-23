---
id: apple-register
title: "Your Name Isn't on Your Apple Shares. Here's Whose Is"
titles:
  - "Your Name Isn't on Your Apple Shares. Here's Whose Is"
  - "Who Really Owns Your Apple Stock? Tokenized Shares, Explained"
  - "Tokenized Stocks Explained: What You Really Own When You Buy Apple"
promise: "After this you will know who is on the list of owners, when that matters, and how to tell the four things sold as a stock token apart."
verified: false
clearance: "James's employer should see this one before it is published: it mentions a new trading venue for tokenised shares and a failed crypto app."
duration_target: 9
lane: crypto
fps: 30
voice: { engine: kokoro, name: af_heart, speed: 1.0 }
allow: [onchain, tokenised, unticked]
sources:
  S1: {what: "Apple Inc., Form 10-K for fiscal 2026, filed 3 November 2026: 14,532,182,000 shares outstanding and 21,458 shareholders of record as of 23 October 2026", url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0000320193&type=10-K", accessed: 2026-12-23}
  S2: {what: "Apple Investor Relations, FAQ: the transfer agent does not maintain records of shares held in street name; such records are maintained by the specific brokerages", url: "https://investor.apple.com/faq/default.aspx", accessed: 2026-12-23}
  S3: {what: "New York Stock Exchange closed on Wednesdays from 12 June to 31 December 1968 to catch up on paperwork", url: "https://www.nyse.com/publicdocs/nyse/markets/nyse/NYSE_Trading_Days.pdf", accessed: 2026-12-23}
  S4: {what: "DTCC, Tokenization Service goes live, 28 October 2026: more than 114 trillion dollars in custody, 20 participants, tokenised securities entitlements that keep the rights of the originals", url: "https://www.dtcc.com/press-releases/2026/dtcc-tokenization-service-goes-live", accessed: 2026-12-23}
  S5: {what: "Media release by the administrators of Bamboo 61 Pty Ltd, 11 December 2026: customers are now unsecured creditors; about 10,579 active customers with an average of A$2,677", url: "https://www.getbamboo.io/assets/media-release-2026-12-11.pdf", accessed: 2026-12-23}
  S6: {what: "Bamboo, terms of use, as shown on 23 December 2026: no legal title to, rights of ownership or beneficial interest in the Assets; if Bamboo becomes insolvent you will be an unsecured creditor", url: "https://www.getbamboo.io/legal/terms/", accessed: 2026-12-23}
  S7: {what: "US Uniform Commercial Code, section 8-503(a): assets a broker holds for customers are not property of the broker and are not subject to claims of its creditors, except as provided in 8-511", url: "https://www.law.cornell.edu/ucc/8/8-503", accessed: 2026-12-23}
  S8: {what: "The Block, 18 December 2026, on the SEC staff letter for Equiniti and Bullish; Davis Polk: Equiniti keeps the registers of over 3,000 US listed companies; Ledger Insights: service due in early 2027", url: "https://www.theblock.co/news/regulation/2026-12-18-sec-staff-issues-no-action-letter-letting-equiniti-bullish-convert-shares-tokens-456203", accessed: 2026-12-23}
  S9: {what: "ESMA risk monitor, 10 September 2026, pages 47 to 48: because legal ownership remains off-chain, token transfers do not convey legal title", url: "https://www.esma.europa.eu/sites/default/files/2026-09/ESMA50-1949966494-4282_TRV_Risk_Monitor_2_2026.pdf", accessed: 2026-12-23}
  S10: {what: "CryptoSlate citing Dune: the middle onchain pool for tokenised shares held 92 dollars on 31 August 2026; 78 of 5,484 pools held 81 percent of the money", url: "https://cryptoslate.com/nyse-backed-crypto-venture-faces-90-stock-rejection-as-92-liquidity-problem-threatens-tokenization-dream/", accessed: 2026-12-23}
  S11: {what: "The Block, 23 November 2026: launch of the venue, 67 companies filed objections, among them Apple, Microsoft, Nvidia, Amazon, Tesla and JPMorgan Chase", url: "https://theblock.co/news/business/2026-11-23-okxice-launches-tokenized-securities-venue-444898", accessed: 2026-12-23}
  S12: {what: "Reuters, 9 December 2026: companies worry about seeing who owns their shares, about their name and about liability", url: "https://businessday.co.za/world/international-companies/2026-12-09-wall-street-pushes-back-against-sec-blockchain-stock-plan", accessed: 2026-12-23}
  S13: {what: "FINRA, Know the Facts About Direct Registered Shares, 12 July 2023: shares registered directly in your name on the issuer's books; ask about costs", url: "https://www.finra.org/investors/insights/know-the-facts-direct-registered-shares", accessed: 2026-12-23}
  S14: {what: "Delaware Court of Chancery, In re Dole Food Company Stockholder Litigation, 15 February 2017: 36,793,758 shares in the class, facially valid claims for 49,164,415; it is impossible to determine who owned the shares as of closing", url: "https://courts.delaware.gov/Opinions/Download.aspx?id=252690", accessed: 2026-12-23}
  C1: {what: "Our sum, simplest pool rule, no fee: 46 dollars of tokens and 46 of cash. Sell 100 dollars of tokens: 46 x 46 / 146 = 14.49 left, so 31.51 out", where: "this script", accessed: 2026-12-23}
---

## app {lead: 0.5, tail: 0.35}
There are fourteen and a half billion Apple shares in the world. If you own one, your app puts it right next to your name.
> see: a phone, very large, in a hand's distance. One line in the app: Apple, 1 share, and "you". The camera pushes until the name fills the frame.
> source: S1

## register {tail: 0.5}
But Apple keeps its own list. It's called the register, and it's the legal record of who owns the company.

[[count]] It has 21,458 names on it. [pause 0.45] Yours is almost certainly not one of them.
> see: a heavy bound ledger opens. 21,458 names pour in as ruled lines. Your name card slides along the edge of the page and finds no line.
> sound: paper, a counter, one low hit on "not".
> source: S1

## cede {tail: 0.4}
The name that is there belongs to a company you've probably never heard of. [pause 0.3] {Cede & Co.|Seed and Co.}

On paper, it owns most of the shares traded in America.
> see: one line of the ledger glows and grows until it takes most of the page: Cede & Co.
> source: S2, S4

## paper {tail: 0.4}
It exists because in 1968, the stock market nearly drowned. [pause 0.25] Not in debt. In paper.
> see: a photograph of a Wall Street back office of the period, then certificates fall and pile past the desks.
> source: S3

## token {tail: 0.9}
And in October, Wall Street began moving those same shares onto a blockchain.

So here's the question. [pause 0.3] When you buy the token, [pause 0.2] whose name goes on the list?
> see: a certificate folds into a token that drops onto the ledger's empty line and does not stick. Title card under two seconds.
> source: S4

## promise {lead: 0.3, tail: 0.5}
In the next few minutes, you'll meet the company whose name is on your shares. You'll read the one sentence that decides whether that's fine, or a disaster. And you'll open four boxes with the same famous name on the lid, and the same price on the tag. [pause 0.3] They are four very different things.
> see: the ledger closes. A single typed sentence, blurred. Then four identical boxes on a table, same label, same price tag.
> sound: music settles into the bed.

## lists {lead: 0.4, tail: 0.6}
Start with what you've got today. You tap buy, and your broker writes a line on its own list. You: one share. That's what your app is. It's a window onto your broker's list.

Your broker doesn't have the share either. It has a line on a bigger list, kept by a company in New York with a very big vault, the Depository Trust Company.

And that company has a line on the biggest list of all. Apple's own. It just uses a pen name. [pause 0.3] {Cede & Co.|Seed and Co.}

So it's three lists, and you're on the last one. Apple says so itself. It doesn't keep records of shares you bought through a broker.
> see: the master picture is born. Three ledgers stacked like steps: Apple's register at the top, the vault's book in the middle, your broker's list at the bottom, you at the foot. A thread runs from your name up to the top line. The real Apple page appears with the line "does not maintain records of shares bought and sold through brokerage accounts" marked.
> source: S2, S4

## wednesday {lead: 0.3, tail: 0.5}
It sounds like a trick. It was a rescue.

A share used to be a piece of paper with your name on it. Sell it, and somebody had to carry that paper across Wall Street and get a new name written on it. By 1968, there was so much trading that the offices were buried in it. So from June to December, the New York Stock Exchange shut its doors every Wednesday, just to catch up on the filing.

Then somebody had a better idea. Put all the paper in one vault, and never move it again. Leave it all under one name. When a share is sold, only the lists change.
> see: messengers with bags cross a street plan, more and more, until they jam. A calendar of 1968 where every Wednesday from June drops out. Then the vault: all paper slides in, the door shuts, the messengers stop, and only small lines on the lists keep swapping.
> sound: footsteps multiply, then stop dead at the vault door.
> source: S3, S4

## works {tail: 0.6}
And it works. That vault now looks after more than a hundred and fourteen trillion dollars. Your dividends turn up. You can sell in a second. For fifty years, almost nobody has needed to know that name.
> see: the three-step picture runs like clockwork: a dividend coin comes down the steps, a sale goes up, all smooth. The number 114,000,000,000,000 rolls out full length and only just fits.
> source: S4

## seams {lead: 0.3, tail: 0.7}
Mostly. Once in a while, you can see the seams.

In 2013, a food company called Dole was bought out. After a lawsuit, the ordinary shareholders on the last day were owed a bit more money. All they had to do was send in proof.

[pause 0.3] There were thirty-seven million shares. The proof added up to forty-nine million.

And nobody had to be lying. Shares had been sold, and lent out, faster than the lists could follow. So two people could each hold a good receipt for the same share.

A judge went through all of it. And then the judge wrote this. [pause 0.4] It is impossible to determine who owned the shares.
> see: the clockwork of the three lists jams. Two stacks grow side by side: shares that existed 36,793,758, shares claimed 49,164,415, the extra stack in red. Then two receipts slide over the same certificate. Then the real page of the court's opinion, the line marked: "it is impossible to determine who owned the shares as of closing".
> sound: a gear slips. Nothing under the quote.
> source: S14

## queue {lead: 0.5, tail: 0.6}
So does it ever matter whose name is on the list?

Ask ten and a half thousand people in Australia. They used an app that put their spare change into crypto and precious metals. On the eleventh of December, the company behind it went into administration. And the administrators sent out a page with this sentence on it.

[[quote]] [pause 0.5] Customers are now unsecured creditors in relation to their investment.

[pause 0.5] In plain words, you don't have your coins. You have a place in a queue.

And it was in the terms all along. No legal title. No rights of ownership.
> see: music out. The real press release, dated, the sentence marked by a slow line. Then ten thousand five hundred and seventy-nine dots that had a coin each: the coins slide off into one pile, and the dots form a queue with other creditors in it. Then the real terms page with "You do not have any legal title to, rights of ownership or beneficial interest in the Assets" marked.
> sound: silence under the quote. A turnstile click for the queue.
> source: S5, S6

## sentence {lead: 0.4, tail: 0.8}
Now read the sentence behind an ordinary share account in America. The shares your broker holds for you are not the broker's property. And the people the broker owes money to can't touch them.

So if the broker goes bust, your shares aren't part of the wreck.

Look at the two of them side by side. The same kind of app. The same kind of number on the screen. [pause 0.4] And behind it, the opposite sentence.

So whose name is on the list was never the real question. [pause 0.3] The real question is what your line on the list is worth, on the worst day.
> see: split screen, two identical phones. Behind each, a sheet of paper slides out: left the Australian terms, right the US code, section 8-503, the words "are not property of" and "not subject to claims of creditors" marked. The phones fade, the two sentences stay. Small note: US law, with exceptions. Other countries have their own version.
> sound: two pages, one after the other. A beat of nothing on "the opposite sentence".
> source: S6, S7

## october {lead: 0.4, tail: 0.6}
Which brings us back to October. The company with the vault switched on a new service. It can take a line on its list, and turn it into a token.

And what's a token? [pause 0.3] It's a line on a list. The difference is who keeps the list. One company used to keep it. Now many computers hold the same copy, and they all have to agree before a line can change.

That's why a token can move at three in the morning, on a Sunday. What it can't do is tell you what's behind the line. [pause 0.3] For that, you have to open the box.
> see: the middle ledger lifts off the steps and splits into eight identical copies in a ring. One line changes, a tick runs round the ring, all eight change. A clock at 03:00, Sunday. Then the token flips over, and its back is blank.
> source: S4

## one {lead: 0.4, tail: 0.5}
Box one. It's a real share, in token form, with your own name on the company's register. In December, American regulators told a big record keeper that they wouldn't stand in its way. It's due to start in early 2027.

Who can let you down? Only the company on the lid.
> see: the lid lifts: a certificate, and a line on the top ledger with YOU on it. A card is filed beside the box: who can let you down: 1.
> source: S8

## two {tail: 0.5}
Box two. It's a claim on a share that somebody else holds. You get the dividends, and you get the votes. That's what the vault's own tokens are, and it's very close to what's in your app today.

Who can let you down? The company, and the chain of firms in between.
> see: the lid lifts: a thread goes up through the three steps to the share. Card: 2, with the small chain drawn.
> source: S4

## three {tail: 0.5}
Box three. It's a separate product, with a share somewhere behind it. Europe's markets regulator looked at these in September. When the token moves, it said, the legal title does not.

Who can let you down? The company, the firm that holds the share, and now the firm that made the token.
> see: the lid lifts: an IOU signed by "the issuer", and far behind it, in another room, a share. The real ESMA line marked: "token transfers do not convey legal title". Card: 3.
> source: S9

## four {tail: 0.7}
And box four. [pause 0.5] There's no share in it. It's a bet on the price. When the share goes up, you win. When it goes down, you lose. Nobody, anywhere, has to own one.

Who can let you down? The place that takes the bet. And your own nerve.
> see: the lid lifts: empty, a betting slip at the bottom with an up arrow and a down arrow. Card. Then the four open boxes in a row, same lid, same price, four different insides.
> sound: hollow box.

## door {lead: 0.4, tail: 0.9}
Now let's say you want to sell. Many of these tokens trade in what's called a pool. It's a pot with tokens on one side, and dollars on the other. At the end of August, somebody measured thousands of them. The typical one held ninety-two dollars. [pause 0.3] Not ninety-two million. Ninety-two dollars.

[[start]] So let's do the sum. Forty-six dollars of tokens, forty-six dollars of cash. The rule of a simple pool is that the two sides, multiplied, must stay the same.

[[in]] You turn up with a hundred dollars of tokens. That side goes from forty-six to a hundred and forty-six.

[[out]] So the cash has to shrink to fourteen dollars fifty. [pause 0.3] You walk away with thirty-one fifty.

The screen still says a hundred. [pause 0.4] The price was right. There was just nobody there.
> see: almost empty frame. A tank with two halves, 46 and 46. The sum is set line by line: 46 x 46 = 2,116. 2,116 / 146 = 14.49. 46 - 14.49 = 31.51. The total stands alone. Small note: simplest formula, no fee. The largest pools are far deeper: 78 of 5,484 held 81% of the money.
> sound: no music. One tick a line.
> source: S10, C1

## no {lead: 0.4, tail: 0.6}
In November, a new market for stock tokens opened in New York, and any company could write in and refuse. [pause 0.3] Sixty-seven did. Apple. Nvidia. Microsoft. Amazon. Tesla. Even JPMorgan, a bank that moves dollars around as tokens itself.

Apple hasn't said why in public. But Reuters asked around, and one of the worries was this. Companies want to be able to see who owns their shares.

[pause 0.4] Look at the list again. [pause 0.3] Apple can't see you now.

So I don't think this is a fight about technology. It's a fight about who gets to keep the list.
> see: sixty-seven envelopes drop on a desk, the named ones face up. Then back to the master picture: from the top step, Apple's view down is a wall that says Cede & Co. Label on the last line: our reading.
> sound: envelopes, uneven. Nothing on "can't see you now".
> source: S11, S12, S1

## fair {lead: 0.3, tail: 0.6}
None of this makes tokens a con. A share that can move on a Sunday can back a loan on a Sunday, and people who run big money care about that.

And box one is the odd one out. For fifty years, everything has sat under one name. The newest technology on Wall Street might be what puts yours back.
> see: the token crosses a weekend calendar while the exchange's shutters are down. Then box one opens again, and the thread from YOU goes straight to the top ledger, past the two steps.
> sound: warm bed returns, low.
> source: S4, S8

## words {lead: 0.3, tail: 0.6}
So before you buy anything called a token, open the terms, and search for four words.

[[one]] Title. Do you get it? [[two]] Vote. Can you? [[three]] Issuer. Who made this thing, and is it the company on the lid? [[four]] And insolvent. What happens to you on the worst day?

It takes about two minutes. In that Australian app, the fourth word was right there, under risks.
> see: a find box over a long terms page. Each word typed, the page jumps, the hit lights up. The four words stay as a list you could screenshot. Label: sample terms, then the real page for the last one.
> sound: soft typing, one tick a word.
> source: S6

## whole {lead: 0.3, tail: 0.5}
So who owns your Apple share? [pause 0.3] You do. Through three lists, and one good sentence. A token is just one more list. Always read the sentence.
> see: the finished master picture, slowly pulled out: three steps, the ring of copies, the four boxes, the two sentences.

## last {lead: 0.4, tail: 2.0}
And if you want your own name at the top, you can ask your broker. It's called direct registration. Some brokers charge for it, and some won't do it.

[pause 0.5] Then it's twenty-one thousand, [pause 0.15] four hundred, [pause 0.15] and fifty-nine.
> see: the ledger from the opening. Your card slides along the edge once more. This time a line is ruled for it, and it fits. The counter turns from 21,458 to 21,459.
> sound: pen on paper. One turn of the counter. Out.
> source: S1, S13
