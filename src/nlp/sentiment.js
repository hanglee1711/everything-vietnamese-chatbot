'use strict';

const { tokenize, normalize } = require('./tokenizer');

/**
 * Vietnamese Sentiment Analysis
 *
 * Lexicon-based sentiment analysis optimized for Vietnamese text.
 * Handles:
 * - Vietnamese sentiment words with intensity scores
 * - Negation detection ("không", "chẳng", "chưa", etc.)
 * - Intensifiers ("rất", "cực kỳ", "quá", etc.)
 * - Vietnamese slang and informal expressions
 * - Emoji sentiment
 */

// Positive words with intensity scores (0.0 - 1.0)
const POSITIVE_LEXICON = {
  // Strong positive (0.8-1.0)
  'tuyệt vời': 1.0, 'xuất sắc': 1.0, 'hoàn hảo': 1.0, 'tuyệt hảo': 1.0,
  'phi thường': 0.95, 'siêu': 0.9, 'amazing': 0.95, 'excellent': 0.95,
  'perfect': 1.0, 'awesome': 0.9, 'fantastic': 0.95,

  // Medium positive (0.5-0.8)
  'tốt': 0.7, 'hay': 0.7, 'đẹp': 0.7, 'thích': 0.7, 'yêu': 0.8,
  'vui': 0.7, 'hài lòng': 0.8, 'ưng': 0.7, 'ổn': 0.5, 'ok': 0.5,
  'ngon': 0.7, 'chất lượng': 0.75, 'nhanh': 0.6, 'tận tâm': 0.8,
  'nhiệt tình': 0.8, 'chu đáo': 0.8, 'chuyên nghiệp': 0.8,
  'great': 0.8, 'good': 0.7, 'nice': 0.6, 'love': 0.8,
  'happy': 0.7, 'satisfied': 0.7, 'wonderful': 0.85,

  // Mild positive (0.3-0.5)
  'được': 0.4, 'khá': 0.5, 'tạm': 0.3, 'cũng được': 0.35,
  'bình thường': 0.3, 'khá ổn': 0.5,

  // Vietnamese slang positive
  'xịn': 0.8, 'xịn sò': 0.9, 'chất': 0.75, 'đỉnh': 0.85,
  'max': 0.7, 'chill': 0.6, 'slay': 0.85, 'lit': 0.7,
  'phê': 0.7, 'dễ thương': 0.7, 'cute': 0.6,
  'cool': 0.6, 'pro': 0.7, 'xịn xò': 0.9,
};

// Negative words with intensity scores (0.0 - 1.0)
const NEGATIVE_LEXICON = {
  // Strong negative (0.8-1.0)
  'tệ': 0.8, 'kinh khủng': 0.95, 'ghê tởm': 0.95, 'thất vọng': 0.9,
  'tồi tệ': 0.95, 'khủng khiếp': 0.9, 'terrible': 0.95, 'horrible': 0.95,
  'awful': 0.9, 'worst': 1.0, 'disgusting': 0.95,
  'lừa đảo': 1.0, 'scam': 1.0, 'fake': 0.9,

  // Medium negative (0.5-0.8)
  'xấu': 0.7, 'chậm': 0.6, 'đắt': 0.5, 'khó': 0.5,
  'dở': 0.7, 'kém': 0.7, 'chán': 0.6, 'buồn': 0.6,
  'giận': 0.7, 'bực': 0.7, 'phiền': 0.6, 'lo': 0.5,
  'sợ': 0.6, 'ghét': 0.8, 'hỏng': 0.7, 'lỗi': 0.6,
  'bad': 0.7, 'poor': 0.7, 'slow': 0.6, 'expensive': 0.5,
  'ugly': 0.7, 'boring': 0.6, 'angry': 0.7, 'sad': 0.6,
  'hate': 0.8,

  // Mild negative (0.3-0.5)
  'không ổn': 0.5, 'hơi': 0.3, 'thiếu': 0.4,

  // Vietnamese slang negative
  'gắt': 0.5, 'toxic': 0.8, 'ảo': 0.5, 'cùi': 0.7,
  'dỏm': 0.7, 'rác': 0.8, 'nhảm': 0.6,
};

// Negation words (flip sentiment)
const NEGATION_WORDS = new Set([
  'không', 'chẳng', 'chưa', 'chả', 'đừng', 'khỏi',
  'ko', 'k', 'kh', 'kg', 'hem', 'hok', 'khg',
  'never', 'not', 'no', "don't", "doesn't", "didn't", "won't",
  'chả có', 'không có', 'chẳng có', 'không hề',
]);

// Intensifiers (multiply sentiment score)
const INTENSIFIERS = {
  'rất': 1.5, 'cực': 1.8, 'cực kỳ': 2.0, 'vô cùng': 2.0,
  'quá': 1.5, 'hết sức': 1.8, 'thực sự': 1.3, 'siêu': 1.5,
  'max': 1.5, 'mega': 1.5, 'super': 1.5, 'very': 1.5,
  'so': 1.3, 'too': 1.5, 'really': 1.5, 'extremely': 2.0,
  'absolutely': 2.0, 'totally': 1.5, 'hơi': 0.5, 'khá': 0.8,
  'tương đối': 0.7, 'một chút': 0.5, 'phần nào': 0.5,
};

// Emoji sentiment mapping
const EMOJI_SENTIMENT = {
  '😊': 0.6, '😃': 0.7, '😍': 0.9, '🥰': 0.9, '❤️': 0.8,
  '💕': 0.8, '👍': 0.6, '🎉': 0.7, '✨': 0.5, '🔥': 0.6,
  '💯': 0.8, '😁': 0.7, '😄': 0.7, '🤗': 0.6, '😘': 0.7,
  '😢': -0.6, '😭': -0.8, '😡': -0.9, '🤬': -1.0, '👎': -0.6,
  '💔': -0.7, '😤': -0.7, '😠': -0.8, '🙁': -0.5, '😞': -0.6,
  '😔': -0.5, '😣': -0.6, '😩': -0.7, '😫': -0.7, '🤮': -0.9,
  '😐': 0.0, '😑': -0.1, '🤔': 0.0, '😶': 0.0,
};

/**
 * Sentiment Analyzer
 */
class SentimentAnalyzer {
  constructor(options = {}) {
    this.positiveLexicon = { ...POSITIVE_LEXICON, ...(options.positiveLexicon || {}) };
    this.negativeLexicon = { ...NEGATIVE_LEXICON, ...(options.negativeLexicon || {}) };
    this.negationWindow = options.negationWindow || 3; // words after negation
  }

  /**
   * Analyze sentiment of text
   * @param {string} text
   * @returns {Object} Sentiment result
   */
  analyze(text) {
    if (!text || typeof text !== 'string') {
      return { sentiment: 'neutral', score: 0, confidence: 0, details: {} };
    }

    const normalized = normalize(text).toLowerCase();
    const tokens = tokenize(text, { lowercase: true, joinCompound: false });

    let positiveScore = 0;
    let negativeScore = 0;
    const positiveWords = [];
    const negativeWords = [];
    let negated = false;
    let negationCounter = 0;
    let intensifier = 1.0;

    // Process token by token
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const bigramKey = i < tokens.length - 1 ? `${token} ${tokens[i + 1]}` : '';
      const trigramKey = i < tokens.length - 2 ? `${token} ${tokens[i + 1]} ${tokens[i + 2]}` : '';

      // Check negation
      if (NEGATION_WORDS.has(token) || NEGATION_WORDS.has(bigramKey)) {
        negated = true;
        negationCounter = this.negationWindow;
        continue;
      }

      // Check intensifier
      if (INTENSIFIERS[token]) {
        intensifier = INTENSIFIERS[token];
        continue;
      }
      if (INTENSIFIERS[bigramKey]) {
        intensifier = INTENSIFIERS[bigramKey];
        i++; // skip next token
        continue;
      }

      // Check sentiment (try trigram, bigram, then unigram)
      let posScore = 0;
      let negScore = 0;
      let matchedWord = '';

      if (this.positiveLexicon[trigramKey]) {
        posScore = this.positiveLexicon[trigramKey];
        matchedWord = trigramKey;
        i += 2;
      } else if (this.negativeLexicon[trigramKey]) {
        negScore = this.negativeLexicon[trigramKey];
        matchedWord = trigramKey;
        i += 2;
      } else if (this.positiveLexicon[bigramKey]) {
        posScore = this.positiveLexicon[bigramKey];
        matchedWord = bigramKey;
        i++;
      } else if (this.negativeLexicon[bigramKey]) {
        negScore = this.negativeLexicon[bigramKey];
        matchedWord = bigramKey;
        i++;
      } else if (this.positiveLexicon[token]) {
        posScore = this.positiveLexicon[token];
        matchedWord = token;
      } else if (this.negativeLexicon[token]) {
        negScore = this.negativeLexicon[token];
        matchedWord = token;
      }

      // Apply negation (flips positive <-> negative)
      if (negated && negationCounter > 0) {
        if (posScore > 0) {
          negScore = posScore * 0.8; // negated positive becomes weaker negative
          posScore = 0;
        } else if (negScore > 0) {
          posScore = negScore * 0.5; // negated negative becomes weaker positive
          negScore = 0;
        }
      }

      // Apply intensifier
      posScore *= intensifier;
      negScore *= intensifier;

      if (posScore > 0) {
        positiveScore += posScore;
        positiveWords.push(matchedWord);
      }
      if (negScore > 0) {
        negativeScore += negScore;
        negativeWords.push(matchedWord);
      }

      // Reset intensifier after use
      intensifier = 1.0;

      // Decrease negation counter
      if (negationCounter > 0) {
        negationCounter--;
        if (negationCounter === 0) negated = false;
      }
    }

    // Emoji analysis
    let emojiScore = 0;
    let emojiCount = 0;
    for (const [emoji, score] of Object.entries(EMOJI_SENTIMENT)) {
      const count = (text.match(new RegExp(emoji.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
      if (count > 0) {
        emojiScore += score * count;
        emojiCount += count;
      }
    }

    // Combine scores
    const totalPositive = positiveScore + Math.max(0, emojiScore);
    const totalNegative = negativeScore + Math.abs(Math.min(0, emojiScore));

    const rawScore = totalPositive - totalNegative;
    const maxScore = Math.max(totalPositive + totalNegative, 1);

    // Normalize to -1 to 1
    const score = Math.max(-1, Math.min(1, rawScore / maxScore));

    // Determine sentiment label
    let sentiment;
    if (score >= 0.2) sentiment = 'positive';
    else if (score <= -0.2) sentiment = 'negative';
    else sentiment = 'neutral';

    // Confidence based on evidence strength
    const evidence = positiveWords.length + negativeWords.length + emojiCount;
    const confidence = Math.min(1, evidence * 0.2 + Math.abs(score) * 0.5);

    return {
      sentiment,
      score: Math.round(score * 100) / 100,
      confidence: Math.round(confidence * 100) / 100,
      details: {
        positiveScore: Math.round(totalPositive * 100) / 100,
        negativeScore: Math.round(totalNegative * 100) / 100,
        positiveWords,
        negativeWords,
        emojiScore: Math.round(emojiScore * 100) / 100,
      },
    };
  }

  /**
   * Batch analyze multiple texts
   * @param {string[]} texts
   * @returns {Object[]}
   */
  analyzeBatch(texts) {
    return texts.map((t) => this.analyze(t));
  }

  /**
   * Add custom positive words
   */
  addPositiveWords(words) {
    Object.assign(this.positiveLexicon, words);
  }

  /**
   * Add custom negative words
   */
  addNegativeWords(words) {
    Object.assign(this.negativeLexicon, words);
  }
}

module.exports = {
  SentimentAnalyzer,
  POSITIVE_LEXICON,
  NEGATIVE_LEXICON,
  NEGATION_WORDS,
  INTENSIFIERS,
  EMOJI_SENTIMENT,
};
