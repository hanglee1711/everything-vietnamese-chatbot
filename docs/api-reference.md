# API Reference

## VietBot

### Constructor

```javascript
const bot = new VietBot(options);
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| name | string | 'VietBot' | Bot name |
| language | string | 'vi' | Language code |
| debug | boolean | false | Enable debug logging |
| intentThreshold | number | 0.4 | Minimum confidence for intent match |
| fallbackIntent | string | 'unknown' | Fallback intent name |
| conversationTimeout | number | 1800000 | Context timeout in ms (30 min) |
| fallbackResponses | string[] | [...] | Array of fallback response texts |

### Methods

#### `addIntent(name, config)` → VietBot
Register a new intent. Chainable.

#### `removeIntent(name)` → VietBot
Remove an intent. Chainable.

#### `addEntity(name, config)` → VietBot
Register a custom entity type.

#### `use(fn)` → VietBot
Add middleware function. `fn(message, bot) → void|false`

#### `plugin(name, pluginObj)` → VietBot
Install a plugin. Plugin must have `install(bot)` method.

#### `connect(platform, config)` → VietBot
Connect to a messaging platform: `'zalo'`, `'facebook'`, `'telegram'`, `'web'`.

#### `async handleMessage(message)` → Object
Process an incoming message through the NLP pipeline.

#### `async sendResponse(platform, userId, text)` → void
Send a response to a user.

#### `getContext(userId, platform)` → Object|null
Get conversation context.

#### `clearContext(userId, platform)` → void
Clear conversation context.

#### `start()` → VietBot
Start the bot.

#### `async stop()` → void
Gracefully stop the bot.

#### `getStats()` → Object
Get bot statistics.

### Events

| Event | Payload | Description |
|-------|---------|-------------|
| message:received | message | Raw incoming message |
| message:processed | message | Message with NLP results |
| message:responded | result | Full result with response |
| response | { platform, userId, response } | Response sent |
| start | - | Bot started |
| stop | - | Bot stopping |
| connect | { platform, userId } | Web user connected |
| disconnect | { platform, userId } | Web user disconnected |

---

## createBot(options)

Shorthand for `new VietBot(options)`.

## fromTemplate(templateName, config)

Create a bot from a pre-built template.

Templates: `'ecommerce'`, `'restaurant'`, `'customerSupport'`, `'banking'`, `'healthcare'`, `'education'`

---

## IntentDetector

### Constructor

```javascript
const detector = new IntentDetector({ threshold, fallbackIntent });
```

### Methods

- `addIntent(name, config)` - Register intent
- `removeIntent(name)` - Remove intent
- `detect(text)` → `{ intent, confidence, method, alternatives }`
- `detectBatch(texts)` → Array
- `getIntents()` → string[]

---

## EntityExtractor

### Constructor

```javascript
const extractor = new EntityExtractor({ enabledTypes });
```

### Methods

- `addEntity(name, config)` - Register custom entity
- `extract(text)` → `Array<{ type, value, raw, start, end }>`

---

## SentimentAnalyzer

### Constructor

```javascript
const analyzer = new SentimentAnalyzer({ positiveLexicon, negativeLexicon });
```

### Methods

- `analyze(text)` → `{ sentiment, score, confidence, details }`
- `analyzeBatch(texts)` → Array
- `addPositiveWords(words)` - Add custom positive words
- `addNegativeWords(words)` - Add custom negative words

---

## Analytics

```javascript
const analytics = new Analytics(bot, { retentionHours });
```

- `getMetrics(period)` → Object (`'today'`, `'week'`, `'month'`, `'all'`)
- `getHourlyStats()` → Object
- `getDailyStats()` → Object
- `exportJSON()` → string
- `reset()` → void

## Dashboard

```javascript
const dashboard = new Dashboard(analytics, { port, auth });
dashboard.start();
```

API endpoints: `/api/metrics`, `/api/metrics/:period`, `/api/hourly`, `/api/daily`, `/api/export`
