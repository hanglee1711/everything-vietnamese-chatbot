'use strict';

/**
 * Vietnamese Typo Tester
 *
 * Tests chatbot robustness against common Vietnamese typing errors:
 * - Missing diacritics (thiếu dấu)
 * - Telex input errors
 * - Common misspellings
 * - Tone mark errors
 */

// Common diacritics-free mappings
const DIACRITICS_MAP = {
  'a': ['à', 'á', 'ả', 'ã', 'ạ', 'ă', 'ắ', 'ằ', 'ẳ', 'ẵ', 'ặ', 'â', 'ấ', 'ầ', 'ẩ', 'ẫ', 'ậ'],
  'e': ['è', 'é', 'ẻ', 'ẽ', 'ẹ', 'ê', 'ế', 'ề', 'ể', 'ễ', 'ệ'],
  'i': ['ì', 'í', 'ỉ', 'ĩ', 'ị'],
  'o': ['ò', 'ó', 'ỏ', 'õ', 'ọ', 'ô', 'ố', 'ồ', 'ổ', 'ỗ', 'ộ', 'ơ', 'ớ', 'ờ', 'ở', 'ỡ', 'ợ'],
  'u': ['ù', 'ú', 'ủ', 'ũ', 'ụ', 'ư', 'ứ', 'ừ', 'ử', 'ữ', 'ự'],
  'y': ['ỳ', 'ý', 'ỷ', 'ỹ', 'ỵ'],
  'd': ['đ'],
};

// Common typo pairs: correct -> [typo variants]
const COMMON_TYPOS = {
  'sản phẩm': ['san pham', 'sp', 'san pẩm', 'sản pham'],
  'điện thoại': ['dien thoai', 'đt', 'dt', 'điện thoai', 'dien thoại'],
  'bao nhiêu': ['bao nhieu', 'bn', 'bao nhiu', 'bào nhiêu'],
  'khuyến mãi': ['khuyen mai', 'km', 'khuyến mai', 'khuyen mãi'],
  'thanh toán': ['thanh toan', 'tt', 'thanh toàn', 'than toán'],
  'chuyển khoản': ['chuyen khoan', 'ck', 'chuyển khoan', 'chuyen khoản'],
  'giao hàng': ['giao hang', 'gh', 'giao hàg', 'gio hàng'],
  'đổi trả': ['doi tra', 'đổi tra', 'doi trả', 'đoi trả'],
  'đặt hàng': ['dat hang', 'đặt hang', 'dat hàng', 'dặt hàng'],
  'tư vấn': ['tu van', 'tư van', 'tu vấn', 'tư vâm'],
  'hỗ trợ': ['ho tro', 'hỗ tro', 'ho trợ', 'hổ trợ'],
  'xin chào': ['xin chao', 'sin chào', 'xin chào', 'xin cháo'],
  'cảm ơn': ['cam on', 'cảm on', 'cam ơn', 'cảm ơm'],
};

// Telex input common mistakes
const TELEX_ERRORS = {
  'thees': 'thế', // forgot to type correctly
  'ddaawu': 'đầu',
  'tieeng vieejt': 'tiếng việt',
  'gias': 'giá',
  'baoh': 'bao',
  'nhuw': 'như',
  'nhieuf': 'nhiều',
  'dduowcj': 'được',
};

/**
 * Remove Vietnamese diacritics from text
 * @param {string} text
 * @returns {string}
 */
function removeDiacritics(text) {
  const map = {};
  for (const [base, variants] of Object.entries(DIACRITICS_MAP)) {
    for (const v of variants) {
      map[v] = base;
      map[v.toUpperCase()] = base.toUpperCase();
    }
  }

  return text
    .split('')
    .map((c) => map[c] || c)
    .join('');
}

class TypoTester {
  constructor(bot) {
    this.bot = bot;
    this.results = [];
  }

  /**
   * Test bot with a typo variant
   * @param {string} typoInput - Input with typo
   * @param {string} expectedIntent - Expected intent
   * @param {string} [typoType='general'] - Type of typo
   */
  async test(typoInput, expectedIntent, typoType = 'general') {
    const result = await this.bot.detectIntent(typoInput);
    const intentName = result?.name || result?.intent || 'none';
    const passed = intentName === expectedIntent;

    this.results.push({
      input: typoInput,
      expectedIntent,
      actualIntent: intentName,
      confidence: result?.confidence || 0,
      typoType,
      passed,
    });

    const icon = passed ? '\u2705' : '\u274C';
    console.log(`${icon} [${typoType}] "${typoInput}" -> ${intentName} (expected: ${expectedIntent})`);

    return passed;
  }

  /**
   * Test all typo variants for a word pair
   * @param {string} correct - Correct word
   * @param {string} expectedIntent - Expected intent
   * @param {string} sentenceTemplate - Sentence template with {word} placeholder
   */
  async testTypoVariants(correct, expectedIntent, sentenceTemplate = '{word}') {
    const variants = COMMON_TYPOS[correct];
    if (!variants) return;

    console.log(`\n--- Typo variants of "${correct}" ---`);
    for (const typo of variants) {
      const sentence = sentenceTemplate.replace('{word}', typo);
      await this.test(sentence, expectedIntent, 'common_typo');
    }
  }

  /**
   * Test with diacritics removed
   */
  async testWithoutDiacritics(text, expectedIntent) {
    const stripped = removeDiacritics(text);
    return this.test(stripped, expectedIntent, 'no_diacritics');
  }

  /**
   * Run full typo test suite
   */
  async runAll() {
    console.log('\n📝 Running Vietnamese Typo Tests...\n');
    console.log('='.repeat(50));

    // Test without diacritics
    console.log('\n🔤 Without diacritics:');
    await this.testWithoutDiacritics('xin chào', 'greeting');
    await this.testWithoutDiacritics('giá bao nhiêu', 'price_inquiry');
    await this.testWithoutDiacritics('giao hàng', 'shipping_inquiry');
    await this.testWithoutDiacritics('đặt hàng', 'order');
    await this.testWithoutDiacritics('cảm ơn', 'thanks');
    await this.testWithoutDiacritics('khuyến mãi', 'promotion');
    await this.testWithoutDiacritics('đổi trả', 'return_policy');

    // Test common typos
    console.log('\n✏️ Common typos:');
    await this.testTypoVariants('sản phẩm', 'product_info', 'thông tin {word}');
    await this.testTypoVariants('giao hàng', 'shipping_inquiry', '{word} mấy ngày');
    await this.testTypoVariants('thanh toán', 'payment_inquiry', '{word} bằng gì');

    // Test abbreviations
    console.log('\n📱 Abbreviations:');
    await this.test('sp', 'product_info', 'abbreviation');
    await this.test('ck', 'payment_inquiry', 'abbreviation');
    await this.test('km', 'promotion', 'abbreviation');
    await this.test('bn', 'price_inquiry', 'abbreviation');

    this.printSummary();
  }

  printSummary() {
    const total = this.results.length;
    const passed = this.results.filter((r) => r.passed).length;
    const accuracy = total > 0 ? ((passed / total) * 100).toFixed(1) : '0.0';

    // Group by typo type
    const byType = {};
    for (const r of this.results) {
      if (!byType[r.typoType]) byType[r.typoType] = { total: 0, passed: 0 };
      byType[r.typoType].total++;
      if (r.passed) byType[r.typoType].passed++;
    }

    console.log('\n' + '='.repeat(50));
    console.log('📊 TYPO TEST SUMMARY');
    console.log('='.repeat(50));
    console.log(`Total: ${total} | Passed: ${passed} | Failed: ${total - passed} | Accuracy: ${accuracy}%`);

    for (const [type, stats] of Object.entries(byType)) {
      const acc = ((stats.passed / stats.total) * 100).toFixed(1);
      console.log(`  ${type}: ${stats.passed}/${stats.total} (${acc}%)`);
    }

    return { total, passed, failed: total - passed, accuracy: parseFloat(accuracy) };
  }

  exportResults() {
    return {
      timestamp: new Date().toISOString(),
      summary: this.printSummary(),
      details: this.results,
    };
  }

  reset() {
    this.results = [];
  }
}

module.exports = {
  TypoTester,
  removeDiacritics,
  COMMON_TYPOS,
  DIACRITICS_MAP,
};
