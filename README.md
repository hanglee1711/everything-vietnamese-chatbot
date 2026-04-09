<p align="center">
  <img src="https://raw.githubusercontent.com/hanglee1711/everything-vietnamese-chatbot/main/assets/banner.svg" alt="Everything Vietnamese Chatbot" width="800">
</p>

<h1 align="center">Everything Vietnamese Chatbot</h1>

<p align="center">
  <strong>The complete AI chatbot framework built for the Vietnamese market.</strong>
</p>

<p align="center">
  <a href="https://github.com/hanglee1711/everything-vietnamese-chatbot/actions"><img src="https://github.com/hanglee1711/everything-vietnamese-chatbot/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://www.npmjs.com/package/everything-vietnamese-chatbot"><img src="https://img.shields.io/npm/v/everything-vietnamese-chatbot?color=blue" alt="npm"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License"></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/node-%3E%3D18-brightgreen" alt="Node.js"></a>
  <img src="https://img.shields.io/badge/tests-71%20passing-brightgreen" alt="Tests">
  <img src="https://img.shields.io/badge/NLP%20deps-zero-blue" alt="Zero NLP deps">
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Zalo-0068FF?logo=zalo&logoColor=white" alt="Zalo">
  <img src="https://img.shields.io/badge/Messenger-00B2FF?logo=messenger&logoColor=white" alt="Messenger">
  <img src="https://img.shields.io/badge/Telegram-26A5E4?logo=telegram&logoColor=white" alt="Telegram">
  <img src="https://img.shields.io/badge/Socket.IO-010101?logo=socketdotio&logoColor=white" alt="Socket.IO">
</p>

<p align="center">
  <strong>71 tests</strong> | <strong>5,000+ lines</strong> | <strong>6 industry templates</strong> | <strong>4 platforms</strong> | <strong>Zero external NLP deps</strong>
</p>

---

### Language / Ngon ngu

**English** | [Tieng Viet](README.vi.md)

---

## Why This Exists

Building chatbots for Vietnamese users is painful. Vietnamese NLP tools are scattered across Python packages with no Node.js ecosystem. Platform integrations (Zalo, Facebook) are poorly documented. Testing Vietnamese slang, regional dialects, and diacritics-free input requires domain knowledge that no existing library provides.

This framework solves all of that:

| Capability | What You Get |
|:--|:--|
| **Vietnamese-first NLP** | Tokenizer with 200+ compound words, 80+ slang terms auto-normalized, 3 dialect variants (Northern/Central/Southern), sentiment lexicon built for Vietnamese |
| **4 Platforms, 1 API** | Zalo OA, Facebook Messenger, Telegram, Web Widget - write once, deploy everywhere |
| **6 Industry Templates** | E-commerce, restaurant, banking, healthcare, education, customer support - production-ready intents |
| **Vietnamese Testing** | The only test framework built for Vietnamese chatbots: slang, dialects, typos, missing diacritics |
| **Real-time Analytics** | Web dashboard with sentiment tracking, intent metrics, platform breakdown, export |

---

## Quick Start

```bash
git clone https://github.com/hanglee1711/everything-vietnamese-chatbot.git
cd everything-vietnamese-chatbot
npm install
```

### 5-Minute Chatbot

```javascript
const { VietBot } = require('everything-vietnamese-chatbot');

const bot = new VietBot({ name: 'ShopBot' });

bot.addIntent('greeting', {
  patterns: ['xin chao', 'hello', 'hi', 'chao shop', 'alo'],
  responses: ['Chao ban! Shop co the giup gi?'],
});

bot.addIntent('price', {
  patterns: ['gia bao nhieu', 'bao nhieu tien', 'bao gia'],
  responses: ['Ban muon hoi gia san pham nao?'],
});

bot.connect('web', { port: 3000 });
bot.start();
// Open http://localhost:3000
```

### From Template (Even Faster)

```javascript
const { fromTemplate } = require('everything-vietnamese-chatbot');

// Pre-built e-commerce bot with 12 intents
const bot = fromTemplate('ecommerce', {
  shopName: 'ABC Shop',
  shipping: { innerCity: '20k', province: '35k', freeShipMin: '300k' },
});

bot.connect('web', { port: 3000 });
bot.connect('zalo', { oaId: '...', accessToken: '...' });
bot.start();
```

**Available templates:** `ecommerce` | `restaurant` | `banking` | `healthcare` | `education` | `customerSupport`

---

## Architecture

```
everything-vietnamese-chatbot/
|
|-- src/
|   |-- core/VietBot.js              # Engine: NLP pipeline, middleware, plugins, context
|   |
|   |-- nlp/                          # Vietnamese NLP (zero external dependencies)
|   |   |-- tokenizer.js             # Word segmentation, 200+ compound words, trie-based
|   |   |-- intent-detection.js      # Multi-strategy detection + slang normalization
|   |   |-- entity-extraction.js     # Phone, email, money, date, time, 63 provinces
|   |   |-- sentiment.js             # Lexicon-based with negation & intensifiers
|   |
|   |-- integrations/                 # Platform connectors
|   |   |-- zalo-oa/                 # Zalo Official Account API
|   |   |-- facebook-messenger/      # Messenger Platform + signature verification
|   |   |-- telegram/                # Bot API (webhook + long polling)
|   |   |-- web-widget/             # Socket.IO real-time chat with embedded UI
|   |
|   |-- templates/                    # Industry bot templates
|   |   |-- ecommerce.js            # 12 intents: price, shipping, returns, payment, stock...
|   |   |-- restaurant.js           # 12 intents: menu, booking, delivery, hours, feedback...
|   |   |-- banking.js              # 11 intents: balance, transfer, loans, cards, security...
|   |   |-- healthcare.js           # 10 intents: appointments, symptoms, insurance, emergency...
|   |   |-- education.js            #  8 intents: admission, tuition, schedule, scores...
|   |   |-- customer-support.js     # 10 intents: tracking, complaints, refunds, tech issues...
|   |
|   |-- testing/                      # Vietnamese chatbot testing framework
|   |   |-- SlangTester.js          # 80+ Gen Z slang terms
|   |   |-- DialectTester.js        # Northern / Central / Southern variants
|   |   |-- TypoTester.js           # Diacritics removal, common misspellings
|   |
|   |-- analytics/                    # Metrics engine + web dashboard
|   |-- examples/                     # 4 ready-to-run demo bots
|
|-- tests/                            # 71 Jest tests
|-- docs/                             # Getting Started, NLP Guide, API Reference
```

---

## Vietnamese NLP

### Word Segmentation

```javascript
const { tokenize } = require('everything-vietnamese-chatbot');

tokenize('Toi muon mua dien thoai iPhone');
// ['Toi', 'muon', 'mua', 'dien_thoai', 'iPhone']

tokenize('thuong mai dien tu la tuong lai');
// ['thuong_mai_dien_tu', 'la', 'tuong_lai']
```

200+ compound words across e-commerce, banking, healthcare, education, food, and common phrases. Trie-based longest-match for efficiency.

### Intent Detection

```javascript
const { IntentDetector } = require('everything-vietnamese-chatbot');

const detector = new IntentDetector();
detector.addIntent('price', {
  patterns: ['gia bao nhieu', 'bao nhieu tien'],
  keywords: ['gia', 'bao nhieu'],
});

detector.detect('cho hoi gia sp nay');
// { intent: 'price', confidence: 0.75, method: 'keyword', alternatives: [...] }
```

**4 detection strategies:** exact match, regex, keyword-weighted, TF-IDF cosine similarity.

**80+ slang terms** auto-normalized: `ko` -> `khong`, `sp` -> `san pham`, `dt` -> `dien thoai`, `ib` -> `inbox`, `tks` -> `cam on`...

### Entity Extraction

```javascript
const { EntityExtractor } = require('everything-vietnamese-chatbot');

new EntityExtractor().extract('Goi 0912345678, giao ve Ha Noi ngay 25/12, tong 500k');
// [
//   { type: 'phone',    value: '0912345678' },
//   { type: 'location', value: 'Ha Noi' },
//   { type: 'date',     value: { day: 25, month: 12, year: 2024 } },
//   { type: 'money',    value: 500000, currency: 'VND' }
// ]
```

| Entity | Formats |
|:--|:--|
| Phone | `0912345678`, `+84912345678`, `84-912-345-678` |
| Money | `500k`, `2 trieu`, `1.500.000d`, `3tr`, `100 nghin` |
| Date | `25/12/2024`, `ngay 15 thang 3 nam 2024` |
| Time | `15h30`, `3 gio chieu`, `9:30` |
| Location | All 63 Vietnamese provinces + common aliases (`Sai Gon`, `HCM`, `HN`) |
| Email | Standard email format |
| URL | `https://...` |
| Custom | Dictionary-based, regex, or custom extractor functions |

### Sentiment Analysis

```javascript
const { SentimentAnalyzer } = require('everything-vietnamese-chatbot');

new SentimentAnalyzer().analyze('San pham tuyet voi!');
// { sentiment: 'positive', score: 0.85, confidence: 0.7 }

new SentimentAnalyzer().analyze('Giao hang cham, that vong');
// { sentiment: 'negative', score: -0.72, confidence: 0.65 }
```

**Features:** negation detection (`khong tot` -> negative), intensifiers (`rat tot` scores higher than `tot`), Vietnamese slang sentiment (`xin so` = very good, `cui` = bad), emoji sentiment mapping.

---

## Multi-Channel

```javascript
bot.connect('zalo',     { oaId: '...', accessToken: '...' });
bot.connect('facebook', { pageId: '...', accessToken: '...', verifyToken: '...' });
bot.connect('telegram', { botToken: '...', mode: 'polling' });
bot.connect('web',      { port: 3000 });
```

Each connector provides: text messages, typing indicators, buttons, quick replies, images, carousels, user profile fetching. The Web Widget includes a full embedded chat UI with Socket.IO real-time messaging.

---

## Vietnamese Testing Framework

The only testing tools built specifically for Vietnamese chatbots.

### Slang Testing

```javascript
const { SlangTester } = require('everything-vietnamese-chatbot');

const tester = new SlangTester(bot);
await tester.test('ib gia sp', 'price_inquiry');       // ib = inbox
await tester.test('ship cod dc k', 'payment_inquiry');  // dc = duoc, k = khong
await tester.runAll();
// 47/50 tests passed (94%)
```

### Dialect Testing (Northern / Central / Southern)

```javascript
const { DialectTester } = require('everything-vietnamese-chatbot');

// Same meaning, different dialects:
// Northern: "Cai nay bao nhieu tien the?"
// Central:  "Cai ni bao nhieu tien rua?"
// Southern: "Cai nay bao nhieu tien vay?"
await new DialectTester(bot).testAllDialects('gia bao nhieu', 'price_inquiry');
```

### Typo & Diacritics Testing

```javascript
const { TypoTester } = require('everything-vietnamese-chatbot');

const tester = new TypoTester(bot);
await tester.testWithoutDiacritics('xin chao', 'greeting');     // no tone marks
await tester.testTypoVariants('san pham', 'product_info', 'thong tin {word}');
```

---

## Analytics Dashboard

```javascript
const { Analytics, Dashboard } = require('everything-vietnamese-chatbot');

const analytics = new Analytics(bot);
new Dashboard(analytics, { port: 8080 }).start();
```

**Real-time metrics:** total conversations, unique users, top intents, sentiment breakdown (positive/neutral/negative), platform distribution, hourly/daily trends, JSON export.

**API endpoints:** `GET /api/metrics/:period`, `GET /api/hourly`, `GET /api/daily`, `GET /api/export`

---

## Middleware & Plugins

```javascript
// Logging
bot.use(async (msg) => {
  console.log(`[${msg.platform}] ${msg.userId}: ${msg.text}`);
});

// Rate limiting
bot.use(async (msg, bot) => {
  const ctx = bot.getContext(msg.userId, msg.platform);
  if (ctx.messageCount > 100) return false; // stops pipeline
});

// Plugin system
bot.plugin('analytics-db', {
  install(bot) {
    bot.on('message:responded', (result) => saveToDatabase(result));
  },
});
```

---

## Examples

```bash
node src/examples/shopee-seller/         # E-commerce bot
node src/examples/restaurant-booking/    # Restaurant bot
node src/examples/customer-support/      # Support bot + analytics dashboard
node src/examples/banking-bot/           # Banking bot
```

All examples start a web chat at `http://localhost:3000`

---

## Tests

```bash
npm test                    # 71 tests with coverage
npm run test:tokenizer      # Word segmentation
npm run test:intent         # Intent detection
npm run test:entity         # Entity extraction
npm run test:sentiment      # Sentiment analysis
npm run test:bot            # Integration tests
```

---

## What's Next

| Feature | Status |
|:--|:--|
| Core NLP (tokenizer, intent, entity, sentiment) | Done |
| Multi-channel (Zalo, Facebook, Telegram, Web) | Done |
| 6 industry templates | Done |
| Testing framework (slang, dialect, typo) | Done |
| Analytics dashboard | Done |
| LLM fallback (GPT/Claude integration) | Planned |
| Voice message (speech-to-text) | Planned |
| Viber / Instagram / LINE | Planned |
| Real estate / travel / insurance templates | Planned |
| Admin panel | Planned |

---

## Contributing

Contributions are welcome and encouraged. See [CONTRIBUTING.md](CONTRIBUTING.md).

**High-impact areas:**

- More Vietnamese compound words for the tokenizer
- Improve NLP accuracy for edge cases
- New industry templates
- New platform integrations
- Performance benchmarks
- LLM integration layer

---

## Documentation

| Guide | Description |
|:--|:--|
| [Getting Started](docs/getting-started.md) | Installation, first bot, templates, platforms |
| [Vietnamese NLP Guide](docs/vietnamese-nlp.md) | Tokenizer, intent detection, entities, sentiment |
| [API Reference](docs/api-reference.md) | Full API documentation for all modules |

---

## License

[MIT](LICENSE)

---

<p align="center">
  <sub>Built for the Vietnamese developer community.</sub>
</p>
