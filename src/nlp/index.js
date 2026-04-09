'use strict';

const { tokenize, normalize, splitSentences, countSyllables, addCompoundWords } = require('./tokenizer');
const { IntentDetector, normalizeSlang, expandSynonyms, cosineSimilarity, SLANG_MAP } = require('./intent-detection');
const { EntityExtractor, PROVINCES } = require('./entity-extraction');
const { SentimentAnalyzer } = require('./sentiment');

/**
 * Convenience function: detect intent
 */
function detectIntent(text, intents) {
  const detector = new IntentDetector();
  if (intents) {
    for (const [name, config] of Object.entries(intents)) {
      detector.addIntent(name, config);
    }
  }
  return detector.detect(text);
}

/**
 * Convenience function: extract entities
 */
function extractEntities(text, options) {
  const extractor = new EntityExtractor(options);
  return extractor.extract(text);
}

/**
 * Convenience function: analyze sentiment
 */
function analyzeSentiment(text) {
  const analyzer = new SentimentAnalyzer();
  return analyzer.analyze(text);
}

module.exports = {
  // Tokenizer
  tokenize,
  normalize,
  splitSentences,
  countSyllables,
  addCompoundWords,

  // Intent Detection
  IntentDetector,
  detectIntent,
  normalizeSlang,
  expandSynonyms,
  cosineSimilarity,
  SLANG_MAP,

  // Entity Extraction
  EntityExtractor,
  extractEntities,
  PROVINCES,

  // Sentiment Analysis
  SentimentAnalyzer,
  analyzeSentiment,
};
