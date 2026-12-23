#!/usr/bin/env python3
"""Build and analyse the YouTube outlier dataset behind 05-creators-packaging.md.

    CACHE=/some/temp/dir            # raw listings, keep this outside the repo
    python3 build_youtube_outliers.py pull    --cache $CACHE --ytdlp /path/to/yt-dlp
    python3 build_youtube_outliers.py likes   --cache $CACHE
    python3 build_youtube_outliers.py build   --cache $CACHE
    python3 build_youtube_outliers.py analyse
    python3 build_youtube_outliers.py formulas
    python3 build_youtube_outliers.py words   "mortgage|rent" --lane money
    python3 build_youtube_outliers.py score   "Your draft title here" "Another one"

`pull` needs yt-dlp and node. Everything else is standard library. A full refresh takes
about 7 minutes for `pull` and 40 for `likes` (the public API allows 100 calls a minute).

What it measures
  Window    the latest 90 long-form uploads per channel (180 s or longer, "Videos" tab
            only, so no Shorts and no live tab) that are at least two weeks old.
  Multiple  views / median views of that window. This is `outlier_multiple`.
  Adjusted  views / median of the 20 nearest uploads on the same channel, taken from the
            same side of 24 August 2026. This is `adjusted_multiple`, and the analysis
            uses it. It removes channel growth, the head start older videos have, and a
            change in what YouTube counts: from that date a public view is counted at
            the first frame instead of after roughly 30 seconds. `analyse` prints the
            jump it caused (about 1.75x) next to months where nothing changed.
  Boosted   a video with very few likes for its views, both in absolute terms and
            against its own channel. That is what paid promotion looks like from
            outside. It is an inference, not a disclosure. Boosted videos stay in the
            CSV, flagged, and are left out of the analysis.
  Two sets  every signal and formula was chosen on the "first" set of channels. The
            "fresh" set was pulled afterwards, with the rules already fixed. An effect
            that shows up in both is worth acting on. One that does not was probably luck.

Precision: listing view counts are rounded by YouTube to three significant figures (two
above 1M) and ages are only known as "3 months ago". Good enough for medians, no finer.
Like counts come from the Return YouTube Dislike API (https://returnyoutubedislike.com).

The analysis is correlation. It compares titles with other titles on the same channel, so
channel size cancels out, but topic, timing, thumbnail and video quality do not.
"""
import argparse
import csv
import datetime as dt
import json
import math
import os
import random
import re
import statistics as st
import subprocess
import sys
import time
import urllib.error
import urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(HERE, "youtube-outliers.csv")
MIN_SECONDS = 180
WINDOW = 90
MIN_AGE_DAYS = 14
FETCH = 260
LOW_BASE = 5000          # channels below this median are too noisy to analyse
BOOST_ABS = 0.35         # likes per 100 views
BOOST_REL = 1 / 3        # and under a third of the channel's own typical rate
BOOTSTRAPS = 2000
VIEW_CHANGE = dt.date(2026, 8, 24)   # public views count from the first frame onwards
JUMP = 1.67                          # what that did to views, see view_change()
METRIC = "adjusted_multiple"

# Handle -> lane. The brief's channels come first in each lane.
CHANNELS = {
    "ai_work": [
        "JeffSu", "TinaHuang1", "nateherk", "LiamOttley", "mreflow", "aliabdaal",
        "aiadvantage", "futurepedia_io", "SkillLeapAI", "KevinStratvert",
        "matthew_berman", "nicksaraev", "DavidOndrej", "GregIsenberg", "PeterYangYT",
        "howiaipodcast", "ThomasFrankExplains", "DanKoeTalks",
    ],
    "money": [
        "ThePlainBagel", "BenFelixCSI", "PBoyle", "humphrey", "nischa",
        "DamienTalksMoney", "HowMoneyWorks", "MagnatesMedia",
        "ramitsethi", "marktilbury", "GrahamStephan", "AndreiJikh", "JosephCarlsonShow",
        "NewMoneyYouTube", "HamishHodder", "JamesShack", "TobyNewbatt",
        "TheSwedishInvestor", "WhiteBoardFinance", "MoneyGuyShow", "VincentChan",
        "Pensioncraft", "AdamKhoo", "KelvinLearnsInvesting", "HoneyMoneySG",
    ],
    "crypto": [
        "CoinBureau", "Finematics", "WhiteboardCrypto", "Bankless",
        "UnchainedCrypto", "TheDefiant", "AltcoinDaily", "99Bitcoins", "BinanceAcademy",
        "CryptoCasey", "Coingecko", "Coinbase", "InvestAnswers", "DataDash",
        "CryptoBanterGroup", "SimplyBitcoin", "Coffeezilla", "RealVisionFinance",
    ],
    "career": [
        "danmartell", "AlexHormozi", "VanessaLau", "CNBCMakeIt",
        "AdviceWithErin", "LindaRaynier", "JoshuaFluke1", "SimonSquibb", "starterstory",
        "CodieSanchezCT", "noahkagan", "UpFlip", "LukeBarousse", "AlexTheAnalyst",
        "thefutur", "CharlieChang",
    ],
    "explainer": [
        "3blue1brown", "kurzgesagt", "veritasium", "Vox", "johnnyharris", "fern-tv",
        "PolyMatter", "Wendoverproductions", "neoexplains", "ByteByteGo", "Fireship",
        "TheEconomist", "FinancialTimes", "wsj",
        "ColdFusion", "EconomicsExplained", "LogicallyAnswered", "ModernMBA",
        "business", "Newsthink", "WelchLabs", "statquest", "BusinessInsider",
        "Moon-Real", "halfasinteresting", "Asianometry", "CNBC",
    ],
}

# The fresh set. Pulled only after every pattern below was fixed.
CHECK = {
    "ai_work": [
        "LeilaGharani", "MyOnlineTrainingHub", "ColeMedin", "NetworkChuck", "TechWithTim",
        "IBMTechnology", "SiliconValleyGirl", "AIJasonZ", "AllAboutAI", "TheAIGRID",
        "Itssssss_Jack", "JonoCatliff", "simonscrapes", "BrockMesarich", "MattVidPro",
        "TheoreticallyMedia", "teacherstech",
    ],
    "money": [
        "TheRamseyShow", "MeetKevin", "twocentspbs", "CalebHammer", "NateOBrien",
        "ErinTalksMoney", "TaeKimFinancialTortoise", "EverythingMoney", "MinorityMindset",
        "SashaYanshin", "TheWokeSalaryman", "Endowus", "DrewCohenMoney",
    ],
    "crypto": [
        "CryptosRUs", "JacobCryptoBury", "VirtualBacon", "PaulBarronNetwork",
        "nataliebrunell", "moneyzg", "CTOLARSSON", "DigitalAssetNews",
    ],
    "career": [
        "ALifeEngineered", "SelfMadeMillennial", "DonGeorgevich", "CareerVidz", "KenJee_ds",
        "TiffInTech", "patflynn", "ThinkMediaTV", "MyFirstMillionPod", "ImanGadzhi",
        "valuetainment", "workitdaily",
    ],
}
SETS = {"first": CHANNELS, "fresh": CHECK}

# ------------------------------------------------------------------ title features
ACRONYMS = set("""AI AGI ETF ETFS US USA UK EU UAE GPT IBKR SEC FED IRS CEO CEOS CFO CTO COO
CFA FBI CIA NSA DOJ FTX BTC ETH XRP SOL ADA SEI SUI BNB DOGE USDC USDT CBDC CBDCS NFT NFTS
DEFI SP VOO VTI QQQ SPY IPO GDP CPI ESG REIT REITS SRS CPF BRS ERS FIRE ISA ISAS SIPP HSA IRA
API APIS SDK CLI MCP RAG LLM LLMS SQL UI UX PDF CSV HTML CSS IT HR PM PMS TV PC USB GPU GPUS
CPU CPUS TPU ASML TSMC AMD IBM AWS GCP SAAS B2B VC VCS PE SPAC AMC GME MSTR NVDA TSLA AAPL
AMZN META GOOGL MSFT PLTR WSJ FT CNBC HBO BBC NBA NFL WWII USSR NATO UN WHO WTO IMF OPEC LA
NYC DC SF HK SG NZ LSTM RNN RNNS CNN CNNS GAN GRPO RLHF PCA SVM DNA RNA HIV COVID EV EVS ICE
NASA ESA GPS DIY FAQ AMA POV QA CV ATS MBA PHD STEM SEO SMMA ROI KPI OKR B2C DTC LLC EA NHS
HMRC TLDR XQC II III IV VI PRO DOS DVD CIO WEF TA DCA AMM AMMS LP LPS DEX DAO DAOS ZK EVM TVL
KYC AML BIS MAS RWA RWAS AMEX DBS OCBC UOB HDB STI SGD USD GBP EUR JPY CNY RSU RSUS FTSE OK
VS JP GTA NYT LG HP VR AR CES MIT VPN VM OS""".split())


def rx(pattern, flags=re.I):
    return re.compile(pattern, flags)


NEG = (r"stop|don['’]?t|never|worst|wrong|mistakes?|fail(?:s|ed|ing|ures?)?|collaps\w*|crash\w*|"
       r"scam\w*|traps?|broke|poor(?:er)?|lies?|lied|lying|problems?|dying|dead|death|dies?|kill\w*|"
       r"destroy\w*|ruin\w*|warn(?:s|ed|ing)?|danger\w*|risk\w*|bad|badly|los(?:e|es|ing|t|s|ses)|"
       r"crisis|crises|fraud\w*|avoid\w*|regret\w*|quit\w*|doomed|nobody|no one|can['’]?t|cannot|"
       r"won['’]?t|isn['’]?t|aren['’]?t|doesn['’]?t|didn['’]?t|wasn['’]?t|shouldn['’]?t|fear\w*|"
       r"scar(?:y|iest|ed)|terrif\w*|hate\w*|evil|dark|brutal\w*|illegal\w*|ban|banned|wars?|"
       r"trouble|insanity|bankrupt\w*|debt|panic\w*|threat\w*|hack(?:ed|ers?)|stolen|"
       r"steal(?:s|ing)?|fake\w*|fall(?:ing|s)?|fell|broken|breaking|bust|backfir\w*|disaster\w*|"
       r"toxic|useless|wast\w*|sad|pathetic|corrupt\w*|crimes?|criminals?|jail\w*|prison|arrest\w*|"
       r"hell|nightmare\w*|catastroph\w*|bleak|declin\w*|sinking|bubble|rekt|dump\w*|manipulat\w*|"
       r"struggl\w*|suffer\w*|ugly|horribl\w*|awful|terribl\w*|gone|end of|overrated|overpriced|"
       r"overhyped|too late|behind|worse|weak|cooked|screwed|not")
BRANDS = (r"chatgpt|gpt[- ]?\d[\w.]*|gpts?|openai|claude|anthropic|gemini|google|notebooklm|deepmind|"
          r"nvidia|tesla|spacex|iphone|aws|microsoft|copilot|facebook|instagram|tiktok|youtube|"
          r"netflix|n8n|zapier|codex|openclaw|perplexity|xai|deepseek|qwen|genspark|lovable|replit|"
          r"github|figma|canva|power bi|tableau|databricks|obsidian|gmail|linkedin|reddit|twitter|"
          r"whatsapp|uber|lyft|airbnb|costco|walmart|mcdonald['’]?s|starbucks|disney|ikea|boeing|"
          r"jetblue|amd|tsmc|asml|ibm|palantir|robinhood|coinbase|binance|ftx|blackrock|vanguard|"
          r"berkshire(?: hathaway)?|jp ?morgan|goldman(?: sachs)?|wells fargo|mastercard|paypal|"
          r"interactive brokers|ibkr|moomoo|tiger brokers|webull|schwab|trading 212|revolut|amex|dbs|"
          r"ocbc|uob|syfe|endowus|wework|enron|theranos|lehman(?: brothers)?|softbank|samsung|sony|"
          r"huawei|byd|toyota|volkswagen|porsche|ferrari|rolex|lego|playstation|nintendo|spotify|"
          r"salesforce|photoshop|midjourney|elevenlabs|heygen|nano banana|mistral|hugging face|"
          r"antigravity|wall street|weightwatchers|shein|temu|alibaba|tencent|bytedance|onlyfans|"
          r"patreon|shopify|etsy|ebay")
# These are ordinary words too, so they only count when capitalised.
BRANDS_CAP = (r"Meta|META|Target|Wise|Visa|Circle|Steam|Runway|Flux|Opus|Sonnet|Fable|Genie|Astra|"
              r"Manus|Cursor|Apple|APPLE|Oracle|Excel|Notion|Intel|Kling|Veo|Sora|Llama|Stripe|"
              r"Slack|Tether|Fidelity|Citadel|Adobe|Blender|Nike|Amazon|AMAZON|Grok|Kimi")
PEOPLE = (r"buffett|munger|elon|musk|trump|altman|jensen huang|zuckerberg|bezos|bill gates|steve jobs|"
          r"burry|dalio|peter lynch|bogle|ken griffin|soros|saylor|larry fink|satoshi|sbf|"
          r"sam bankman|cz|vitalik|tom lee|arthur hayes|cathie wood|powell|biden|kamala|putin|"
          r"xi jinping|kim jong|einstein|oppenheimer|feynman|morgan housel|huberman|james clear|"
          r"hormozi|mark cuban|kevin o['’]?leary|dave ramsey|harari|hassabis|amodei|sutskever|"
          r"karpathy|hinton|epstein|mrbeast|madoff|raoul pal|lyn alden|dimon|big short")
COINS = (r"bitcoin|btc|ethereum|eth|solana|sol|xrp|ripple|cardano|dogecoin|doge|chainlink|avalanche|"
         r"usdc|usdt|stablecoins?|altcoins?|crypto\w*|memecoins?|nfts?|defi|blockchain\w*|web ?3|"
         r"tokeni[sz]\w*")
PLACES = (r"america\w*|usa|china|chinese|japan\w*|german\w*|europe\w*|britain|british|london|india\w*|"
          r"russia\w*|ukrain\w*|iran\w*|israel\w*|dubai|saudi\w*|singapore\w*|hong kong|taiwan\w*|"
          r"korea\w*|canad\w*|australia\w*|france|french|spain|ital(?:y|ian)|switzerland|swiss|"
          r"norway|sweden|turkey|egypt\w*|africa\w*|mexic\w*|brazil\w*|argentina|venezuela\w*|"
          r"greenland|new york|california|texas|florida|las vegas|vietnam\w*|indonesia\w*|"
          r"philippines|malaysia\w*|thailand")
NUMW = "two|three|four|five|six|seven|eight|nine|ten|twelve|twenty"
LIST_NOUN = (r"things|ways|tips|habits|rules|mistakes|steps|reasons|lessons|levels|tools|skills|ideas|"
             r"questions|books|laws|secrets|signs|traps|principles|strategies|stocks|etfs|businesses|"
             r"hustles|jobs|apps|prompts|features|tricks|hacks|examples|use cases|agents|plugins|"
             r"projects|types|stages|facts|truths|predictions|trends|cards|accounts|investments|"
             r"assets|myths|lies|problems|charts|stories|people|pieces|purchases|items|careers|"
             r"automations|workflows|concepts|terms|patterns|updates|settings|techniques|methods|"
             r"formulas|phrases|words|paths|parts|numbers|coins|altcoins|cryptos|companies|countries|"
             r"moves|frameworks|changes|experts|websites|sites|repos|gpts|models|markets")
UNITS = (r"%|percent|k\b|m\b|bn?\b|million|billion|trillion|minutes?|mins?|hours?|hrs?|days?|weeks?|"
         r"months?|years?|seconds?|x\b|/|-|:|\.\d|,\d")
DID = (r"tried|tested|built|spent|asked|turned|let|gave|used|made|bought|quit|sold|replaced|automated|"
       r"analy[sz]ed|read|watched|lived|hired|interviewed|paid|invested|ran|trained|put|did|got|"
       r"became|went|moved|left|broke|copied|followed|studied|created|launched|lost|found|stopped|"
       r"started|learned|earned|saved|traded|visited|reviewed|compared|ranked|taught|connected|coded")

PATTERNS = {
    "any number": rx(r"\d"),
    "list number (7 things)": rx(
        rf"(?<![\d$£€.,#])\b(?:\d{{1,3}}|{NUMW})\b(?!\s*(?:{UNITS}))\+?\s+(?:[\w'’&-]+\s+){{0,4}}?(?:{LIST_NOUN})\b"),
    "money amount": rx(
        r"[$£€]\s?\d|\b\d[\d.,]*\s?(?:million|billion|trillion)\b(?! (?:people|users|views|years|videos))|"
        r"\b(?:six|seven|eight|nine|[6-9])[- ]figures?\b"),
    "year tag (2026)": rx(r"(?<![\d$£€,.])20(?:1[5-9]|2\d|3\d)(?![\d,]|\.\d)"),
    "time promise (in 15 minutes)": rx(
        r"\b(?:in|under|within)\s+(?:just |under |only |about |less than )*(?:\d+|an?|one|two|three|five|six|ten)"
        r"\+?[- ]?(?:seconds?|minutes?|mins?|hours?|days?|weeks?|months?)\b|\b\d+[- ]?(?:minute|min|hour|hr)s?\b"),
    "how to": rx(r"\bhow to\b"),
    "how I": rx(r"\bhow (?:i|we)\b"),
    "how X did Y (story)": rx(
        r"^\W*how\b(?!\s+(?:to|not to|i|we|you|do|does|did|much|many|can|should|is|are|will|would|long|"
        r"bad|big|good|rare|fast)\b)"),
    "why": rx(r"\bwhy\b"),
    "question mark": rx(r"\?"),
    "negative framing": rx(rf"\b(?:{NEG})\b"),
    "warning (stop, never, mistake)": rx(
        r"\b(?:stop|don['’]?t|never|avoid|before you|warning|quit|mistakes?|regret\w*|traps?)\b"),
    "named person": rx(rf"(?<!\w)(?:{PEOPLE})(?!\w)"),
    "crypto term": rx(rf"(?<!\w)(?:{COINS})(?!\w)"),
    "curiosity gap (this, the truth, secret)": rx(
        r"\b(?:this|these|here['’]?s)\b(?!\s+(?:year|week|month|morning))|"
        r"\b(?:the truth|real reason|secret\w*|what happen(?:s|ed)|nobody|no one|hidden|surpris\w*|"
        r"myster\w*|something|quietly|why every(?:one|thing)|exposed|revealed|bizarre)\b|\.\.\.|…"),
    "first person (I, my)": rx(r"(?:^|[^\w'’&.])(?:I|I['’](?:m|ve|d|ll)|my|me|myself)(?![\w&])"),
    "I did a thing (I tested, I built)": rx(
        rf"(?:^|[^\w'’&.])I(?:['’]ve)? (?:just |finally |actually |only )?(?:{DID})\b"),
    "second person (you, your)": rx(r"\b(?:you|your|you['’](?:re|ve|ll|d)|yours|yourself)\b"),
    "names the viewer (in your 20s, beginners)": rx(
        r"\bin your (?:\d0['’]?s|twenties|thirties)|\bfor (?:beginners?|adults|students|teens|women|men|"
        r"introverts?|normal people|professionals|managers|employees|parents)\b|"
        r"\bif you(?:['’]re| are| have| want| make| earn| hate| can)\b|\b(?:at|by|before|over|under) "
        r"(?:age )?[2-6]\d\b(?!\s*(?:%|k\b|min|hour|day|week|year|million|billion))"),
    "superlative or only": rx(
        r"\b(?:best|worst|biggest|greatest|largest|most|ultimate|only|fastest|easiest|richest|smartest|"
        r"highest|cheapest|safest|dumbest|deadliest|rarest|smallest|longest|oldest|weirdest)\b"),
    "everything, never, 95%": rx(
        r"\b(?:every|everything|everyone|always|never|all|nobody|no one|nothing|forever|entire|\d{2,3}%)"
        r"(?!\w)"),
    "explained": rx(r"\bexplain(?:ed|s|er)?\b"),
    "tutorial, course, guide": rx(
        r"\b(?:tutorial|guide|course|masterclass|step[- ]by[- ]step|walkthrough|101|basics)\b"),
    "new, just, now": rx(
        r"\b(?:new|just|now|finally|update[ds]?|latest|today|launch\w*|released?|announce\w*)\b"),
    "the truth, the real reason": rx(
        r"\b(?:truth|real (?:story|reason)|nobody tells|no one tells|dark side|untold)\b"),
    "hype word (insane, crazy)": rx(
        r"\b(?:insane\w*|crazy|shocking\w*|unbelievabl\w*|incredibl\w*|mind[- ]?blow\w*|huge|massive|"
        r"wild|wtf|omg|wow|game[- ]chang\w*|absolutely|literally)\b"),
    "contrast (but, vs, instead)": rx(r"\b(?:but|yet|instead|versus|vs\.?)\b"),
    "two sentences": rx(r"[a-z0-9%)\]’'\"][.?!]\s+[A-Z0-9“\"']", 0),
    "brackets": rx(r"[(\[]"),
    "colon": rx(r":(?!\d)"),
    "pipe": rx(r"\||｜"),
    "ellipsis": rx(r"\.\.\.|…"),
    "exclamation mark": rx(r"!"),
    "emoji": re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF\U0001F1E6-\U0001F1FF]"),
}
BRAND_RE = rx(rf"(?<!\w)(?:{BRANDS})(?!\w)")
BRAND_CAP_RE = rx(rf"(?<!\w)(?:{BRANDS_CAP})(?!\w)", 0)
PLACE_RE = rx(rf"\b(?:{PLACES})\b")
PLACE_CAP_RE = rx(r"\b(?:US|UK|UAE|EU)\b|\bU\.S\.", 0)
AI_RE = rx(r"(?<!\w)(?:A\.?I\.?|AGI|GPT[\w.-]*|ChatGPT|OpenAI|Claude|Anthropic|Gemini|LLMs?|Codex|Copilot|"
           r"NotebookLM|Grok|DeepSeek|OpenClaw|[Aa]gents?|[Cc]hatbots?|[Pp]rompts?|[Aa]utomations?|n8n|"
           r"[Vv]ibe [Cc]od\w+)(?!\w)", 0)


# Whole-title templates, tested one by one by `formulas`. Order: strong ones, then ones that
# sound strong and are not.
FORMULAS = {
    "Learn N% of X in N minutes": r"\b(?:learn|master)\s+\d{2}%",
    "You're not behind (yet)": r"\bnot (?:too late|behind)\b",
    "Everything changes once you pass this point": (
        r"\b(?:once you(?:r)? (?:hit|reach|pass|have|get|make|understand|earn|save)|"
        r"everything (?:really )?changes (?:after|once|when)|after you (?:hit|reach|pass))\b"),
    "N jaw-dropping stats": r"\b(?:jaw-dropping|mind-blowing|shocking) (?:[\w'’-]+ ){0,2}(?:stats|facts|numbers|maths?)\b",
    "X literacy or fundamentals in N minutes": r"\b(?:fundamentals|literacy|basics)\b",
    "X, clearly explained": r"\bclearly explained\b",
    "X full course": (
        r"\b(?:full|free|complete|crash|\d+ hour)\s+(?:[\w-]+\s+)?(?:course|bootcamp)\b|"
        r"\bmasterclass\b|\bbootcamp\b|\bcourse (?:for|in|to)\b"),
    "Feels illegal, life-changing ways": r"\bfeels? illegal\b|\blife[- ]changing\b",
    "How A turned B into C": r"\bturn(?:ed|s)\b.*\binto\b",
    "First $X": r"\bfirst [$£€]\s?\d",
    "If I started X now, this is what I'd do": (
        r"\bif i (?:started|had to start|had to|was starting|wanted to|were)\b|"
        r"\bhow i['’]d (?:invest|learn|build|start|make|get|become|save|turn|go)\b|\bhow i would\b"),
    "The only X you need": r"\bthe only\b.*\b(?:you|you['’]ll|you['’]d)\b",
    "The person who": (
        r"\b(?:the|meet the|this) (?:[\w-]+ ){0,2}(?:man|woman|guy|billionaire|scientist|spy|trader|"
        r"investor|kid|teenager|hacker|banker|genius) (?:who|that)\b"),
    "The new rules, X just changed": (
        r"\bnew rules?\b|\bjust changed\b|\bchang(?:es|ed) (?:everything|forever)\b"),
    "N real use cases": (
        r"\breal(?:[- ]world)? (?:\w+ )?(?:examples?|use cases?)\b|"
        r"\b\d+ (?:[\w-]+ ){0,3}use cases?\b|\beverything you can (?:do|build)\b"),
    "I left, quit, bought": r"\bi (?:left|quit|bought|moved|sold)\b",
    "I tested N, these K are worth it": r"\bi (?:tested|tried|compared|ranked)\b",
    "CREDENTIAL explains": (
        r"^['\"“‘]?(?:[\w'’-]+ ){0,3}(?:accountant|banker|engineer|economist|investor|cfa|lawyer|"
        r"professor|founder|analyst|expert|ceo|millionaire) (?:explains|reveals|reacts)\b"),
    "Average person, by age": r"\bthe average\b|\bby age\b|\baverage \w+ (?:savings|net worth|salary)\b",
    "Switch from A to B": r"\bswitch(?:ed|ing)?\b.*\b(?:from|to)\b|\bi (?:replaced|cancell?ed|ditched)\b",
    "I'm AGE. If you're in your 20s": r"\bi['’]m \d\d\b|\bin your (?:\d0['’]?s|twenties|thirties)\b",
    "Why X is failing, empty, poor": (
        r"^why\b.*\b(?:collaps\w*|fail\w*|dying|leaving|empty|struggling|broke\w*|losing|quit\w*|"
        r"hat(?:e|es|ed)|poor\w*|worse|disappear\w*|abandon\w*|stuck|can['’]?t|shrinking|bankrupt\w*)\b"),
    "X, debunked": r"\bdebunk\w*|\bmyths?\b|\bpeople get wrong\b",
    "How to use, set up, build X": r"\bhow to (?:actually )?(?:use|set ?up|build)\b",
    "The biggest X ever": r"\b(?:biggest|largest|worst|greatest)\b.*\b(?:ever|in history|in the world|of all time)\b",
    "What is X?": r"^what (?:is|are)\b",
    "Give me N minutes": r"\bgive me \d+",
    # Added after both sets had been read, so its rate is a ceiling, not a test.
    "Every X, explained": r"^every\b.*\b(?:explained|in one video|in \d+ min\w*)\b",
    # ---- sound strong, measure weak
    "The mistake that costs you": r"\bmistakes?\b",
    "Is X worth it? Should you?": r"^(?:is|are|should|can|do|does|will)\b.*\?",
    "A vs B": r"\bvs\.?\b|\bversus\b",
    "The truth about X": r"\bthe (?:\w+ )?truth\b",
    "Stop doing X, never do X": r"^(?:stop|don['’]?t|never|quit)\b|\bstop \w+ing\b",
    "Do this instead": r"\binstead\b",
    "N signs, levels, stages": r"\b\d+ (?:\w+ )?(?:signs|levels|stages|tiers)\b",
    "The history or story of X": r"\b(?:history|story|rise|fall) of\b",
    "The bubble": r"\bbubble\b",
    "Secret, who really owns X": r"\bwho (?:really |actually )?owns\b|\bthat owns\b|\bsecret\w*\b",
}


TOOL_RE = rx(r"(?<!\w)(?:chatgpt|gpt[- ]?\d[\w.]*|claude|gemini|notebooklm|copilot|codex|openclaw|"
             r"perplexity|deepseek|genspark|lovable|replit|n8n|antigravity|grok|kimi|qwen|midjourney|"
             r"nano banana|obsidian|power bi|sql|python)(?!\w)")
TOOL_CAP_RE = rx(r"(?<!\w)(?:Excel|Notion|Veo|Sora|Cursor|Dots|Muse|Opus|Fable|Sonnet|Astra|Hermes|Jev)"
                 r"(?!\w)", 0)
# The seven signals `score` counts. Chosen on the first set of channels, tested on the fresh one.
STRONG = ("tutorial, course, guide", "time promise (in 15 minutes)",
          "names the viewer (in your 20s, beginners)", "names a tool (Claude, Excel)",
          "superlative or only", "everything, never, 95%", "explained")


def shouted(title):
    words = re.findall(r"[A-Za-z][A-Za-z'’&]*", title)
    caps = [w for w in words if len(w) > 1 and w.isupper() and w.strip("'’") not in ACRONYMS]
    return caps, len(words) >= 4 and len(caps) >= 0.7 * len(words)


def features(title):
    f = {name: bool(p.search(title)) for name, p in PATTERNS.items()}
    f["named company or product"] = bool(BRAND_RE.search(title) or BRAND_CAP_RE.search(title))
    f["named place"] = bool(PLACE_RE.search(title) or PLACE_CAP_RE.search(title))
    f["mentions AI"] = bool(AI_RE.search(title))
    f["names a tool (Claude, Excel)"] = bool(TOOL_RE.search(title) or TOOL_CAP_RE.search(title))
    f["says AI, names no tool"] = f["mentions AI"] and not f["names a tool (Claude, Excel)"]
    caps, all_caps = shouted(title)
    f["one or two CAPS words"] = bool(caps) and not all_caps
    f["ALL CAPS title"] = all_caps
    return f


# --------------------------------------------------------------------------- pull
def pull_one(job):
    handle, cache, ytdlp = job
    cmd = [
        ytdlp, "--js-runtimes", "node", "--flat-playlist", "-J",
        "--extractor-args", "youtubetab:approximate_date",
        "--playlist-items", f"1-{FETCH}", "--sleep-requests", "0.4",
        f"https://www.youtube.com/@{handle}/videos",
    ]
    run = None
    for _ in range(3):
        run = subprocess.run(cmd, capture_output=True, text=True)
        if run.returncode == 0 and run.stdout.strip():
            data = json.loads(run.stdout)
            data["pulled_at"] = dt.datetime.now(dt.timezone.utc).isoformat()
            with open(os.path.join(cache, handle + ".json"), "w") as fh:
                json.dump(data, fh)
            return handle, len(data.get("entries") or []), ""
    return handle, 0, (run.stderr.strip().splitlines() or ["unknown error"])[-1]


def cmd_pull(a):
    os.makedirs(a.cache, exist_ok=True)
    wanted = [h for lanes in SETS.values() for handles in lanes.values() for h in handles]
    if a.missing:
        wanted = [h for h in wanted if not os.path.exists(os.path.join(a.cache, h + ".json"))]
    with ThreadPoolExecutor(a.jobs) as pool:
        for handle, n, err in pool.map(pull_one, [(h, a.cache, a.ytdlp) for h in wanted]):
            print(f"{handle:24s} {n:4d} {err}", flush=True)


# -------------------------------------------------------------------------- build
def load_rows(cache):
    """Latest WINDOW mature long-form uploads per channel, with both multiples."""
    rows = []
    for sample, lane, handle in [(s, lane, h) for s, lanes in SETS.items()
                                 for lane, handles in lanes.items() for h in handles]:
        path = os.path.join(cache, handle + ".json")
        if not os.path.exists(path):
            print("missing", handle, file=sys.stderr)
            continue
        with open(path) as fh:
            data = json.load(fh)
        pulled = dt.datetime.fromisoformat(data["pulled_at"])
        keep, seen = [], set()
        for e in data.get("entries") or []:
            if not e or e.get("id") in seen:
                continue
            seen.add(e["id"])
            dur, views, ts = e.get("duration"), e.get("view_count"), e.get("timestamp")
            if not dur or dur < MIN_SECONDS or not views or not ts:
                continue
            uploaded = dt.datetime.fromtimestamp(ts, dt.timezone.utc)
            age = (pulled - uploaded).days
            if age < MIN_AGE_DAYS - 1:      # "2 weeks ago" can read as 13.99 days
                continue
            # "3 months ago" covers a whole month, so take the middle of it.
            middle = uploaded.date() - dt.timedelta(days=15 if age >= 28 else 0)
            keep.append({
                "channel": data.get("channel") or handle, "id": e["id"],
                "title": " ".join((e.get("title") or "").split()),
                "views": int(views), "duration_s": int(dur), "lane": lane,
                "sample": sample, "handle": handle, "approx_age_days": age,
                "after_view_change": int(middle >= VIEW_CHANGE),
            })
            if len(keep) == WINDOW:
                break
        if len(keep) < 40:
            print(f"skipped {handle}: only {len(keep)} usable videos", file=sys.stderr)
            continue
        med = st.median(r["views"] for r in keep)
        for i, r in enumerate(keep):
            r["channel_median"] = int(med)
            r["outlier_multiple"] = round(r["views"] / med, 3)
            r["adjusted_multiple"] = round(r["views"] / fair_reference(keep, i), 3)
            r["upload_order"] = i + 1
        rows += keep
    return rows


def fair_reference(group, i, size=20):
    """Median views of the nearest uploads, same side of the view-count change first.

    A channel with fewer than `size` uploads on that side is topped up from the other
    side, rescaled by JUMP so that both are in the same kind of view.
    """
    side = group[i]["after_view_change"]
    order = sorted((j for j in range(len(group)) if j != i),
                   key=lambda j: (group[j]["after_view_change"] != side, abs(j - i)))
    views = []
    for j in order[:size]:
        v = group[j]["views"]
        if group[j]["after_view_change"] != side:
            v = v * JUMP if side else v / JUMP
        views.append(v)
    return st.median(views)


def by_channel(rows):
    groups = defaultdict(list)
    for r in rows:
        groups[r["handle"]].append(r)
    return groups


def top_ids(rows, key=METRIC, share=0.1):
    """The best `share` of each channel's own videos."""
    out = set()
    for group in by_channel(rows).values():
        best = sorted(group, key=lambda r: -r[key])
        out |= {r["id"] for r in best[:round(len(group) * share)]}
    return out


def cmd_likes(a):
    """Fetch like counts for every hit, plus ten ordinary videos per channel to compare with."""
    rows = load_rows(a.cache)
    path = os.path.join(a.cache, "likes.jsonl")
    done = set()
    if os.path.exists(path):
        with open(path) as fh:
            done = {json.loads(line)["id"] for line in fh}
    hits = top_ids(rows) | top_ids(rows, "outlier_multiple")
    hits |= {r["id"] for r in rows if max(r["outlier_multiple"], r["adjusted_multiple"]) >= 3}
    rng = random.Random(20261223)
    want = [r["id"] for r in sorted(rows, key=lambda r: -r["outlier_multiple"]) if r["id"] in hits]
    for group in by_channel(rows).values():
        ordinary = [r["id"] for r in group if r["id"] not in hits]
        short = 10 - sum(i in done for i in ordinary)
        fresh = [i for i in ordinary if i not in done]
        want += rng.sample(fresh, max(0, min(short, len(fresh))))
    todo = [i for i in dict.fromkeys(want) if i not in done]
    print(len(todo), "to fetch", flush=True)
    missed = 0
    with open(path, "a") as fh:
        for n, vid in enumerate(todo, 1):
            start, got = time.time(), None
            # The API refuses Python's default client name, so give it a real one.
            req = urllib.request.Request("https://returnyoutubedislikeapi.com/votes?videoId=" + vid,
                                         headers={"User-Agent": "youtube-outlier-dataset/1.0"})
            for wait in (0, 30, 90):
                time.sleep(wait)
                try:
                    with urllib.request.urlopen(req, timeout=20) as res:
                        got = json.load(res)
                    break
                except urllib.error.HTTPError as err:
                    if err.code != 429:
                        break
                except (urllib.error.URLError, TimeoutError, ValueError):
                    pass
            if got:
                fh.write(json.dumps({k: got.get(k) for k in ("id", "likes", "viewCount")}) + "\n")
                fh.flush()
            else:
                missed += 1
            if n % 200 == 0 or n == len(todo):
                print(n, "done,", missed, "missed", flush=True)
            time.sleep(max(0, 0.68 - (time.time() - start)))      # stay under 100 a minute


def cmd_build(a):
    rows = load_rows(a.cache)
    likes = {}
    path = os.path.join(a.cache, "likes.jsonl")
    if os.path.exists(path):
        with open(path) as fh:
            for line in fh:
                d = json.loads(line)
                if d.get("likes") and (d.get("viewCount") or 0) > 500:     # 0 likes means hidden
                    likes[d["id"]] = 100 * d["likes"] / d["viewCount"]
    for group in by_channel(rows).values():
        known = [likes[r["id"]] for r in group if r["id"] in likes]
        typical = st.median(known) if len(known) >= 5 else None
        for r in group:
            rate = likes.get(r["id"])
            r["likes_per_100_views"] = "" if rate is None else round(rate, 3)
            r["likely_boosted"] = "" if rate is None else int(
                rate < BOOST_ABS and (typical is None or rate < typical * BOOST_REL or rate < 0.15))
    fields = ["channel", "id", "title", "views", "duration_s", "outlier_multiple",
              "adjusted_multiple", "lane", "sample", "handle", "channel_median", "upload_order",
              "approx_age_days", "after_view_change", "likes_per_100_views", "likely_boosted"]
    with open(a.out, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    flagged = sum(1 for r in rows if r["likely_boosted"] == 1)
    print(f"{len(rows)} videos, {len(by_channel(rows))} channels, {flagged} flagged -> {a.out}")


# ------------------------------------------------------------------------ analyse
def read_csv(path):
    with open(path, encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))
    for r in rows:
        for k in ("views", "duration_s", "channel_median", "approx_age_days", "upload_order",
                  "after_view_change"):
            r[k] = int(r[k])
        for k in ("outlier_multiple", "adjusted_multiple"):
            r[k] = float(r[k])
    return rows


def clean(rows):
    return [r for r in rows if r["likely_boosted"] != "1" and r["channel_median"] >= LOW_BASE]


def hit_rate(rows):
    """Share of videos that made at least double what their channel was making at the time."""
    return sum(r[METRIC] >= 2 for r in rows) / len(rows)


def effect(rows, flag, top, key=METRIC, reps=BOOTSTRAPS, seed=7):
    """Same-channel comparison of rows with and without `flag`.

    ratio  typical (geometric mean) views with the flag over without it, within channel
    odds   Mantel-Haenszel odds ratio of reaching the channel's own top decile
    Confidence intervals resample whole channels, because videos on one channel are not
    independent of each other.
    """
    cells = []
    for group in by_channel(rows).values():
        yes = [r for r in group if flag[r["id"]]]
        no = [r for r in group if not flag[r["id"]]]
        n1, n0 = len(yes), len(no)
        if not n1 or not n0:
            continue
        gap = (st.fmean(math.log(r[key]) for r in yes) - st.fmean(math.log(r[key]) for r in no))
        w = n1 * n0 / (n1 + n0)
        a = sum(r["id"] in top for r in yes)
        c = sum(r["id"] in top for r in no)
        n = n1 + n0
        cells.append((w * gap, w, a * (n0 - c) / n, (n1 - a) * c / n))
    if len(cells) < 5:
        return None
    def summarise(sample):
        g = sum(x[0] for x in sample) / sum(x[1] for x in sample)
        num, den = sum(x[2] for x in sample), sum(x[3] for x in sample)
        return g, math.log((num + 0.25) / (den + 0.25))
    g, o = summarise(cells)
    rng = random.Random(seed)
    boots = [summarise(rng.choices(cells, k=len(cells))) for _ in range(reps)]
    gs, os_ = sorted(b[0] for b in boots), sorted(b[1] for b in boots)
    lo, hi = int(0.025 * reps), int(0.975 * reps) - 1
    se = st.stdev(gs)
    p = math.erfc(abs(g / se) / math.sqrt(2)) if se else 1.0
    return {
        "ratio": math.exp(g), "ratio_lo": math.exp(gs[lo]), "ratio_hi": math.exp(gs[hi]),
        "odds": math.exp(o), "odds_lo": math.exp(os_[lo]), "odds_hi": math.exp(os_[hi]),
        "p": p, "channels": len(cells),
    }


def false_discovery(results):
    """Benjamini-Hochberg q values, because we test dozens of features at once."""
    ordered = sorted((r for r in results if r), key=lambda r: r["p"])
    m, prev = len(ordered), 1.0
    for rank in range(m, 0, -1):
        prev = min(prev, ordered[rank - 1]["p"] * m / rank)
        ordered[rank - 1]["q"] = prev


def view_change(rows, reps=BOOTSTRAPS):
    """Compare each month of uploads with the month before it, on the same channels.

    Nothing should move from month to month. One step does: the one that crosses
    VIEW_CHANGE. That step is where JUMP comes from.
    """
    ages = sorted({r["approx_age_days"] for r in rows if 28 <= r["approx_age_days"] <= 250})
    out = []
    for newer, older in zip(ages, ages[1:]):
        cells = []
        for group in by_channel(rows).values():
            a = [math.log(r["views"]) for r in group if r["approx_age_days"] == newer]
            b = [math.log(r["views"]) for r in group if r["approx_age_days"] == older]
            if len(a) >= 3 and len(b) >= 3:
                w = len(a) * len(b) / (len(a) + len(b))
                cells.append((w * (st.fmean(a) - st.fmean(b)), w))
        if len(cells) < 10:
            continue
        mean = lambda c: math.exp(sum(x[0] for x in c) / sum(x[1] for x in c))
        rng = random.Random(7)
        boots = sorted(mean(rng.choices(cells, k=len(cells))) for _ in range(reps))
        sides = [{r["after_view_change"] for r in rows if r["approx_age_days"] == x}
                 for x in (newer, older)]
        out.append((round(newer / 30.4), round(older / 30.4), mean(cells), boots[int(0.025 * reps)],
                    boots[int(0.975 * reps) - 1], len(cells), sides[0] != sides[1]))
    return out


BANDS = [(3, 8), (8, 12), (12, 16), (16, 22), (22, 32), (32, 60), (60, 10000)]       # minutes
AGES = [(0, 91, "under 4 months"), (91, 340, "4 to 12 months"), (340, 10 ** 6, "over a year")]
RELATIVE = [(0, 0.5), (0.5, 0.8), (0.8, 1.25), (1.25, 2), (2, 10000)]   # x the channel's median


def band(value, edges, unit):
    for lo, hi in edges:
        if lo <= value < hi:
            return f"{lo:g} to {hi:g} {unit}" if hi < 1000 else f"over {lo:g} {unit}"
    return None


def feature_table(rows, key, min_n=30):
    top = top_ids(rows, key)
    flags = {r["id"]: features(r["title"]) for r in rows}
    out = []
    for name in flags[rows[0]["id"]]:
        flag = {i: f[name] for i, f in flags.items()}
        yes = [r for r in rows if flag[r["id"]]]
        no = [r for r in rows if not flag[r["id"]]]
        if len(yes) < min_n:
            continue
        res = effect(rows, flag, top, key)
        if not res:
            continue
        hits = [r for r in rows if r["id"] in top]
        rest = [r for r in rows if r["id"] not in top]
        res.update(
            name=name, n=len(yes),
            top_share=sum(flag[r["id"]] for r in hits) / len(hits),
            rest_share=sum(flag[r["id"]] for r in rest) / len(rest),
            hit=hit_rate(yes), hit_without=hit_rate(no))
        out.append(res)
    false_discovery(out)
    return sorted(out, key=lambda r: -r["ratio"])


def length_table(rows, relative=False, min_n=20):
    """Views by length: in minutes, or relative to what the channel usually makes."""
    usual = {h: st.median(r["duration_s"] for r in g) for h, g in by_channel(rows).items()}
    edges, unit = (RELATIVE, "times the channel's usual") if relative else (BANDS, "min")
    size = lambda r: r["duration_s"] / (usual[r["handle"]] if relative else 60)
    label = {r["id"]: band(size(r), edges, unit) for r in rows}
    top, out = top_ids(rows), []
    for lo, _ in edges:
        name = band(lo, edges, unit)
        yes = [r for r in rows if label[r["id"]] == name]
        if len(yes) < min_n:
            continue
        res = effect(rows, {i: v == name for i, v in label.items()}, top) or {}
        res.update(
            name=name, n=len(yes), share=len(yes) / len(rows),
            top_share=sum(r["id"] in top for r in yes) / len(top),
            median=st.median(r[METRIC] for r in yes), hit=hit_rate(yes))
        out.append(res)
    return out


def stacked(rows, flags, at_least):
    """Titles with `at_least` of the STRONG signals against the rest of the same channel."""
    many = {r["id"]: sum(flags[r["id"]][s] for s in STRONG) >= at_least for r in rows}
    res = effect(rows, many, top_ids(rows))
    yes = [r for r in rows if many[r["id"]]]
    no = [r for r in rows if not many[r["id"]]]
    res.update(n=len(yes), hit=hit_rate(yes), hit_without=hit_rate(no))
    return res


def explained(rows, flags):
    """How much of the variation in views, within a channel, do title and length explain?

    R squared of a regression of log(multiple) on every title feature plus the length band,
    with a fixed effect per channel.
    """
    names = list(flags[rows[0]["id"]])
    k = len(names) + len(BANDS)
    a, b, total = [[0.0] * k for _ in range(k)], [0.0] * k, 0.0
    for group in by_channel(rows).values():
        mean = st.fmean(math.log(r[METRIC]) for r in group)
        seen = [0] * k
        for r in group:
            on = [i for i, name in enumerate(names) if flags[r["id"]][name]]
            on += [len(names) + i for i, (lo, hi) in enumerate(BANDS)
                   if lo <= r["duration_s"] / 60 < hi]
            y = math.log(r[METRIC]) - mean
            total += y * y
            for i in on:
                seen[i] += 1
                b[i] += y
                for j in on:
                    a[i][j] += 1
        for i in range(k):
            for j in range(k):
                a[i][j] -= seen[i] * seen[j] / len(group)
    for i in range(k):                       # a hair of ridge, because the bands sum to one
        a[i][i] += 1e-3
    left, right = [row[:] for row in a], b[:]
    for i in range(k):                       # Gaussian elimination
        for j in range(i + 1, k):
            factor = left[j][i] / left[i][i]
            if factor:
                left[j] = [x - factor * y for x, y in zip(left[j], left[i])]
                right[j] -= factor * right[i]
    beta = [0.0] * k
    for i in reversed(range(k)):
        beta[i] = (right[i] - sum(left[i][j] * beta[j] for j in range(i + 1, k))) / left[i][i]
    return sum(x * y for x, y in zip(beta, b)) / total


def by_age(rows, flags, names):
    """Does a feature pay early or late? The same comparison, by age of the video.

    Everything under four months old is also after VIEW_CHANGE, so the first column mixes two
    things. The other two columns do not.
    """
    for name in names:
        cells = []
        for lo, hi, label in AGES:
            part = [r for r in rows if lo <= r["approx_age_days"] < hi]
            flag = {r["id"]: flags[r["id"]][name] for r in part}
            n = sum(flag.values())
            res = effect(part, flag, top_ids(part)) if n >= 20 else None
            cells.append(f"{label} {times(res)}, n={n}")
        print(f"  {name}: " + "; ".join(cells))


def verdict(first, fresh, both):
    """Does an effect repeat on channels it was not found on?"""
    if both["q"] >= 0.05:
        return "no clear effect"
    if not fresh:
        return "not retested"
    a, b = math.log(first["ratio"]), math.log(fresh["ratio"])
    if a * b <= 0:
        return "did not repeat"
    return "holds" if abs(b) >= math.log(1.08) else "holds, weaker"


def times(r):
    return f"{r['ratio']:.2f}x ({r['ratio_lo']:.2f} to {r['ratio_hi']:.2f})" if r else "too few"


def show(title, data):
    """One table: the first set, the fresh set, and both together."""
    sets = {s: [r for r in data if r["sample"] == s] for s in SETS}
    both = feature_table(data, METRIC, min_n=30)
    first = {r["name"]: r for r in feature_table(sets["first"], METRIC, min_n=20)}
    fresh = ({r["name"]: r for r in feature_table(sets["fresh"], METRIC, min_n=20)}
             if sets["fresh"] else {})
    print(f"\n### Title features: {title} ({len(data):,} videos)")
    print("| Feature | n | Share of top decile / rest | Views, first set | Views, fresh set | "
          "Views, both (95% CI) | Reach 2x, with / without | Odds of own top decile, both (95% CI) | "
          "q | Verdict |")
    print("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |")
    for r in both:
        one, two = first.get(r["name"]), fresh.get(r["name"])
        r["verdict"] = verdict(one, two, r) if one else "too few"
        r["first"], r["fresh"] = (one or {}).get("ratio"), (two or {}).get("ratio")
        print(f"| {r['name']} | {r['n']:,} | {r['top_share']:.1%} / {r['rest_share']:.1%} | "
              f"{times(one)} | {times(two)} | {times(r)} | "
              f"{r['hit']:.0%} / {r['hit_without']:.0%} | "
              f"{r['odds']:.2f} ({r['odds_lo']:.2f} to {r['odds_hi']:.2f}) | {r['q']:.3f} | "
              f"{r['verdict']} |")
    return both


def show_lengths(title, data, relative=False):
    sets = {s: [r for r in data if r["sample"] == s] for s in SETS}
    both = length_table(data, relative)
    first = {r["name"]: r for r in length_table(sets["first"], relative)}
    fresh = ({r["name"]: r for r in length_table(sets["fresh"], relative)} if sets["fresh"] else {})
    print(f"\n### Length: {title}")
    print("| Length | n | Share of uploads | Share of top decile | Median multiple | Reach 2x | "
          "Views, first set | Views, fresh set | Views, both (95% CI) |")
    print("| --- | --- | --- | --- | --- | --- | --- | --- | --- |")
    for r in both:
        cell = lambda t: times(t) if t and "ratio" in t else "too few"
        print(f"| {r['name']} | {r['n']:,} | {r['share']:.1%} | {r['top_share']:.1%} | "
              f"{r['median']:.2f} | {r['hit']:.0%} | {cell(first.get(r['name']))} | "
              f"{cell(fresh.get(r['name']))} | {cell(r)} |")
    return both


def cmd_analyse(a):
    rows = read_csv(a.csv)
    data = clean(rows)
    flags = {r["id"]: features(r["title"]) for r in data}
    sets = {s: [r for r in data if r["sample"] == s] for s in SETS}
    print(f"{len(rows):,} videos in the file. {len(data):,} analysed, after dropping likely boosted "
          f"videos and channels with a median under {LOW_BASE:,} views: "
          + ", ".join(f"{len(v):,} on {len(by_channel(v))} channels ({k})" for k, v in sets.items())
          + f". Metric: {METRIC}.")
    chars = {r["id"]: len(r["title"]) for r in data}
    top = top_ids(data)
    print(f"Title length: top decile median {st.median(chars[i] for i in top):g} characters, "
          f"rest {st.median(c for i, c in chars.items() if i not in top):g}.")
    print(f"All title features plus length explain {explained(data, flags):.1%} of the variation in "
          "views within a channel.")
    print("\nUploads N months old against uploads one month older, same channels:")
    for new, old, ratio, lo, hi, n, crosses in view_change(data):
        note = "  <- the 24 August 2026 view-count change" if crosses else ""
        print(f"  {new} against {old}: {ratio:.2f}x ({lo:.2f} to {hi:.2f}), {n} channels{note}")
    print("\nHow many of the seven strong signals a title carries:")
    for k in (1, 2, 3):
        for name, part in [*sets.items(), ("both", data)]:
            r = stacked(part, flags, k)
            print(f"  {k} or more, {name:5s}: {times(r)} views, {r['hit']:.0%} reach 2x against "
                  f"{r['hit_without']:.0%} (n={r['n']:,})")
    print("\nSlow burners and fast starters, views with the feature over views without:")
    by_age(data, flags, ["how to", "tutorial, course, guide", "names the viewer (in your 20s, beginners)",
                         "time promise (in 15 minutes)", "names a tool (Claude, Excel)",
                         "hype word (insane, crazy)", "negative framing", "new, just, now"])
    lanes = ["all"] + list(CHANNELS) if a.lane == "every" else [a.lane]
    dump = {}
    for lane in lanes:
        sub = data if lane == "all" else [r for r in data if r["lane"] == lane]
        dump[lane] = {"features": show(lane, sub), "lengths": show_lengths(lane, sub),
                      "relative": show_lengths(lane, sub, relative=True)}
    if a.json:
        with open(a.json, "w") as fh:
            json.dump(dump, fh, indent=1)


def wilson(p, n, z=1.96):
    """95% interval for a share. Wide when n is small, which is the point."""
    mid = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return mid - half, mid + half


def cmd_formulas(a):
    data = clean(read_csv(a.csv))
    if a.lane != "all":
        data = [r for r in data if r["lane"] == a.lane]
    share = lambda rows: f"{hit_rate(rows):.0%} of {len(rows)}" if rows else "none"
    base = {s: hit_rate([r for r in data if r["sample"] == s]) for s in SETS
            if any(r["sample"] == s for r in data)}
    print(f"{len(data):,} videos. {hit_rate(data):.0%} of all videos reach 2x "
          f"({', '.join(f'{k} set {v:.0%}' for k, v in base.items())}). A formula has to beat that.\n")
    print("| Formula | Reach 2x, first set | Reach 2x, fresh set | Reach 2x, both (95% CI) | "
          "Channels | Median multiple | Last 6 months, reach 2x | Verdict | Best three |")
    print("| --- | --- | --- | --- | --- | --- | --- | --- | --- |")
    sequels = []
    for name, pattern in FORMULAS.items():
        found = [r for r in data if re.search(pattern, r["title"], re.I)]
        if len(found) < 5:
            continue
        part = {s: [r for r in found if r["sample"] == s] for s in SETS}
        lift = {s: hit_rate(part[s]) / base[s] for s in base if len(part[s]) >= 5}
        if "fresh" not in lift:
            word = "not retested"
        elif min(lift.values()) >= 1.25:
            word = "holds"
        elif max(lift.values()) < 1.1:
            word = "weak twice"
        elif lift.get("first", 0) >= 1.25 and lift["fresh"] < 1.1:
            word = "did not repeat"
        else:
            word = "mixed"
        lo, hi = wilson(hit_rate(found), len(found))
        best = sorted(found, key=lambda r: -r[METRIC])[:3]
        print(f"| {name} | {share(part['first'])} | {share(part['fresh'])} | "
              f"{hit_rate(found):.0%} ({max(lo, 0):.0%} to {hi:.0%}) | {len(by_channel(found))} | "
              f"{st.median(r[METRIC] for r in found):.2f} | "
              f"{share([r for r in found if r['approx_age_days'] <= 183])} | {word} | "
              + "; ".join(f"{r['title'].replace('|', '/')} ({r['channel'].replace('|', '/')}, "
                          f"{r['views']:,}, {r['outlier_multiple']:.1f}x, adjusted {r[METRIC]:.1f}x)"
                          for r in best) + " |")
        for group in by_channel(found).values():
            uses = sorted(group, key=lambda r: -r["upload_order"])
            if len(uses) <= 12:      # above that it is the channel's format, not a formula
                sequels += [(x[METRIC], y[METRIC]) for x, y in zip(uses, uses[1:]) if x[METRIC] >= 3]
    print(f"\nNext use of a formula on the same channel, straight after it made 3x or more: "
          f"{len(sequels)} cases, the hit had a median of {st.median(s[0] for s in sequels):.1f}x, "
          f"the next one {st.median(s[1] for s in sequels):.1f}x, "
          f"and {sum(s[1] >= 2 for s in sequels) / len(sequels):.0%} reached 2x.")


def cmd_words(a):
    """Test any word, phrase or regular expression the way the features are tested."""
    data = clean(read_csv(a.csv))
    if a.lane != "all":
        data = [r for r in data if r["lane"] == a.lane]
    for pattern in a.patterns:
        flag = {r["id"]: r["duration_s"] >= 60 * a.min_minutes
                and bool(re.search(pattern, r["title"], re.I)) for r in data}
        print("\n" + pattern + (f"  ({a.min_minutes:g} minutes or longer)" if a.min_minutes else ""))
        for name in [*SETS, "both"]:
            part = [r for r in data if name in (r["sample"], "both")]
            yes = [r for r in part if flag[r["id"]]]
            res = effect(part, flag, top_ids(part)) if len(yes) >= 5 else None
            if not res:
                print(f"  {name:5s}: {len(yes)} titles, too few to test")
                continue
            no = [r for r in part if not flag[r["id"]]]
            print(f"  {name:5s}: {times(res)} views, {hit_rate(yes):.0%} reach 2x against "
                  f"{hit_rate(no):.0%} (n={len(yes):,})")
        for r in sorted((r for r in data if flag[r["id"]]), key=lambda r: -r[METRIC])[:3]:
            print(f"    {r['views']:,} views, {r['outlier_multiple']:.1f}x: {r['title']} ({r['channel']})")


def cmd_score(a):
    """Count the strong signals in a draft title. A checklist, not a prediction."""
    data = clean(read_csv(a.csv))
    flags = {r["id"]: features(r["title"]) for r in data}
    count = lambda f: min(sum(f[s] for s in STRONG), 3)
    by_count = defaultdict(list)
    for r in data:
        by_count[count(flags[r["id"]])].append(r)
    table = {r["name"]: r for r in feature_table(data, METRIC)}
    for title in a.titles:
        f = features(title)
        k = count(f)
        print(f"\n{title}\n  {len(title)} characters. {sum(f[s] for s in STRONG)} of 7 strong signals. "
              f"{hit_rate(by_count[k]):.0%} of titles with {'3 or more' if k == 3 else k} reach 2x "
              f"({hit_rate(data):.0%} of all titles do).")
        for name, on in f.items():
            if on and name in table:
                r = table[name]
                sure = "clear" if not r["ratio_lo"] <= 1 <= r["ratio_hi"] else "unproven"
                print(f"  {r['ratio']:.2f}x  {sure:8s}  {name}")


def main():
    p = argparse.ArgumentParser(description=__doc__,
                                formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("pull", help="download channel listings with yt-dlp")
    s.add_argument("--cache", required=True)
    s.add_argument("--ytdlp", default="yt-dlp")
    s.add_argument("--jobs", type=int, default=4)
    s.add_argument("--missing", action="store_true", help="only channels not in the cache")
    s.set_defaults(fn=cmd_pull)
    s = sub.add_parser("likes", help="fetch like counts, to spot paid promotion")
    s.add_argument("--cache", required=True)
    s.set_defaults(fn=cmd_likes)
    s = sub.add_parser("build", help="write the CSV")
    s.add_argument("--cache", required=True)
    s.add_argument("--out", default=CSV_PATH)
    s.set_defaults(fn=cmd_build)
    s = sub.add_parser("analyse", help="print the tables")
    s.add_argument("--csv", default=CSV_PATH)
    s.add_argument("--lane", default="all", choices=["all", "every"] + list(CHANNELS))
    s.add_argument("--json")
    s.set_defaults(fn=cmd_analyse)
    s = sub.add_parser("formulas", help="test whole-title templates")
    s.add_argument("--csv", default=CSV_PATH)
    s.add_argument("--lane", default="all", choices=["all"] + list(CHANNELS))
    s.set_defaults(fn=cmd_formulas)
    s = sub.add_parser("words", help="test any word or regular expression")
    s.add_argument("patterns", nargs="+")
    s.add_argument("--csv", default=CSV_PATH)
    s.add_argument("--lane", default="all", choices=["all"] + list(CHANNELS))
    s.set_defaults(fn=cmd_words)
    s.add_argument("--min-minutes", type=float, default=0, help="only count matches this long or longer")

    s = sub.add_parser("score", help="show the measured features in draft titles")
    s.add_argument("titles", nargs="+")
    s.add_argument("--csv", default=CSV_PATH)
    s.set_defaults(fn=cmd_score)
    a = p.parse_args()
    try:
        a.fn(a)
    except BrokenPipeError:             # the reader, `head` for example, stopped early
        sys.stderr.close()


if __name__ == "__main__":
    main()
