# Getting Started

## Cài đặt

```bash
git clone https://github.com/yourname/everything-vietnamese-chatbot.git
cd everything-vietnamese-chatbot
npm install
```

## Tạo chatbot đầu tiên

```javascript
const { VietBot } = require('everything-vietnamese-chatbot');

const bot = new VietBot({ name: 'MyBot', debug: true });

bot.addIntent('greeting', {
  patterns: ['xin chào', 'hello', 'hi', 'chào shop'],
  responses: ['Chào bạn! Mình có thể giúp gì ạ?'],
});

bot.addIntent('price', {
  patterns: ['giá bao nhiêu', 'bao nhiêu tiền'],
  responses: ['Bạn muốn hỏi giá sản phẩm nào ạ?'],
});

bot.connect('web', { port: 3000 });
bot.start();
// Mở http://localhost:3000 để chat
```

## Sử dụng Template

Nhanh hơn - dùng template có sẵn:

```javascript
const { fromTemplate } = require('everything-vietnamese-chatbot');

// E-commerce bot
const shopBot = fromTemplate('ecommerce', {
  shopName: 'ABC Shop',
  shipping: { innerCity: '20k', province: '35k', freeShipMin: '300k' },
});

// Restaurant bot
const foodBot = fromTemplate('restaurant', {
  name: 'Phở Hà Nội',
  address: '123 Nguyễn Huệ, Q1, HCM',
  openHours: '6:00 - 22:00',
});

// Banking bot
const bankBot = fromTemplate('banking', { name: 'VietBank' });

// Healthcare bot
const healthBot = fromTemplate('healthcare', { name: 'Phòng khám ABC' });

// Customer support bot
const supportBot = fromTemplate('customerSupport', {
  companyName: 'TechCorp',
  hotline: '1900-1234',
});

// Education bot
const eduBot = fromTemplate('education', { name: 'Đại học ABC' });
```

## Kết nối Platform

```javascript
// Web Widget (cho dev/test)
bot.connect('web', { port: 3000 });

// Zalo OA
bot.connect('zalo', {
  oaId: process.env.ZALO_OA_ID,
  accessToken: process.env.ZALO_ACCESS_TOKEN,
});

// Facebook Messenger
bot.connect('facebook', {
  pageId: process.env.FB_PAGE_ID,
  accessToken: process.env.FB_ACCESS_TOKEN,
  verifyToken: process.env.FB_VERIFY_TOKEN,
});

// Telegram
bot.connect('telegram', {
  botToken: process.env.TELEGRAM_BOT_TOKEN,
  mode: 'polling', // or 'webhook'
});
```

## NLP Pipeline

Bot tự động chạy NLP pipeline cho mỗi message:

1. **Tokenizer** - Tách từ tiếng Việt (compound words)
2. **Intent Detection** - Nhận diện ý định (slang normalization + TF-IDF)
3. **Entity Extraction** - Trích xuất entities (phone, email, money, date, location)
4. **Sentiment Analysis** - Phân tích cảm xúc

```javascript
bot.on('message:responded', (result) => {
  console.log('Intent:', result.intent);
  console.log('Entities:', result.entities);
  console.log('Sentiment:', result.sentiment);
});
```

## Middleware

```javascript
// Log all messages
bot.use(async (msg, bot) => {
  console.log(`[${msg.platform}] ${msg.userId}: ${msg.text}`);
});

// Block specific users
bot.use(async (msg) => {
  if (blockedUsers.has(msg.userId)) return false; // stops processing
});

// Auto-translate
bot.use(async (msg) => {
  if (isEnglish(msg.text)) {
    msg.text = await translate(msg.text, 'vi');
  }
});
```

## Analytics

```javascript
const { Analytics, Dashboard } = require('everything-vietnamese-chatbot');

const analytics = new Analytics(bot);
const dashboard = new Dashboard(analytics, { port: 8080 });
dashboard.start();
// Open http://localhost:8080
```

## Testing

```javascript
const { SlangTester, DialectTester, TypoTester } = require('everything-vietnamese-chatbot');

// Test slang
const slang = new SlangTester(bot);
await slang.test('ib giá sp', 'price_inquiry');
await slang.runAll();

// Test dialects
const dialect = new DialectTester(bot);
await dialect.testAllDialects('giá bao nhiêu', 'price_inquiry');

// Test typos
const typo = new TypoTester(bot);
await typo.testWithoutDiacritics('xin chào', 'greeting');
```

## Tiếp theo

- [Vietnamese NLP Guide](./vietnamese-nlp.md)
- [Zalo Integration](./zalo-integration.md)
- [API Reference](./api-reference.md)
