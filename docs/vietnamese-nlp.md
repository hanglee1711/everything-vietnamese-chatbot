# Vietnamese NLP Guide

## Tokenizer

Tách từ tiếng Việt với nhận diện từ ghép (compound words).

```javascript
const { tokenize, normalize, splitSentences } = require('everything-vietnamese-chatbot');

// Basic tokenization
tokenize('Tôi muốn mua điện thoại iPhone');
// ['Tôi', 'muốn', 'mua', 'điện_thoại', 'iPhone']

// With options
tokenize('Xin chào!', { keepPunctuation: true, lowercase: true });
// ['xin_chào', '!']

// Without compound detection
tokenize('sản phẩm tốt', { joinCompound: false });
// ['sản', 'phẩm', 'tốt']

// Normalize text
normalize('  Xin   chào   bạn  ');
// 'Xin chào bạn'

// Split sentences
splitSentences('Xin chào. Bạn khỏe không? Tốt lắm!');
// ['Xin chào', 'Bạn khỏe không', 'Tốt lắm']
```

### Từ ghép được hỗ trợ

200+ compound words across domains:
- **E-commerce**: sản phẩm, đặt hàng, giao hàng, thanh toán, khuyến mãi...
- **Banking**: ngân hàng, tài khoản, chuyển khoản, lãi suất, tín dụng...
- **Healthcare**: bệnh viện, bác sĩ, khám bệnh, bảo hiểm y tế...
- **Education**: trường học, sinh viên, học phí, tuyển sinh...
- **Food**: nhà hàng, thực đơn, đặt bàn, gọi món...

### Thêm từ ghép tùy chỉnh

```javascript
const { addCompoundWords } = require('everything-vietnamese-chatbot');

addCompoundWords(['cà phê sữa đá', 'trà đào cam sả']);
tokenize('uống cà phê sữa đá');
// ['uống', 'cà_phê_sữa_đá']
```

## Intent Detection

Nhận diện ý định với nhiều chiến lược:

```javascript
const { IntentDetector } = require('everything-vietnamese-chatbot');

const detector = new IntentDetector({
  threshold: 0.4,        // Ngưỡng confidence tối thiểu
  fallbackIntent: 'unknown',
});

// Đăng ký intent
detector.addIntent('greeting', {
  patterns: ['xin chào', 'hello', 'hi', 'chào shop'],
  keywords: ['chào', 'hello'],
});

detector.addIntent('price', {
  patterns: ['giá bao nhiêu', 'bao nhiêu tiền', 'báo giá'],
  keywords: ['giá', 'bao nhiêu', 'tiền'],
  regexPatterns: [/giá.*(?:bao nhiêu|sao|ntn)/i],
});

// Detect
const result = detector.detect('cho hỏi giá sp này');
// {
//   intent: 'price',
//   confidence: 0.75,
//   method: 'keyword',
//   alternatives: [...]
// }
```

### Chiến lược Detection

1. **Exact match** - So khớp chính xác sau normalize
2. **Regex match** - Pattern matching
3. **Keyword match** - Keyword weighting
4. **Similarity match** - Cosine similarity TF-IDF

### Slang Normalization

80+ Vietnamese slang tự động normalize:

| Slang | Normalized |
|-------|-----------|
| ko, k, kh, hok | không |
| dc, đc | được |
| sp | sản phẩm |
| đt | điện thoại |
| ib | inbox |
| ck | chuyển khoản |
| tks, thx | cảm ơn |
| ntn | như thế nào |

## Entity Extraction

Trích xuất entities từ text:

```javascript
const { EntityExtractor } = require('everything-vietnamese-chatbot');

const extractor = new EntityExtractor();

extractor.extract('Gọi 0912345678, giao về Hà Nội ngày 25/12/2024, tổng 500k');
// [
//   { type: 'phone', value: '0912345678' },
//   { type: 'location', value: 'Hà Nội' },
//   { type: 'date', value: { day: 25, month: 12, year: 2024 } },
//   { type: 'money', value: 500000, currency: 'VND' }
// ]
```

### Supported Entity Types

| Type | Examples |
|------|---------|
| phone | 0912345678, +84912345678 |
| email | user@example.com |
| money | 500k, 2 triệu, 1.500.000đ |
| date | 25/12/2024, ngày 15 tháng 3 |
| time | 15h30, 3 giờ chiều |
| location | Hà Nội, Sài Gòn, Đà Nẵng (63 tỉnh thành) |
| url | https://example.com |

### Custom Entities

```javascript
extractor.addEntity('product', {
  dictionary: ['iPhone 15', 'Samsung Galaxy S24'],
  patterns: [/(?:iPhone|Samsung|Xiaomi)\s+\w+/gi],
});
```

## Sentiment Analysis

Phân tích cảm xúc cho tiếng Việt:

```javascript
const { SentimentAnalyzer } = require('everything-vietnamese-chatbot');

const analyzer = new SentimentAnalyzer();

analyzer.analyze('Sản phẩm tuyệt vời!');
// { sentiment: 'positive', score: 0.85, confidence: 0.7 }

analyzer.analyze('Giao hàng chậm, thất vọng');
// { sentiment: 'negative', score: -0.72, confidence: 0.65 }

analyzer.analyze('Bình thường');
// { sentiment: 'neutral', score: 0.05, confidence: 0.2 }
```

### Features

- **Negation detection**: "không tốt" → negative
- **Intensifiers**: "rất tốt" scores higher than "tốt"
- **Vietnamese slang**: "xịn sò", "đỉnh", "cùi"
- **Emoji support**: 😊 → positive, 😡 → negative
- **Custom lexicon**: Add domain-specific words
