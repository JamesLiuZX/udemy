# Voice, music and sound tools, December 2026

Track 11. Researched 23 December 2026 (UTC), which was already 24 December in Singapore. Every page, price, licence and leaderboard was read that day unless the sources table says otherwise. One researcher gathered the evidence. A second re-opened the pages that matter most, tested the fixes on copies and wrote this file (section 10).

Tags such as [B1] point to the sources table in section 9. The other labels are explained at the end of section 1.

## 1. What this means for us

1. **Stay on Kokoro for now.** In the main public test with paid listeners, no free voice that runs on our machine is clearly better at narration. The nearest small rival would win 52 of 100 blind pairs against Kokoro. The best paid voices would win about 80 [B1] (section 2.1).
2. **The real step up is James's own voice, recorded or cloned with his consent.** Recording already works in the studio and costs nothing. File 15 (`15-policy-and-compliance.md`) asks for it on every money, crypto and legal piece. A clone, or Kokoro, can do the rest.
3. **Any computer voice has to say so at the start.** YouTube wants no label on a clone of your own voice [D1]. The European Commission does. Its guidelines of 12 November 2026 give the cloned voices of a podcast's own presenters as an example of a deep fake, and they cover people outside the EU who post "on the globally accessible internet" [D11]. A realistic stock voice is probably caught as well (my reading). None of our five scripts says it yet.
4. **Replace our word-timing model.** Its licence bars commercial use ("CC-BY-NC 4.0") [A1], and paid courses are commercial. Kokoro already knows when it starts each word, and its own times are closer: 73% within one video frame, against 60% for today's method (our test, 86 words). The change is written and tested on a copy (section 3.3).
5. **Never let Kokoro read raw numbers, codes or names.** It came 43rd of 44 in a pronunciation test checked by people: 55.5% right [B7]. Our scripts already spell out numbers. The gap that is left is words that change their sound: Kokoro reads "Markets close at four" as "cloce", and no transcript check can catch it. A scan of the text can, and it has already found one mistake in our scripts (section 2.6).
6. **Write longer spoken passages.** Kokoro is best between 100 and 200 sound characters, about 19 to 38 words, and weak on very short lines [V2]. In our five scripts, 60% of the passages are shorter than that.
7. **Keep our loudness targets: -14 LUFS for YouTube and X, -16 for Udemy and podcasts, true peak at or under -1 dB.** Only Apple publishes its own number for speech [L4]. YouTube's player carries -14 in its data [L1]. Udemy and X name none.
8. **Make three small sound fixes.** Bring the voice to one level before the compressors. Lay quiet room tone under speech, so that a pause is never digital silence. Raise the film's sound from 256 to 384 kbps, which is what YouTube asks for [L3]. Each is one to three lines (section 5.3).
9. **Keep making our own music and effects.** Borrow only CC0 recordings (given away without conditions). Never register any of it with Content ID, because YouTube does not accept loops, effects or openly licensed sound as proof of ownership [M2].
10. **If James wants to buy a voice, the price is small but the dates matter.** A ten-minute film costs $0.12 to $0.72. A ten-hour course costs about $7 with Voxtral, $17 with Gemini from January, and $22 or $44 with ElevenLabs. OpenAI's three older voices shut down on 6 January 2027 [P3]. Gemini's price doubles on 1 January 2027 [P4].
11. **No meter can tell us that a voice sounds human.** Across 11 models, the usual machine score had almost no link with what listeners chose: 0.05, where 1 would be a perfect match (our sum). Machines catch faults. People choose voices (section 6).

### Only James can do these

- **Say yes or no to trying a new voice** (section 7.2). Until he does, nothing is installed or run.
- **Choose the narrator:** Kokoro, his own recording, or a clone of his own voice. This is decision 1 in file 15 (section 6.1).
- **Give the consent for a clone.** ElevenLabs and Google both ask the owner of the voice to read something aloud as proof (section 2.5). He also opens the account and pays for it.
- **Record.** About 20 to 30 minutes makes a good clone. One to three hours is better [C1]. The same recording can be the narration.
- **Listen to every film once, on headphones, before it goes out.** Nobody who worked on this file could hear anything.

### Where this file corrects another file

- **`docs/07-tts.md` (August 2026)** says open-weight models "now win blind tests" against ElevenLabs, and that Chatterbox-Turbo was "Preferred over ElevenLabs by 65% in blind tests". That test was the maker's own, against an older and cheaper ElevenLabs model [V12]. On today's independent panel Eleven v4 would beat Chatterbox in 83 of 100 narration pairs [B1]. The same file keeps OpenAI's `gpt-4o-mini-tts` as the paid fallback. That model shuts down on 6 January 2027 [P3].
- **`studio/audio/voice.py`** says its word times are "right for any engine". The method does work for any engine. The model behind it is not licensed for paid work [A1].

### How to read this file

- **Board** means blind votes by listeners on a public leaderboard. **Rule** means the platform's or the licence's own words. **Vendor** means the maker's claim, not checked. **Our test** means measured here on 23 December, on clips that already existed or on text alone; nobody listened. **Judgement** means my reading. **UNVERIFIED** means do not rely on it.
- **Board scores** work like chess ratings. A lead of 100 points means winning about 64 of 100 blind pairs, 200 points 76, and 300 points 85.
- **LUFS** measures how loud something sounds over time. **dBTP** (true peak) measures the highest point of the wave. **Real-time factor** is the seconds of waiting for one second of speech, so lower is faster.
- **Word times** are the moments when each word starts and ends. Our pictures move on them. One frame of video lasts 33 thousandths of a second (33 ms).
- What I say about licences is my reading, not legal advice. Prices are US dollars without tax.

## 2. Voice

> **Status: choosing or trying a new voice model waits for James's approval. Until he decides, the studio stays on Kokoro (`af_heart`).** A hands-on comparison of new voice models was refused in this session on 23 December, so none was run for this file. One small model, Phonon, had been tried briefly before that. Its few numbers are in section 2.3 and are marked. Everything else here comes from public pages.

### 2.1 What listeners prefer

The best public test is run by Artificial Analysis. Paid native speakers hear the same text in two voices, do not know which is which, and choose one. Loudness is matched, and each model is tested with eight of its own voices [B2]. This is the board on 23 December 2026 at 20:39 UTC, with 113 models [B1]. "Narration" is its "Knowledge Sharing" group of texts, the closest to our work.

| Voice | For paid work? | All texts: score, rank | Narration: score, rank | Wins against Kokoro in 100 narration pairs (our sum) |
|---|---|---|---|---|
| Qwen-Audio-3.1-TTS-Plus | Paid service | 1365, 1st | 1377, 1st | 84 |
| Voxtral 3.1 (Mistral) | Paid service | 1344, 4th | 1347, 2nd | 81 |
| Eleven v4 Turbo | Paid service | 1347, 2nd | 1335, 3rd | 80 |
| Fish Audio S3 Pro | Paid service | 1340, 5th | 1328, 4th | 79 |
| Eleven v4 | Paid service | 1345, 3rd | 1317, 5th | 78 |
| Gemini 3.8 Flash TTS | Paid service | 1289, 10th | 1253, 15th | 72 |
| Ming-3.0-tts | Free, MIT. Needs a graphics card | 1175, 31st | 1160, 36th | 60 |
| OpenAI TTS-1 HD | Paid. Shuts down 6 January 2027 | 1109, 51st | 1120, 48th | 54 |
| Phonon 31M | Free, Apache-2.0 | 1105, 52nd | 1104, 54th | 52 |
| **Kokoro 82M (ours)** | Free, Apache-2.0 | **1060, 75th** | **1093, 61st** | 50 |
| Magpie 357M | Free, NVIDIA licence | 1061, 73rd | 1067, 72nd | 46 |
| Maya1 | Free, Apache-2.0 | 1048, 80th | 1048, 80th | 44 |
| Chatterbox | Free, MIT | 1021, 93rd | 1043, 82nd | 43 |

How to read it:

- **Phonon's lead over Kokoro in narration is inside the margin of error.** Kokoro's range is 1078 to 1108 and Phonon's is 1085 to 1123 [B1].
- **Our own voice is not on the board.** Kokoro is rated there with Emma, Fable, George, Isabella, Aoede, Bella, Fenrir and Michael. `af_heart` has no listener score anywhere we looked. Its maker gives it the only plain A [V2]. The choice of voice moves a model's score by 60 points on average [R1].
- **British narrators score lower on the small free models.** For UK voices reading narration, Phonon has 1067, Kokoro 1058 and Chatterbox 1026. For US voices they have 1142, 1126 and 1055 [B1].
- **The gap is closing.** On 9 October 2026 the best free commercial model was 264 points behind the best paid one [R1]. Today it is 190 behind [B1]. Look again every three months.

Other boards, for balance:

| Board | Date | What it shows |
|---|---|---|
| Intelligence, formerly Design Arena [B4] | 23 December 2026, 147,512 votes | Kokoro 1006, 28th of 36, and the highest free voice there. It wins 31% of its battles. Gemini 3.8 Flash leads with 1494. Eleven v4 has 1357 |
| Hugging Face TTS Arena V2 [B5] | 27 November 2026, open to any visitor | Chatterbox 1489, Kokoro 1476. The order is reversed, and the two are only 13 points apart |
| Hugging Face Open TTS Leaderboard [B6] | 23 December 2026 | No listeners. It measures speed and word errors, used in 2.2 |

### 2.2 The free models side by side

Speed is the real-time factor on the Hugging Face board's own CPU machine [B6]. That machine is faster than ours, so compare rows with each other only.

| Model, licence | Preset voices, and whose they are | CPU speed | Long passages | Pauses and emphasis | Word times |
|---|---|---|---|---|---|
| **Kokoro 82M**, Apache-2.0 [V1] | 54 voices, 8 languages. Trained on "permissive/non-copyrighted audio data" and on speech from large providers' closed models. The maker says no "custom voice clones" were used | 0.18 | The library cuts at 510 sound characters. It rushes above 400 [V2] | Punctuation, our own silences, exact sounds, stress up or down one step [V3] | Yes, from the model itself |
| Phonon 31M, Apache-2.0 for this size only [V4] | 42 English voices. Owners not stated [V5] | 0.06 | "prosody does not carry across the whole text" | None: no tags and no pronunciation list | No |
| ZONOS3-Mini, Apache-2.0 [V6] | 27 voices, 10 English. Each holds "the codes of a reference clip". Whose is not stated | 0.32 | Up to 10 minutes in one go | The best of the free ones: pause marks of 0.25, 0.5, 1 and 2 s, emphasis, exact sounds | Not from the model |
| Ming-3.0-tts 0.5B, MIT [V8] | Built-in English and Chinese voices such as US_Emma and UK_George. Owners not stated | Not practical. Slower than real time even on an A100 graphics card (0.66 times) | Not stated | Written instructions for emotion and style | Not stated |
| Spero-1, Apache-2.0 [V9] | Two voices from "licensed studio recordings with explicit consent for commercial and open-weight speech synthesis" [R1] | Needs a graphics card | Not stated | Not checked | Not checked |
| Kitten TTS 2 Mini, Apache-2.0 [V15] | 118 voices in 16 languages. Owners not stated | Runs on a CPU, speed not given | Not stated | Speed only | None listed |
| pokka, Apache-2.0 [V14] | 40 voices, some taken from public recordings of real people | 0.53 (Mini 0.10) | Not checked | Not checked | Not checked |
| Magpie 357M, NVIDIA Open Model License [V13] | Four of NVIDIA's own voices, and one real LibriVox reader | Not listed | Not checked | Not checked | Not checked |
| Chatterbox, MIT [V12] | It copies a reference clip, so it needs somebody's voice | Not listed | Not checked | Not checked | Not checked |

What this means:

- **On this machine only Phonon and ZONOS3-Mini are worth James's question.** Phonon is a little ahead on the panel and three times faster. ZONOS3-Mini has the controls we lack, but it is on no listener board, and its maker says the Mini "traded naturalness for control" [V7].
- **Spero-1 is the only model we found with documented consent for its voices.** Its score of 1437 is the maker's own [R1]. It needs a graphics card, which we do not have.
- **Do not start with Chatterbox.** "As of August 2026, Chatterbox is retired research and is no longer maintained" [V12].
- **Magpie gives us nothing.** It scores like Kokoro and gets far more words wrong: 8.67% against 1.84% [B6].
- **Do not use a voice taken from a real person's public recordings** unless the maker shows that person's consent (Judgement). Our own `af_heart` is not marked as a real person's voice, but its record is thin: the maker's list leaves its source quality and training time blank [V2].

**Free to download, but not for paid work:** Voxtral's open weights (CC BY-NC 4.0) [V11], F5-TTS (CC BY-NC 4.0) [V16], Fish S2 Pro and Drama 3, Breeze TTS 2 and XTTS v2 (the board's own licence flag [B1]). VibeVoice is MIT on paper, but its card limits it to research, and it adds a spoken disclaimer and a hidden mark [V10]. Higgs V3 lets creators use it in their own monetised videos with a visible credit [V17]. Its card does not name paid courses, and it scores 1031, below Kokoro [B1].

**Long readings.** A May 2026 study tested full-length speech [R8]. Free models keep the same voice throughout (0.93, against 0.96 for real speech). What falls away is the shape of the story: 2.67 for free models, 3.01 for paid ones and 3.94 for real speech. A machine did the scoring and Kokoro was not included. Our films are built passage by passage, so the voice cannot drift. The price is that every passage starts afresh, which is why passage length matters (2.6).

### 2.3 The one brief trial

The two Kokoro rows are our baseline, measured on the same 43 words.

| Voice | CPU seconds for one second of speech | Words a minute | Pitch spread, semitones | Status |
|---|---|---|---|---|
| Kokoro `af_heart` | 2.08 | 181 | 2.8 | In use |
| Kokoro `bm_george` | 1.99 | 177 | 3.4 to 3.7 | In use |
| Phonon, default voice | 0.49 to 0.62 for the three Phonon voices | 195 | 3.6 | tried briefly on 23 December before the comparison was stopped; not approved for use yet |
| Phonon, Easton | same range | 208 | 3.8 | tried briefly on 23 December before the comparison was stopped; not approved for use yet |
| Phonon, Miles | same range | 191 | 4.1 | tried briefly on 23 December before the comparison was stopped; not approved for use yet |

Nobody listened to these clips. They say nothing about which voice sounds better. For planning: Kokoro at 2.08 CPU seconds means about half a second of waiting for each second of speech when it can use all four cores, or about 21 CPU minutes for a ten-minute film.

### 2.4 Paid voices, for James to consider later

No paid service was called. A ten-minute film is about 9,000 characters. A long course is about 550,000 characters, or ten hours.

| Voice | Narration score [B1] | Price | Ten-minute film | Ten-hour course | Good to know |
|---|---|---|---|---|---|
| Voxtral Mini TTS 3.1 [P5] | 1347 | $13 per million characters | $0.12 | $7 | Public preview, released 21 December 2026. 43 voices, tags for pause, pace and emotion, voice cloning |
| Eleven v4 Turbo [P1] | 1335 | $40 per million | $0.36 | $22 | |
| Eleven v4 [P1] | 1317 | $80 per million | $0.72 | $44 | Written cues, exact sounds, and the time of every character [P10] |
| Cartesia Sonic 3.6 [P7] | 1290 | $49 a month for about 1,667 minutes | about $0.29 | about $18 | The $5 plan gives about 133 minutes and an instant clone |
| Gemini 3.8 Flash TTS [P4] | 1253 | By time: about $0.81 an hour now, $1.62 from 1 January 2027 | $0.14, then $0.27 | $8, then $17 | Preview |
| Inworld TTS-2 [P6] | 1277 on all texts | $20 per million | $0.18 | $11 | |
| Qwen-Audio-3.1-TTS-Plus | 1377 | $19.31 per million (the board's figure; maker's page not opened) | $0.17 | $11 | |
| Google Chirp 3 HD [P4] | 1062 on all texts | $30 per million | $0.27 | $17 | Level with Kokoro. No reason to pay |
| MiniMax speech-2.8-hd [P8] | 1172 on all texts | $100 per million | $0.90 | $55 | Dear for its score |
| OpenAI `tts-1`, `tts-1-hd`, `gpt-4o-mini-tts` [P3] | 1120 (`tts-1-hd`) | Do not start | | | All three shut down on 6 January 2027. Notice was given on 1 October 2026 |

ElevenLabs plans [P2]: Starter is $6 a month and brings the commercial licence and an instant clone. Creator is $22 ($11 in the first month) and brings the professional clone. Pro is $99 and Scale $299.

**If James wants one test (Judgement):** compare `af_heart` with Voxtral 3.1 and Eleven v4 on the same two minutes of our own script, by the blind method in section 6.3. Usage costs a few cents. He decides, and he opens the accounts.

### 2.5 James's own voice, or an approved clone

| Route | Cost | Work for James | State |
|---|---|---|---|
| **He reads each script** | Nothing | He reads it aloud once. A second reading of the hard lines is normal | **Works today**, with `--recorded` or a `recordings/` folder |
| Professional clone | From $22 a month, plus use | 20 minutes to 3 hours of clean speech, once, and a reading check | Waits for approval |
| Clone from a short sample | Use only, or from $5 a month | 10 seconds to 2 minutes, and proof of consent | Waits for approval |

**What each cloning service asks for**

| Service | Sample | Consent | Limits |
|---|---|---|---|
| ElevenLabs, professional [C1] | At least 30 minutes, one to three hours ideally. "Eleven v4 produces a great result with about 20 minutes of audio" | A reading check. "Even with their consent, you cannot clone someone else's voice" | Creator plan or above. Below that plan the clone stays in the account but cannot be used. Training takes 3 to 6 hours |
| ElevenLabs, instant [C2] | One to two minutes, no more than three | You confirm that you "have the right and consent" | Starter plan or above |
| Google, voice replication with Gemini 3.8 TTS [C4] | 60 seconds of clean speech, WAV, 24 kHz | He records this sentence: "I am the owner of this voice and have consented to the creation of a synthetic model of my voice through the use of Google Cloud." | Preview. Adults only. A stored voice is deleted a year after its last use. The older Chirp 3 route takes no new users [C5] |
| Mistral [C6] | Instant and professional cloning [P5] | You may not "clone voices without explicit consent" | Preview |
| Cartesia [C7] | 10 to 60 seconds. Longer keeps the accent better | Wording not found | Pro plan or above |

**What each platform says**

| Platform | His own recording | A clone of his own voice | A stock synthetic voice (Kokoro) |
|---|---|---|---|
| YouTube [D1] | Nothing to do | No label. The list of things that need none includes "Cloning one's own voice to create voice overs or dubs" | Not mentioned either way. A label is needed when something "Makes a real person appear to say or do something they didn't do" |
| Udemy [D2] [D3] | Nothing to do | Allowed. The sentence "This course contains the use of artificial intelligence." goes first in the description. Udemy's own guide suggests "voice clones to fix mistakes without reshooting" [D4] (older) | Allowed with the same sentence. One stock voice was turned down as "not natural enough" on 29 May 2026 [D5] |
| Apple Podcasts [D7] | Nothing to do | You must "prominently disclose this to audiences in the content and metadata for each episode and show" | The same |
| Spotify [D8] | Nothing to do | No duty to disclose found. It bars "Content that promotes manipulated and synthetic media as authentic in ways that pose the risk of harm" | The same |
| X [D9] | Nothing to do | UNVERIFIED. The rule page refused us, and a search index showed only a ban on deceptive media | The same |
| European Union, AI Act Article 50, since 2 August 2026 [D10], with the Commission's guidelines of 12 November 2026 [D11] | Nothing to do | **Say so at the start.** Among its examples of a deep fake: "AI-generated audio involving voice cloning of a newspaper podcast's regular presenters and a guest interlocutor discussing some news events" | **Say so at the start too** (my reading). The guidelines count a "voice", and it is enough that the person "can plausibly exist" |

YouTube adds: "Disclosing AI content alone won't limit a video's audience or impact its eligibility to earn money." [D1] The European notice is due by the "first exposure", for example "at the start of a video" [D11]. So one line at the start covers every platform. File 15 has the words ready (section 4.2, blocks B and C).

**Which voice for which subject.** YouTube does not pay channels whose AI personas pose as experts on money, health, law or politics. File 15 (sections 1.3 and 6.1) therefore asks for James's own recording on money, crypto and law. For AI at work and for careers it allows a labelled copy of his voice, or a labelled stock voice. Of our five scripts, three need his recording: `fifty-coins`, `apple-register` and `two-doors`.

**How good are clones? What we know**

- **Copies from a short clip.** Artificial Analysis gives every model the same eight professionally recorded voices to copy (59 models, 214,767 samples) [B3]. The best is QwenAudio4-TTS-Preview with 1263. Voxtral 3.1 has 1168, Eleven v4 1159 and Gemini 3.8 Flash 1053. The best free commercial model, Ming, has 1074, and Chatterbox 935. Eleven v4 would beat Ming in 62 of 100 pairs and Chatterbox in 78.
- **Professional clones, trained on 30 minutes or more: no public listening test found. UNVERIFIED.** ElevenLabs advises one for keeping a foreign accent [C3] (Vendor).
- **The best synthetic voices are now close to people.** In one maker's own test, listeners preferred the human in 55 of 100 pairs [R1] (Vendor, 4 December 2026).
- **Learners do about as well.** A 2018 study found that listeners to a modern synthetic voice "were not statistically different in regard to their perceptions, learning outcomes, or cognitive efficiency measures" from listeners to a person, in most respects [R9] (older; read in the abstract).
- **Trust is not proven.** We found no evidence that a clone builds a following the way a real voice does. That is the reason to prefer the recording for the pieces that carry his name.

**How to record.** One session can serve twice: as narration now, and as training sound for a clone later.

- A small soft room, away from fans. "a thick duvet or quilt" behind and around him helps [C1].
- The microphone about "two fists away", with a pop filter [C1].
- One mood and one pace all the way through. A clone copies the style, and v4 copies the background noise too [C1].
- Save WAV at 48 kHz. Aim for -23 to -18 LUFS with peaks under -3 dB [C1]. Keep the raw files.
- Leave two seconds of silent room at the start of each file, so that the noise can be measured (Judgement).

### 2.6 Getting more out of Kokoro today

**Passage length.** The maker says that "Most voices perform best on a "goldilocks range" of 100-200 tokens", with "Weakness on short utterances, especially less than 10-20 tokens" and "Rushing on long utterances, especially over 400 tokens" [V2]. A token is one sound character. Our scripts use about 5.3 of them a word, so 100 to 200 is about 19 to 38 words, and 20 is about 4 words. This is where our scripts stood at 22:16 UTC on 23 December (our test, text only):

| Script | Passages | Under 20 | Under 100 | 100 to 200 | Over 400 |
|---|---|---|---|---|---|
| `ai-interview` | 99 | 12 | 62% | 24% | 1 (scene `before`, 478) |
| `apple-register` | 80 | 5 | 59% | 34% | 0 |
| `fifty-coins` | 89 | 11 | 65% | 30% | 0 |
| `one-monday` | 87 | 6 | 53% | 36% | 0 |
| `two-doors` | 90 | 7 | 59% | 31% | 0 |
| **All** | **445** | **41 (9%)** | **60%** | **31%** | **1** |

A blank line, `[pause 0.4]` and `[beat]` each start a new passage. So write paragraphs of 19 to 38 words, and add a pause only where the picture needs it. A two-word punch line can stay. It should be a choice, not a habit.

**There is no "try again".** Kokoro picks its style by the length of the passage, and the same text always gives the same reading. To get another reading, change the punctuation, or join or split the passage.

**Words that change their sound.** We ran 35 test sentences through Kokoro's text step, with no speech made. It got 32 right. These three are wrong:

| The script says | Kokoro would say | Write this instead. It works today |
|---|---|---|
| Markets close at four. | "cloce", as in "near" | The market will close at four. Or: Markets shut at four. |
| You read the filing first. | "red" | First, read the filing. |
| It needs read access. | "red access" | It needs permission to read. |

When the words on screen must not change, spell the sound in plain letters. The first part is shown and the second is spoken. Both of these came out right in the US and UK voices (our test, text only):

```
{read|reed}
{close|cloze}
```

The speech recogniser we use for checking writes "close" and "read" either way, so only a scan of the text can find these. The scan is in 7.1 (item 3). **It has already found one mistake.** In `episodes/one-monday/script.md`, line 180, the quoted contract says "For three months, read six months." Kokoro would say "red six months". The other 37 such words in the five scripts come out right.

**Names.** Words outside Kokoro's dictionary are guessed. In our scripts these are JPMorgan, Microsoft, Buffett, Protégé, multiplied, pinboard, Asha, Harlow, Ines, Kofi and Tolliver. Add the ones that matter to `studio/audio/lexicon.yaml`, in plain letters or with exact sounds. This form works today:

```
"Kofi": {say: "[Kofi](/kˈOfi/)", align: "kofi"}
```

The public page [V3] shows the sound characters for any word you type.

**Numbers and codes.** On raw text Kokoro got 77% of names and terms right, 84% of words that depend on context, 40% of numbers and shorthand, and 34% of codes and paths [B7]. That test used its voice Bella. The text step is the same for every US voice, so expect the same from `af_heart` (Judgement). `script.py` already turns numbers, money, dates and times into words, so keep it in front of every voice. For a code or a file path, say what it is and let the screen show it.

**Emphasis.** `{only|[only](-1)}` lowers the stress on a word. Raising it with `(+1)` or `(+2)` changed nothing on words that already carry full stress (our test, text only). To stress a word, put it at the end of the sentence.

**Speed.** Leave `speed: 1.0`. It gives 176 to 181 words a minute, which is inside our target for films.

## 3. Word times

Every picture in our films moves on a word, so these times decide how tight a film feels.

### 3.1 The licence problem in today's method

`voice.py` finds word times with a model called MMS_FA. PyTorch's own page says its weights are under the "CC-BY-NC 4.0 License" [A1]. NC means no commercial use. Our courses are sold and our channel should earn, so we should stop using it (Judgement, not legal advice). The code around it is fine. Only the model has to go.

### 3.2 Which tools are accurate

Three papers from 2026 compared tools with times marked by hand. The table uses the newest and widest one (version of 7 December 2026) [R2].

| Tool | Licence | Read speech: average error | Within 20 ms | Starts are | Conversation | Telephone |
|---|---|---|---|---|---|---|
| **Montreal Forced Aligner (MFA)**, US English "arpa" model | Code MIT [A2], model CC BY 4.0: credit needed [A3] | **19.1 ms** | 68% | 3 ms early | 21.0 ms | 36.5 ms |
| Qwen3-ForcedAligner | Apache-2.0 | 30.1 ms | 41% | within a few ms, but on a coarse 80 ms grid | 30.9 ms | 42.3 ms |
| MMS_FA (ours today) | CC BY-NC 4.0 | 37.5 ms | 35% | 40 ms late | 41.4 ms | 47.8 ms |
| WhisperX | not checked | 46.9 ms | 30% | 60 ms late | 50.2 ms | 53.7 ms |
| stable-ts | not checked | 77.5 ms | 21% | 22 ms early | 61.3 ms | 67.2 ms |
| ElevenLabs' aligner | paid service | 43.3 ms | 32% | not given | not given | 41.2 ms |

- The order holds in the other two papers. The MFA team (June 2026) measured MFA at 20 to 22 ms, MMS at 43 to 50 and WhisperX at 110 [R3]. Another group (October 2026) measured MFA at 21.8, MMS at 31.1, Qwen3 at 32.2, WhisperX at 37.2 and stable-ts at 96.8 [R4].
- **Do not use a transcriber's own word times.** Whisper's are off by 148 ms on average, more than four frames [R4].
- **FuseAlign v2** (Apache-2.0, December 2026) claims a middle error of 5 to 8 ms [A4]. The tests are its maker's and ran on a graphics card. It is the one to watch.

### 3.3 For generated speech: use the voice's own clock

Kokoro works out how long each sound lasts before it speaks, so it knows every word's start. Our worker throws this away. We compared both methods on 86 words in two voices, with MFA as the yardstick. MFA is itself off by about 20 ms, so read this as "clearly no worse, and a little better".

| Method | Starts: average error | Typical bias | Within one frame | Worst start | Ends: average error | Worst end |
|---|---|---|---|---|---|---|
| Today: MMS_FA, starts moved 30 ms earlier | 30 ms | 27 ms late | 60% | 82 ms late | 35 ms | 202 ms early |
| MMS_FA as it comes | 48 ms | 48 ms late | 37% | | | |
| Kokoro's own starts and ends | 23 ms | 15 ms early | 73% | 62 ms early | 47 ms | 310 ms late |
| **Kokoro's starts, and ends taken from the sound level** | **23 ms** | **15 ms early** | **73%** | **62 ms early** | **30 ms** | **75 ms early** |

The last row is the one to build. It costs almost nothing to compute. Today's aligner costs 7 to 8 CPU seconds for a 14-second clip.

**Patch 1, `studio/audio/engines/kokoro_worker.py`.** It replaces the last four lines. It has not been run, because it makes speech. It uses the same calls that made our two test clips.

```python
for i, it in enumerate(job["items"]):
    audio, words, off = [], [], 0.0
    for r in pipe(it["text"], voice=voice, speed=float(cfg.get("speed", 1.0)), split_pattern=None):
        a = r.audio.numpy()
        words += [[k.text, round(k.start_ts + off, 4), round(k.end_ts + off, 4)] for k in (r.tokens or [])
                  if k.start_ts is not None and any(c.isalnum() for c in k.text)]
        audio.append(a); off += len(a) / 24000
    with open(it["out"][:-4] + ".json", "w") as f: json.dump(words, f)
    sf.write(it["out"], np.concatenate(audio), 24000)
    if i % 10 == 9: print(f"    {i + 1}/{len(job['items'])}", flush=True)
```

**Patch 2, `studio/audio/voice.py`.** It was made against the file as it stood at 21:09 UTC on 23 December and tested on a copy, with two clips that already existed. All four ways through the file work: a voice with its own times, `--silent`, a passage without times (it falls back to the aligner) and `--recorded`. The matching step lined up all 461 passages in our present scripts, text only. The patch also adds the script scan and the check numbers used in 7.1.

```diff
--- studio/audio/voice.py
+++ studio/audio/voice.py
@@ -42 +42 @@
-def trim(w, floor=-46.0, keep=0.03):
+def trim(w, floor=-46.0, keep=0.03, lead=False):
@@ -46 +46 @@
-        return w
+        return (w, 0.0) if lead else w
@@ -51 +51 @@
-        return w
+        return (w, 0.0) if lead else w
@@ -55 +55 @@
-    return w
+    return (w, a / SR) if lead else w
@@ -74 +74,2 @@
-        w, r = sf.read(p); out.append(trim(to48(np.asarray(w), r)))
+        w, r = sf.read(p); w, cut = trim(to48(np.asarray(w), r), lead=True); j = p.with_suffix(".json")
+        out.append((w, json.loads(j.read_text()) if j.exists() else None, cut))
@@ -104,0 +106,21 @@
+MARK = re.compile(r"\[([^\]]+)\]\([^)]*\)")                 # [word](/sounds/) or [word](+1): only `word` is spoken
+
+
+def native(said, toks, w, lead):
+    """Word times from the engine itself. said: [[text, start, end]]; toks: the passage's tokens; w: the trimmed sound;
+    lead: seconds trim() cut from the front. -> [[start, end]] for each token, or None when the two texts differ."""
+    size = lambda s: sum(c.isalnum() for c in s)
+    at, n, want, k = {}, 0, [], 0
+    for x, a, _ in said: at.setdefault(n, a - lead); n += size(x)
+    for t in toks: want.append(k); k += size(MARK.sub(r"\1", t.say))
+    if k != n or any(q not in at and q < n for q in want): return None
+    start = [max(0.0, at.get(q, len(w) / SR)) for q in want]
+    h = SR // 200; L = 20 * np.log10(np.sqrt((w[:len(w) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-9)
+    floor, out = np.percentile(L, 99) - 34, []
+    for a, nx in zip(start, start[1:] + [len(w) / SR]):
+        on = np.where(L[int(a * 200):max(int(a * 200) + 1, int(nx * 200))] > floor)[0]
+        last = a + (on[-1] + 1) / 200 if len(on) else a + 0.04
+        out.append([a, max(a + 0.04, nx - 0.02 if nx - last < 0.14 else last)])
+    return out
+
+
@@ -115,0 +138,17 @@
+RISKY = set("close closes read live lead leads record records contract contracts invalid estimate estimates content contents minute use uses "
+            "separate present presents increase increases permit object objects export exports import imports transfer refund wind tear bow "
+            "moderate duplicate delegate associate alternate address perfect project projects produce subject conduct reset upgrade update".split())
+
+
+def sounds(segs):
+    """Text only: words whose sound depends on their meaning, words Kokoro has to guess, passages of a bad length."""
+    from misaki import en
+    g = en.G2P(trf=False, british=False, fallback=None)
+    for s, q in segs:
+        ps, tk = g(q.say); n = len(ps or "")
+        if n < 20 or n > 400: print(f"    [{s.id}] {n} sound characters in one passage (best 100 to 200): {q.say[:50]}")
+        for i, t in enumerate(tk):
+            if t.text.lower() in RISKY: print(f"    [{s.id}] {' '.join(x.text for x in tk[max(0, i - 3):i + 4])}  ->  {t.text} = {t.phonemes}")
+            elif t.phonemes in (None, "", "\u2753") and any(c.isalpha() for c in t.text): print(f"    [{s.id}] '{t.text}' is not in the dictionary: Kokoro will guess")
+
+
@@ -160 +199 @@
-        for i, c in zip(mine, clips): wavs[i] = None if c is None else trim(c, -42)
+        for i, c in zip(mine, clips): wavs[i] = None if c is None else (trim(c, -42), None, 0.0)
@@ -166 +205 @@
-        wavs = [np.zeros(int(SR * max(0.4, len(g.say.split()) / 2.62)), np.float32) for _, g in segs]
+        wavs = [(np.zeros(int(SR * max(0.4, len(g.say.split()) / 2.62)), np.float32), None, 0.0) for _, g in segs]
@@ -169 +208,2 @@
-    align = None if a.silent else Aligner()
+    align = None                                    # loaded only when a passage has no times of its own
+    if a.silent or a.check: sounds(segs)
@@ -182,3 +222,4 @@
-            w = next(it); base = t - start
-            flat = [x for tok in g.tokens for x in tok.align]
-            if a.silent:
+            w, said, cut = next(it); base = t - start; times = []
+            flat = [x for tok in g.tokens for x in tok.align]; at = native(said, g.tokens, w, cut) if said else None
+            if at: pass
+            elif a.silent:
@@ -186,0 +228 @@
+                align = align or Aligner()
@@ -191,2 +233,2 @@
-            for tok in g.tokens:
-                n = len(tok.align); st, en = (times[k][0], times[k + n - 1][1]) if n else ((times[k - 1][1],) * 2 if k else (0.0, 0.0)); k += n; starts.append(st)
+            for i, tok in enumerate(g.tokens):
+                n = len(tok.align); st, en = at[i] if at else (times[k][0], times[k + n - 1][1]) if n else ((times[k - 1][1],) * 2 if k else (0.0, 0.0)); k += n; starts.append(st)
@@ -217 +259,12 @@
-        check(build / f"{pre}narration.wav", " ".join(x for _, g in segs for tok in g.tokens for x in tok.align))
+        want = [x for _, g in segs for tok in g.tokens for x in tok.align]; wav = build / f"{pre}narration.wav"
+        got = {"word_error": check(wav, " ".join(want)), **vitals(wavs, len(want), wav)}; print(" ", got); (build / f"{pre}check.json").write_text(json.dumps(got))
+
+
+def vitals(wavs, spoken, wav):
+    """Pace while talking (our own added pauses left out) and how far the pitch moves. Two numbers to look at, not a verdict."""
+    import librosa
+    from scipy.signal import resample_poly
+    w, r = sf.read(wav); w = resample_poly(w if w.ndim == 1 else w.mean(1), 16000, r).astype(np.float32)
+    f0, on, _ = librosa.pyin(w, fmin=65, fmax=400, sr=16000, frame_length=1024, hop_length=160)
+    v = f0[on & ~np.isnan(f0)]; st = 12 * np.log2(v / np.median(v)); st = st[np.abs(st) < 14]
+    return {"wpm_talking": round(60 * spoken * SR / sum(len(x) for x, _, _ in wavs)), "pitch_spread": round(float(st.std()), 1)}
@@ -235,0 +289 @@
+    return round(err / max(1, len(A)), 3)
```

After the change, the passages of each film have to be made once more, so that they come with their times. That costs about 21 CPU minutes for a ten-minute film. The same text gives the same reading, so the film will not sound different.

```bash
rm -rf episodes/<slug>/build/voice episodes/<slug>/build/narration.wav
python3 studio/tools/make.py episodes/<slug>
```

Passages without a time file still work, through the old aligner. When no film needs that any more, delete `Aligner` and `refine`.

### 3.4 For a person's recording

When James reads the script himself there is no built-in clock, so we need an aligner. Today his recording would get its word times from MMS_FA, the non-commercial model. MFA is more accurate, and free for paid work. It needs its own environment, because the version that installs with pip cannot align. It takes 1.8 GB on disk, plus 137 MB for the English model. It is not a voice model, but tell James before it is installed.

```bash
micromamba create -y -p "$HOME/.venvs/mfa" -c conda-forge --override-channels python=3.12 montreal-forced-aligner
export MFA_ROOT_DIR="$HOME/.cache/mfa"
"$HOME/.venvs/mfa/bin/mfa" align_one_hf clip.wav clip.txt MontrealCorpusTools/english_us_arpa out.json \
    --output_format json --no_tokenization --use_g2p -j 1 --quiet
```

- Give it one passage at a time, the same cut clips that `recorded.py` makes, with the exact words in `clip.txt`.
- `--use_g2p` matters. Without it, "stablecoin" came back as unknown (our test).
- It took 12 to 14 CPU seconds for a 13-second clip with that option, and 7.8 without.
- Do not move its starts by 30 ms. That shift belongs to MMS_FA.
- The model's licence asks for a credit. Put "Word timing: Montreal Forced Aligner, english_us_arpa model, CC BY 4.0" in the credits file.
- The studio's `s.at()` already starts a move 0.1 s before the word, so errors of this size cannot be seen.

## 4. Music and effects

### 4.1 Where sound may come from

Content ID is YouTube's system for finding other people's sound in a video. A claim can move a video's earnings to the claimant.

| Source | Paid work? | Credit | Content ID risk | Use it? |
|---|---|---|---|---|
| **Our own beds and effects, made as code** (`music.py`, `sfx.py`) | Yes | None needed. Keep the licence notes | Lowest. Nobody else owns them. A false match is still possible, and our code and dates are the proof (Judgement) | **First choice, everywhere** |
| **CC0 recordings** from Freesound [M7], Kenney [M5] and Sonic Pi | Yes | None needed. We keep a list | Low for short effects. Somebody may have registered a song that contains the same clip, and Freesound warns of that | **Yes, for real-world sounds** |
| Sonniss GDC bundles, licence 2.0 of 27 August 2026 [M4] | Yes, unlimited projects | None | The licence does not mention it | Good reserve for effects. Never pass on the raw files, and never use them to train AI |
| YouTube Audio Library [M1] | On YouTube, yes, and it can earn | Only for the Creative Commons tracks | None, in YouTube's words: such music "won't be claimed by a rights holder through the Content ID system" | YouTube films only. Use on Udemy or X is not covered by that page: UNVERIFIED |
| Pixabay [M3] | Yes | None | **Real.** "Tracks displaying a shield icon are registered with Content ID and may trigger claims" | Only tracks without the shield. Keep the "Download certificate" that comes with each track: it can "usually" settle a claim |
| Free Music Archive [M9] | Depends on the track. "ND" bars use in a video, "NC" bars paid work | Often | Not stated | Skip |
| Incompetech [M10] | Yes, with a credit, or for a fee | Yes, unless you pay | Not checked | Skip. The tracks are heard everywhere (Judgement) |
| Uppbeat [M6] | The free plan is not for paid work | On the free plan | Handled by registering your channel with them | Not needed. Its prices conflict between pages: UNVERIFIED |

**Rules for Content ID (YouTube's page [M2])**

- These may not be registered: "Content licensed non-exclusively from a third party", "Content released under Creative Commons or similar free of charge/open licenses", public domain recordings, and "Sound effects, soundbeds, or production loops". So **never register our beds**, and never let a music distributor do it for us.
- If a claim arrives, stay calm. "A Content ID claim is not a copyright strike" [M3]. Dispute it with the bed's `bed.json`, the source list in `sfx/index.json` and the date of the commit.
- YouTube asks for its AI label on music that is "the main focus of the video", but its list of examples says simply "AI generated music" [D1]. Our beds are written as code by an AI, so tick the box. The label does not limit reach or earnings [D1].
- On 4 December 2026 YouTube said it is starting "to exclude tracks that are fully AI from subscription payouts" [M8]. That is about songs people stream, not about a quiet bed under a film (Judgement).

### 4.2 Open music models that run on a CPU

None was run here, and none is needed today.

| Model | Licence | On our four cores? | Verdict |
|---|---|---|---|
| Stable Audio 3, small music and small effects | Free below $1 million of revenue a year, but commercial users "must register with Stability AI". What you make is yours [M11] | Yes, by design. The maker's CPU route needs about 0.8 GB of memory. Its own test on a Mac CPU made 30 s of music in 1.72 s [M12] (Vendor) | The only one that clearly fits. It waits for James, because he would have to register |
| ACE-Step 1.5 | MIT [M13] | It runs without a graphics card through a C++ port, with about 7.7 GB of files [M14]. No speed is published | Possible, probably slow |
| Magenta RealTime 3 | Weights CC BY 4.0: credit needed [M15] | No CPU speed published | Skip |
| MOSS-SoundEffect 2.0 | Apache-2.0 [M16] | No CPU speed published | Effects only. Ours are better documented |
| MusicGen, YuE2 | Non-commercial [M19] | | **Do not use** |

### 4.3 Making sound as code

This is what the studio does now, and it is the safest route of all.

- **Music.** At 22:10 UTC on 23 December, five beds made by `studio/audio/music.py` were ready (curious, lift, pulse, tension and warm), and three more were being written. They are built with numpy, numba and FluidSynth. FluidSynth is LGPL software, and that does not affect the music it plays (Judgement). The instruments come from the MuseScore General soundfont (MIT, parts CC0 or public domain) [M20], with a few CC0 drum hits from the Sonic Pi sample pack.
- **Effects.** At 22:07 UTC, `sfx/index.json` listed 65 sounds. 51 contain a CC0 recording from Freesound (3 of them by way of Sonic Pi) and 14 are pure synthesis. Each row names its source. Keep it that way.
- **If we want better instruments:** VSCO 2 Community Edition is a CC0 chamber orchestra [M17]. The Salamander piano is CC BY 3.0, so it needs a credit [M18].
- Csound and SuperCollider would add nothing we need.

## 5. Mastering

### 5.1 Loudness targets

| Where | Loudness | True peak | What it rests on |
|---|---|---|---|
| YouTube | **-14 LUFS** | -1 dBTP | No official number. The player's own data on one watch page says `"loudnessTargetLkfs":-14` [L1]. An audio engineer who tracks it says "exactly -14 LUFS" since 2019 [L2] |
| X | **-14 LUFS** | -1 dBTP | No number published. X asks for AAC-LC at 128 kbps or more [L6]. Our choice |
| Udemy | **-16 LUFS** | -1 dBTP | No number published. A Udemy moderator said there are no recommended metrics [L7]. Our choice, and the gate accepts -18 to -14 |
| Apple Podcasts | **-16 LUFS** | -1 dBTP | "around -16 dB LKFS, with a +/- 1 dB tolerance" [L4]. The only published LUFS number for speech |
| Spotify | -14 LUFS | -1 dBTP | Its page is written for music [L5]. For a podcast, -16 suits both (Judgement) |
| Audiobooks (ACX) | -23 to -18 dB RMS | -3 dB | Noise floor under -60 dB, and 1 to 5 s of room tone at each end [L8] (read in a search index) |

File format for YouTube: AAC-LC, 48 kHz, **384 kbps** for stereo [L3].

### 5.2 A voice chain in plain ffmpeg

Use this for any voice outside the studio, such as a podcast or a clip. It was run on 23 December with ffmpeg 6.1.1. Save it as `chain.sh` and run `bash chain.sh in.wav out.wav -16`.

```bash
#!/bin/bash
# usage: chain.sh in.wav out.wav target_lufs
set -e; in="$1"; out="$2"; T="$3"; d=$(dirname "$out"); b=$d/tmp_$(basename "$out" .wav)
lufs(){ ffmpeg -hide_banner -nostats -i "$1" -af ebur128 -f null - 2>&1 | awk '/Summary/{s=1} s&&/I:/{print $2; exit}'; }
# 1. bring every voice to the same level first, so that the thresholds below mean something
g=$(python3 -c "print(round(-20-($(lufs "$in")),2))")
# 2. rumble out, mud down, de-ess, compress twice, a little presence, a little air
ffmpeg -y -loglevel error -i "$in" -af "volume=${g}dB,aresample=48000:resampler=soxr,highpass=f=75:p=2,highpass=f=75:p=2,equalizer=f=250:t=q:w=1:g=-2,deesser=i=0.55:m=0.5:f=0.5,acompressor=threshold=-24dB:ratio=2.6:attack=5:release=110:knee=6,acompressor=threshold=-18dB:ratio=3.5:attack=1:release=60:knee=4,equalizer=f=3200:t=q:w=0.9:g=1.5,highshelf=f=8500:g=1.5" -ar 48000 -c:a pcm_s24le "$b.a.wav"
# 3. gain to the target, limit the true peak at 192 kHz, measure, correct once
g=$(python3 -c "print(round($T-($(lufs "$b.a.wav")),2))")
for pass in 1 2; do
ffmpeg -y -loglevel error -i "$b.a.wav" -af "volume=${g}dB,aresample=192000:resampler=soxr,alimiter=limit=0.84:attack=2:release=50:level=false,aresample=48000:resampler=soxr" -c:a pcm_s24le "$out"
g=$(python3 -c "print(round($g+($T-($(lufs "$out"))),2))"); done
rm -f "$b.a.wav"
```

| Clip | Before | After, target -16 |
|---|---|---|
| Kokoro `af_heart` | -25.3 LUFS, peak -8.3 dBTP | -16.0 LUFS, peak -1.5 dBTP |
| Kokoro `bm_george` | -24.9 LUFS, peak -8.8 dBTP | -16.0 LUFS, peak -2.3 dBTP |

Two traps found on the way (our test):

- **Set the level before the compressors, and check it again after the limiter.** Without both steps, the result missed the target by 0.4 to 0.9 LU.
- **The `deesser` filter works in a narrow range.** At `i=0.2` it did nothing. At 0.4 it took about 0.2 dB off the hiss, at 0.6 about 4 dB, and at 0.8 or more about 7.5 dB. Use 0.5 to 0.6.

For a recording made in a room, add `afftdn=nr=10:nf=-52:tn=1` before the first high-pass. `recorded.py` already does this.

### 5.3 Our own chain, and the fixes

`mix.py` does the same job with its own tools, and its settings are sound: two high-pass filters at 72 Hz, 260 Hz down 2 dB, 3.2 kHz up 1.6 dB, a shelf of 2 dB from 8.5 kHz, two gentle compressors, a de-esser between 5.2 and 9.5 kHz, a little generated top above 11 kHz, a touch of room, and a limiter at -1.0 dBTP. Keep all of it. Add these.

**Fix 1: one level in.** The compressors have fixed thresholds, but the voice arrives at whatever level it was made or recorded at. A quiet recording is hardly compressed at all. Bring it to -20 LUFS first (our test, spread of the level in dB, lower is more even):

| Clip | Today | The same clip 12 dB quieter, today | With the fix |
|---|---|---|---|
| `af_heart` | 8.7 | 10.6 | 8.1 |
| `bm_george` | 6.7 | 8.5 | 5.8 |

**Fix 2: room tone.** Between our passages the narration is exactly zero. In headphones the voice can seem to switch off (Judgement). The library already holds `amb-room`, "the air of a quiet office, so that silence is never digital", but nothing lays it. The fix lays it 19 dB under its normal level, about 47 dB under the voice.

| The 15-second smoke film | Before | After |
|---|---|---|
| Samples that are exactly zero | 2.7% | 0% |
| The quietest 2% of the film, at -14 LUFS | digital silence | -72 dBFS |
| Loudness and true peak | -14.0 LUFS, -1.1 dBTP | -14.0 LUFS, -1.1 dBTP |

Both fixes, for `main()` in `studio/audio/mix.py`, tested on a copy at -14 and at -16 LUFS:

```diff
+        v = v * float(db(-20.0 - meter.integrated_loudness(v.astype(np.float64))))       # one level in, so the compressors always see the same voice
         voice = voice_chain(v, timing.get("voice", {}).get("chain", {})); ...
 ...
     fx = np.zeros((n, 2), np.float32) if a.no_sfx else sfx_bus(ev["sfx"], n) * float(db(a.sfx_gain))
+    r = read(HERE / "sfx" / "amb-room-1.ogg"); air = np.zeros((n, 2), np.float32)        # room tone, so that a pause is never digital nothing
+    for i in range(0, n, 12 * SR): m = min(len(r), n - i); air[i:i + m] += r[:m]
+    if has_voice: fx = fx + air * float(db(json.loads((HERE / "sfx" / "index.json").read_text())["amb-room"]["gain"] - 19))
     x = voice + mus + fx; f = int(0.25 * SR); ...
```

The sound file is 13 seconds long and is made to be started again every 12 seconds, so the copies cross-fade. With `--no-sfx` the room tone stays, on purpose.

**Fix 3: bitrate.** `studio/engine/render.mjs` (line 151) and `studio/tools/make.py` (line 105) both encode at 256 kbps. YouTube recommends 384 [L3]. Change `256k` to `384k` in both.

**Fix 4: do not add top or room to a real recording.** The generated top exists because voice models stop at 12 kHz. A microphone does not. `mix.py` can already switch both off, but `voice.py` drops that setting when a recording is used, so James's voice would get them. The one-line fix is in 7.1.

### 5.4 Ducking, music, effects and room tone under a voice

These agree with `06-creators-craft.md`, section 5.17.

| Sound | Level | What it rests on |
|---|---|---|
| Music under speech | 18 to 22 dB below the voice | At least 10 LU in a study of 22 listeners. People outside the trade wanted about 4 LU more than experts [L10] (2019, older). House range |
| Music in the gaps | 10 to 14 dB below the voice | House range |
| Street, office, crowd | 24 to 30 dB below the voice | At least 15 LU in the same study [L10] |
| Another voice underneath (a dub) | 20 dB or more | Experts chose 11.5 to 17 LU, other listeners 20 to 30 [L11] |
| Normal effect | 10 to 14 dB below the voice's peaks | House range |
| The one big hit, twice a film at most | 4 to 6 dB below the voice's peaks | House range |
| Room tone | about 47 dB below the voice | Fix 2 above |
| Before the key line | 0.3 to 0.8 s with everything out | House range |

**Ducking: keep what we have.** While the voice speaks, `mix.py` lowers the music by 3 dB below 220 Hz, 8 dB in the middle and 4.5 dB above 5.2 kHz. It looks 80 ms ahead, takes 50 ms to go down and 380 ms to come back. The default start level, `gain: -13`, puts the music 18 to 20 dB under the voice with our own five beds, and 20 dB with two test clips (measured by Track 06). The mixer prints "voice over music X dB". Accept 18 to 22, and use the quiet end when the narration is dense.

**The same in plain ffmpeg** (tested by Track 06): start the music 14 dB down, cut the voice's range with `equalizer=f=2500:t=q:w=0.8:g=-4`, then `sidechaincompress=threshold=0.05:ratio=2:attack=120:release=900`. The result was -13.9 LUFS and -1.2 dBTP, with music 19 dB under speech and 12.5 dB under in the pauses. The meter in `mix.py` reads the same audio as 22 dB, so always compare on one meter.

**No music under teaching.** In a 2022 field test with 175 learners it hurt the easier video and did nothing for the harder one (`06-creators-craft.md`, 5.17). Lessons get music in the first 15 seconds and the last 10 only.

## 6. How to judge naturalness without ears

### 6.1 What the machine scores are worth

| Score | Link with what listeners preferred (1 is perfect, 0 is none) | Source |
|---|---|---|
| UTMOS, the usual "naturalness" score, against board scores for 11 models | **0.05** | Our sum on 23 December from [B1] and [B6] |
| Word errors, against the same scores | -0.29. Fewer errors go a little with better voices | Our sum, the same data |
| UTMOS in a 2025 study | from 0.51 down to -0.26, depending on the kind of speech | [R5] |
| UTMOSv2; SQUIM; TTSDS2 in that study | 0.39 to -0.04; 0.37 to 0.79; 0.50 to 0.75 | [R5] |
| Word errors in that study | -0.11 to -0.45 | [R5] |
| Five scores voting together, December 2026 | right in 1 of 13 comparisons | [R1]: it "went 1 of 13 against human Elo" |
| UTMOS over codecs and accents, March 2026 | 0.96 between systems, 0.65 between single clips | [R7]. Here some systems were plainly damaged |

- Mistral says it too: "UTMOS is only a loose proxy, not well calibrated across languages and only weakly correlated with human preference." [R6]
- **So these scores can tell broken from fine. They cannot tell good from better.** Our own numbers show it: Kokoro scores 4.51 and Ming 4.30 [B6], yet people prefer Ming in 66 of 100 pairs [B1].
- Do not use them to choose a voice, and do not install one for that.

### 6.2 What a machine can check

The makers of Spero-1 gave up on scores. They use a list of 27 faults and two speech recognisers instead [R1]. A short version of that list suits us.

| Fault | How a machine finds it | Limit |
|---|---|---|
| Wrong, missing or invented words | `voice.py --check` writes down what it hears and compares | Cannot hear a wrong sound that is spelt the same ("close", "read"). It prints today, but nothing is kept |
| Words that change their sound, and names Kokoro must guess | A scan of the text, before any speech is made | It lists them. A person or an agent decides |
| Passages that are too short or too long | Counting sound characters | Short ones are sometimes meant |
| A flat reading | Pitch spread. In human speech about 2.1 semitones was judged low, 2.8 moderate, 4.0 high and 4.8 very high liveliness [R10] (1990s) | A lively voice can still sound wrong. `af_heart` gives 2.7 to 2.8 |
| Too fast or too slow | Words a minute while talking | Slowing for a sum is good |
| Clipping, loudness, digital silence | The meters in `mix.py` and `qc.py` | None |

Pause length is not worth measuring closely. Google found that listeners barely notice it unless it is extreme [R12]. Having pauses between phrases does matter: in a 2016 Edinburgh study they closed the gap in understanding between a synthetic voice and a person [R13] (older, read in extract). So punctuate for breath.

### 6.3 The test that only people can do

Before any change of voice, run a small blind test.

1. Take three passages from our own scripts: a hook, an explanation with numbers, a closing line. About 20 to 40 seconds each.
2. Make each one with both voices, through the same chain, at -16 LUFS. Loudness must match, or the louder one wins.
3. Name the files A and B at random. Keep the key in a file nobody opens.
4. Ask people outside the project one question: "Which would you rather listen to for ten minutes?"
5. Count.

| If the true split is | Votes needed to tell it from a tie |
|---|---|
| 75 to 25 | 15 |
| 66 to 34 | 38 |
| 60 to 40 | 96 |
| 56 to 44 | 267 |

**House rule (Judgement): if a difference needs more than 40 votes to show, it is not worth changing the voice for.** Five listeners with eight pairs each give 40 votes. Votes from one person are not independent, so more people beat more pairs. An agent's opinion is not a vote.

Udemy offers a second check: a free Test Video, answered in about two business days [D6]. Send one with the final voice before a course is recorded.

### 6.4 The limits

- Nobody who made this file can hear. Every "better" here is either a stranger's vote or a number.
- A machine can miss exactly what puts people off: a wrong stress, a cheerful tone on a sad line, or boredom after eight minutes.
- Board clips are short. No board tests ten minutes of one voice.
- `af_heart` has no public listener score, so we do not know where our own voice stands.

## 7. What to change in our studio, in order

Paths start at `/home/user/udemy`. `$PY` is `/home/user/.venvs/audio/bin/python`. "Tested" means tried on a copy, with clips that already existed or on text. Nothing in the studio itself was changed.

### 7.1 Can be done now with Kokoro

**1. Take the word times from Kokoro itself, and stop using the non-commercial model.**
- Files: `studio/audio/engines/kokoro_worker.py` and `studio/audio/voice.py`.
- Do: apply patches 1 and 2 from section 3.3. Then make each film's passages once more with the two commands printed there.
- State: patch 2 is tested. Patch 1 is not, because it makes speech. After the first run, check that no line says "alignment failed", and watch five words land.

**2. Fix the two script faults the scan has already found.**
- `episodes/one-monday/script.md`, line 180 (at 22:16 UTC): write `"For three months, {read|reed} six months."` Kokoro would otherwise say "red".
- `episodes/ai-interview/script.md`, scene `before`: the long answer by `@clinic` is one passage of 478 sound characters, and Kokoro rushes above 400. Write `Everybody was pretty frustrated about it. [pause 0.3] So we started`. That makes two passages of 188 and 289. Both corrections were tested on copies.

**3. Scan every script before a voice is made.** It comes with patch 2, makes no speech and takes a few seconds:

```bash
$PY studio/audio/voice.py episodes/<slug> --silent
```

- It lists words that change their sound, names Kokoro must guess, and passages under 20 or over 400 sound characters. Tested on four scripts.

**4. Say in the first seconds that the voice is a computer's.** No script does this yet.
- Files: the first scene of each `episodes/<slug>/script.md`, and the first lines of the description.
- Do: within ten seconds, show "Computer voice" on screen and say "This voice is computer generated." File 15 has the full wording (section 4.2, block C, and block B for a copy of James's voice). Take the line out when he reads the film himself.
- Why: the Commission's guidelines [D11], and one rule for every platform.
- `fifty-coins`, `apple-register` and `two-doors` are about money and crypto. File 15 asks for James's own recording there, so their Kokoro version is a draft only.

**5. Write passages of 19 to 38 words.**
- File: each `script.md`. No code.
- Do: join short neighbours. Remove a `[beat]`, `[pause]` or blank line that the picture does not need. Aim for under 5% of passages below 20 sound characters and at least half between 100 and 200 (Judgement). Today it is 9% and 31%.

**6. Bring the voice to one level before the compressors.**
- File: `studio/audio/mix.py`, in `main()`, just before `voice = voice_chain(...)`. Tested.

```python
v = v * float(db(-20.0 - meter.integrated_loudness(v.astype(np.float64))))
```

**7. Lay room tone under every film.**
- File: `studio/audio/mix.py`, the three added lines after `fx` in section 5.3. The level is the library's own gain for `amb-room`, less 19 dB. Tested.

**8. Raise the film's sound from 256 to 384 kbps.** Each file has exactly one match. It takes effect when a film is next rendered.

```bash
sed -i "s/'256k'/'384k'/" studio/engine/render.mjs
sed -i 's/"256k"/"384k"/' studio/tools/make.py
```

**9. Keep the numbers that `--check` finds, and let the gate read them.**
- Patch 2 already writes `build/check.json`. Add this to `check_film()` in `studio/tools/qc.py`, before the last `return`. Tested on the smoke film.

```python
    c = json.loads((b / "check.json").read_text()) if (b / "check.json").exists() else None; low, high = (150, 190) if hi == -14.0 else (165, 205)
    if c is None: rep.warn(f"{tag} the voice was never checked. Run voice.py --check.")
    else:
        if c["word_error"] > 0.04: rep.warn(f"{tag} the recogniser disagrees with {c['word_error']:.1%} of the words. Read its list.")
        if c["pitch_spread"] < 2.4: rep.warn(f"{tag} the pitch moves only {c['pitch_spread']} semitones: listen for a flat reading.")
        if not low <= c["wpm_talking"] <= high: rep.warn(f"{tag} {c['wpm_talking']} words a minute while talking, wanted {low} to {high}.")
```

- The limits are Judgement. 4% is about twice Kokoro's usual 1.84% [B6]. 2.4 sits between "low" and "moderate" [R10]. The pace counts passages without the pauses we add, so it reads a little higher than our house range: `af_heart` gives 196. All of them warn. None blocks.

**10. Treat a real recording as a real recording.**
- File: `studio/audio/voice.py`, line 163. Without this, James's voice gets the generated top and the added room that were made for voice models. Tested.

```python
eng = {"engine": "recorded", "files": [Path(x).name for x in own], "chain": {"air": False, "room": 0.0, **(eng.get("chain") or {})}}
```

**11. Let a script spell out an exact sound (small, optional).**
- File: `studio/audio/script.py`, first line inside `_words()`. All 8,256 words of the present scripts come out unchanged. Tested.

```python
    n = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", n)          # [word](/sounds/): the aligner wants only the word
```

- Then `{close|[close](/klˈOz/)}` works in a script. Until then use plain letters: `{close|cloze}`.

**12. Leave these settings alone.** They are right.
- `mix.py --lufs -14` for YouTube and X, `--lufs -16` for Udemy and podcasts. `make.py` already chooses. Ceiling -1.0 dBTP.
- Ducking of 3, 8 and 4.5 dB. `music(bed, t, { gain: -13 })`. Accept "voice over music" between 18 and 22 dB.
- No music under teaching. End it with `s.musicStop(t)` after about 15 seconds.
- `speed: 1.0`.

**13. One person listens to every film on headphones before it is published.** Listen for wrong sounds, names, flat lines, jumps between passages, and music that is too loud. This is James, or someone he names.

**14. Offer James a recording session.** It works today, costs nothing and needs no approval of a model.
- Put his files in `episodes/<slug>/recordings/`, or run:

```bash
$PY studio/audio/voice.py episodes/<slug> --check --recorded take1.m4a take2.m4a
```

- Recording advice is in section 2.5. Before a film with his voice earns money, replace the word-time model for recordings too: install MFA as in section 3.4. Tell him first, because it is 1.8 GB plus a 137 MB model. Joining it to `voice.py` is still to be written.

**15. Look after the rights.**
- Keep the `source` line for every sound in `studio/audio/sfx/index.json` and every `bed.json`.
- Never register our music with Content ID, and never through a distributor.
- Tick YouTube's AI box on every film. Our music alone asks for it (section 4.1).

**16. Correct the documents.** They are `docs/07-tts.md` (blind tests, and OpenAI as the fallback) and the first lines of `studio/audio/voice.py` ("right for any engine"). Section 1 has the details.

### 7.2 Waits for the owner's approval

Each line needs a clear yes from James. None of it has been started.

| | What | What he decides or does | What would change in the studio |
|---|---|---|---|
| 1 | **Try new free voices:** Phonon 31M first, ZONOS3-Mini second | Says yes to the trial, and later chooses by ear | Only after a blind test with people (6.3): a new line in `studio/audio/engines/registry.json`, a new worker beside `kokoro_worker.py`, and the `voice:` line in a script |
| 2 | **Buy a voice:** Voxtral 3.1 or Eleven v4 | Opens the account, sets a spending limit, saves the key himself | The same three places |
| 3 | **Clone his own voice:** ElevenLabs professional (from $22 a month), or Google's replication | Records, reads the consent text, owns the account | The same three places, block B from file 15 at the start of each film, and the AI sentence first in every Udemy description |
| 4 | **Rent a graphics card** for Ming or Spero-1 | Agrees to the cost | A separate machine. Not worth it before line 1 is settled |
| 5 | **Register with Stability AI** for its music model | Registers | A new way to make beds. Our own are enough for now |

**If he wants one recommendation (Judgement):** first item 14 above, his own reading of one film. Then line 3, a clone made from that same recording. A new free voice is the smallest gain of the five.

## 8. What I could not confirm

- **How `af_heart` compares with other voices.** No public board tests it.
- **How good a professional clone sounds.** No public listening test found.
- **X's rule on synthetic voices.** Its page refused us (error 403). The wording was seen only in a search index.
- **YouTube's -14 LUFS.** Seen in the player data of one watch page and in an engineer's measurements. No official page gives it.
- **Whether a stock voice like Kokoro's counts as a deep fake in Europe.** The Commission's wording points that way, but it gives no such example. Naming the voice settles it either way.
- **ElevenLabs' longest request for v4.** One page says 10,000 characters and another 100,000.
- **Prices with two values:** Speechify's Simba 3.5 is "from $10" per million characters on its own page [P9] and $6.58 on the board. Qwen's price comes from the board alone. Uppbeat's pages disagree with each other.
- **Who the voices of Phonon, ZONOS3-Mini, Ming and Kitten belong to.** Their cards do not say.
- **How loud music sits in the best explainers.** Nobody measured it for this file.
- **Whether joined passages sound better in our films.** The maker says so. It needs a listen.
- **Patch 1.** It makes speech, so it was not run.
- **Searches ended early.** The session's search budget ran out. Everything after that came from pages we already knew.
- **Nobody listened to anything.**

## 9. Sources

All read on 23 December 2026 (UTC) unless noted. **Opened** means the page itself was read. **Index** means the site refused us and only a search index's copy was read. **Track 08** means the page was read for `08-udemy-market.md`.

| Tag | Source | What it supports | Link | Status |
|---|---|---|---|---|
| B1 | Artificial Analysis, Provider Voice board | Listener scores and ranks, 113 models, licence flags | https://artificialanalysis.ai/text-to-speech/leaderboard/provider-voice | Opened, read again at 20:39 UTC |
| B2 | Artificial Analysis, method | Blind pairs, paid native speakers, matched loudness, eight voices a model | https://artificialanalysis.ai/methodology/text-to-speech | Opened |
| B3 | Artificial Analysis, Controlled Voice board | How well models copy the same eight voices, 59 models, 214,767 samples | https://artificialanalysis.ai/text-to-speech/leaderboard/controlled-voice | Opened |
| B4 | Intelligence (formerly Design Arena) | Second listener board, 36 rows, 147,512 votes | https://intelligence.ai/leaderboard/audio/tts | Opened, board updated 23 Dec 2026, 20:09 UTC |
| B5 | Hugging Face TTS Arena V2 | Third listener board | https://tts-agi-tts-arena-v2.hf.space/leaderboard | Opened, board dated 27 Nov 2026 |
| B6 | Hugging Face Open TTS Leaderboard, v1.11.1 | CPU speed, word errors, UTMOS | https://huggingface.co/spaces/hf-audio/open_tts_leaderboard | Opened |
| B7 | Artificial Analysis, Pronunciation Robustness | Kokoro (voice Bella) 55.5%, range 52 to 59, 43rd of 44, judged by people | https://artificialanalysis.ai/text-to-speech/models and https://artificialanalysis.ai/methodology/text-to-speech/pronunciation-robustness-overview | Opened, read again at 22:13 UTC |
| R1 | Spero-1 paper, 5 Dec 2026 | Gap between free and paid, effect of the voice chosen, faults instead of scores, consent for its voices | https://arxiv.org/abs/2612.08475 | Opened |
| R2 | "Where Words Begin and End", version 3, 7 Dec 2026 | Accuracy of word times | https://arxiv.org/abs/2610.17782 | Opened |
| R3 | MFA team, 16 June 2026 | The same, from the makers of MFA | https://arxiv.org/abs/2606.18466 | Opened |
| R4 | FA-Bench, 8 Oct 2026 | The same, a third group | https://arxiv.org/abs/2609.32396 | Opened |
| R5 | TTSDS2, 2025 | How machine scores follow listeners | https://arxiv.org/abs/2506.19441 | Opened |
| R6 | Voxtral TTS paper, March 2026 | "UTMOS is only a loose proxy" | https://arxiv.org/abs/2603.25551 | Opened |
| R7 | CodecMOS-Accent, March 2026 | The contrary case for UTMOS | https://arxiv.org/abs/2603.14328 | Opened |
| R8 | SwanBench-Speech, 27 May 2026 | Long readings | https://arxiv.org/abs/2605.28618 | Opened |
| R9 | Craig and Schroeder, 2018 | Learning from a synthetic voice | https://doi.org/10.1177/0735633118802877 | Abstract only, older |
| R10 | Traunmüller and Eriksson, 1990s | Pitch spread and liveliness | https://journals.lub.lu.se/LWPL/article/download/2563/2138/5217 | Opened, older |
| R12 | Google, pause length | Listeners barely notice pause length | https://research.google/pubs/a-study-of-raters-sensitivity-to-inter-sentence-pause-durations-in-american-english-speech-2/ | Abstract only |
| R13 | University of Edinburgh, 2016 | Pauses between phrases help understanding | https://www.cstr.ed.ac.uk/downloads/publications/2016/41.pdf | Extract only, older |
| V1 | Kokoro 82M, model card | Apache-2.0, training data | https://huggingface.co/hexgrad/Kokoro-82M | Opened, read again |
| V2 | Kokoro, list of voices | Grades, best passage length | https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md | Opened, read again |
| V3 | Kokoro, public demo page | Sound characters and stress marks | https://huggingface.co/spaces/hexgrad/Kokoro-TTS | Opened (page text only) |
| V4 | Phonon 31M, model card | Apache-2.0 for 31M only, limits | https://huggingface.co/gradium/phonon-31m-en | Opened, read again |
| V5 | Phonon voices | 42 English voices, owners not stated | https://huggingface.co/gradium/phonon-voices | Opened |
| V6 | ZONOS3-Mini, model card | Apache-2.0, voices, pause marks | https://huggingface.co/Zyphra/ZONOS3-Mini | Opened, read again |
| V7 | Zyphra, 22 Dec 2026 | "traded naturalness for control" | https://www.zyphra.com/our-work/zonos3-small | Opened |
| V8 | Ming-3.0-tts 0.5B, model card | MIT, built-in voices | https://huggingface.co/inclusionAI/Ming-3.0-tts-0.5B | Opened, read again |
| V9 | Spero-1, model card | Apache-2.0, needs a graphics card | https://huggingface.co/cloud0day3/spero-1 | Opened |
| V10 | VibeVoice, model card | Research only, spoken disclaimer | https://huggingface.co/microsoft/VibeVoice-Realtime-0.5B | Opened |
| V11 | Voxtral 4B open weights | CC BY-NC 4.0 | https://huggingface.co/mistralai/Voxtral-4B-TTS-2603 | Opened, read again |
| V12 | Chatterbox | MIT, retired, its own tests | https://github.com/resemble-ai/chatterbox | Opened |
| V13 | Magpie 357M | NVIDIA Open Model License, voices | https://huggingface.co/nvidia/magpie_tts_multilingual_357m | Opened |
| V14 | pokka | Apache-2.0, voices of real people | https://huggingface.co/bgub/pokka | Opened |
| V15 | Kitten TTS 2 Mini | Apache-2.0, 118 voices | https://huggingface.co/KittenML/kitten-tts-2-mini | Opened |
| V16 | F5-TTS | CC BY-NC 4.0 | https://huggingface.co/SWivid/F5-TTS | Opened |
| V17 | Higgs TTS 3 | Non-commercial, with a grant for creators | https://huggingface.co/bosonai/higgs-tts-3-4b | Opened |
| P1 | ElevenLabs, API prices | v4 $0.08 and v4 Turbo $0.04 per 1,000 characters | https://elevenlabs.io/pricing/api | Opened, read again |
| P2 | ElevenLabs, plans | $6, $22, $99, $299 a month | https://elevenlabs.io/pricing | Opened, read again |
| P3 | OpenAI, deprecations | Three voices end on 6 January 2027 | https://developers.openai.com/api/docs/deprecations.md | Opened, read again |
| P4 | Google Cloud, speech prices | $9 per million output tokens to 31 Dec 2026, then $18 | https://cloud.google.com/text-to-speech/pricing | Opened, read again |
| P5 | Mistral, Voxtral Mini TTS 3.1 | $13 per million characters, preview, 43 voices | https://docs.mistral.ai/models/voxtral-mini-tts-3-1 | Opened, read again |
| P6 | Inworld | $20 per million | https://inworld.ai/pricing | Opened |
| P7 | Cartesia | $5 and $49 plans | https://cartesia.ai/pricing | Opened |
| P8 | MiniMax | $100 per million | https://platform.minimax.io/docs/guides/pricing-paygo.md | Opened |
| P9 | Speechify | Simba 3.5 from $10 per million | https://speechify.com/pricing-api/ | Opened |
| P10 | ElevenLabs, times | Character times with the sound | https://elevenlabs.io/docs/api-reference/text-to-dialogue/convert-with-timestamps | Opened |
| C1 | ElevenLabs, professional clone | Sample, consent, recording advice | https://elevenlabs.io/docs/eleven-creative/voices/voice-cloning/professional-voice-cloning | Opened, read again |
| C2 | ElevenLabs, instant clone | One to two minutes, consent | https://elevenlabs.io/docs/eleven-creative/voices/voice-cloning/instant-voice-cloning | Opened, read again |
| C3 | ElevenLabs, v4 | Accents and clones | https://elevenlabs.io/docs/overview/capabilities/text-to-speech/eleven-v4 | Opened |
| C4 | Google, voice replication | Consent sentence, 60 seconds, preview | https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/text-to-speech/voice-replication | Opened |
| C5 | Google, Chirp 3 instant custom voice | Closed to new requests | https://docs.cloud.google.com/text-to-speech/docs/chirp3-instant-custom-voice | Opened |
| C6 | Mistral, voices | Consent rule | https://docs.mistral.ai/studio/audio/deprecated/text-to-speech/voices | Opened |
| C7 | Cartesia, cloning | 10 to 60 seconds | https://docs.cartesia.ai/build-with-cartesia/capability-guides/clone-voices.md | Opened |
| D1 | YouTube, altered or synthetic content | Own clone needs no label, music examples, no effect on earnings | https://support.google.com/youtube/answer/14328491?hl=en | Opened, read again at 21:05 UTC |
| D2 | Udemy, use of AI | Synthetic voice accepted | https://success.udemy.com/s/article/30999984483607 | Track 08 |
| D3 | Udemy, course description | Where the AI sentence goes, and why | https://success.udemy.com/s/article/33490280024087 | Track 08 |
| D4 | Udemy production guide, Sept 2025 | "AI avatars or voice clones to fix mistakes without reshooting" | https://productionhub.udemy.com/learning/best-ai-tools-course-video-editing | Track 08, older |
| D5 | Udemy community, 29 May 2026 | A stock voice refused as "not natural enough" | https://community.udemy.com/en/discussion/163469/has-anyone-successfully-used-clipchamp-text-to-speech-voice | Track 08 |
| D6 | Udemy, Test Video | Free check, about two business days | https://community.udemy.com/en/discussion/159618/ensure-your-course-meets-udemy-s-standards-with-a-test-video | Track 08 |
| D7 | Apple Podcasts, content rules 1.11 | Duty to disclose AI voices | https://podcasters.apple.com/support/891-content-and-subscription-guidelines | Opened, read again |
| D8 | Spotify, platform rules | Synthetic media, impersonation | https://www.spotify.com/us/safetyandprivacy/platform-rules | Opened, read again at 22:17 UTC |
| D9 | X, authenticity | Synthetic media | https://help.x.com/en/rules-and-policies/authenticity | Index (the page answered 403) |
| D10 | EU AI Act, Article 50 | Transparency from 2 August 2026 | https://artificialintelligenceact.eu/article/50/ | Opened |
| D11 | European Commission, guidelines on Article 50, Official Journal C/2026/6005, 12 Nov 2026 | Cloned voices as deep fakes, who is covered, when the notice is due | https://eur-lex.europa.eu/eli/C/2026/6005/oj/eng | Opened at 22:09 UTC |
| A1 | PyTorch, MMS_FA | "CC-BY-NC 4.0 License" | https://docs.pytorch.org/audio/2.11.0/generated/torchaudio.pipelines.MMS_FA.html | Opened, read again |
| A2 | Montreal Forced Aligner | MIT code | https://github.com/MontrealCorpusTools/Montreal-Forced-Aligner | Opened, read again |
| A3 | MFA, US English model | CC BY 4.0 | https://huggingface.co/MontrealCorpusTools/english_us_arpa | Opened, read again |
| A4 | FuseAlign v2 | Apache-2.0, its own tests | https://huggingface.co/Zyphra/zyphra-fusealign-v2 | Opened, read again |
| L1 | YouTube player data, one watch page | `"loudnessTargetLkfs":-14` | https://www.youtube.com/watch?v=DByAR5Su1Yw | Opened (page source) |
| L2 | Ian Shepherd, Production Advice | "exactly -14 LUFS" since 2019 | https://productionadvice.co.uk/youtube-loudness/ | Opened, read again |
| L3 | YouTube, upload settings | AAC-LC, 48 kHz, 384 kbps stereo | https://support.google.com/youtube/answer/1722171?hl=en | Opened |
| L4 | Apple Podcasts, audio | "around -16 dB LKFS, with a +/- 1 dB tolerance" | https://podcasters.apple.com/support/893-audio-requirements | Opened, read again |
| L5 | Spotify, music loudness | -14 LUFS, peaks under -1 dBTP | https://support.spotify.com/artists/article/loudness-normalization/ | Opened |
| L6 | X, media advice | AAC LC, 128 kbps or more | https://docs.x.com/x-api/media/quickstart/best-practices | Opened, read again |
| L7 | Udemy community, a moderator | No recommended metrics | https://community.udemy.com/en/discussion/150991/whats-the-recomended-audio-metrics-like-true-peak-and-integrated-loudness | Index |
| L8 | ACX, audiobook rules | -23 to -18 dB RMS, peaks under -3 | https://acx.com/help/acx-audio-submission-requirements/201456300 | Index |
| L9 | W3C, WCAG 1.4.7 | 20 dB rule, audio-only content | https://www.w3.org/WAI/WCAG22/Understanding/low-or-no-background-audio | Opened, read again |
| L10 | Torcoli and others, 2019 | 10 LU over music, 15 LU over ambience, 22 listeners | https://salford-repository.worktribe.com/output/1371938/background-ducking-to-produce-esthetically-pleasing-audio-for-tv-with-clear-speech | Abstract only, older |
| L11 | Same group, voice over voice | 11.5 to 17 LU for experts, 20 to 30 for others | https://salford-repository.worktribe.com/output/1341554/loudness-differences-for-voice-over-voice-audio-in-tv-and-streaming | Abstract only |
| M1 | YouTube Audio Library | Not claimed through Content ID | https://support.google.com/youtube/answer/3376882?hl=en | Opened |
| M2 | YouTube, Content ID eligibility | What may not be registered | https://support.google.com/youtube/answer/2605065?hl=en | Opened |
| M3 | Pixabay, licence and questions | Shield icon, claims | https://pixabay.com/service/license-summary/ and https://pixabay.com/service/faq/ | Opened, read again at 22:15 UTC |
| M4 | Sonniss, licence 2.0, 27 Aug 2026 | Commercial use, limits | https://sonniss.com/gdc-bundle-license/ | Opened, read again |
| M5 | Kenney | CC0 | https://kenney.nl/support | Opened |
| M6 | Uppbeat | Plans and limits | https://uppbeat.io/uppbeat-basic-license | Index |
| M7 | Freesound, questions | Licences per sound, claims on YouTube | https://freesound.org/help/faq/ | Opened |
| M8 | YouTube blog, 4 Dec 2026 | Fully AI tracks and subscription payouts | https://blog.youtube/news-and-events/youtube-ai-music-artist-protections/ | Opened at 22:05 UTC |
| M9 | Free Music Archive | What ND and NC mean | https://freemusicarchive.org/License_Guide | Opened |
| M10 | Incompetech | Credit or fee | https://incompetech.com/music/royalty-free/licenses/ | Opened |
| M11 | Stability AI, community licence | "must register with Stability AI" | https://stability.ai/community-license-agreement | Opened, read again at 22:15 UTC |
| M12 | Stable Audio 3, CPU versions | Speed and memory, maker's figures | https://huggingface.co/stabilityai/stable-audio-3-optimized | Opened |
| M13 | ACE-Step 1.5 | MIT | https://huggingface.co/ACE-Music/Ace-Step1.5 | Opened |
| M14 | acestep.cpp | Runs without a graphics card, file sizes | https://github.com/ServeurpersoCom/acestep.cpp | Opened |
| M15 | Magenta RealTime 3 | CC BY 4.0 | https://huggingface.co/google/magenta-realtime-3 | Opened |
| M16 | MOSS-SoundEffect 2.0 | Apache-2.0 | https://huggingface.co/OpenMOSS-Team/MOSS-SoundEffect-v2.0 | Opened |
| M17 | VSCO 2 Community Edition | CC0 | https://versilian-studios.com/vsco-community/ | Opened |
| M18 | Salamander Grand Piano | CC BY 3.0 | https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html | Opened |
| M19 | MusicGen, YuE2 | CC BY-NC 4.0 | https://huggingface.co/facebook/musicgen-medium and https://huggingface.co/m-a-p/YuE2-3B | Licence line only |
| M20 | MuseScore General soundfont | MIT, parts CC0 or public domain | `/usr/share/doc/musescore-general-soundfont/copyright` on this machine | Opened |

**Our tests** were run on 23 December 2026 on this machine (four cores of a 2.1 GHz Xeon) with Kokoro clips that already existed and with text. The machine was busy, so CPU seconds are given, not waiting time.

## 10. Verification log

The pages behind the claims that would hurt most were opened a second time on 23 December 2026, between 20:38 and 22:17 UTC, by a different researcher from the one who first read them.

| Claim | Result |
|---|---|
| Kokoro is Apache-2.0 and free for paid work [V1] | Holds |
| The aligner's weights are non-commercial [A1] | Holds |
| MFA's code is MIT and its English model CC BY 4.0 [A2] [A3] | Holds |
| Phonon is Apache-2.0 [V4] | Holds for the 31M size only. Every 40M size is non-commercial |
| ZONOS3-Mini is Apache-2.0 and Ming is MIT [V6] [V8] | Holds |
| Kokoro ranks 75th overall and 61st for narration; Phonon 52nd and 54th [B1] | Holds. **Added:** `af_heart` is not among the rated voices |
| Kokoro is the highest free voice on the Intelligence board [B4] | Holds. **Corrected:** our first notes called the model level with it free as well. It is not |
| Kokoro came 43rd of 44 in the pronunciation test [B7] | Holds. People judged it. The voice tested was Bella, not ours |
| ElevenLabs v4 costs $80 per million characters and v4 Turbo $40 [P1] | Holds. Its pages disagree on the longest request |
| OpenAI's three voices end on 6 January 2027 [P3] | Holds |
| Google's price doubles on 1 January 2027 [P4] | Holds |
| Google offers a custom voice through Chirp 3 [C5] | **Corrected:** closed to new users. The replacement is voice replication with Gemini 3.8 TTS [C4] |
| Voxtral Mini TTS 3.1 costs $13 per million characters [P5] | Holds |
| ElevenLabs clones only the account owner's own voice [C1] | Holds |
| YouTube needs no label for a clone of your own voice [D1] | Holds, word for word |
| The EU's AI rule does not name a clone of your own voice [D10] | **Corrected:** the Commission's guidelines of 12 November 2026 do [D11]. So a computer voice is named at the start, on every platform |
| Music from the YouTube Audio Library is not claimed; loops may not be registered [M1] [M2] | Holds. Both pages now opened, not only seen in an index |
| Stability AI's music model needs a registration before paid work [M11] | Holds, word for word |
| Apple asks for -16 LUFS, plus or minus 1 [L4] | Holds |
| YouTube plays at -14 LUFS [L1] [L2] | Holds in the player data and in one engineer's work. Still no official page |
| Music must sit 20 dB under speech by an accessibility rule [L9] | **Corrected:** the rule covers audio-only recordings. `06-creators-craft.md` now says so too |
| VibeVoice is free for any use (MIT) [V10] | **Corrected:** its card limits it to research |
| Higgs V3 is not for paid work [V17] | **Corrected:** it allows a creator's own monetised videos, with a visible credit |

**The changes in section 7 were also checked on copies** between 21:15 and 22:10 UTC: the word-time patch through all four routes, both mixer changes at -14 and -16 LUFS, the recording fix from end to end, the gate lines on the smoke film, the one-line parser change on 8,256 words, and both script corrections. The quotations from pages and papers were also looked up again, in the saved copy or on the page itself. One, from Spotify, was not found as written and was replaced. No speech was generated, and no voice model was downloaded or run. This file is the only one written in the repository.
