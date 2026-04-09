'use strict';

const { IntentDetector, normalizeSlang, SLANG_MAP } = require('../src/nlp/intent-detection');

describe('Intent Detection', () => {
  let detector;

  beforeEach(() => {
    detector = new IntentDetector({ threshold: 0.3 });

    detector.addIntent('greeting', {
      patterns: ['xin chào', 'hello', 'hi', 'chào bạn', 'alo'],
      keywords: ['chào', 'hello', 'hi'],
    });

    detector.addIntent('price_inquiry', {
      patterns: ['giá bao nhiêu', 'bao nhiêu tiền', 'báo giá', 'giá sp'],
      keywords: ['giá', 'bao nhiêu', 'tiền'],
    });

    detector.addIntent('shipping', {
      patterns: ['phí ship', 'giao hàng', 'mấy ngày nhận', 'phí vận chuyển'],
      keywords: ['ship', 'giao hàng', 'vận chuyển'],
    });
  });

  describe('detect()', () => {
    test('detects greeting intent', () => {
      const result = detector.detect('xin chào');
      expect(result.intent).toBe('greeting');
      expect(result.confidence).toBeGreaterThan(0.5);
    });

    test('detects price inquiry', () => {
      const result = detector.detect('giá bao nhiêu');
      expect(result.intent).toBe('price_inquiry');
    });

    test('returns unknown for unrecognized input', () => {
      const result = detector.detect('thời tiết hôm nay thế nào');
      expect(result.intent).toBe('unknown');
    });

    test('handles empty input', () => {
      const result = detector.detect('');
      expect(result.intent).toBe('unknown');
      expect(result.confidence).toBe(0);
    });

    test('provides alternatives', () => {
      const result = detector.detect('giá ship bao nhiêu');
      expect(result.alternatives).toBeDefined();
    });

    test('handles slang input', () => {
      const result = detector.detect('giá sp ntn');
      // Should still get a meaningful result after slang normalization
      expect(result).toBeDefined();
    });
  });

  describe('normalizeSlang()', () => {
    test('normalizes common slang', () => {
      expect(normalizeSlang('ko')).toContain('không');
      expect(normalizeSlang('sp')).toContain('sản phẩm');
      expect(normalizeSlang('đt')).toContain('điện thoại');
    });

    test('handles unknown words', () => {
      expect(normalizeSlang('abcxyz')).toBe('abcxyz');
    });

    test('handles empty input', () => {
      expect(normalizeSlang('')).toBe('');
    });
  });

  describe('batch detection', () => {
    test('detects multiple messages', () => {
      const results = detector.detectBatch(['xin chào', 'giá bao nhiêu', 'random text']);
      expect(results).toHaveLength(3);
      expect(results[0].intent).toBe('greeting');
      expect(results[1].intent).toBe('price_inquiry');
    });
  });

  describe('getIntents()', () => {
    test('returns registered intent names', () => {
      const intents = detector.getIntents();
      expect(intents).toContain('greeting');
      expect(intents).toContain('price_inquiry');
      expect(intents).toContain('shipping');
    });
  });
});
