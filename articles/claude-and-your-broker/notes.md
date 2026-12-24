# Notes: Connecting Claude to Interactive Brokers, and where to stop

A working file, not for readers. Every page named here was opened on 23 December 2026. S-numbers are the sources in `article.md`.

## (a) The pictures in the body

All four: tall, 2000 x 2500, smallest text 80 px, headline at the top, source line at the bottom. One strong colour for the thing that matters, grey for the rest. No logos.

### fig-doors

- **It must say:** the difference between the doors is who presses the button.
- **Headline:** Only one of these doors asks you first
- **Drawing:** two front doors side by side. The left one is held by a security chain, the right one stands wide open. Under them, six rows. The first row is the largest.

| Row | Left: Review and approve | Right: Autonomous |
| --- | --- | --- |
| Who presses the button | You | The AI |
| What it can read | The account that you choose | Only the pot |
| What it can trade | Nothing, until you submit a draft | Shares and options, with the cash in the pot |
| How you get in | From Claude's marketplace | Ten trades over two weeks, or a 12-question quiz |
| What runs out after 7 days | A draft that you ignore | The link, unless you renew it |
| Can it withdraw your money? | No | No |

- **Source line:** Interactive Brokers' own pages, 23 December 2026
- **Facts from:** S3, except the quiz (S10) and the marketplace (S1).
- The row about 7 days is not in the text any more, so the picture has to carry it. It is only fair to the broker: the second link does not run for ever.

### fig-ladder

- **It must say:** the worst case grows with every rung, and the last step is the big one.
- **Headline:** Every rung has a worst case
- **Drawing:** one ladder. Left of each rung, its name and what Claude does. Right of it, the worst case. A rope is tied across between rungs 4 and 5. A bracket holds rungs 1 and 2.

| Rung | Name | What happens | The worst case |
| --- | --- | --- | --- |
| 5 (top) | Trade | Claude presses the button | The whole pot is gone |
| 4 | Draft | Claude fills in the slip | You approve one without reading it |
| 3 | Notes | Claude keeps alerts and lists | Your old watchlist is gone |
| 2 | Read | Claude looks things up | You believe a wrong number |
| 1 (bottom) | Paste | You copy a list into a chat | You paste your account number too |

- **On the rope:** We would stop here
- **On the bracket:** High enough for most people, we think
- **Source line:** Our own ladder. Top rung: the broker's terms, 25 September 2026
- **Facts from:** rung 5 is the key warning in S9. Rung 3: the tool `edit_watchlist` replaces the whole list, by its own description. The other three are ours.

### fig-inside

- **It must say:** you own more of one company than the screen shows, because it is inside your funds as well.
- **Headline:** The screen says 12%. You own 15.8%
- **Label, always visible:** A made-up portfolio of 50,000 dollars
- **Drawing:** two columns of the same height, drawn to scale. Left, "What the screen shows": seven blocks, only Company N in colour. Right, "What you own": the same blocks, and now a slice of the world fund and a slice of the technology fund have the colour of Company N.

| Holding | Dollars | Share | In Company N |
| --- | --- | --- | --- |
| World fund | 20,000 | 40% | 1,000 (5% of it) |
| US technology fund | 9,000 | 18% | 900 (10% of it) |
| Company N, a chip maker | 6,000 | 12% | 6,000 |
| A Singapore bank | 5,000 | 10% | 0 |
| Asia fund | 4,000 | 8% | 0 |
| Short bonds | 3,500 | 7% | 0 |
| Cash | 2,500 | 5% | 0 |
| Total | 50,000 | 100% | 7,900, or 15.8% |

- **The sum, large:** 6,000 + 1,000 + 900 = 7,900
- **Small line:** A fall of a fifth costs 1,580 dollars. The screen suggests 1,200.
- **Check:** 7,900 / 50,000 = 0.158. A fifth of 7,900 is 1,580, and a fifth of 6,000 is 1,200. It is the invented portfolio of our films (fact pack 12, section 15). Keep the names.

### fig-missing

- **It must say:** the same AI, with the same list, sees the gap when you ask what looks odd.
- **Headline:** Just ask, and 5 in 60 see the gap. Ask what looks odd, and 44 do
- **Drawing:** two blocks of 60 dots, one above the other. Each block has three rows of 20, one for each size of model. A filled dot is an answer that pointed at the missing number.

| | Smallest (Haiku) | Middle (Sonnet) | Biggest (Opus) | Together |
| --- | --- | --- | --- | --- |
| We just asked | 0 of 20 | 5 of 20 | 0 of 20 | 5 of 60 |
| We added four lines | 4 of 20 | 20 of 20 | 20 of 20 | 44 of 60 |

- **Small line:** 359 of the 360 sums were right.
- **Source line:** Our test, 23 December 2026. One invented list, pasted in as text, 120 times. Marked by another Claude
- **Facts from:** `lab/portfolio-check/RESULTS.md`. The split by model is not in the article, so the picture adds something. Do not turn it into "AI finds 73% of errors": it was one gap in one tidy list.

## (b) Three covers, 5:2, 3000 x 1200, no words

1. **cover-chain** (first choice). A front door, open a hand's width, held by its security chain. Light behind it. The chain is the brightest thing in the picture. It says: open, but only this far.
2. **cover-pen.** The pen on a ball chain from a bank counter, in its holder, the chain curling across the empty counter. It says: the signature stays with a person.
3. **cover-ladder.** A plain wooden ladder against a wall, with a rope tied across just below the top rung. It says: high enough.

Keep the object in the middle 80% of the width. No robots, coins or price charts.

## (c) What James must check or decide

**To check, about half an hour**

1. **The agreement behind the first door.** The broker calls it "Connecting Your IBKR Account to an AI Service". It appears when you connect. It is not on the broker's public lists of agreements and disclosures, and both "See Terms" links on the product page (S10) lead to the page for the second door. See that nothing in it contradicts the article. Step 4 says that we did not find it online. If you can link to it, do.
2. **The weekly check has not met a live link.** Run it by hand, press Revoke at the broker, and run it again. We expect CHECK FAILED. If you get anything else, that section has to change before this goes out. The article now asks the reader to do the same test, and says that we have not.
3. **A practice account.** The article says that it works, on the broker's word (S3). An older reply from its staff, in research file 02, said that a link to a practice account alone was not possible. Try it when you do point 2.
4. **The Permissions tab.** Are the 13 names shown as we wrote them? Is "Blocked" there on your plan? If a whole group can be blocked at once, the copy block gets shorter.
5. **Two things that Claude's documentation says and we have not watched:** a blocked tool stays blocked in a scheduled run, and a task made in a chat keeps the other connectors off.
6. **The 49 tools** (36 read, 12 change something, 1 sends feedback) are our count of the names and descriptions that Claude was given on 23 December 2026. We called none of them. It is the count behind the first door: the description of `get_flow_type` names seven order tools that only the second door has. Count again on the day.

**To decide**

7. **The paragraph on Claude's own terms.** The first draft quoted half of the clause, and said that it fitted pressing the button yourself. The clause also covers advice, so that was too kind to the first door. Now both halves are there, with the reason that the terms give, and with the fact that Claude's maker lists the link. We say that we cannot tell how the two fit together. If that is not enough for you, ask a lawyer, or cut the paragraph. It is the one most likely to draw a reply.
8. **An interest to declare?** If you have an account with this broker, or any other tie, say so in "What we have not tested". The article is silent on it. If your job has rules about writing on brokers or about your own trading, check those first.
9. **A line of your own.** We invented none. The best place is under "The broker can insist on your thumb": which rung you use, and since when.
10. **Title and cover.** The title names the broker again, because the guide works for this broker only. It has nine words.
11. **No real account in any picture or clip.** Use the invented portfolio.

**The quotations, for a quick check**

| Words | Page | Where on it |
| --- | --- | --- |
| Claude never submits orders directly to the market. | S1 | The description, above the list of tools |
| AI can place orders for you without requiring confirmation. | S2 | First item. The sentence begins "Interactive Brokers now offers Autonomous Trading where" |
| An instruction is not an order. | S3 | What is an "instruction"? |
| does not control what an AI platform does with data once it is delivered | S3 | Does the AI platform store my data? |
| no limit applies | S3 | What controls can I set myself? |
| You could lose all the money and assets you make available for AI trading. | S9 | Key warning, near the top |
| IBKR will not warn you if something looks risky or unintended, or if there are losses in the AI Partition. | S9 | 5.6 |
| to buy or sell securities or to provide or receive advice about securities | S15 | Section 3, last item in the list. The clause goes on: "commodities, derivatives, or other financial products or services, as Anthropic is not a broker-dealer or a registered investment adviser" |

**Left out on purpose**

- The product page (S10) says that if you link an AI, "including browser-based and similar agents", you give it "full control of your account, without any controls or limits". The same page describes the limits of both doors. On its own, that sentence would mislead.
- The numbers behind "the only advice that went with better returns was to hold" (S12, over the next month): following any advice, 0.109 percentage points better. Following "hold", 0.175 better. Following "buy", 0.159 worse. "Sell" showed nothing clear. The funds that it recommended did no better than others.
- Joint, retirement and IBKR Lite accounts cannot use the second door (S3, S10). The text says only "a cash account in one person's name".
- Raw data from the link is not used for training, unless it is copied into the chat (S6). The rest of the chat may be, if you allow it.
- "Do not search the web" in the weekly check is only a request. In the new Claude there is no switch for web search (https://support.claude.com/en/articles/10684626-enable-and-use-web-search). A sharp reader may say so. The answer is the lock on the thirteen tools.
- The broker contradicts itself on whether you may trade in the pot next to the AI (S3 says both, S9 says no).
- A newspaper test in which four Claude agents traded 1,000 dollars each. We could read only a second-hand report.
- In Claude's own Personal Finance feature, scheduled tasks cannot use linked accounts at all (S7). It is another product, but a sharp reader may bring it up. The calendar reminder in the article is the answer.
- The order limit also stops large closing orders: "A closing order larger than your limit is also rejected" (S3). It would make a good reply under the article.

## (d) What goes stale, and where to look again

Look at the first five on the day of posting, and at all of it once a month. If the first quotation disappears from the marketplace page, the opening has to be rewritten.

| What | Where |
| --- | --- |
| "Claude never submits orders directly to the market", and the list of ten tools | S1 |
| The number and names of the tools | The broker's release notes (S2 is version 1.2.1), or ask Claude to use the tool `whats_new` |
| Ten trades or 12 questions, a quarter a month, 100,000, 1,000, seven days, three optional limits, practice accounts | S3 and S10 |
| India, Japan, the British company, the four companies for the second door, the kinds of account | S10, at the bottom, and S3 |
| The terms of the second door | S9, form 4923, dated 25 September 2026 |
| Menu names | S4 (computer, 13 November) and S17 (iPhone, 2 December). Client Portal has its own guide: https://www.ibkrguides.com/clientportal/gen-ai-instructions.htm |
| Claude's price, "Blocked", and what a scheduled task may do | S5, S8 and S7 |
| Claude's terms, its rules on training, and the name of the switch ("Help Improve our AI models" on the screen, "Model Improvement" in the help pages) | S15 and S6 |
| The study of 400,000 investors: is it published yet, and did the numbers change? | S12, a working paper from August 2026 |

The broker's short address for S3 (it ends in `faq?id=1437187133`) gives an empty page to a simple reader. The long one, in S3, works.
