'use strict';

const { SentimentAnalyzer } = require('../src/nlp/sentiment');

describe('Sentiment Analysis', () => {
  let analyzer;

  beforeEach(() => {
    analyzer = new SentimentAnalyzer();
  });

  describe('positive sentiment', () => {
    test('detects positive Vietnamese text', () => {
      const result = analyzer.analyze('Sản phẩm tuyệt vời quá!');
      expect(result.sentiment).toBe('positive');
      expect(result.score).toBeGreaterThan(0);
    });

    test('detects slang positive', () => {
      const result = analyzer.analyze('Hàng xịn sò ghê');
      expect(result.sentiment).toBe('positive');
    });

    test('detects simple positive', () => {
      const result = analyzer.analyze('tốt lắm');
      expect(result.sentiment).toBe('positive');
    });
  });

  describe('negative sentiment', () => {
    test('detects negative Vietnamese text', () => {
      const result = analyzer.analyze('Giao hàng chậm quá, thất vọng');
      expect(result.sentiment).toBe('negative');
      expect(result.score).toBeLessThan(0);
    });

    test('detects complaint', () => {
      const result = analyzer.analyze('Sản phẩm tệ, kém chất lượng');
      expect(result.sentiment).toBe('negative');
    });
  });

  describe('neutral sentiment', () => {
    test('detects neutral text', () => {
      const result = analyzer.analyze('Tôi muốn hỏi giá sản phẩm');
      expect(result.sentiment).toBe('neutral');
    });
  });

  describe('negation handling', () => {
    test('flips positive with negation', () => {
      const result = analyzer.analyze('không tốt');
      expect(result.score).toBeLessThanOrEqual(0);
    });

    test('handles Vietnamese negation words', () => {
      const result = analyzer.analyze('chẳng hay gì');
      expect(result.score).toBeLessThanOrEqual(0);
    });
  });

  describe('intensifiers', () => {
    test('intensifiers increase score magnitude', () => {
      const normal = analyzer.analyze('tốt');
      const intense = analyzer.analyze('rất tốt');
      expect(Math.abs(intense.score)).toBeGreaterThanOrEqual(Math.abs(normal.score));
    });
  });

  describe('batch analysis', () => {
    test('analyzes multiple texts', () => {
      const results = analyzer.analyzeBatch([
        'Tuyệt vời',
        'Tệ quá',
        'Bình thường',
      ]);
      expect(results).toHaveLength(3);
      expect(results[0].sentiment).toBe('positive');
      expect(results[1].sentiment).toBe('negative');
    });
  });

  describe('edge cases', () => {
    test('handles empty input', () => {
      const result = analyzer.analyze('');
      expect(result.sentiment).toBe('neutral');
      expect(result.score).toBe(0);
    });

    test('handles null input', () => {
      const result = analyzer.analyze(null);
      expect(result.sentiment).toBe('neutral');
    });
  });
});
