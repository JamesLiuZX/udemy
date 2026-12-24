# The channel: name, pictures, text, set-up

There is no channel yet. This folder holds what it needs, so that opening one takes twenty minutes.
James picks the name. Nothing here has been uploaded anywhere.

---

## 1. The name

| Name | For | Against | Handle on YouTube, 24 December 2026 |
| --- | --- | --- | --- |
| **Your own name** | The films on money, crypto and law need a real person near the start anyway. It stays yours when the topics change | It ties every film to you. Needs clearance | You know it best |
| **Tested on a Tuesday** (our pick, if it isn't your name) | Says what we do and how calmly. Easy to say, easy to remember | Long for a round picture. Promises a day: long pieces go out on Tuesdays | `@testedonatuesday` was free |
| **Marked Twice** | Short. It is our own rule: every answer is marked twice, by a marker that doesn't know which request it came from | Needs the line under it before anybody understands it | `@markedtwice` was free |

Taken on that day: With Receipts, Show Your Working, Were We Right?, Count It Twice, Half Right.
**Not checked:** trade marks, a web address, the same name on X, LinkedIn and Udemy. Look before you print it on anything.

The line under every name: **We run the test. You get the receipt.**

---

## 2. The pictures

| File in `pictures/` | What it is |
| --- | --- |
| `code-tuesday.png`, `code-twice.png`, `code-own-name.png` | A barcode in which every bar is one of our tests. Black: we were right. Red: we were wrong. Half and half: partly. A thicker bar means more answers. A television also shows the list |
| `drawn-tuesday.png`, `drawn-twice.png` | The people of the lectures hold up a till receipt with the name on it |
| `sign-blue.png`, `sign-red.png`, `sign-ink.png`, `sign-green.png` | The round picture: a receipt with a tick. The same sign stands on the last card of every film |

All banners are 2560 x 1440. Phones show the middle 1546 x 423 of that, computers the full width at the same height, televisions everything.

The barcode reads its numbers from the table in `lab/README.md`. After new tests, make it again:

```bash
node studio/tools/stills.mjs studio/channel --scenes banner-code.js --width 2560 --png --out studio/channel/pictures
```

For another name, change the last line of `banner-code.js` or `NAMES` in `banner-drawn.js`.

---

## 3. The text for "About" (about 890 characters)

> We run the test. You get the receipt.
>
> Films about the things that everybody has to deal with now: AI at work, your savings, your next job interview, and what you really own when you buy a share or a token.
>
> Before we say that something works, we try it. We write down what we expect, run it many times, mark the answers without knowing which is which, and show you what came out. Quite often we were wrong. Then that's in the film.
>
> No tips on what to buy, no shortcuts to riches. One idea at a time, drawn from scratch, with every source listed under the film.
>
> How it's made: Claude, an AI, helps to research, draw, count and write. A person decides what goes out, and answers for it. If a computer reads the text, the film says so at the start.
>
> Education only, not financial or legal advice.
>
> Found a mistake? Write to [INSTRUCTOR-INPUT: the address from studio/channel.yaml]. Corrections go under the film, with the date.

---

## 4. Four playlists

| Playlist | First film in it |
| --- | --- |
| AI at work, tested | F4, one Monday and four office jobs |
| Your money, drawn | F1, index funds with fifty coins |
| Who owns what | F2, whose name is on your Apple shares |
| Getting the job | F3, the interview that scored 90 and 36 |

---

## 5. Opening it: twenty minutes, once

The facts come from YouTube's own help pages, read on 24 December 2026
([features](https://support.google.com/youtube/answer/9890437), [branding](https://support.google.com/youtube/answer/10456525), [end screens](https://support.google.com/youtube/answer/6388789)).

1. **Create the channel** in YouTube Studio, with the name and the handle.
2. **Give it your phone number.** Without that check there are no thumbnails of your own and nothing longer than 15 minutes.
3. **Decide on the second check** (an ID or a short video of you, or a longer channel history). Only then do links in descriptions become clickable,
   chapters and pinned comments work, and only then can you test three titles or thumbnails against each other. The slate (`docs/21-content-slate.md`)
   counts on that test. Not every country offers the check. Settings, Channel, Feature eligibility shows what you have.
4. **Upload the banner and the round picture.** Banner: 6 MB at most. Round picture: shown at 98 px. The watermark is a square of at least 150 px, under 1 MB: `sign-blue.png` again.
5. **Paste the "About" text** and add the contact address.
6. **Set the upload defaults:** language English (United Kingdom), category Education, comments on, and the description block that `publish.py` writes.
7. **Make the four playlists.**
8. **Fill in `studio/channel.yaml`:** name, contact, what you own. Every film waits for those lines.

Before each film: `python3 studio/tools/publish.py episodes/<slug>` writes `build/upload.md` with the title, the description, the chapters, the sources and a list to tick.
The end screen goes on the last 8 seconds: one video on the drawn frame, the subscribe button on the round sign.
