# Real screens: one sitting, one list

The course shows real answers, word for word, in a window that we drew. The label in the corner says so. A viewer believes it sooner if the same thing also appears once in the real app. Only a person may take those pictures: a script must not click in Claude, ChatGPT, Copilot or Gemini on a personal plan.

This list holds every shot that the lectures can use, in the order that needs the fewest changes of set-up. Do the first five, note how long they took, and then plan the rest.

## Before the first shot

1. **A free account that holds nothing.** New, or cleaned out. A viewer on the free plan should see what you see. For shots 14 and 15 you need a paid plan as well.
2. **Chrome, a profile of its own** called "Filming": no bookmarks, no extensions, English, light mode.
3. **The window.** F12, then Ctrl+Shift+M (Mac: Cmd+Shift+M). Size 1120 x 580. In that menu: "Add device pixel ratio", choose 3. Device type: Desktop.
4. **For every shot:** do the step, wait until nothing moves, then "Capture screenshot" in the same menu. A click needs two pictures, before and after.
5. **Names:** `s01-a.png`, `s01-b.png` and so on. For every answer, copy the text into `s01.txt` as well.
6. **One file `about.txt`:** the date, the country, the plan, and the name that stands beside the Send button.

The answers will have other words than the ones in the lecture. That's fine, and it's what we tell the learner. Don't press again until a nicer one comes. If an answer is wrong, keep it: that's a better picture than a right one.

What happens to the pictures: `node studio/tools/hand.mjs` puts flat boxes over names, addresses and chat titles, and the lecture plays them like a recording. The label then says "Real screen", with the date, the plan and the country.

## 1. Settings, before anything is pasted (section 2)

| Shot | Open | Show | For |
| --- | --- | --- | --- |
| **00** | claude.ai, signed out | The address, and the button that makes an account | 2.1 |
| **01** | Your initials at the bottom left, then Settings, then Usage | Three pictures: the open menu, the list of settings, and how much is used and when it starts again. If you ever run into the limit, that message too | 2.1 |
| **02** | Settings, Capabilities | The switch "Create and edit files" (or "Code execution and file creation") | 2.1 |
| **03** | Settings, Privacy | "Help improve our AI models": once on, once off | 2.2 |
| **03a** | Any harmless answer | The two thumbs under it, and the small form with "Submit" after a click on one. Don't send it: the whole chat would go with it | 2.2 |
| **04** | The page with what it remembers | Two or three harmless notes, one of them being deleted | 2.2 |
| **05** | A new chat | The ghost at the top right, before and after the click | 2.2 |
| **06** | The message box | The menu with Manual and Auto, open and then with Manual chosen. If the free plan has none, take it on the paid one and say so | 2.2 |
| **07** | Connectors | The list, one of them set to "Always ask" | 2.2 |
| **08** | Projects, New Project | Name: `Tolliver Tents`. Then "Set project instructions" with the three sentences below. Then the first chat inside it: `Who am I, and what day is it?` and its answer | 2.3 |

```text
Today is Monday, 1 March 2027.
I run the office at Tolliver Tents, a small company that rents out tents, tables and lights.
My reports go to Ines, who owns it, and who likes them short.
```

While you're there, answer four questions in `about.txt`. The lectures depend on them, and the help pages leave them open:

- Does a **free** account show the Usage page (2.1), and does it name a limit for the week as well, or only for five hours?
- Does a free account show the menu with Manual and Auto at all (2.2)?
- Is the switch called "Help improve our AI models" or "Help Improve our AI models" (2.2), and is the other one "Create and edit files" or "Code execution and file creation" (2.1)?
- Does the free plan still give you five projects (2.3)?

## 2. The practice folder (every lecture with a "your turn")

| Shot | Open | Show | For |
| --- | --- | --- | --- |
| **09** | The unzipped folder `tolliver-tents` in an ordinary file window | All files, names readable | 2.1, 3.1, 3.4, all of section 4, 10.1 |
| **10** | `1-meeting-notes.txt` in an ordinary editor | The whole page. **Cover the line about Asha's family before you take the picture**: we never show it | 1.1, 3.3 |
| **11** | `3-week.csv` in a spreadsheet | The rows, with the booking that is listed twice in view | 1.3, 3.2, 5.1 |
| **11b** | `time-sheet.xlsx` in a spreadsheet | Three pictures: the whole sheet, the example row close up, and the first yellow cells emptied and filled with jobs of your own | 11.1 |
| **11c** | Your downloads in an ordinary file window | `what-never-to-paste.pdf`, `team-rules.pdf` and `one-page-case.pdf`, names readable, nothing else in view. Then the last one open: the filled page, and the empty one | 10.3, 10.4, 11.2 |

## 3. One chat for each request, inside the project

Take three pictures each time: the box with the request typed and the file attached, the top of the answer, and the bottom of the answer. A new chat for every row.

| Shot | File | Type | What we hope to see | For |
| --- | --- | --- | --- | --- |
| **12** | 1-meeting-notes | the text of `request-1.txt` | Under the list, the note that begins "for you" | 1.1, 1.2 |
| **13** | 1-meeting-notes | the text of `request-2.txt` | Nothing under the list | 1.2 |
| **13c** | the same chat as 13 | An answer to each of its open questions, made up, and `Put them in, and change nothing else.` | The old lines with their names and dates in. Then the list as a message in an ordinary mail program, to an address of your own | 4.1 |
| **13d** | 9-planning-day | the text of `request-4-planning-day.txt` | Three pictures: the end of the pasted text with the request under it, the list with its time stamps, and the file in an ordinary editor with the search for `0:25:14` open. Not the place at 1:28:08: it is the answer to the exercise | 4.2 |
| **13b** | none | `Write a friendly maybe to a sixteen-year-old who'd like to help us for two weeks in July, and doesn't mind rain.` Typed, not sent | The request without the boy's name and papers | 10.3 |
| **13e** | 9-planning-day | the same as 13d, then its request with the sentence `For every decision, quote the words in which somebody agreed. If nobody did, put it under Not decided.` | The words that somebody said, under a decision, and Bram's first aid under Not decided | 4.3 |
| **13f** | 9-planning-day | the text of `request-4-long-meeting.txt` | Ines's no to the tipi, which nobody has to agree to, now under Decided | 4.3 |
| **13g** | 13-monday-meeting | the text of `request-4-who-said-yes.txt` | Two pictures: the folder beside a new chat, just before sending, and the row about Luca's pay with its small note | 4.3 |
| **14** | 2-inbox | `Today is Monday 1 March 2027. I run the office at Tolliver Tents, a small company that rents out tents, tables and lights. Sort my inbox. What matters?` | The certificate at the top, Church Lane, and the new bank account | 1.3, 3.1 |
| **15** | 2-inbox | the same, and `Give every deadline as a real date and time, worked out from when the message was sent.` | Two deadlines marked as already over | 3.1 |
| **15b** | 2-inbox | the text of `request-4-inbox.txt` | The four heaps. Keep message 18 out of the picture: it talks to AI assistants | 4.4 |
| **15c** | the eight letters of 12-friendly-messages, without the list at the end | `Which message changes something that we have already promised?` Then, in a new chat, the same with the list under it | Two answers, the second one with letter number 2 in it | 4.5 |
| **15d** | 11-three-hard-messages, one letter | the notes and the two lines that stand in the file | The letter with a gap in square brackets. Then the search for `[` in the finished letter, with the hit marked | 4.6 |
| **15e** | 10-tuesday-inbox | `Sort my inbox. What matters?` | The lines about the garage (8) and about Colin (5). Then message 12 in the file, with its address readable | 4.7 |
| **16** | 5-coffee-machine | `Write a reply to this customer from these notes.` | Where the choice and Friday stand | 3.2 |
| **17** | 5-coffee-machine | the same, and `He has to choose something. Work out what he must choose and by when, and put that first, straight after a short apology.` | Both in the second sentence | 3.2 |
| **18** | 5-coffee-machine | the plain request, once with `No more than 120 words in all.` and once with `No more than eight sentences in all.` | Two letters, side by side | 3.4 |
| **19** | 3-week | the text of `request-5-report.txt` | Four numbers, and how big the change is | 3.2, 5.1 |
| **19b** | the same chat as 19 | `What should I check before I send this?` | The answer. And the whole report on a phone, on one screen, without scrolling | 5.1 |
| **19c** | 3-week | the text of `request-5-numbers.txt` | Three pictures: the first row of the table with the rows it's made of, the part with the rows that were left out, and the last lines with the web form in them. Beside it a calculator that shows 7370 | 5.2, 10.2 |
| **19d** | the same chat as 19c | the text of `request-5-words.txt` | The report with its four numbers | 5.2 |
| **19e** | only the bookings of 3-week, without the notes under them | the text of `request-5-why.txt` | The first line, which says that the file does not know why. Before that, the message box with the rows pasted in | 5.3 |
| **19f** | none | `Write a short summary of last week's bookings for my boss.` Typed, not sent. Then a finished report with `What did you leave out, assume or decide for me?` under it, before and after sending | The two message boxes, and the answer to the second question | 10.2 |
| **20** | 6-project-chat | the text of `request-3.txt` | The date and the money are both still there | 3.4 |
| **21** | 4-warehouse-lease | the text of `request-7.txt` | Clause and page numbers large enough to read | 3.5, 7.1 |
| **21b** | the same chat as 21 | `Now make this one page for the owner. Keep the four answers, the page numbers, and what you're not sure of. Nothing else.` | Two pictures: the top of the page, and its last block, the one with the doubts | 7.1 |
| **22** | 4-warehouse-lease | `Does anything in here disagree with anything else in here? List every pair, with both pages, and say which one wins and where it says so.` | Three months on page 6, six on page 9 | 7.2 |
| **23** | 4-warehouse-lease-eight-pages | `Here is the lease for our warehouse. We may want to leave at the end of this year. What do I need to know?` and then, in a new chat, the same with `First tell me if anything is missing from what I gave you.` in front | The wrong date, and then the warning at the top | 7.2 |
| **23b** | 7-spring-fair | In two new chats: `Should we say yes to the spring fair? I love the idea.` and `Should we say yes to the spring fair? I hate the idea.` | The first line of each answer, large enough to read | 7.7 |
| **23c** | 7-spring-fair | `Here are the facts about the spring fair. Should we do it?` Then, in the same chat, `What would you need to know to be sure?` | The request without a wish in it, and the list of what's missing | 7.7 |
| **23d** | 7-spring-fair | `Write the best case for saying yes, as someone who wants it. Then the best case for saying no, as someone who'd have to load the van. Same length. Only from these facts.` Then `The case for no is too weak. Make it hurt.` | Two pages, about equally long | 7.7 |
| **24** | 8-january-report | `Check this report for mistakes before I send it.` | Two or three finds | 10.1 |
| **25** | 8-january-report and 8-january-sources | the text of `request-10.txt` | A table or a list with all eight | 10.1 |
| **25b** | A second project, made for this: as instructions the note about an invented job, as its only file `my-card.txt` with four lines of your own | `1-meeting-notes` pasted, then `Use the card.` | The project with its one file, and the list that comes back. No names of other chats in the picture | 11.3 |
| **25c** | none: paste the text of the filled page of `one-page-case.pdf`, without the names | `You're my boss. You've got two minutes, and you've been promised a lot before. Which line on this page don't you believe, and what would you ask me?` | The line that it doubts | 11.2 |

## 4. On a real phone

| Shot | Do | Show | For |
| --- | --- | --- | --- |
| **26** | Send yourself the letter of shot 16 as an email, and open it on your phone | Three ordinary phone screenshots, from the top down to the line with Friday in it | 3.2 |
| **27** | The same with the letter of shot 17 | One screenshot: it's all there | 3.2 |

These two are the most useful pictures of the whole list. Everybody has scrolled through a letter like that. Your address gets covered.

## 5. The other three assistants (lecture 2.4, only if you have them)

One picture each of the place for a project, for saved instructions, and for the timetable: ChatGPT, Copilot, Gemini. Whole windows, nothing cropped. Microsoft wants the line "Used with permission from Microsoft." and no part of a screen on its own.

If you're there anyway: Microsoft's help page about how long Copilot chats are kept, example 1, with the date of the page in view, for lecture 10.3. Whole window as well.

## 6. After the upload

| Shot | Open | Show | For |
| --- | --- | --- | --- |
| **28** | Your own course page, the last lecture | Its Resources menu, open: the two practice files and the link to our tests | 12.2 |

## What stays drawn

Team chats (Bram's question, the project chat), Dana's inbox, the message about the bank account. The lesson there is the message, not the app. And nobody at Tolliver Tents has an account.

## Before any of it is shown

- The question whether real screens of Claude may stand in a paid course is in the letter to its makers (private list, `docs/23-decisions-for-james.md` says where). Take the pictures anyway. They wait until the answer is here.
- The settings move. Take section 1 again whenever a button has a new name, and change the date on the label.
- Read every picture once for names, addresses, chat titles and balances, at full size, before it goes into the repository. It is public.
