<p align="center">
  <img src="https://raw.githubusercontent.com/hanglee1711/everything-vietnamese-chatbot/main/assets/banner.svg" alt="Everything Vietnamese Chatbot" width="800">
</p>

<h1 align="center">Everything Vietnamese Chatbot</h1>

<p align="center">
  <strong>Framework chatbot AI hoàn chỉnh cho thị trường Việt Nam.</strong>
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
  <strong>71 tests</strong> | <strong>5,000+ dòng code</strong> | <strong>6 templates ngành</strong> | <strong>4 platforms</strong> | <strong>Không cần thư viện NLP ngoài</strong>
</p>

---

### Ngôn ngữ / Language

[English](README.md) | **Tiếng Việt**

---

## Tại sao cần framework này?

Xây chatbot cho thị trường Việt Nam rất khó:
- Công cụ NLP tiếng Việt nằm rải rác trong hệ sinh thái Python, không có gì cho Node.js
- Tích hợp Zalo OA, Facebook Messenger thiếu tài liệu
- Test từ lóng, phương ngữ, lỗi chính tả đòi hỏi kiến thức chuyên sâu mà không thư viện nào có

Framework này giải quyết tất cả:

| Tính năng | Chi tiết |
|:--|:--|
| **NLP tiếng Việt** | Tách từ 200+ từ ghép, normalize 80+ từ lóng, 3 phương ngữ (Bắc/Trung/Nam), phân tích cảm xúc |
| **4 Platforms, 1 API** | Zalo OA, Facebook Messenger, Telegram, Web Widget - viết một lần, deploy mọi nơi |
| **6 Templates ngành** | E-commerce, nhà hàng, ngân hàng, y tế, giáo dục, CSKH - có sẵn intents, deploy ngay |
| **Testing tiếng Việt** | Công cụ test duy nhất cho chatbot VN: từ lóng Gen Z, phương ngữ, lỗi chính tả |
| **Analytics real-time** | Dashboard theo dõi sentiment, intent metrics, thống kê user |

---

## Bắt đầu nhanh

```bash
git clone https://github.com/hanglee1711/everything-vietnamese-chatbot.git
cd everything-vietnamese-chatbot
npm install
```

### Tạo chatbot trong 5 phút

```javascript
const { VietBot } = require('everything-vietnamese-chatbot');

const bot = new VietBot({ name: 'ShopBot' });

bot.addIntent('greeting', {
  patterns: ['xin chào', 'hello', 'hi', 'chào shop', 'alo'],
  responses: ['Chào bạn! Shop có thể giúp gì ạ?'],
});

bot.addIntent('price', {
  patterns: ['giá bao nhiêu', 'bao nhiêu tiền', 'báo giá'],
  responses: ['Bạn muốn hỏi giá sản phẩm nào ạ?'],
});

bot.connect('web', { port: 3000 });
bot.start();
// Mở http://localhost:3000
```

### Dùng template (nhanh hơn)

```javascript
const { fromTemplate } = require('everything-vietnamese-chatbot');

// Bot e-commerce có sẵn 12 intents
const bot = fromTemplate('ecommerce', {
  shopName: 'ABC Shop',
  shipping: { innerCity: '20k', province: '35k', freeShipMin: '300k' },
});

bot.connect('web', { port: 3000 });
bot.connect('zalo', { oaId: '...', accessToken: '...' });
bot.start();
```

**Templates có sẵn:** `ecommerce` | `restaurant` | `banking` | `healthcare` | `education` | `customerSupport`

---

## NLP Tiếng Việt

### Tách từ (Word Segmentation)

```javascript
const { tokenize } = require('everything-vietnamese-chatbot');

tokenize('Tôi muốn mua điện thoại iPhone');
// ['Tôi', 'muốn', 'mua', 'điện_thoại', 'iPhone']

tokenize('thương mại điện tử là tương lai');
// ['thương_mại_điện_tử', 'là', 'tương_lai']
```

200+ từ ghép: e-commerce, ngân hàng, y tế, giáo dục, ẩm thực, giao tiếp thường ngày. Thuật toán trie longest-match.

### Nhận diện ý định (Intent Detection)

```javascript
const { IntentDetector } = require('everything-vietnamese-chatbot');

const detector = new IntentDetector();
detector.addIntent('price', {
  patterns: ['giá bao nhiêu', 'bao nhiêu tiền'],
  keywords: ['giá', 'bao nhiêu'],
});

detector.detect('cho hỏi giá sp này');
// { intent: 'price', confidence: 0.75, method: 'keyword' }
```

**4 chiến lược:** exact match, regex, keyword-weighted, TF-IDF cosine similarity.

**80+ từ lóng** tự động normalize: `ko` -> `không`, `sp` -> `sản phẩm`, `đt` -> `điện thoại`, `ib` -> `inbox`...

### Trích xuất thực thể (Entity Extraction)

```javascript
const { EntityExtractor } = require('everything-vietnamese-chatbot');

new EntityExtractor().extract('Gọi 0912345678, giao về Hà Nội ngày 25/12, tổng 500k');
// [
//   { type: 'phone',    value: '0912345678' },
//   { type: 'location', value: 'Hà Nội' },
//   { type: 'date',     value: { day: 25, month: 12, year: 2024 } },
//   { type: 'money',    value: 500000, currency: 'VND' }
// ]
```

| Entity | Định dạng |
|:--|:--|
| SĐT | `0912345678`, `+84912345678` |
| Tiền | `500k`, `2 triệu`, `1.500.000đ`, `3tr`, `100 nghìn` |
| Ngày | `25/12/2024`, `ngày 15 tháng 3 năm 2024` |
| Giờ | `15h30`, `3 giờ chiều`, `9:30` |
| Địa điểm | 63 tỉnh thành + alias (`Sài Gòn`, `HCM`, `HN`) |
| Custom | Dictionary, regex, hoặc hàm tùy chỉnh |

### Phân tích cảm xúc (Sentiment Analysis)

```javascript
const { SentimentAnalyzer } = require('everything-vietnamese-chatbot');

new SentimentAnalyzer().analyze('Sản phẩm tuyệt vời!');
// { sentiment: 'positive', score: 0.85 }

new SentimentAnalyzer().analyze('Giao hàng chậm, thất vọng');
// { sentiment: 'negative', score: -0.72 }
```

Phát hiện phủ định (`không tốt` -> negative), cường độ (`rất tốt` > `tốt`), từ lóng (`xịn sò`, `cùi`), emoji.

---

## Đa kênh (Multi-Channel)

```javascript
bot.connect('zalo',     { oaId: '...', accessToken: '...' });
bot.connect('facebook', { pageId: '...', accessToken: '...', verifyToken: '...' });
bot.connect('telegram', { botToken: '...', mode: 'polling' });
bot.connect('web',      { port: 3000 });
```

Mỗi connector hỗ trợ: text, typing indicators, buttons, quick replies, images, carousels. Web Widget có giao diện chat nhúng sẵn.

---

## Testing Framework

### Test từ lóng Gen Z

```javascript
const { SlangTester } = require('everything-vietnamese-chatbot');
const tester = new SlangTester(bot);

await tester.test('ib giá sp', 'price_inquiry');       // ib = inbox
await tester.test('ship cod dc k', 'payment_inquiry');  // dc = được, k = không
await tester.runAll();
// 47/50 tests passed (94%)
```

### Test phương ngữ (Bắc / Trung / Nam)

```javascript
const { DialectTester } = require('everything-vietnamese-chatbot');

// Cùng nghĩa, khác phương ngữ:
// Bắc:  "Cái này bao nhiêu tiền thế?"
// Trung: "Cái ni bao nhiêu tiền rứa?"
// Nam:   "Cái này bao nhiêu tiền vậy?"
await new DialectTester(bot).testAllDialects('giá bao nhiêu', 'price_inquiry');
```

### Test lỗi chính tả & thiếu dấu

```javascript
const { TypoTester } = require('everything-vietnamese-chatbot');

await new TypoTester(bot).testWithoutDiacritics('xin chào', 'greeting');
// "xin chao" vẫn detect đúng intent
```

---

## Analytics Dashboard

```javascript
const { Analytics, Dashboard } = require('everything-vietnamese-chatbot');

const analytics = new Analytics(bot);
new Dashboard(analytics, { port: 8080 }).start();
// Mở http://localhost:8080
```

Metrics real-time: conversations, unique users, top intents, sentiment, platform stats, hourly/daily trends, export JSON.

---

## Ví dụ

```bash
node src/examples/shopee-seller/         # Bot bán hàng
node src/examples/restaurant-booking/    # Bot nhà hàng
node src/examples/customer-support/      # Bot CSKH + analytics dashboard
node src/examples/banking-bot/           # Bot ngân hàng
```

Tất cả chạy web chat tại `http://localhost:3000`

---

## Tests

```bash
npm test                    # 71 tests + coverage
npm run test:tokenizer      # Tách từ
npm run test:intent         # Nhận diện ý định
npm run test:entity         # Trích xuất thực thể
npm run test:sentiment      # Phân tích cảm xúc
npm run test:bot            # Integration tests
```

---

## Đóng góp

Mọi đóng góp đều được hoan nghênh! Xem [CONTRIBUTING.md](CONTRIBUTING.md).

**Cần đóng góp:**

- Thêm từ ghép tiếng Việt cho tokenizer
- Cải thiện NLP accuracy
- Templates mới (bất động sản, du lịch, bảo hiểm)
- Tích hợp Viber, Instagram, LINE
- Tích hợp LLM (GPT/Claude) fallback
- Performance benchmarks

---

## Tài liệu

| Hướng dẫn | Mô tả |
|:--|:--|
| [Getting Started](docs/getting-started.md) | Cài đặt, bot đầu tiên, templates, platforms |
| [Vietnamese NLP Guide](docs/vietnamese-nlp.md) | Tách từ, intent, entity, sentiment |
| [API Reference](docs/api-reference.md) | Tài liệu API đầy đủ |

---

## License

[MIT](LICENSE)

---

<p align="center">
  <sub>Made by Vietnamese Developers, for Vietnamese Developers.</sub>
</p>
