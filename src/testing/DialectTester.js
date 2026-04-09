'use strict';

/**
 * Vietnamese Dialect Tester
 *
 * Tests chatbot understanding across Vietnamese regional dialects:
 * - Bắc (Northern)
 * - Trung (Central)
 * - Nam (Southern)
 *
 * Each dialect has distinct vocabulary, pronunciation patterns,
 * and colloquial expressions.
 */

// Dialect-specific vocabulary mappings
const DIALECT_VARIANTS = {
  // Standard -> { bac, trung, nam }
  'cái gì': {
    bac: ['cái gì', 'cái gì thế', 'cái gì đấy'],
    trung: ['cái chi', 'cái chi rứa', 'chi rứa'],
    nam: ['cái gì', 'cái gì vậy', 'cái gì đó'],
  },
  'như thế nào': {
    bac: ['như thế nào', 'thế nào', 'ra sao'],
    trung: ['răng rứa', 'làm răng', 'ra răng'],
    nam: ['như thế nào', 'sao vậy', 'làm sao'],
  },
  'ở đâu': {
    bac: ['ở đâu', 'ở đâu thế', 'ở đâu đấy'],
    trung: ['ở mô', 'mô rứa', 'ở mô rứa'],
    nam: ['ở đâu', 'ở đâu vậy', 'chỗ nào'],
  },
  'bao nhiêu': {
    bac: ['bao nhiêu', 'bao nhiêu thế', 'bao nhiu'],
    trung: ['bao nhiêu', 'mấy đồng', 'bao nhiêu rứa'],
    nam: ['bao nhiêu', 'bao nhiêu vậy', 'nhiu tiền'],
  },
  'tại sao': {
    bac: ['tại sao', 'sao thế', 'vì sao'],
    trung: ['tại sao', 'răng rứa', 'vì răng'],
    nam: ['tại sao', 'sao vậy', 'vì sao vậy'],
  },
  'không': {
    bac: ['không', 'chẳng', 'đâu có'],
    trung: ['không', 'hông', 'khôn'],
    nam: ['không', 'hông', 'hổng', 'đâu có'],
  },
  'vâng': {
    bac: ['vâng', 'vâng ạ', 'dạ vâng'],
    trung: ['dạ', 'dạ thưa', 'dạ'],
    nam: ['dạ', 'dạ', 'ừ'],
  },
  'đẹp': {
    bac: ['đẹp', 'xinh', 'xinh đẹp'],
    trung: ['đẹp', 'mỹ miều', 'đẹp lắm'],
    nam: ['đẹp', 'xịn', 'đẹp ghê'],
  },
  'ăn cơm': {
    bac: ['ăn cơm', 'xơi cơm', 'ăn'],
    trung: ['ăn cơm', 'ăn bữa', 'ăn'],
    nam: ['ăn cơm', 'ăn', 'đi ăn'],
  },
};

// Full sentence variants per dialect
const SENTENCE_VARIANTS = {
  'giá bao nhiêu': {
    bac: 'Cái này bao nhiêu tiền thế?',
    trung: 'Cái ni bao nhiêu tiền rứa?',
    nam: 'Cái này bao nhiêu tiền vậy?',
  },
  'có hàng không': {
    bac: 'Còn hàng không đấy?',
    trung: 'Còn hàng không rứa?',
    nam: 'Còn hàng hông vậy?',
  },
  'ship ở đâu': {
    bac: 'Ship về đâu thế?',
    trung: 'Ship về mô rứa?',
    nam: 'Ship về đâu vậy?',
  },
  'đặt hàng': {
    bac: 'Mình muốn đặt hàng nhé.',
    trung: 'Mình muốn đặt hàng nha.',
    nam: 'Mình muốn đặt hàng nha.',
  },
  'cảm ơn': {
    bac: 'Cảm ơn bạn nhé!',
    trung: 'Cảm ơn bạn nha!',
    nam: 'Cảm ơn bạn hen!',
  },
};

class DialectTester {
  constructor(bot) {
    this.bot = bot;
    this.results = [];
    this.dialectResults = { bac: [], trung: [], nam: [] };
  }

  /**
   * Test a specific dialect variant
   * @param {string} text - Test input
   * @param {string} expectedIntent - Expected intent
   * @param {string} dialect - Dialect: 'bac', 'trung', 'nam'
   */
  async test(text, expectedIntent, dialect = 'standard') {
    const result = await this.bot.detectIntent(text);
    const intentName = result?.name || result?.intent || 'none';
    const passed = intentName === expectedIntent;

    const entry = {
      input: text,
      expectedIntent,
      actualIntent: intentName,
      confidence: result?.confidence || 0,
      dialect,
      passed,
    };

    this.results.push(entry);
    if (this.dialectResults[dialect]) {
      this.dialectResults[dialect].push(entry);
    }

    const icon = passed ? '\u2705' : '\u274C';
    const dialectLabel = dialect !== 'standard' ? ` [${dialect.toUpperCase()}]` : '';
    console.log(`${icon}${dialectLabel} "${text}" -> ${intentName} (expected: ${expectedIntent})`);

    return passed;
  }

  /**
   * Test all dialect variants for a concept
   * @param {string} concept - Concept key from SENTENCE_VARIANTS
   * @param {string} expectedIntent - Expected intent
   */
  async testAllDialects(concept, expectedIntent) {
    const variants = SENTENCE_VARIANTS[concept];
    if (!variants) {
      console.log(`No variants found for: ${concept}`);
      return;
    }

    console.log(`\n--- Testing "${concept}" across dialects ---`);
    for (const [dialect, text] of Object.entries(variants)) {
      await this.test(text, expectedIntent, dialect);
    }
  }

  /**
   * Run comprehensive dialect test suite
   */
  async runAll() {
    console.log('\n🗣️  Running Vietnamese Dialect Tests...\n');
    console.log('='.repeat(50));

    await this.testAllDialects('giá bao nhiêu', 'price_inquiry');
    await this.testAllDialects('có hàng không', 'stock_inquiry');
    await this.testAllDialects('ship ở đâu', 'shipping_inquiry');
    await this.testAllDialects('đặt hàng', 'order');
    await this.testAllDialects('cảm ơn', 'thanks');

    this.printSummary();
  }

  printSummary() {
    const total = this.results.length;
    const passed = this.results.filter((r) => r.passed).length;
    const accuracy = total > 0 ? ((passed / total) * 100).toFixed(1) : '0.0';

    console.log('\n' + '='.repeat(50));
    console.log('📊 DIALECT TEST SUMMARY');
    console.log('='.repeat(50));
    console.log(`Total: ${total} | Passed: ${passed} | Failed: ${total - passed} | Accuracy: ${accuracy}%`);

    // Per-dialect breakdown
    for (const [dialect, results] of Object.entries(this.dialectResults)) {
      if (results.length === 0) continue;
      const p = results.filter((r) => r.passed).length;
      const acc = ((p / results.length) * 100).toFixed(1);
      console.log(`  ${dialect.toUpperCase()}: ${p}/${results.length} (${acc}%)`);
    }

    return { total, passed, failed: total - passed, accuracy: parseFloat(accuracy) };
  }

  exportResults() {
    return {
      timestamp: new Date().toISOString(),
      summary: this.printSummary(),
      byDialect: this.dialectResults,
      details: this.results,
    };
  }

  reset() {
    this.results = [];
    this.dialectResults = { bac: [], trung: [], nam: [] };
  }
}

module.exports = {
  DialectTester,
  DIALECT_VARIANTS,
  SENTENCE_VARIANTS,
};
