'use strict';

const { tokenize, normalize, splitSentences, countSyllables, addCompoundWords } = require('../src/nlp/tokenizer');

describe('Vietnamese Tokenizer', () => {
  describe('normalize()', () => {
    test('trims whitespace', () => {
      expect(normalize('  xin chào  ')).toBe('xin chào');
    });

    test('collapses multiple spaces', () => {
      expect(normalize('xin   chào   bạn')).toBe('xin chào bạn');
    });

    test('returns empty string for non-string input', () => {
      expect(normalize(null)).toBe('');
      expect(normalize(123)).toBe('');
    });
  });

  describe('tokenize()', () => {
    test('splits simple text into words', () => {
      const tokens = tokenize('xin chào bạn');
      expect(tokens).toEqual(['xin_chào', 'bạn']);
    });

    test('detects compound words', () => {
      const tokens = tokenize('Tôi muốn mua điện thoại iPhone');
      expect(tokens).toContain('điện_thoại');
    });

    test('handles punctuation removal', () => {
      const tokens = tokenize('Chào bạn! Bạn khỏe không?');
      expect(tokens).not.toContain('!');
      expect(tokens).not.toContain('?');
    });

    test('keeps punctuation when requested', () => {
      const tokens = tokenize('Chào!', { keepPunctuation: true });
      expect(tokens).toContain('!');
    });

    test('lowercase option', () => {
      const tokens = tokenize('XIN CHÀO', { lowercase: true });
      expect(tokens.some((t) => t === t.toLowerCase())).toBe(true);
    });

    test('returns empty array for empty input', () => {
      expect(tokenize('')).toEqual([]);
      expect(tokenize(null)).toEqual([]);
    });

    test('handles multi-word compounds', () => {
      const tokens = tokenize('thương mại điện tử là tương lai');
      expect(tokens).toContain('thương_mại_điện_tử');
    });

    test('detects e-commerce compound words', () => {
      const tokens = tokenize('đặt hàng và giao hàng nhanh');
      expect(tokens).toContain('đặt_hàng');
      expect(tokens).toContain('giao_hàng');
    });

    test('skip compound detection when disabled', () => {
      const tokens = tokenize('sản phẩm tốt', { joinCompound: false });
      expect(tokens).toContain('sản');
      expect(tokens).toContain('phẩm');
    });
  });

  describe('splitSentences()', () => {
    test('splits by sentence-ending punctuation', () => {
      const sentences = splitSentences('Xin chào. Bạn khỏe không? Tốt lắm!');
      expect(sentences).toHaveLength(3);
    });

    test('returns empty for empty input', () => {
      expect(splitSentences('')).toEqual([]);
    });
  });

  describe('countSyllables()', () => {
    test('counts Vietnamese syllables', () => {
      expect(countSyllables('Tôi muốn mua điện thoại')).toBe(5);
    });

    test('returns 0 for empty input', () => {
      expect(countSyllables('')).toBe(0);
    });
  });

  describe('addCompoundWords()', () => {
    test('adds custom compound words', () => {
      addCompoundWords(['trà xanh']);
      const tokens = tokenize('uống trà xanh');
      expect(tokens).toContain('trà_xanh');
    });
  });
});
