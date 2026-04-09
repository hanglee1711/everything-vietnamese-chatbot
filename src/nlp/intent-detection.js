'use strict';

const { tokenize, normalize } = require('./tokenizer');

/**
 * Vietnamese Intent Detection Engine
 *
 * Multi-strategy intent detection:
 * 1. Exact match on normalized text
 * 2. Keyword-weighted scoring
 * 3. Pattern regex matching
 * 4. Similarity-based fallback (TF-IDF cosine)
 *
 * Supports Vietnamese slang normalization and synonym expansion.
 */

// Vietnamese slang -> normalized mapping
const SLANG_MAP = {
  // Chat abbreviations
  'ib': 'inbox', 'rep': 'reply', 'cmt': 'comment', 'dm': 'nhắn tin',
  'fb': 'facebook', 'zl': 'zalo', 'tks': 'cảm ơn', 'thks': 'cảm ơn',
  'thanks': 'cảm ơn', 'thank': 'cảm ơn', 'plz': 'xin', 'pls': 'xin',
  'ok': 'được', 'okie': 'được', 'oke': 'được', 'okê': 'được',
  'k': 'không', 'ko': 'không', 'kg': 'không', 'hok': 'không',
  'hem': 'không', 'kh': 'không', 'khg': 'không',
  'dc': 'được', 'đc': 'được', 'dk': 'được', 'đk': 'được',
  'r': 'rồi', 'rl': 'rồi', 'rui': 'rồi',
  'nc': 'nói chuyện', 'nt': 'nhắn tin',
  'vs': 'với', 'v': 'với', 'voi': 'với',
  'đt': 'điện thoại', 'dt': 'điện thoại',
  'sp': 'sản phẩm', 'sphm': 'sản phẩm',
  'hnay': 'hôm nay', 'hqua': 'hôm qua', 'hmai': 'ngày mai',
  'bh': 'bây giờ', 'bjo': 'bây giờ', 'bjờ': 'bây giờ',
  'trc': 'trước', 'trd': 'trước', 'ns': 'nói',
  'mk': 'mình', 'mn': 'mọi người', 'mng': 'mọi người',
  'ad': 'admin', 'mod': 'admin',

  // Gen Z slang
  'ưng': 'thích', 'ghê': 'rất', 'lắm': 'rất', 'cực': 'rất',
  'xịn': 'tốt', 'xịn sò': 'rất tốt', 'chất': 'tốt',
  'max': 'rất', 'siêu': 'rất', 'chill': 'thoải mái',
  'slay': 'tuyệt vời', 'real': 'thật', 'flex': 'khoe',
  'cap': 'nói dối', 'no cap': 'thật', 'lit': 'hay',
  'vibe': 'cảm giác', 'ship': 'giao hàng',

  // Telex shortcuts (common mistyped)
  'gias': 'giá', 'baoh': 'bao', 'nhuw': 'như',
};

// Synonym groups for matching expansion
const SYNONYM_GROUPS = [
  ['giá', 'giá cả', 'bao nhiêu', 'bao nhiêu tiền', 'giá bao nhiêu', 'cost', 'price'],
  ['mua', 'đặt', 'order', 'đặt hàng', 'mua hàng', 'đặt mua'],
  ['giao hàng', 'ship', 'vận chuyển', 'delivery', 'giao', 'phí ship', 'phí giao'],
  ['đổi trả', 'trả hàng', 'hoàn', 'return', 'đổi', 'hoàn trả', 'hoàn tiền'],
  ['thanh toán', 'trả tiền', 'payment', 'pay', 'chuyển khoản', 'cod'],
  ['tồn kho', 'còn hàng', 'hết hàng', 'còn không', 'stock', 'available'],
  ['chào', 'hello', 'hi', 'xin chào', 'alo', 'hey', 'chào bạn', 'chào shop'],
  ['cảm ơn', 'thanks', 'thank you', 'tks', 'thankiu'],
  ['tạm biệt', 'bye', 'goodbye', 'bai', 'bai bai', 'bye bye'],
  ['hỗ trợ', 'giúp', 'help', 'support', 'tư vấn'],
  ['khuyến mãi', 'sale', 'giảm giá', 'voucher', 'mã giảm giá', 'promotion', 'km'],
];

// Build synonym lookup
const synonymLookup = new Map();
for (const group of SYNONYM_GROUPS) {
  for (const word of group) {
    synonymLookup.set(word.toLowerCase(), group);
  }
}

/**
 * Normalize slang in text
 */
function normalizeSlang(text) {
  if (!text) return '';
  const words = text.split(/\s+/);
  return words
    .map((w) => {
      const lower = w.toLowerCase();
      return SLANG_MAP[lower] || w;
    })
    .join(' ');
}

/**
 * Expand text with synonyms for matching
 */
function expandSynonyms(text) {
  const lower = text.toLowerCase();
  const expanded = new Set(lower.split(/\s+/));

  for (const [key, group] of synonymLookup) {
    if (lower.includes(key)) {
      for (const syn of group) {
        for (const word of syn.split(/\s+/)) {
          expanded.add(word);
        }
      }
    }
  }
  return expanded;
}

/**
 * Calculate TF-IDF cosine similarity between two texts
 */
function cosineSimilarity(tokensA, tokensB) {
  const freqA = new Map();
  const freqB = new Map();

  for (const t of tokensA) freqA.set(t, (freqA.get(t) || 0) + 1);
  for (const t of tokensB) freqB.set(t, (freqB.get(t) || 0) + 1);

  const allTokens = new Set([...freqA.keys(), ...freqB.keys()]);
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (const token of allTokens) {
    const a = freqA.get(token) || 0;
    const b = freqB.get(token) || 0;
    dotProduct += a * b;
    normA += a * a;
    normB += b * b;
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Intent Detection Engine
 */
class IntentDetector {
  constructor(options = {}) {
    this.intents = new Map();
    this.threshold = options.threshold || 0.4;
    this.slangNormalization = options.slangNormalization !== false;
    this.synonymExpansion = options.synonymExpansion !== false;
    this.fallbackIntent = options.fallbackIntent || 'unknown';
  }

  /**
   * Register an intent
   * @param {string} name - Intent name
   * @param {Object} config - Intent configuration
   * @param {string[]} config.patterns - Training phrases
   * @param {string[]} [config.keywords] - High-weight keywords
   * @param {RegExp[]} [config.regexPatterns] - Regex patterns for matching
   * @param {number} [config.priority=0] - Intent priority for tie-breaking
   */
  addIntent(name, config) {
    const patterns = (config.patterns || []).map((p) => ({
      original: p,
      normalized: normalize(this.slangNormalization ? normalizeSlang(p) : p),
      tokens: tokenize(this.slangNormalization ? normalizeSlang(p) : p, {
        lowercase: true,
      }),
    }));

    this.intents.set(name, {
      name,
      patterns,
      keywords: (config.keywords || []).map((k) => k.toLowerCase()),
      regexPatterns: config.regexPatterns || [],
      priority: config.priority || 0,
      responses: config.responses || [],
    });
  }

  /**
   * Remove an intent
   */
  removeIntent(name) {
    this.intents.delete(name);
  }

  /**
   * Detect intent from user message
   * @param {string} message - User message
   * @returns {Object} Detection result
   */
  detect(message) {
    if (!message || typeof message !== 'string') {
      return this._makeResult(this.fallbackIntent, 0, message);
    }

    const processed = this.slangNormalization ? normalizeSlang(message) : message;
    const normalizedMsg = normalize(processed).toLowerCase();
    const tokens = tokenize(processed, { lowercase: true });

    const candidates = [];

    for (const [name, intent] of this.intents) {
      let score = 0;
      let method = 'none';

      // Strategy 1: Exact match
      const exactScore = this._exactMatch(normalizedMsg, intent);
      if (exactScore > 0) {
        score = Math.max(score, exactScore);
        method = 'exact';
      }

      // Strategy 2: Regex match
      const regexScore = this._regexMatch(normalizedMsg, intent);
      if (regexScore > score) {
        score = regexScore;
        method = 'regex';
      }

      // Strategy 3: Keyword match
      const keywordScore = this._keywordMatch(tokens, normalizedMsg, intent);
      if (keywordScore > score) {
        score = keywordScore;
        method = 'keyword';
      }

      // Strategy 4: Similarity match
      const simScore = this._similarityMatch(tokens, intent);
      if (simScore > score) {
        score = simScore;
        method = 'similarity';
      }

      // Synonym expansion bonus
      if (this.synonymExpansion && score > 0 && score < 1) {
        const expanded = expandSynonyms(normalizedMsg);
        for (const kw of intent.keywords) {
          if (expanded.has(kw)) {
            score = Math.min(1, score + 0.1);
          }
        }
      }

      if (score > 0) {
        candidates.push({ name, score, method, priority: intent.priority });
      }
    }

    // Sort by score desc, then priority desc
    candidates.sort((a, b) => b.score - a.score || b.priority - a.priority);

    if (candidates.length === 0 || candidates[0].score < this.threshold) {
      return this._makeResult(this.fallbackIntent, 0, message);
    }

    const best = candidates[0];
    const intent = this.intents.get(best.name);

    return {
      intent: best.name,
      confidence: Math.round(best.score * 100) / 100,
      method: best.method,
      message: message,
      entities: [],
      response: intent.responses.length > 0
        ? intent.responses[Math.floor(Math.random() * intent.responses.length)]
        : null,
      alternatives: candidates.slice(1, 4).map((c) => ({
        intent: c.name,
        confidence: Math.round(c.score * 100) / 100,
      })),
    };
  }

  _exactMatch(normalizedMsg, intent) {
    for (const p of intent.patterns) {
      if (p.normalized.toLowerCase() === normalizedMsg) return 1.0;
    }
    return 0;
  }

  _regexMatch(normalizedMsg, intent) {
    for (const re of intent.regexPatterns) {
      if (re.test(normalizedMsg)) return 0.9;
    }
    return 0;
  }

  _keywordMatch(tokens, normalizedMsg, intent) {
    if (intent.keywords.length === 0) return 0;
    let matched = 0;
    for (const kw of intent.keywords) {
      if (normalizedMsg.includes(kw)) matched++;
    }
    return matched / intent.keywords.length;
  }

  _similarityMatch(tokens, intent) {
    let bestScore = 0;
    for (const pattern of intent.patterns) {
      const score = cosineSimilarity(tokens, pattern.tokens);
      if (score > bestScore) bestScore = score;
    }
    return bestScore;
  }

  _makeResult(intentName, confidence, message) {
    return {
      intent: intentName,
      confidence,
      method: 'none',
      message: message || '',
      entities: [],
      response: null,
      alternatives: [],
    };
  }

  /**
   * Get all registered intents
   */
  getIntents() {
    return Array.from(this.intents.keys());
  }

  /**
   * Batch detect intents for multiple messages
   */
  detectBatch(messages) {
    return messages.map((m) => this.detect(m));
  }
}

module.exports = {
  IntentDetector,
  normalizeSlang,
  expandSynonyms,
  cosineSimilarity,
  SLANG_MAP,
  SYNONYM_GROUPS,
};
