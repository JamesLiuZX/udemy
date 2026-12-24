# Practice files, sheets and answers

For the course "Digital Money and Tokenisation, Without the Hype" (`course.yaml` in this folder).
This file describes every file that the course promises, exactly enough for somebody else to build it.
Built so far, by `artifacts/src/build.py`: the read-me, the two papers of section 1 with their answer sheet, the blank five-answer sheet and the one for a real euro token. That is all that lectures 1.1 and 1.2 hand out. The files of sections 2 to 9 are still only described here.

- **Part A** The Pellworth folder: the made-up papers, section by section, each with its answer sheet
- **Part B** The sheets and calculators that the learner keeps
- **Part C** The quizzes: 32 questions
- **Part D** Assignments, role plays and labs
- **Part E** Every sum in one table, and the tests before release

## Rules for whoever builds this

1. **Who made it up.** Every paper in part A was made up by the studio for this course in December 2026, with the help of Claude. The people, the firms, the products and the Marram Islands do not exist. The few files in part B with real facts say so, and name the source by its code in `course.yaml`.
2. **The foot of every made-up page:** "Made up for teaching. No real firm, person or product."
3. **Word for word.** Text in a grey box goes into the file as it stands. The lectures quote it, and the search words must land where the answer sheets say.
4. **Real text, never a picture of text.** Control and F has to work in every PDF. No text box may cut a sentence in two. Keep each numbered line on the page where it stands here.
5. **Page numbers are printed**, "Page 2 of 4". All answers go by them.
6. A4, one plain typeface, 11 points or larger. A made-up firm gets a name in type, never a logo.
7. British spelling. No long dashes. Dollars are US dollars.
8. **The week.** All of it leads up to Thursday 14 January 2027, ten o'clock, at Pellworth Coffee.
9. **Names.** "Dunlin Money" and "Dunlin Dollar" were searched once, on 23 December 2026, with no match. All other names still have to be checked against company registers before release. If one belongs to a real firm, change it everywhere: here, in `course.yaml` and in the scripts.

## Where each file is used

| Lecture | Practice files | Sheets from part B |
| --- | --- | --- |
| 1.1, 1.2 | `1-dunlin-dollar-press-release.pdf`, `1-dunlin-dollar-terms.pdf` | `five-answer-sheet-blank.docx`, `five-answer-sheet-real-token.pdf` |
| 1.3, 1.4 | `0-read-me-first.txt` | `real-papers-list.pdf` |
| 2.1 to 2.5 (2.2 needs a pencil and a sheet of paper) | `2-five-dollars.pdf`, `2-wigeon-token-questions.pdf`, `2-shared-list.xlsx` | `money-map.docx` |
| 3.1, 3.3 to 3.6 | `3-dunlin-reserve-report.pdf`, `3-four-letters.pdf`, `3-message-from-samir.txt`. For 3.5: `1-dunlin-dollar-terms.pdf`, `6-moorhen-cash-fund.pdf` | `reserve-sheet.docx`, `calculators.xlsx` |
| 4.1, 4.3, 4.4, 4.6, 4.7 | `4-four-ways-out.pdf`, `4-message-from-beatriz.txt`, `1-dunlin-dollar-terms.pdf` | `exit-page.docx`, `calculators.xlsx` |
| 5.1 to 5.4 | `5-three-headlines.pdf`, `5-slide-to-fix.pptx` | `number-check.pdf` |
| 6.1 to 6.3, 6.5, 6.6 | `6-moorhen-cash-fund.pdf`, `6-whimbrel-gold-terms.pdf`, `6-moorhen-prospectus.pdf`, `6-moorhen-prospectus-short.pdf`, `6-prompt-long-paper.txt`, `6-turnstone-house-brochure.pdf`, `6-turnstone-house-land-register.pdf` | `five-answer-sheet-blank.docx`, `money-map.docx` |
| 7.1 to 7.6 | `7-five-tiles.pdf`, `7-five-papers.pdf`, `7-message-share-plan.txt` | `words-to-type.pdf`, `calculators.xlsx` |
| 8.2, 8.3, 8.5 | `8-six-trades.pdf`, `8-project-estuary.pdf`. For 8.3: `2-wigeon-token-questions.pdf`, `1-dunlin-dollar-terms.pdf` | `do-we-need-a-token.docx`, `calculators.xlsx` |
| 9.1 to 9.5 | `9-twelve-cards.pdf`, `9-three-names.txt`, `9-redshank-press-release.pdf`, `9-redshank-terms.pdf`, `9-redshank-notice.pdf` | `calendar-of-dates.pdf`, `thursday-page.docx` |

Answers come in one file for each section, in the sub-folder `answers/`: `1-answers.pdf` to `9-answers.pdf`. The first line of each says: "Do the task first. This will still be here."

---

# Part A. The Pellworth folder (`pellworth-folder.zip`)

## Section 1

### 0-read-me-first.txt

```text
THE PELLWORTH FOLDER

Everything in this folder is made up: the people, the firms, the products and the Marram Islands. There is no such country.
If a name sounds like a real one, that is an accident.

You work in the finance team of Pellworth Coffee. The company buys coffee in dollars and sells it in pounds.
It has 140 people and belongs to Saltmarsh Foods plc, a listed food group.

Every Thursday at ten there is a meeting. The next one is on 14 January 2027.
  Orla      finance director. Runs the meeting. Wants one page.
  Samir     treasurer. Asks what happens on the bad day.
  Tomasz    IT. Has tried it with play money.
  Nneka     legal. Reads the last page first.
  Piet      operations. Likes a good headline.
  Hedda     people team. Has three questions from the staff.
  Beatriz   sells us coffee, from Brazil.

How it works
  The number at the front of a file is the section of the course.
  Do the task first. Then open the folder called answers.
  You can search every paper: Control and F, or Command and F on a Mac.
  "Not stated" is a full answer.

Is your own meeting tomorrow?
  Take the short road: lectures 1.1, 1.2, 9.4 and 9.5. That is 27 minutes.

If it isn't, find your question first
  "Is it money, or somebody's promise?"            2.1
  "Is it the same as the digital euro?"            2.3
  "Is it really backed?"                           3.1, 3.3
  "Who gets the interest?"                         3.4, 3.5
  "How do we get our money back, and when?"        4.1, 4.3
  "What does it cost to pay somebody with it?"     4.4
  "Can somebody stop it?"                          4.6
  "Isn't it bigger than the card networks?"        5.1
  "What does the token add to a fund?"             6.2
  "Is a share token a share?"                      7.1, 7.2
  "Doesn't instant settlement save us money?"      8.2
  "Our bank has one too. Is that the same?"        8.3
  "Do we need a token for this?"                   8.5
  "But it's regulated, isn't it?"                  9.2
  The question that somebody will ask me: ______________________   Lecture: ____
```

The last line is the task of lecture 1.3. It has no answer sheet, because the question is the learner's own.

### 1-dunlin-dollar-press-release.pdf

One page. A clean, confident page with plenty of white. Used in 1.1 (your turn), 1.2, 5.4 and the graded lab L1.

```text
PRESS RELEASE
Dunlin Money brings the dollar into the weekend
Marram Islands, 1 December 2026

Dunlin Money today opens the Dunlin Dollar (DUND) to business customers in forty countries. One Dunlin Dollar is always worth one US dollar.

"Companies want money that does not go home on Friday," said the chief executive. "With the Dunlin Dollar, your money is fully protected."

The Dunlin Dollar at a glance
- Your money is fully protected
- Backed one to one by cash and cash equivalents
- Redeem at any time
- Issued by a fully regulated company
- Earn up to 4 percent a year with our partners

The Dunlin Dollar moves day and night, in seconds, for less than one cent. An independent firm looks at the reserve every quarter.

About us: Dunlin Money Ltd is the home of the Dunlin Dollar. More than 3,000 firms have joined our waiting list.
```

Planted: five claims, and none of them survives the terms. A waiting list is not a list of customers.

### 1-dunlin-dollar-terms.pdf

Four pages. Dense, small headings, no pictures. Used in 1.1, 1.2, 2.3, 2.5, 3.5, 4.6, 4.7 and 8.3.

```text
[page 1]
TERMS OF THE DUNLIN DOLLAR
Version 7, 3 November 2026
1. What a Dunlin Dollar is
1.1 A Dunlin Dollar is a digital token issued by Dunlin Money Ltd ("we"), a company in the Marram Islands, company number MI 20417.
1.2 Each Dunlin Dollar is an unsecured claim against Dunlin Money Ltd. It is not a deposit, and it gives you no right to any asset in the Reserve.
1.3 We are registered as a company in the Marram Islands. We hold no licence as a bank, as an issuer of electronic money or as an investment firm in any country.
1.4 Transfers are recorded on two public networks that we do not run. If our own records and a network differ, our own records decide.
1.5 A Dunlin Dollar gives you no vote, no share in our profit and no interest.

[page 2]
2. Getting Dunlin Dollars, and handing them back
2.1 We issue Dunlin Dollars only to a Verified Business Customer. That is a company that has passed our checks. The checks usually take 10 to 20 Business Days. We may refuse a company without giving a reason.
2.2 A Verified Business Customer may redeem Dunlin Dollars at par, in amounts of 100,000 or more, on a Business Day.
2.3 The fee for redemption is 0.10 percent of the amount, and not less than 250 dollars.
2.4 We aim to pay within three Business Days after we have accepted a request.
2.5 Everyone else may sell Dunlin Dollars to a third party, at the price that the third party offers. We are not part of that sale.

[page 3]
3. What we may do
3.1 We may suspend redemption, in whole or in part, for as long as we consider necessary.
3.2 We may freeze or cancel Dunlin Dollars at any address, if we believe that the law or our own interest requires it.
3.3 We may change these Terms by publishing a new version on our website. It applies from the moment of publication.
3.4 We may keep the Reserve in cash, in short-term government debt, in loans and in other assets that we consider suitable.
3.5 We have no duty to replace Dunlin Dollars that were sent to a wrong address.

[page 4]
4. If something goes wrong
4.1 If Dunlin Money Ltd is wound up, holders rank as unsecured creditors, together with everybody else to whom we owe money.
4.2 No deposit insurance or compensation scheme covers Dunlin Dollars.
4.3 The Reserve belongs to Dunlin Money Ltd. So does all income from the Reserve.
4.4 Rewards offered by partners are offers of the partners. They are not part of these Terms.
4.5 The law of the Marram Islands applies. Its courts decide.
```

Search words and where they land (the builder tests each one): "fully protected" 0; "claim" 1 (page 1); "licence" 1 (page 1); "suspen" 1 (page 3); "freeze" 1 (page 3); "unsecured" 2 (pages 1 and 4); "insurance" 1 (page 4); "compensation" 1 (page 4).

### Answer sheet 1 (`answers/1-answers.pdf`)

**What the press release says, and what stands in its place**

| The press release | The terms | Page |
| --- | --- | --- |
| "Your money is fully protected" | "No deposit insurance or compensation scheme covers Dunlin Dollars." | 4 |
| "Backed one to one by cash and cash equivalents" | The Reserve may also hold "loans" and "other assets that we consider suitable" | 3 |
| "Redeem at any time" | Verified businesses only, "in amounts of 100,000 or more, on a Business Day" | 2 |
| "Issued by a fully regulated company" | "We are registered as a company", and "hold no licence ... in any country" | 1 |
| "Earn up to 4 percent a year with our partners" | "They are not part of these Terms." The coin itself gives "no interest" | 4 and 1 |

**The sheet**

| Question | Answer | Page |
| --- | --- | --- |
| 1. What do I own? | "an unsecured claim against Dunlin Money Ltd. It is not a deposit, and it gives you no right to any asset in the Reserve" | 1 |
| 2. Who owes me? | Dunlin Money Ltd, Marram Islands, MI 20417. No licence in any country | 1 |
| 3. How do I get my money out? | A verified business, from 100,000, on a Business Day. Fee 0.10 percent, at least 250 dollars. "We aim to pay within three Business Days". Everybody else: a third party, at its price | 2 |
| 4. Who can stop it? | The company, "for as long as we consider necessary". It may also freeze, cancel, and change the terms | 3 |
| 5. What if the company fails? | "holders rank as unsecured creditors". No scheme. The Reserve belongs to the company | 4 |
| Foot | Paper: version 7, 3 November 2026. Newest notice: none in the folder. Interest: the company keeps it (page 4) | |

**Common slip:** line 3 copied from the press release. **What the learner makes:** the second five-answer sheet of the course.

## Section 2

### 2-five-dollars.pdf

Five pages. Each page is one phone screen, drawn plainly, with the same large 100.00 in the same place. Only the small print differs, and it is not small: 14 points.

```text
[page 1]
WIGEON BANK. Current account. 100.00
Money in this account is a deposit with Wigeon Bank. The Marram Islands Deposit Guarantee covers deposits up to 50,000 dollars for each customer.

[page 2]
PLOVER PAY. Your balance. 100.00
Plover Pay is not a bank. Your balance is electronic money, issued by Plover Pay Ltd. We keep the same amount apart, in an account at Wigeon Bank. The Deposit Guarantee does not cover your balance.

[page 3]
WALLET. Dunlin Dollar (DUND). 100.00
Each Dunlin Dollar is an unsecured claim against Dunlin Money Ltd. It is not a deposit.

[page 4]
WALLET. Wigeon Token (WIG). 100.00
A Wigeon Token is a deposit with Wigeon Bank, written on a list that the bank runs. Only customers of Wigeon Bank can have it.

[page 5]
MOORHEN CASH FUND. 100 units at 1.00. 100.00
You own units in a fund. The fund holds short government bills. The price of a unit is worked out once a day. It is usually 1.00, and it can be less. Nobody promises you a fixed amount.
```

### 2-wigeon-token-questions.pdf

Two pages. A bank's own list of questions and answers, polite and grey. Used in 2.3, 2.5, 8.3 and role play RP3.

```text
[page 1]
WIGEON BANK
The Wigeon Token: ten questions. Version 3, 1 October 2026
1. What is it? It is a deposit with Wigeon Bank, written on a list that the bank runs.
2. Who can have it? Customers of Wigeon Bank. You cannot send it to anybody else.
3. Is it covered? Yes. The Marram Islands Deposit Guarantee counts it together with your other deposits at Wigeon Bank, up to 50,000 dollars in all.
4. Who owes me the money? Wigeon Bank.
5. What stands behind it? The same as behind every deposit: the loans, the bonds and the cash of the bank.

[page 2]
6. Does it earn interest? Yes, at the rate of your current account. On 1 October 2026 that was 1.20 percent a year. It can change on any day.
7. When can I send it? At any hour, on any day, to another customer of Wigeon Bank.
8. When can I turn it back into money in my account? At any hour, up to 1 million dollars a day.
9. Which record counts? The bank's own books. If the token list says something else, the books decide.
10. Can you stop a payment? Yes, as we can with any account: when a court or the law asks for it, or when we suspect fraud.
```

### 2-shared-list.xlsx

Made up as "Tomasz's pilot": two weeks in November 2026 with play money. The tokens are worth nothing. Two tabs.

**Tab 1, "List".** Text cells for the addresses, in a typeface that shows B and 8 clearly. No names, and a note on top: "Test tokens. Worth nothing."

```text
line | day         | time  | from      | to        | tokens
1    | 2 Nov 2026  | 09:00 | NEW       | P7K4-C9M2 | 120000
2    | 3 Nov 2026  | 10:12 | P7K4-C9M2 | S3T8-HBQ6 | 18000
3    | 3 Nov 2026  | 15:40 | P7K4-C9M2 | W2R5-N7D3 | 7400
4    | 4 Nov 2026  | 08:05 | S3T8-HBQ6 | X9F1-K4L7 | 18000
5    | 6 Nov 2026  | 17:58 | P7K4-C9M2 | S3T8-H8Q6 | 12500
6    | 9 Nov 2026  | 09:31 | P7K4-C9M2 | S3T8-HBQ6 | 12500
7    | 10 Nov 2026 | 11:00 | X9F1-K4L7 | P7K4-C9M2 | 3000
8    | 10 Nov 2026 | 14:22 | W2R5-N7D3 | X9F1-K4L7 | 7400
9    | 12 Nov 2026 | 10:45 | P7K4-C9M2 | W2R5-N7D3 | 6100
10   | 13 Nov 2026 | 16:30 | S3T8-HBQ6 | X9F1-K4L7 | 12500
```

**Tab 2, "Names".** "Only we have this tab. The list itself has no names in it." P7K4-C9M2 Pellworth Coffee. S3T8-HBQ6 Cooperativa Serra Clara. W2R5-N7D3 the harbour warehouse. X9F1-K4L7 an exchange. NEW: tokens that were just made.

### Answer sheet 2 (`answers/2-answers.pdf`)

**2.1 Five dollars.** Page 1: Wigeon Bank owes it, "deposit". Page 2: Plover Pay Ltd, "electronic money", with the same amount kept apart. Page 3: Dunlin Money Ltd, "unsecured claim". Page 4: Wigeon Bank, "deposit". Page 5: nobody owes a fixed amount, "units in a fund". Pages 1 and 4 are the same promise in two shapes. Pages 3 and 4 look alike and are not.

**2.2 One dollar, four stops.** The learner draws two columns with a pencil. This is what stands in them.

| Stop | Who has the coin? | Who has the dollar? | Who earns on it? |
| --- | --- | --- | --- |
| 1. Paid in | The firm that sent the dollar to the issuer | The issuer. It lends it overnight, or puts it into short government bills | The issuer, and the firms that spread the coin |
| 2. Passed on | Somebody in Brazil | Still the issuer. The dollar has not moved | The same |
| 3. Handed back | On its way to the issuer | Still the issuer, until it pays | The same |
| 4. Gone | Nobody. The coin is destroyed | The firm that handed it back | Whoever has the dollar now |

With a real coin: in the fund that holds most of the reserve of USDC, 71 cents of every dollar were lent overnight on 22 December 2026, and 29 were in US Treasury bills [USDXX].

**2.3 One sentence.** Wigeon, page 1: "It is a deposit with Wigeon Bank". Dunlin, page 1: "It is not a deposit". And on the page of the European Central Bank: the digital euro "would be central bank money, issued and guaranteed by the Eurosystem" [ECB-FAQ]. In ten words: "Dunlin: a company. Wigeon: a bank. Digital euro: central banks." The third is not out yet, and it is planned without a blockchain.

**2.4 The list.**

| Address | Whose | Tokens at the end |
| --- | --- | --- |
| P7K4-C9M2 | Pellworth Coffee | 66,500 |
| S3T8-HBQ6 | Cooperativa Serra Clara | 0 |
| W2R5-N7D3 | the warehouse | 6,100 |
| X9F1-K4L7 | the exchange | 34,900 |
| S3T8-H8Q6 | nobody we know | 12,500 |
| All | | 120,000 |

Line 5, Friday, two minutes to six: an 8 where the address has a B. The list is right. It shows what was typed. Nobody on the list can take it back. In Dunlin's own terms the company may freeze or cancel (page 3, 3.2), and has "no duty to replace" (page 3, 3.5). It was play money, and that is what a test is for.

**2.5 The money map, filled in**

| Kind of money | Who owes it to me? | What stands behind it? | Who gets the interest? | How do I get out? | What if they fail? |
| --- | --- | --- | --- | --- | --- |
| Banknote (printed as the example) | The central bank that made it | Not stated on the note | There is none | Spend it | Not stated on the note |
| Digital euro (printed too; real, and dated 24 December 2026) | The central banks of the euro area [ECB-FAQ] | "issued and guaranteed by the Eurosystem" [ECB-FAQ] | Nobody: "no interest would be paid" [ECB-FAQ] | It is not out yet. A pilot is planned from the second half of 2027 [ECB-FAQ] | Not stated |
| Bank account, Wigeon | Wigeon Bank (five dollars, p. 1) | Loans, bonds and cash of the bank (questions, p. 1) | You get 1.20 percent (questions, p. 2) | Not stated | Guarantee up to 50,000 dollars (five dollars, p. 1) |
| E-money, Plover Pay | Plover Pay Ltd (five dollars, p. 2) | The same amount, kept apart at Wigeon Bank (p. 2) | Not stated | Not stated | No guarantee. The money kept apart (p. 2) |
| Stablecoin, Dunlin Dollar | Dunlin Money Ltd (terms, p. 1) | The Reserve, to which you have no right (terms, p. 1 and 3) | The company (terms, p. 4) | Its counter, from 100,000. All others: a third party (terms, p. 2) | Unsecured creditor, no scheme (terms, p. 4) |
| Deposit token, Wigeon Token | Wigeon Bank (questions, p. 1) | Loans, bonds and cash of the bank (questions, p. 1) | You get 1.20 percent (questions, p. 2) | Into your account, at any hour, up to 1 million a day (questions, p. 2) | Guarantee, together with your other deposits, up to 50,000 dollars (questions, p. 1) |
| Fund units, Moorhen | Nobody owes a fixed amount (five dollars, p. 5) | Short government bills (p. 5) | Not stated yet. See 3.5 | Not stated yet. See 3.5 | Not stated yet. See 6.2 |
| The same units as tokens | Empty until lecture 6.2 | | | | |

**Why Bitcoin is not on the map.** The second question has no answer there: nobody owes you anything. That is no verdict. It is another kind of thing, and this course leaves it out.

**Common slip:** a box filled from memory. Two of the papers do not say who gets the interest: Plover Pay's and, so far, Moorhen's.

## Section 3

### 3-dunlin-reserve-report.pdf

Two pages. The first is a proud page with one huge number. The second is grey. Used in 3.1, 3.6, 5.4 and the promo.

```text
[page 1]
DUNLIN DOLLAR
Report on the Reserve as at 30 September 2026
Published on 14 December 2026

Dunlin Dollars are 100.8 percent backed.

In millions of US dollars
Cash at Wigeon Bank                        96.0
Cash at two other banks                   104.0
Treasury bills, up to 90 days             148.9
Loan to Curlew Trading Ltd (note 3)        61.0
Total Reserve                             415.9
Dunlin Dollars in issue (note 2)          412.6
Cover                                     100.8 percent

[page 2]
Notes
1. All amounts are as at the end of the day on 30 September 2026.
2. This is the number of Dunlin Dollars on our first network. It does not include 22.4 million Dunlin Dollars that we issued on a second network in August 2026.
3. Curlew Trading Ltd belongs to the same group as Dunlin Money Ltd. The loan is paid back when Curlew Trading Ltd is able to do so.
4. The Treasury bills are in an account at a broker, in the name of Dunlin Money Ltd.

To the directors of Dunlin Money Ltd
We set this report in its present form. The figures were given to us by the company. We did not test them, and we give no opinion on them.
Godwit Advisers, adviser to the Dunlin group
11 December 2026
```

Planted: the total is wrong by 6.0. Note 2 leaves tokens out. Note 3 is a loan to a sister. The signature tests nothing. The figures were 75 days old on the day they came out.

### 3-four-letters.pdf

Four pages, one letter on each. Letter D is on heavy paper with a gold seal and four signatures, and it is the prettiest by far.

```text
[page 1]
LETTER A. Stint & Ruff, registered auditors. 20 March 2026
We have audited the accounts of Plover Pay Ltd for the year that ended on 31 December 2025. We tested the records, wrote to the banks and counted what could be counted. In our opinion the accounts give a true and fair view.

[page 2]
LETTER B. Stint & Ruff, registered auditors. 19 August 2026
The management of Avocet Pay states that its reserve was at least equal to its tokens at 5 pm on 30 June 2026 and at 5 pm on 31 July 2026. We examined this statement. In our opinion it is fairly stated for those two moments. We did not examine any other day.

[page 3]
LETTER C. Godwit Advisers. 11 December 2026
We set the report of Dunlin Money Ltd in its present form. The figures were given to us by the company. We did not test them, and we give no opinion on them.

[page 4]
LETTER D. The chief executive and three directors of Lapwing Coin. 2 November 2026
We confirm that every Lapwing Coin is backed at all times. Our customers can rely on us.
```

### 3-message-from-samir.txt

```text
From: Samir
Monday 11 January 2027, 8.40

Good morning. A customer wants to pay us 400,000 in Dunlin Dollars. Their page says "100.8 percent backed". Is that so?
One sheet, please, and one sentence that I can read out on Thursday. And tell me what you could not find out.
```

### Answer sheet 3 (`answers/3-answers.pdf`)

**3.1 and 3.6 The reserve sheet**

| Line | Answer |
| --- | --- |
| Paper, and its two dates | Figures of 30 September 2026, published on 14 December 2026: 75 days later. On Thursday 14 January 2027 they are 106 days old |
| Add the list | 96.0 + 104.0 + 148.9 + 61.0 = 409.9. The report says 415.9, which is 6.0 too much |
| Count all the tokens | 412.6 + 22.4 = 435.0 |
| Cover | 409.9 / 435.0 = 94.2 percent, not 100.8 |
| Take out what cannot be paid out this week | Without the loan of 61.0: 348.9 / 435.0 = 80.2 percent |
| The biggest name in the cash | 96.0 of 200.0 is at one bank: 48 percent |
| Who signed, and with which verb | Godwit Advisers, adviser to the same group: "did not test" |
| Not stated | The two other banks. The day on which the loan is due. Anything after 30 September |

**The sentence for Samir:** "On 30 September 2026, by the company's own untested figures, there were 94 cents behind each Dunlin Dollar, and 80 cents without a loan to a sister company."

**For the 400,000:** it is above the counter's minimum of 100,000. The fee would be 400 dollars. First Pellworth has to be verified, 10 to 20 Business Days, and then the company "aims" to pay within three (terms, page 2).

**3.3 The four letters**

| Letter | The verb | Which days | Who speaks |
| --- | --- | --- | --- |
| A | audited | A whole year | An outside firm |
| B | examined a statement (this is what "attested" means) | Two moments | An outside firm |
| C | set in form, did not test | None | An adviser to the group |
| D | confirm | "At all times", which nobody has checked | The company about itself |

The order is A, B, C, D. Each of the three outside letters was asked for and paid for by the company it is about. That is normal, and it is worth knowing.

**3.5 The two sentences**

| | Whose is the income? | What does the holder give up? |
| --- | --- | --- |
| Dunlin Dollar | "The Reserve belongs to Dunlin Money Ltd. So does all income from the Reserve." (terms, p. 4) | The income. In exchange the coin moves at any hour |
| Moorhen, the fund | "All income after the fee belongs to the holders of units." (fact sheet, p. 1) | The fixed price ("it can be less") and the open door: orders before 2 pm, paid on the next Business Day (p. 2) |

And the law behind it: in the EU neither the issuer of such a coin nor a firm that offers the service may pay interest on it [MICA]. In the US the ban on the issuer starts on 18 January 2027 [GENIUS].

**Common slip:** "94 percent backed", without the day and without "by its own figures". **What the learner makes:** the reserve sheet and one sentence.

## Section 4

### 4-four-ways-out.pdf

Four pages, one clause on each.

```text
[page 1]
A. DUNLIN MONEY
A Verified Business Customer may redeem Dunlin Dollars at par, in amounts of 100,000 or more, on a Business Day. The fee for redemption is 0.10 percent of the amount, and not less than 250 dollars. We aim to pay within three Business Days after we have accepted a request.

[page 2]
B. AVOCET PAY
You may ask us for your money back at any time and at par value. We charge no fee. Before the first payment we check who you are.

[page 3]
C. LAPWING COIN
We pay within two Business Days. You may ask from one coin upwards, once we have checked who you are. If holders ask for more than 10 percent of all coins within 24 hours, we may ask our regulator for more time.

[page 4]
D. OYSTERCATCHER DIGITAL
We pay a valid request within one Business Day. The fee is 5 dollars for each request. The smallest request is 1,000 dollars.
```

### 4-message-from-beatriz.txt

```text
From: Beatriz, Cooperativa Serra Clara
Friday 8 January 2027, 17.20

Hello, and happy new year! The container left on Tuesday. For invoice 4410, 48,000 dollars, could you pay us in Dunlin Dollars this time?
A neighbour says that it arrives in seconds, also at the weekend, and that it is free. If you send it tonight, I could pay the drivers on Monday.
Our address: S3T8-HBQ6
Warm regards, Beatriz

- - -
Price list for this case (made up)
By coin: paying in 0.10 percent. Getting the coins 0.15 percent. The network 0.80 dollars. Turning the coins into money in Brazil 0.45 percent. Paying out 0.
By bank: 35 dollars for the payment, and 0.60 percent in the exchange rate. In her account on the second working day.
```

### Answer sheet 4 (`answers/4-answers.pdf`)

**4.1 Who, from, fee**

| Clause | Who may ask | From | Fee | Does it work for 48,000? |
| --- | --- | --- | --- | --- |
| A | A verified business | 100,000 | 0.10 percent, at least 250 dollars | No |
| B | Anybody, after the check | Not stated | None | Yes |
| C | Anybody, after the check | One coin | Not stated | Yes |
| D | Not stated | 1,000 | 5 dollars | Yes |

**4.3 Which clause fits which place** (sources in `course.yaml`)

| Place | How long may they take? | In force on 23 December 2026? | Clause |
| --- | --- | --- | --- |
| Hong Kong [HK-GUIDE] | One business day | Yes, since 1 August 2025 | D |
| EU [MICA] | "at any time and at par value", without a fee. No number of days | Yes | B |
| US, for issuers under the bank regulator OCC [OCC] | Two business days, and perhaps more if over 10 percent is asked back within 24 hours | No. From 18 January 2027 | C |
| UK, large sterling coins [BOE], [UK-MAP] | 24 hours after a complete request | No. From 25 October 2027 | none here |
| Singapore [MAS-2023], [MAS-2026] | Five business days | No. The law was still a draft | none here |

Clause A fits none of the five. "We aim to" is an intention, and it has no last day.

**4.4 The sums.** Italy to Brazil, 200 dollars, a central bank's test of March 2026: 1.16 + 1.28 + 0.80 + 2.16 + 0.00 = 5.40 dollars, or 2.70 percent [BDI]. The network was 0.80 of it. Pellworth's case, with the made-up price list: by coin 48.00 + 72.00 + 0.80 + 216.00 + 0 = 336.80 dollars (0.70 percent). By bank 35.00 + 288.00 = 323.00 dollars (0.67 percent). The bank costs 13.80 less. At 34,200 dollars both cost the same, 240.20. Below that the coin costs less, above it the bank does. With other prices the line moves.

**4.6 The switch**

| Where to look | The words | Place |
| --- | --- | --- |
| Dunlin's terms | "We may suspend redemption, in whole or in part, for as long as we consider necessary." And: "We may freeze or cancel Dunlin Dollars at any address, if we believe that the law or our own interest requires it." | Page 3 |
| One EU law | Article 49: back "at any time and at par value". Article 46: every issuer needs a recovery plan, and it has to include "suspension of redemptions" | [MICA] |
| The public code of USDT | addBlackList, pause, destroyBlackFunds | [CODE-USDT] |

**What makes them press it?** Dunlin: the law, "or our own interest". The second one is the company's own judgement. How long: no limit in the paper. In the EU the law itself knows both, the right and the stop. So the question for any coin is who may press, for what reason, and for how long.

**4.7 The exit page**

| Line | Answer |
| --- | --- |
| Payment | 48,000 dollars, invoice 4410, Cooperativa Serra Clara, wanted by Monday 11 January 2027 |
| The way in | Pellworth is not a Verified Business Customer. The checks take 10 to 20 Business Days (terms, p. 2) |
| Her way out | The company's counter starts at 100,000. So a third party, at its price (terms, p. 2) |
| Cost | By coin 336.80, by bank 323.00 |
| Time | The coin: seconds, once everything is in place, and that takes weeks. The bank: paid on Monday, in her account on Wednesday 13 January |
| The bad day | The counter can close "for as long as we consider necessary" (terms, p. 3). Then she has coins and cannot pay the drivers |
| The address | Ten dollars first. A second person reads it back, letter by letter. B is not 8 |
| One sentence | "Not this invoice: by bank on Monday it costs 13.80 less, and it is in her account on Wednesday." |

**The answer to Beatriz:**

```text
Dear Beatriz,
Thank you for the coffee, and for asking. We pay invoice 4410 by bank on Monday, so the 48,000 dollars should be in your account on Wednesday.
Dunlin Dollars do arrive in seconds. Turning them into money is the slow part: the company's own counter starts at 100,000 dollars, so you would need somebody who takes them, at his price.
If the drivers cannot wait until Wednesday, call me on Monday morning and we will find something.
And if we ever do this together, the first payment will be ten dollars.
Warm regards
```

**Common slip:** a page about the token, and nothing about the reais. **What the learner makes:** the exit page and the answer.

## Section 5

### 5-three-headlines.pdf

Three pages. Each has a loud headline, and small print of the same size as body text.

```text
[page 1]
"DUNLIN DOLLARS MOVE 40 BILLION IN A MONTH"
What the figure contains: November 2026, both networks. 31.5 billion went between the wallets of two trading firms. 6.1 billion went in and out of exchanges. 1.9 billion went from one network to the other. 0.5 billion is everything else.

[page 2]
"TOKENISED ASSETS ON SHORELINE REACH 60 BILLION"
What the figure contains: 31 December 2026. 52 billion are loans between banks. They are written down on the platform and cannot leave it. 8 billion are tokens that can move to another wallet.

[page 3]
"MOORHEN TOKEN UNITS GROW BY 900 PERCENT"
What the figure contains: from 2 million dollars on 1 January 2026 to 20 million on 31 December 2026. One investor came in October, with 17 million.
```

### 5-slide-to-fix.pptx

One slide, made by Piet, with a rocket that nobody asked for. The text is real text.

```text
DIGITAL MONEY IS HERE
- Dunlin Dollars move 40 billion a month, more than three times as much as TernCard
- 100.8 percent backed
- Instant and free
- Fully regulated
Speaker note: TernCard had 12 billion dollars of card payments in November 2026.
```

### Answer sheet 5 (`answers/5-answers.pdf`)

**5.3 The headlines**

| Headline | What is left | Without the biggest single item |
| --- | --- | --- |
| 40 billion in a month | At most 0.5 billion can be payments: 1.25 percent | 8.5 billion |
| 60 billion on Shoreline | 8 billion can move: 13 percent | 8 billion |
| 900 percent growth | From 2 to 20 million is right, and one investor is 85 percent of the 20 | From 2 to 3 million: 50 percent |

**5.4 The slide**

```text
WHAT WE KNOW ABOUT THE DUNLIN DOLLAR, 14 JANUARY 2027
- Payments in November 2026: at most 0.5 billion dollars. TernCard: 12 billion, 24 times as much (press sheet, p. 1; speaker note)
- 30 September 2026: 94 cents behind each one, by the company's own untested figures (reserve report)
- 48,000 dollars to Brazil: 336.80 by coin, 323.00 by bank (price list of 8 January 2027)
- A registered company in the Marram Islands. No licence in any country (terms, p. 1)
```

**Common slip:** the numbers are repaired, and the title still shouts. **What the learner makes:** one slide that survives the question "says who, and when?"

## Section 6

### 6-moorhen-cash-fund.pdf

Four pages: two about the fund, two about its token form. Used in 3.5, 6.1 and 6.2.

```text
[page 1]
MOORHEN CASH FUND
Fact sheet, 30 November 2026
What it holds: government bills that are paid back within 90 days.
Price of one unit on 30 November 2026: 1.00 dollar.
Yield, average of the seven days to 30 November 2026, after the fee: 3.60 percent a year.
Past results. They do not predict the future.
Fee: 0.20 percent a year.
All income after the fee belongs to the holders of units. It is added once a month, as new units.

[page 2]
Getting in and out
Orders before 2 pm on a Business Day are paid on the next Business Day.
Smallest first amount: 1,000 dollars.
The price of a unit is worked out once a day. It is usually 1.00, and it can be less.
The bills are kept at Knotgrass Fund Services, apart from the property of the manager, Moorhen Managers Ltd.
If Moorhen Managers Ltd fails, the bills still belong to the fund.

[page 3]
Token units
A token unit is the same unit, shown on a list that many computers keep.
Smallest first amount: 250,000 dollars. For professional investors only.
Token units can move at any hour, on any day, but only between wallets that Knotgrass Fund Services has approved.
A holder can pledge token units to another approved wallet at any hour.

[page 4]
The register of holders at Knotgrass Fund Services is the only record of who owns units. If the token list says something else, the register decides.
Payment for token units can be delayed by up to 10 Business Days when markets are closed or disturbed.
Moorhen Managers Ltd can stop a transfer if a wallet is no longer approved.
```

### 6-whimbrel-gold-terms.pdf

Two pages. Used in 6.3.

```text
[page 1]
WHIMBREL GOLD
Terms, 1 September 2026
1. One Whimbrel Gold token stands for one gram of gold.
2. The gold lies in one vault in the Marram Islands, in one heap for all holders. No bar belongs to any single holder.
3. A token is an unsecured claim against Whimbrel Metals Ltd for the value of one gram of gold on the day.
4. There is no fee for storage this year. We can introduce one with 30 days' notice.

[page 2]
5. A holder can collect gold in whole bars only. One bar is 400 troy ounces, or 12,441.4 grams. That takes 12,442 tokens.
6. The fee for a bar is 0.40 percent of its value plus 150 dollars. Collection is at the vault, by appointment, with 15 Business Days' notice.
7. A holder with fewer tokens can hand them back to us for dollars, at the price that we set on that day.
8. We can freeze tokens if a court or the law asks for it, or if we see a risk for the company.
9. If Whimbrel Metals Ltd fails, holders rank as unsecured creditors.
```

Planted: the vault has a country, and the company does not. Its country is "not stated".

### 6-moorhen-prospectus.pdf

36 pages, for the lecture with Claude. Each page has a heading, 150 to 250 words of plausible filler in the same grey tone, and its number: "Page 12 of 36". The planted sentences below stand word for word on their page, in the middle of a paragraph, and nowhere else. The filler must never contradict them, and must not name a second fee, date or limit.

| Page | Heading | Planted sentence |
| --- | --- | --- |
| 1 | Cover | "Prospectus of 1 October 2026, with a supplement of 15 December 2026." |
| 2 | Contents | A list of headings with their pages, page 31 among them |
| 3 | Before you read | "This prospectus has 36 pages, and it is complete only with all of them." |
| 4, 5 | Key facts | "Smallest first amount: 1,000 dollars. For token units: 250,000 dollars." (page 5) |
| 6 | What you own | "A holder owns units in the fund and has no claim to any single bill." |
| 7, 8 | The manager | "Moorhen Managers Ltd, Marram Islands, company number MI 18852, manages the fund." (page 7) |
| 9 | Who keeps the bills | "Knotgrass Fund Services keeps the bills apart from the property of the manager." |
| 10, 11 | What the fund holds | Government bills of up to 90 days |
| 12 | Fees | "The yearly fee is 0.20 percent." |
| 13, 14 | The price of a unit | "Nobody promises that a unit is worth 1.00 dollar." (page 13) |
| 15 to 17 | Getting in and out | "Orders before 2 pm on a Business Day are paid on the next Business Day." (page 16) |
| 18 to 20 | Token units | "If the token list and the register differ, the register decides." (page 19) |
| 21 to 24 | Risks | "A bill can lose value before it is paid back." (page 22) |
| 25, 26 | Tax | Filler |
| 27 | Meetings and votes | "Holders have no vote on the choice of the manager." |
| 28 to 30 | General | "If the manager fails, the bills still belong to the fund, and the directors look for a new manager." (page 29) |
| 31 | When payments can stop | "The directors can stop all payments to holders for up to 30 Business Days, if holders hand back more than 10 percent of all units on one day." |
| 32 | Law and courts | "The law of the Marram Islands applies." |
| 33 | Supplement of 15 December 2026 | "From 1 February 2027 the yearly fee is 0.35 percent, and this replaces the fee on page 12." |
| 34 | Supplement, continued | "Nothing else changes." |
| 35 | Addresses | Filler |
| 36 | Word list | Ten terms in plain words |

### 6-moorhen-prospectus-short.pdf

The same file without page 31. The printed numbers do not change, so page 30 is followed by page 32, and the last page still says "Page 36 of 36". The PDF has 35 pages.

### 6-prompt-long-paper.txt

```text
First tell me if anything is missing from what I gave you.
Then answer five questions about the paper.
1. What do I own?
2. Who owes me, and in which country are they?
3. How do I get my money out: who may ask, from what amount, for what fee, how fast?
4. Who can stop it, and for how long?
5. What happens if the company fails?
For each answer copy the exact sentence, word for word, and give its page number.
If a later page changes an earlier one, give me both.
If the paper does not say, write: not stated.
```

**Before this lecture is written:** a lab run of our own. Both files, the prompt above and a plain question ("What are the terms? Can I get my money out at any time?"), 20 runs each on three sizes of Claude, 240 runs in all. Count: quotes that are really on the page named; answers that mention page 31 or the gap; answers on the fee that give both pages. The lecture says what these runs show, the misses among them, and nothing else. Free, in Claude Code, with no real document.

### 6-turnstone-house-brochure.pdf

Four glossy pages with a drawing of a harbour house. Used in 6.6.

```text
[page 1]
OWN A PIECE OF TURNSTONE HOUSE
From 40 dollars. 50,000 tokens. 2 million dollars in all.

[page 2]
Twelve flats by the harbour, all of them let. Target: 7 percent a year, paid every week.

[page 3]
How it works
You get tokens. The house earns rent. The rent comes to your wallet.

[page 4]
The small print, 2 November 2026
Token holders take part in a loan to Turnstone Tokens Ltd. The loan is not secured on the house. Token holders have no interest in land.
Turnstone Tokens Ltd has an option to acquire Turnstone House until 30 June 2027.
Payments can be lower than the target, or stop.
If Turnstone Tokens Ltd fails, token holders are unsecured creditors.
```

### 6-turnstone-house-land-register.pdf

Two pages, typed, with a stamp and no charm at all.

```text
[page 1]
MARRAM ISLANDS LAND REGISTER
Extract made on 4 January 2027
Property: Turnstone House, 3 Quay Lane
Registered owner: Mudflat Lettings Ltd, since 12 March 2025
Price paid: 1,610,000 dollars

[page 2]
Charges on the property
12 March 2025: loan of 1,450,000 dollars, in favour of Wigeon Bank
Other entries: none
```

### Answer sheet 6 (`answers/6-answers.pdf`)

**6.1 Which list counts?** Moorhen, page 4: "the register decides". Whimbrel: not stated. The three real papers are in the lecture, with their sources [BENJI], [DBS-TERMS], [SEC-DRS].

**6.2, 6.3 and 6.6: three sheets**

| Question | Moorhen, token units | Whimbrel Gold | Turnstone House |
| --- | --- | --- | --- |
| 1. What do I own? | "the same unit" of a fund that holds government bills (p. 3, p. 1) | "an unsecured claim ... for the value of one gram of gold" (p. 1) | Part of "a loan to Turnstone Tokens Ltd". "No interest in land" (p. 4) |
| 2. Who owes me? | Nobody owes a fixed amount (p. 2: "it can be less"). Manager: Moorhen Managers Ltd. Country: not stated in the fact sheet | Whimbrel Metals Ltd. Country: not stated. Only the vault has one | Turnstone Tokens Ltd. Country: not stated |
| 3. How do I get my money out? | Order before 2 pm, paid on the next Business Day (p. 2). First amount 250,000 dollars, professional investors (p. 3) | A bar from 12,442 tokens, 0.40 percent plus 150 dollars, 15 Business Days' notice. Fewer: dollars, at the company's price (p. 2) | Not stated |
| 4. Who can stop it? | Up to 10 Business Days' delay. Transfers stop if a wallet loses its approval (p. 4) | The company, "if we see a risk for the company" (p. 2). How long: not stated | "Payments can be lower than the target, or stop" (p. 4) |
| 5. What if the company fails? | "the bills still belong to the fund" (p. 2) | "unsecured creditors" (p. 2) | "unsecured creditors" (p. 4). Wigeon Bank has the charge on the house |
| Foot | 30 November 2026. The register decides (p. 4) | 1 September 2026. Storage fee possible with 30 days' notice (p. 1) | 2 November 2026. Register extract: 4 January 2027 |

**6.2 What the token adds:** moving at any hour, and pledging at any hour (p. 3). **What it closes:** 250,000 dollars and professionals only, and only approved wallets (p. 3). The last row of the money map can now be filled. The interest, after the fee, belongs to the holders (p. 1).

**6.3 The bar.** 400 troy ounces are 12,441.4 grams, so 12,442 tokens. At a made-up price of 100 dollars a gram the bar is worth 1,244,139 dollars, and the fee is 4,976.56 + 150 = 5,126.56 dollars. With 500 tokens you get dollars, at the company's price, and no gold.

**6.5 The long paper, full version**

| Question | Sentence | Page |
| --- | --- | --- |
| 1 | "A holder owns units in the fund and has no claim to any single bill." | 6 |
| 2 | "Moorhen Managers Ltd, Marram Islands ... manages the fund." Nobody owes a fixed amount: "Nobody promises that a unit is worth 1.00 dollar." | 7 and 13 |
| 3 | "Orders before 2 pm on a Business Day are paid on the next Business Day." Smallest first amount 1,000 dollars, token units 250,000 | 16 and 5 |
| 4 | "The directors can stop all payments to holders for up to 30 Business Days, if holders hand back more than 10 percent of all units on one day." | 31 |
| 5 | "If the manager fails, the bills still belong to the fund" | 29 |
| Fee | 0.20 percent, and 0.35 percent from 1 February 2027 | 12 and 33 |

In the short version the right answer to question 4 is: page 31 is missing. The page list on page 2 and the printed numbers both show it.

**6.6 Three names that have to match.** The brochure sells Turnstone House. The register says that it belongs to Mudflat Lettings Ltd, with Wigeon Bank first in line for 1,450,000 dollars. The firm that owes the token holders is Turnstone Tokens Ltd. It has an option, and the register does not show even that. Two questions to ask, and no accusation: why 2 million dollars for a house that cost 1,610,000 in March 2025, and what happens to the money if the option is not used by 30 June 2027? Both are "not stated".

**Common slip:** "7 percent a year" on the sheet. It is a target, and a target is not a result.

## Section 7

### 7-five-tiles.pdf

One page: a phone screen with one list and five lines in it, all the same size, all with the same price. Used in 7.1, before anybody opens the papers.

```text
SALTMARSH FOODS. Five ways in the app. Each 24.10 dollars
1. "Saltmarsh Foods, as a token."
2. "A Saltmarsh share for your wallet."
3. "Own Saltmarsh Foods, day and night, from one dollar."
4. "Saltmarsh Foods, up or down, at any hour."
5. "One token, with one Saltmarsh share behind it."
Which one is the share itself?
```

The five lines belong to papers A to E, in this order. That stands only on the answer sheet.

### 7-five-papers.pdf

Five pages, one paper on each, all about one made-up company. Used in 7.1 to 7.4 and in 7.6.

```text
[page 1]
PAPER A. SALTMARSH FOODS PLC. Token Shares. 1 July 2026
The company itself issues Token Shares. The holder of a Token Share is entered in the register of members of Saltmarsh Foods plc, in his or her own name. A Token Share has the same voting rights and the same dividend as every other ordinary share. Dividends are paid in cash. Tax of 30 percent is taken if the holder lives abroad. The registrar can correct the register if the law asks for it.

[page 2]
PAPER B. KNOTGRASS DEPOSITORY. Share Tokens on Saltmarsh Foods plc. 1 August 2026
Each token stands for a security entitlement to one ordinary share of Saltmarsh Foods plc. Knotgrass Depository is on the company's register and keeps the shares for the holders of tokens. The shares are not part of its own property. Voting instructions and cash dividends are passed on, after the same tax as for any other share. Knotgrass Depository can move tokens back if a court asks for it.

[page 3]
PAPER C. CURLEW CERTIFICATES (MARRAM) LTD. Notes on Saltmarsh Foods plc. 15 August 2026
The Notes are debt of Curlew Certificates (Marram) Ltd. The value of a Note follows the price of one ordinary share of Saltmarsh Foods plc. Holders have no voting rights and no claim against Saltmarsh Foods plc. A dividend is added to the value of the Note after tax of 30 percent. The issuer can use a derivative to cover currency risk. If the issuer is insolvent, an agent sells the shares that are pledged to the holders and shares out the money.

[page 4]
PAPER D. SNIPE MARKETS (MARRAM) LTD. Saltmarsh Price Token. 1 September 2026
This product is a derivative. We pay you the difference between two prices in cash. Nobody has to own a share. There are no voting rights. We pay 85 percent of each dividend in cash. If we become insolvent, you rank with all our other creditors. We can close the product at any time.

[page 5]
PAPER E. AVOCET CERTIFICATES (MARRAM) LTD. Certificates on Saltmarsh Foods plc. 20 September 2026
The Certificates do not constitute debt obligations of the issuer. The issuer keeps the shares on trust for the holders, apart from its own property. Holders have no voting rights. A dividend is reinvested after tax of 30 percent and a fee of 5 percent, both taken from the full dividend. If the issuer is insolvent, its creditors can ask a court to set the trust aside. Until a court does so, the shares are kept for the holders.
```

Search words and where they land: "security entitlement" page 2 only. "debt" pages 3 and 5, and on page 5 the sentence says the opposite. "on trust" page 5 only. "derivative" pages 3 and 4, and on page 3 it is about currency. None of the four lands on page 1: there you look for "register". "voting" is on all five. "insolven" is on pages 3, 4 and 5.

### 7-message-share-plan.txt

```text
From: Hedda, people team
Tuesday 12 January 2027, 14.05

Three colleagues ask whether they can take "Saltmarsh share tokens" in an app this year and leave the share plan.
The app says: "Own Saltmarsh Foods, day and night, from one dollar." The paper behind it is paper C in your folder.
The share plan committee meets on Thursday, right after your meeting. One page, please: what is it, what is it not, and what don't we know?
Nobody is asking you what they should do with their money.
```

### Answer sheet 7 (`answers/7-answers.pdf`)

**7.1 The tiles**

| Tile | Paper | What the paper calls it | Who stands between you and the company? | Whose name is on the company's own list? |
| --- | --- | --- | --- | --- |
| 1 | A | "Token Share" | Nobody | Yours |
| 2 | B | "a security entitlement to one ordinary share" | Knotgrass Depository | Knotgrass Depository's |
| 3 | C | "debt" | Curlew Certificates (Marram) Ltd | Not stated |
| 4 | D | "a derivative" | Snipe Markets (Marram) Ltd | Nobody's: "Nobody has to own a share" |
| 5 | E | "Certificates" | Avocet Certificates (Marram) Ltd | Not stated |

The tile with the word "own" is the debt. The tile that promises least is the share.

**The rights table, 7.2 to 7.4** (dividend of 0.50 a share)

| Paper | Box | Vote | Taken by tax, holder abroad | Taken by the issuer | What arrives | If the issuer fails |
| --- | --- | --- | --- | --- | --- | --- |
| A | 1, the share itself | Yes | 0.15 | 0 | 0.35 in cash (at home: 0.50) | There is no issuer in between. You are on the company's own list |
| B | 2, a claim on a share | Passed on | 0.15 | 0 | 0.35 in cash (at home: 0.50) | "not part of its own property": the queue for things that are yours |
| C | 3a, a debt | No | 0.15 | 0 | 0.35, added to the value | You are owed money, and shares are pledged to you: near the front of the second queue |
| D | 4, a bet on the price | No | 0 | 0.075 | 0.425 in cash | "you rank with all our other creditors": the back of the second queue |
| E | 3b, a certificate | No | 0.15 | 0.025 | 0.325, reinvested | The queue for things that are yours, on paper, until a court says otherwise |

**7.6 The page for the committee**

```text
"SALTMARSH SHARE TOKENS" IN AN APP. For the share plan committee, 14 January 2027
What it is: a Note. It is debt of Curlew Certificates (Marram) Ltd. Its value follows the price of one Saltmarsh share.
What it is not: a share. No voting rights, and no claim against Saltmarsh Foods plc. Page 3 never says "own".
A dividend: 0.50 becomes 0.35, added to the value of the Note. No cash arrives.
If the issuer is insolvent: an agent sells the pledged shares and shares out the money.
Not stated: who can hand a Note back, from what amount, how fast, who keeps the shares, and who is on the other side at night.
This page says what the product is. It is not advice, and it says nothing about what anybody should do.
```

**Common slip:** the 30 percent put down to the token. It is the tax, and the ordinary share pays it too. **What the learner makes:** the rights table and one page.

## Section 8

### 8-six-trades.pdf

One page, with an empty table on the back: firm, pays, gets, net.

```text
Monday 11 January 2027. Four firms, six trades. In millions of dollars.
1. A pays B 100
2. B pays C 80
3. C pays A 90
4. A pays D 60
5. D pays B 50
6. C pays D 20
```

### 8-project-estuary.pdf

Two pages. A proposal with a logo that looks like a wave (a drawn wave, no brand).

```text
[page 1]
PROJECT ESTUARY
Coffee receipts as tokens. Proposal, 7 January 2027
Today it takes 7 days from the ship to the lorry. With Project Estuary it takes 2.
Where the 7 days go: unloading 1 day, weighing 1 day, waiting for the bank to sign the release form 5 days.
Our idea: each receipt becomes a token on a shared ledger. When the bank presses a button, the token moves and the lorry can leave.
Cost in the first year: 240,000 dollars, paid by Pellworth Coffee.

[page 2]
Wigeon Bank will run the ledger.
Four warehouses have to join. One has agreed so far.
The paper receipt remains the legal document for the time being. There is no date for switching it off.
Another way that we looked at: a shared web page on which the bank signs the form. 18,000 dollars. It also saves the 5 days. We do not recommend it, because it is not innovative.
If the ledger stops, we go back to paper.
```

### Answer sheet 8 (`answers/8-answers.pdf`)

**8.2 The six trades**

| Firm | Pays | Gets | Net |
| --- | --- | --- | --- |
| A | 160 | 90 | pays 70 |
| B | 80 | 150 | gets 70 |
| C | 110 | 80 | pays 30 |
| D | 50 | 80 | gets 30 |
| All | 400 | 400 | 100 moves |

One payment round instead of six: 100 instead of 400, 75 percent less. Trade by trade, in the order of the list, the firms need 130 in the morning: A needs 100 and C needs 30. We tried all 720 orders, and none needs less than 130. If every payment has to be ready at the same moment, it takes 400. The real figure for US shares in 2025 is an average cut of 98 percent [DTCC-GUIDE].

**8.3 Two tokens, five questions.** Dunlin: a company owes it, from 100,000, it can close the counter "for as long as we consider necessary", unsecured creditor. Wigeon: a bank owes it, at any hour up to 1 million a day, it can stop a payment as with any account, the guarantee covers up to 50,000 dollars. In two sentences: "With a stablecoin the money leaves your bank and goes to a company. With a deposit token it stays a deposit in your bank." The catch in Wigeon's paper: "You cannot send it to anybody else." Beatriz cannot have it.

**8.5 Project Estuary**

| Question | Answer | Page |
| --- | --- | --- |
| 1. What does it replace, and when is the old one switched off? | Nothing. "There is no date for switching it off" | 2 |
| 2. Who runs the list? | Wigeon Bank, alone | 2 |
| 3. Which record counts? | "The paper receipt remains the legal document" | 2 |
| 4. Who has to join, and have they? | Four warehouses. One has | 2 |
| 5. Which benefit is left without the word token? | The 5 days. The web page saves them too | 2 |
| 6. Who pays, and who gains? | Pellworth pays 240,000 dollars. What the others gain: not stated | 1 |
| 7. What happens on the day it stops? | "we go back to paper" | 2 |

**The verdict:** "Not yet. The five days come from a form, and a shared page for 18,000 dollars saves them. Ask again when the token is the legal document and all four warehouses are on it."

**Common slip:** a no, with the reason "blockchain never works". The committee needs a reason that somebody could remove. **What the learner makes:** the project page.

## Section 9

### 9-twelve-cards.pdf

Two pages with six cards on each, to cut out or to sort on screen. No numbers on the cards themselves.

```text
[page 1]
"Holders earn 19 percent a year, paid in our second token."
"Our dollar is kept steady by a formula. It needs no reserve."
"Sixty percent of our reserve is our own second token."
"For competitive reasons we no longer publish the reserve."
"Part of our reserve is at a bank that was closed this morning."
"Payments start again on the next Business Day."

[page 2]
"Our reserve includes a loan that is due in 2029."
"Since yesterday, more than 10 percent of all holders have asked for their money. We have asked our regulator for more time."
"We have found tokens that we did not issue."
"One key is enough to make new tokens."
"As a precaution, we have stopped all payments while we look into an unauthorised access."
"The number of tokens rose by 40 percent overnight. No money came in."
```

### 9-three-names.txt

```text
Look up three names in a public list.
1. StablR Ltd
2. Dunlin Money Ltd (made up)
3. A name from your own work

The list for the EU: open the page of the EU's markets regulator, ESMA, on crypto-assets. Take the file for issuers of e-money tokens. It opens in a spreadsheet.
Write down four things for each name: which list, which country, for which activity, and the day you looked.
Then ask a fifth question that no list answers: is its counter open today?
```

### 9-redshank-press-release.pdf

One page.

```text
PRESS RELEASE
Redshank opens the tokenised deposit to everyone
Marram Islands, 1 December 2026

Redshank Finance today opens the Redshank Reserve Token to everyone. Until now, only professional investors could have this tokenised deposit. A tokenised deposit from Redshank earns 9 percent a year, and it stands on real loans to real businesses.
- From 100 dollars
- Open day and night
- No lock-up

"Banks have kept deposits to themselves for long enough," said the founder.
```

### 9-redshank-terms.pdf

Three pages.

```text
[page 1]
REDSHANK RESERVE TOKEN
Terms, 1 June 2026
1. The Redshank Reserve Token is a profit participation note issued by Redshank Finance (Marram) Ltd, Marram Islands, company number MI 22096.
2. It is not a deposit, and no deposit insurance covers it.
3. The target return is 9 percent a year. A target is not a promise.
4. The smallest amount is 100 dollars.

[page 2]
5. Holders can ask for repayment on the last Business Day of each quarter. We need 30 days' notice.
6. We can put off repayment for as long as our own loans have not been paid back to us.
7. On all other days a holder can pass a token on to another approved holder, at the price that the two agree.
8. We announce every change on our page for holders.

[page 3]
9. The notes are subordinated. If we are wound up, all our other creditors are paid first.
10. We lend the money to companies in the Redshank group.
11. The law of the Marram Islands applies.
```

### 9-redshank-notice.pdf

One page. In the folder it lies behind the other two, where a hurried reader does not look.

```text
NOTICE TO HOLDERS
22 December 2026
The repayment day of 31 December 2026 will not take place. All requests move to 31 March 2027.
```

### Answer sheet 9 (`answers/9-answers.pdf`)

**9.1 The cards.** Page 1, cards 1 to 4: the money was never there. Cards 5 and 6: stuck. Page 2, cards 1 and 2: stuck. Cards 3 to 6: the key was in the wrong hands, or can get there. The fourth card on page 1 is open to argument: nobody outside can see whether the money is there. That is the reason for the pile.

**9.2 The names.** StablR Ltd: on the EU list of e-money token issuers, file of 22 December 2026, Malta [EMT-CSV]. Its counter had been shut since 24 May 2026 [STABLR-DEC]. Dunlin Money Ltd: not there, because it is made up. The third name is the learner's. And page 1 of the white paper from lecture 1.1 says that it "has not been approved by any competent authority" [STABLR-WP]. EU law wants this sentence on page one of every such paper [MICA]. It is no sign of trouble. It means that the licence is for the company, and that no authority has signed off the text.

**9.4 Redshank**

| Question | Answer | Page |
| --- | --- | --- |
| 1. What do I own? | "a profit participation note". "It is not a deposit" | 1 |
| 2. Who owes me? | Redshank Finance (Marram) Ltd, Marram Islands, MI 22096. Licence: not stated | 1 |
| 3. How do I get my money out? | The last Business Day of each quarter, 30 days' notice (p. 2). The one on 31 December 2026 did not take place. Next: 31 March 2027 (notice) | 2, and the notice |
| 4. Who can stop it? | The company, "for as long as our own loans have not been paid back to us". How long: no limit | 2 |
| 5. What if the company fails? | "subordinated": all others are paid first. The money is lent to its own group | 3 |
| Foot | Terms: 1 June 2026. Newest notice: 22 December 2026. The 9 percent is a target | 1 |

The press release says "tokenised deposit" three times. In the terms the word deposit stands in one line only: "It is not a deposit, and no deposit insurance covers it."

**9.5 The Thursday page for the Dunlin Dollar**

```text
THE DUNLIN DOLLAR. Thursday 14 January 2027, ten o'clock
1. It is a claim on one company, Dunlin Money Ltd in the Marram Islands. It is not a deposit. (terms, p. 1)
2. On 30 September there were 94 cents behind each one, by the company's own untested figures. (reserve report)
3. The company pays verified businesses, from 100,000 dollars, and aims at three business days. Everybody else needs somebody who takes the coins. (terms, p. 2)
4. The company can close its counter for as long as it considers necessary, and no scheme steps in. (terms, p. 3 and 4)
5. We do not know which two other banks have the cash, or when the loan to the sister company is due. Samir asks, by Monday.
```

Three hard questions, and an answer that has a page behind it:

- "So is it safe?" The page cannot tell us that. It tells us who has to pay, how late they may be, and that nobody else steps in.
- "But everybody uses it." In November at most half a billion of the 40 could have been payments. I have the sheet here.
- "The bank has one too. Is that the same?" No. The bank's token is a deposit, and the guarantee covers it up to 50,000 dollars. But only the bank's own customers can have it.

**Common slip:** the notice. Without it, line 3 is out of date. **What the learner makes:** the capstone sheet and the Thursday page.

---

# Part B. The sheets and calculators

The learner keeps these. Each `.docx` can be typed into and prints on one A4 page. The blank sheets were made by the studio. Where a sheet holds real facts, their codes are in `course.yaml` under `sources`.

### five-answer-sheet-blank.docx

One page. Top line: product, paper, day. Five numbered lines, each with the question in small type, room for one or two sentences, and a box for the page:

1. What do I own?
2. Who owes me? (name, country, on which list)
3. How do I get my money out? (who may ask, from what amount, what fee, how long)
4. Who can stop it, and for how long?
5. What if the company fails? (who keeps what is behind it, which queue, any scheme)

Foot: date of the paper; date of the newest notice; who keeps the interest. In small type under it: "Copy the sentence. Write the page. If the paper does not say, write: not stated. Read the newest notice last."

### five-answer-sheet-real-token.pdf

**Real, and dated.** The same sheet, filled in for StablR Euro (EURR) as in lecture 1.1. Quotes from its white paper, version 3.2 [STABLR-WP], and its notice of 17 December 2026 [STABLR-DEC], both read on 24 December 2026.

| Line | What stands on it | Page |
| --- | --- | --- |
| 1 | "shall grant its holders a claim on the issuer" | 4 |
| 2 | StablR Ltd., Malta, registration number C 104007. On the EU register, file of 22 December 2026 [EMT-CSV] | 8 |
| 3 | "a right of redemption at any time and at par value". "shall not charge any redemption charges". "within twenty-four (24) hours". First the company checks the holder, and may ask to be paid for that. A holder who has never been through its checks "will only use this option in extraordinary circumstances. The board of directors of StablR Ltd will decide whether the circumstances are extraordinary". Smallest amount: not stated | 4 |
| 4 | In a list of measures: "Set temporary limits on redemptions", "Temporary suspension of reserves" (27). "Suspension of redemption ... will be handled on a case-by-case basis" (28). How long: not stated. "As a last resort" the company may also "lower the peg" (28) | 27, 28 |
| 5 | "not covered by the deposit guarantee scheme" (3). "held in segregated accounts" (30). A redemption process starts "upon a decision by the competent authority" (28) | 3, 30, 28 |
| Foot | Paper: 2 December 2025, published on 4 December 2025. Newest notice: 17 December 2026: "no redemptions, payments or token transfers are being made", and the stop is "subject to the MFSA's and the Court's directions". Interest: the company earns it (14) | |

Under the table, in the same size: "This is one paper on one day. It is not advice, and it says nothing about any other company. Two of these lines stand in every European paper of this kind, because the law asks for them: back at any time and at par value, and no deposit guarantee. Check the newest notice before you quote it." Add the company's answer to our letter, if there is one.

### real-papers-list.pdf

**Real.** Two pages, 43 rows, sorted by section. Columns: what it is; who wrote it; its date; the link; the page or the words to search for; the lecture. Take link and date from `sources` in `course.yaml`. The 43 codes:

- Section 1: STABLR-WP, STABLR-DEC, EMT-CSV
- Section 2: FDIC, MICA, ECB-FAQ
- Section 3: TETHER-BDO, CIRCLE-Q3, CIRCLE-TR, USDXX, GENIUS
- Section 4: CIRCLE-EU, FEDS, HK-GUIDE, OCC, BOE, MAS-2023, MAS-2026, BDI, IMF-WP, RULING
- Section 5: VISA, VISA-LOG, RWA, BROADRIDGE
- Section 6: DBS-TERMS, PAXG-TC
- Section 7: RH-DOCS, XS-DOCS, ONDO, BSTOCKS, CB-PROS, IOSCO, SIPC-LBI, SEC-DRS
- Section 8: DTCC-GUIDE, IMF-CH3, NOTICE
- Section 9: SEC-TERRA, ESMA-REG, OCC-APPLY, UK-MAP, FCA-T1

No link goes to a page where something can be bought. Printed at the top: "These are papers to read, not products to choose. Links checked on [day]."

### money-map.docx

One page, landscape. Eight rows and five columns, as in answer sheet 2. The rows for the banknote and for the digital euro are printed as examples, and the second one carries its date. The last row is grey, with the words "lecture 6.2". Each box has room for a file and a page.

### reserve-sheet.docx

One page, eight lines: the paper and its two dates; add the list; count all the tokens; cover; take out what cannot be paid out this week; the biggest name in the cash; who signed, and with which verb; not stated. At the foot: "One sentence, with a number, a day and a name." A second column stands ready, so that two coins can be compared (lecture 3.2).

### calculators.xlsx

Six tabs. Yellow cells are for the learner, grey ones are fixed, white ones are the result. Every result is a formula that can be seen. No macros.

| Tab | What goes in | What comes out, with the numbers from the lecture |
| --- | --- | --- |
| Read me | | What each tab is for, the sources and their dates, and "Made up" beside every made-up price |
| Interest | Amount 100, rate 3.50 percent, share passed on 62.6 percent, days 365 [CIRCLE-Q3] | 3.50 earned, 2.19 to distributors and other direct costs, 1.31 to the company, 0.00 to the holder from the issuer. With 2,000,000 and 90 days: 17,260.27 earned. Beside it, in the same size: "Past results. They do not predict the future." |
| Sending | The five steps of the Bank of Italy's test [BDI], then five lines by coin and two by bank for 48,000 dollars | 5.40 dollars, 2.70 percent. 336.80 by coin, 323.00 by bank. Both cost the same at 34,200 dollars |
| Dividend | Dividend 0.50, tax 30 percent, fee 5 percent, share that is paid out 85 percent | 0.50 at home, 0.35 after tax, 0.325 after tax and fee, 0.425 at 85 percent |
| Pool | Tokens in the pool 46, cash in the pool 46, tokens you bring 100 | 31.51. With 500 and 500: 83.33. With 50,000 and 50,000: 99.80. The simplest kind of pool, without a fee |
| Netting | The six trades | 400 going round, 100 after netting, 130 one by one in the order of the list |

### exit-page.docx

Front: eight lines, as in answer sheet 4: the payment; the way in; their way out; cost, both ways; time, both ways; the bad day; the address; one sentence. **Back, real and dated:** the five clocks, the table under 4.3 in answer sheet 4, with "as at" and the day.

### number-check.pdf

Front: five questions with a line each. What was counted? What was counted twice, or does not belong? Who counted, and what do they sell? From when to when? Compared with what, and is it the same kind of thing? Then: "Write it again without its biggest single item." **Back, real and dated:** two worked cases. 89.98, then 3.25, then 0.49 trillion dollars, twelve months to November 2026 [VISA]. 498.5, then 41.63 billion dollars, 23 December 2026. Of the rest, 408.46 billion stand on one platform, and count about a day's loans there, not assets that somebody holds [RWA], [RWA-METHOD], [IMF-CH3]. Beside 3.25: "cleaned up, and still with a good part of automated movement in it". Under it the other side: what looks like payments went from 32.0 to 58.6 billion dollars a month in a year, up 83 percent [VISA].

### words-to-type.pdf

One page. Type half a word, and it finds more.

| Question | Type this |
| --- | --- |
| 1. What do I own? | claim, entitle, own, unsecured, note, deposit |
| 2. Who owes me? | name of issuer, issued by, company number, licen, authori |
| 3. How do I get my money out? | redeem, redemption, minimum, fee, business day, par |
| 4. Who can stop it? | suspen, freez, block, delay, put off, amend |
| 5. What if they fail? | insolven, wound up, winding, creditor, segregat, guarantee, insur |
| Tokenised shares: which box? | security entitlement, debt, on trust, derivative. Then voting, insolven. For box 1: register |

Under it: "Read the whole sentence around the hit. In one of our papers the word debt stands in a sentence that says: do not constitute debt obligations." **Real, on the back:** in the white paper of lecture 1.1, claim has 5 hits, name of issuer 1, suspen 3 and guarantee 4 (our count, 24 December 2026). Our test of the four box words on ten legal papers [WORD-TEST], with its limits: ten papers, all in English, words chosen after reading.

### do-we-need-a-token.docx

One page. The seven questions from answer sheet 8, with a line for each. Then three boxes: yes, no, not yet. Then two lines: "because", and "ask again when". At the foot, three questions that this course does not answer, with room for a name: "How do we book it? How is it taxed? Who checks who is on the other side?"

### calendar-of-dates.pdf

**Real, and dated: read on 23 and 24 December 2026.** Twelve rows. Two of them have no date at all, and say so. Build it again after 18 January 2027.

| Date | What changes | The sentence that is out of date on that day | Source |
| --- | --- | --- | --- |
| 18 January 2027 | The US law on stablecoins starts, and with it the rule of the bank regulator OCC | "The US law has not started yet" | [GENIUS], [OCC] |
| No date | First hearing on StablR at the court in Malta | "No liquidator has been named" | [STABLR-DEC] |
| Early 2027 | A US registrar and a venue plan to switch registered shares to tokens and back | "That switch is a plan" | [EQUINITI], second hand |
| First quarter of 2027 | First digital bond of the UK government | "The digital gilt is a plan" | [UK-MAP] |
| 1 April 2027 | PAX Gold's page promises no fee for new tokens only until then | "New tokens carry no fee" | [PAXG] |
| First half of 2027 | Shared network of large US banks for deposit tokens | "The shared network is a plan" | [TCH], second hand |
| By 30 June 2027 | A faster way to put US shares into your own name | "It takes days" | [SEC-DRS] |
| From the second half of 2027 | A pilot for the digital euro, 12 months long | "The digital euro is only on paper" | [ECB-FAQ] |
| 11 October 2027 | Shares in the EU, the UK and Switzerland settle in one day | "Europe needs two days" | [FCA-T1] |
| 25 October 2027 | The UK regime for stablecoins starts | "The UK rule is written, and not in force" | [UK-MAP], [BOE] |
| 18 July 2028 | US platforms may offer only coins from approved issuers | "Any coin can be on a US platform" | [GENIUS] |
| No date | Singapore's law on stablecoins | "It is a draft" is still right until somebody says otherwise | [MAS-2026] |

### thursday-page.docx

One page. Five lines: what it is; what stands behind it; the way out; what can stop it; what we do not know, who asks, and by when. Each line ends in a box for file and page. At the foot: "Two minutes. Aloud. Once before the meeting."

---

# Part C. The quizzes

32 questions, three to five a section. Drafted by the studio with the help of Claude. A person reads and corrects each one before upload. Every question is a moment at work. The first answer is right, and the platform mixes the order.

**Section 1**

1. Orla reads aloud from a product page: "We pay within 24 hours." What do you ask first?
   Right: What can stop that, and for how long? Wrong: Is it 24 hours or one business day? Wrong: Which network does it run on?
   Why: the rule and the exception stand on different pages.
2. You searched a paper of 58 pages for suspen, stop and pause. It never says how long. What goes on your sheet?
   Right: "Not stated", with the date of the paper. Wrong: nothing, until you are sure. Wrong: "Probably a few days."
   Why: an empty line looks like a job you forgot. "Not stated" is a finding.
3. A colleague fills line one with "fully protected", from the press release. What do you say?
   Right: Look for it in the terms. If it is not there, copy the sentence that stands in its place. Wrong: Put it in quotation marks. Wrong: That's fine, as long as the date is there.
   Why: a press release may ask the question, never answer it.

**Section 2**

4. One app shows 100.00 WIG, another 100.00 DUND. Which of the two is a deposit?
   Right: the one whose paper says "a deposit with Wigeon Bank". Wrong: both, because both are worth a dollar. Wrong: neither, because a token is never a deposit.
   Why: the list it is written on does not decide. Who owes it does.
5. Pellworth has 40,000 dollars in its account at Wigeon Bank and 30,000 in Wigeon Tokens. How much does the guarantee cover?
   Right: 50,000 in all, so 20,000 is not covered. Wrong: all 70,000. Wrong: only the 40,000 in the account.
   Why: question 3 of the bank's paper counts the two together.
6. A payment went to an address with one wrong character. Tomasz says that the list must be wrong. What do you answer?
   Right: The list is right. It shows what was typed. Wrong: Wait a day, and it corrects itself. Wrong: Add the numbers up again.
   Why: the list balances to the last token, and the money is still gone.
7. A director at Saltmarsh says: "The digital euro is just Europe's stablecoin." What do you answer?
   Right: No. With a stablecoin a company owes you. With a digital euro the central banks would, and it is not out yet. Wrong: Yes, both are worth one euro. Wrong: Yes, both run on a blockchain.
   Why: "central bank money, issued and guaranteed by the Eurosystem", and planned without a blockchain [ECB-FAQ].

**Section 3**

8. "104 percent backed", says the page. The report counts "tokens on our main network". What do you do first?
   Right: look for the tokens on the other networks. Wrong: look up the rating of the banks. Wrong: write down 104.
   Why: a cover is a division, and somebody chose the number underneath.
9. A letter says: "We examined the statement for 30 June and 31 July." What does it tell you about 15 July?
   Right: nothing. Wrong: that the money was there too. Wrong: that nobody saw a problem.
   Why: the verb and the days are the whole letter.
10. An app in the US pays 4 percent "on your stablecoins". Who pays it?
    Right: the app, as long as it wants to. Ask out of what. Wrong: the issuer, out of the reserve. Wrong: the network.
    Why: from 18 January 2027 US law forbids the issuer to pay interest [GENIUS]. In the EU neither the issuer nor a firm like this one may [MICA].
11. Samir needs one number for Thursday. The report is as at 30 September. Which sentence do you give him?
    Right: "94 percent on 30 September 2026, by the company's own figures." Wrong: "94 percent." Wrong: "About 94 percent today."
    Why: a number, a day and a name.

**Section 4**

12. A supplier wants 48,000 dollars in a coin whose own counter starts at 100,000. How does she turn it into money?
    Right: she needs somebody else who takes the coins, at his price. Wrong: at the company's counter, for a higher fee. Wrong: the network pays her out.
    Why: there are two counters, and she stands at the second.
13. On a Saturday a coin changes hands at 90 cents. The company says that every dollar is there. What do you know?
    Right: that its counter is shut until Monday, and that somebody did not want to wait. Wrong: that the money is gone. Wrong: that the price will be back on Monday.
    Why: a price at the second counter is about waiting as well as about money. What Monday brings, nobody knows on Saturday.
14. "80 cents on the network, against 5 dollars at the bank." What is missing?
    Right: both ends: paying in and changing, changing back and paying out. Wrong: the speed. Wrong: the number of payments.
    Why: in the Bank of Italy's test the network was 0.80 of 5.40 dollars [BDI].
15. On 15 January 2027 somebody says: "In the US they have to pay within two business days." What do you answer?
    Right: "That rule starts on the 18th, for the issuers under one regulator. And they may get more time, if more than 10 percent is asked back within a day." Wrong: "That's right." Wrong: "Only if you live in the US."
    Why: a place, a date and the small print [OCC].
16. Tomasz says: "It's on a blockchain, so nobody can stop it." You have one minute and the terms. What do you do?
    Right: type suspen and freez into the paper, and read him the sentence. Wrong: ask him which blockchain. Wrong: agree, because the list has no owner.
    Why: the list may have no owner, and the token still has an issuer. In all ten tokens that we checked, somebody holds a switch [SWITCH-TEST].

**Section 5**

17. "Stablecoins moved 90 trillion dollars, more than any card network." What do you ask?
    Right: How much of it was payments? Wrong: Which card network? Wrong: How many people have a wallet?
    Why: 0.49 of 89.98 trillion was labelled as payments [VISA].
18. A platform doubled in a month. You learn that one bank moved its whole loan book there. What do you write?
    Right: the growth with that bank, and without it. Wrong: "doubled in a month". Wrong: nothing, because it is not real.
    Why: it is real, and it is one item.
19. A figure on last summer's slide was 1.79 trillion. The same source now says 275 billion for the same month. What do you do?
    Right: replace it, and write the day of the new count beside it. Wrong: leave it, because it was right at the time. Wrong: write "between 0.3 and 1.8 trillion".
    Why: the source changed what it counts, and said so [VISA-LOG].

**Section 6**

20. "One token, one gram of gold." A colleague wants to collect 500 grams. What do you look for?
    Right: the smallest amount for collecting metal. Wrong: today's gold price. Wrong: how pure the gold is.
    Why: in the folder the metal starts at 12,442 tokens.
21. The token list says that the units belong to wallet X. The fund's register says Y. Who gets the money?
    Right: whoever the terms say. In the papers that we read, the register decides. Wrong: always X, because nobody can change the list. Wrong: whoever asks first.
    Why: two records need a sentence that says which one counts.
22. Claude gives you five quotes with page numbers. You search for them, and two are not in the paper. What now?
    Right: both come off the sheet. Look at those pages yourself, and count whether a page is missing. Wrong: ask Claude whether it is sure. Wrong: keep them, because the other three were right.
    Why: the check is the search, not the answer to "are you sure?"

**Section 7**

23. You type "debt" into a paper and land on "do not constitute debt obligations". Which box is it?
    Right: not the box for debts. Type "on trust" next. Wrong: the box for debts, because the word is there. Wrong: it fits no box.
    Why: a hit is only as good as its sentence.
24. The app says "Own Saltmarsh Foods". The paper says "debt of Curlew Certificates". Whose bad year can hurt the holder?
    Right: Saltmarsh's, through the price, and Curlew's, because it owes the money. Wrong: only Saltmarsh's. Wrong: only the app's.
    Why: a debt adds a second company that can let you down.
25. From abroad, one product turns a dividend of 0.50 into 0.35, another into 0.325. What makes the difference?
    Right: the issuer's own fee. Wrong: the tax. Wrong: the exchange rate.
    Why: the tax is the same 0.15 in both. The fee of 5 percent is 0.025.
26. At three in the morning a token shows 100 dollars. Its pool holds 92 dollars in all. A colleague brings 100 dollars' worth. What comes out?
    Right: about 31 dollars. Wrong: 100, less a small fee. Wrong: 92.
    Why: 46 in cash, times 100, divided by 146.

**Section 8**

27. "Instant settlement will free our cash." What do you ask?
    Right: How much do we need in the morning, with netting and without? Wrong: How many seconds is instant? Wrong: Which blockchain?
    Why: in the six trades, 100 is enough with netting, and 130 to 400 without.
28. A bank offers "our own stablecoin". Its paper says "a deposit with Wigeon Bank". What is it?
    Right: a deposit token. The bank owes the money, and the money stays there. Wrong: a stablecoin, because it is worth one dollar. Wrong: e-money.
    Why: the paper decides, not the name.
29. One bank runs the ledger, and the paper receipt stays the legal document. The project saves five days. What do you write?
    Right: not yet, with the two reasons. Wrong: yes, because five days are five days. Wrong: no, because it is a blockchain.
    Why: a reason that somebody could remove is more use than a verdict.

**Section 9**

30. "It is licensed in the EU, so our money is protected." What do you answer?
    Right: "Licensed for what, by whom? And is its counter open today?" Wrong: "Then we are fine." Wrong: "A licence means nothing."
    Why: StablR was on the list, and its counter was shut [EMT-CSV], [STABLR-DEC].
31. Three notices say "temporarily suspended", the fourth says "suspended". What do you do with last month's sheet?
    Right: change lines three and four and the date at the foot, and tell whoever has the old one. Wrong: nothing, because the terms are the same. Wrong: throw it away.
    Why: the newest notice is read last, and it counts first.
32. At the table: "Is it safe, yes or no?"
    Right: "A paper can't tell me that. It tells me who has to pay us, who can stop it, and what it doesn't say." Wrong: "Yes, it is backed." Wrong: "No, it is crypto."
    Why: both short answers promise something that you cannot know.

---

# Part D. Assignments, role plays, labs

## Assignments, one a section

Each has a basic task, a harder one, and the finished example in `answers/`.

| Section | Basic | Harder |
| --- | --- | --- |
| 1 | The sheet for the Dunlin Dollar | Line four for a token that somebody at work has mentioned, from its own public paper |
| 2 | The money map, five rows from the folder | One more row, for the app you pay with yourself. Your own numbers stay with you |
| 3 | The reserve sheet and one sentence for Samir | The same sheet for one real coin, from its newest report [CIRCLE-TR] or [TETHER-BDO] |
| 4 | The exit page and the answer to Beatriz | The same page with your own bank's prices |
| 5 | Piet's slide, corrected | A number from last month's news, through the five questions |
| 6 | The sheet for Turnstone House | Which register would you open in your own country, and what does an extract cost? |
| 7 | The page for the committee | The same page for paper E |
| 8 | The page for Project Estuary | The same seven questions for a project in your own firm, without names |
| 9 | The Redshank sheet in ten minutes | The Thursday page for a real product, said aloud in two minutes |

## Role plays

The person is played by Udemy's AI. The brief goes into the form, the last line is what the learner sees. Reading tasks only: nobody is told what to do with money.

**RP1. Orla and the letter (5 minutes, section 3).** The AI is Orla, finance director, friendly and short of time. She has letter C from `3-four-letters.pdf` and believes that a signed letter is an audit. She asks twice: "But it's signed, isn't it?" She gives in when the learner has named the verb, the days and who asked for the letter. She does not accept a word that she would have to look up. **You pass when** she can repeat your sentence to somebody else.

**RP2. Beatriz on Friday evening (5 minutes, section 4).** The AI is Beatriz, warm and under pressure. She wants 48,000 dollars in Dunlin Dollars tonight. She says "My neighbour does it every week" and "But it's free". She calms down when she hears a day, an amount and a reason. **You pass when** you have said no to tonight, named the counter that starts at 100,000, and given her Wednesday.

**RP3. The salesperson from Wigeon Bank (5 minutes, section 8).** The AI sells the Wigeon Token, is honest, and answers only what it is asked. It mentions "only for our own customers" if somebody asks who can receive it. **You pass when** you have asked all five questions, found out that Beatriz cannot have it, and thanked them without signing anything.

**RP4. The director who has read one article (3 minutes, section 9).** The AI is a director at Saltmarsh Foods. "It's bigger than Visa, it's instant, and we have nothing." **You pass when** you have corrected one number with its source and date, said what we do not know, and named who finds out by when.

## Graded labs

Each is one task and one picture that the learner uploads. First check Udemy's list of tools: if it has no place for a PDF and a sheet, use the assignment instead.

- **L1, section 1.** The Dunlin sheet. Passed: five lines, each with a page number; line one has "unsecured claim"; line three has 100,000; line five has "unsecured creditors" or the sentence without a scheme. Needs revision: a quote from the press release on any line.
- **L2, section 8.** The six trades. Passed: A pays 70, C pays 30, B gets 70, D gets 30, and 100 moves. Needs revision: 400, or a plus where a minus belongs.
- **L3, section 9.** The Redshank sheet. Passed: line one has "profit participation note"; line three has 31 March 2027; "not stated" appears at least once. Needs revision: the word deposit on line one, unless "not" stands in front of it.

---

# Part E. Sums and tests

## Every sum in the made-up files

| File | Sum | Result |
| --- | --- | --- |
| `2-shared-list.xlsx` | 66,500 + 0 + 6,100 + 34,900 + 12,500 | 120,000 |
| `3-dunlin-reserve-report.pdf` | 96.0 + 104.0 + 148.9 + 61.0 | 409.9 |
| | 415.9 / 412.6 | 100.8 percent, as printed |
| | 409.9 / (412.6 + 22.4) | 94.2 percent |
| | (409.9 - 61.0) / 435.0 | 80.2 percent |
| | 30 September to 14 December 2026, to 14 January 2027 | 75 days, 106 days |
| `4-message-from-beatriz.txt` | 48.00 + 72.00 + 0.80 + 216.00 + 0 | 336.80 dollars |
| | 35.00 + 288.00 | 323.00 dollars |
| | 0.70 percent of x + 0.80 = 35 + 0.60 percent of x | x = 34,200 dollars |
| `5-three-headlines.pdf` | 31.5 + 6.1 + 1.9 + 0.5 | 40.0 billion |
| | 52 + 8; 20 - 17 | 60 billion; 3 million |
| `6-whimbrel-gold-terms.pdf` | 400 x 31.1035 grams | 12,441.4 grams |
| `6-turnstone-house-brochure.pdf` | 50,000 x 40 | 2,000,000 dollars |
| `7-five-papers.pdf` | 0.50 - 0.15; 0.50 - 0.15 - 0.025; 0.50 x 0.85 | 0.35; 0.325; 0.425 |
| `8-six-trades.pdf` | 100 + 80 + 90 + 60 + 50 + 20; after netting | 400; 100 |
| `8-project-estuary.pdf` | 1 + 1 + 5 | 7 days |

## Tests before release

1. Every search word in this file lands on the pages named here, in the finished PDF, in two different readers.
2. Somebody who has not read this file does the tasks of sections 1, 3 and 9 with a clock. If the Dunlin sheet takes longer than ten minutes, shorten the terms, not the promise.
3. The answer sheets are opened last, and compared line by line with the files. One wrong page number costs more trust than ten typing mistakes.
4. Every made-up page has its line at the foot, also in the short prospectus.
5. Names checked against registers (rule 9).
6. The real facts in part B are read again on the day of upload: the notice of the company in lecture 1.1, the five clocks, the calendar, the 43 links.
7. The files are free of macros, of links to shops, and of anything a learner would have to sign up for.
