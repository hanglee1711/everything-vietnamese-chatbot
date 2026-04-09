/**
 * Vietnamese Slang Tester
 * Test chatbot với từ lóng tiếng Việt phổ biến
 */

class SlangTester {
  constructor(bot) {
    this.bot = bot;
    this.results = [];
    
    // Từ điển từ lóng Gen Z Việt Nam
    this.slangDictionary = {
      // Viết tắt phổ biến
      'ib': 'inbox',
      'rep': 'reply',
      'cmt': 'comment',
      'fb': 'facebook',
      'zl': 'zalo',
      'sp': 'sản phẩm',
      'đt': 'điện thoại',
      'ck': 'chuyển khoản',
      'stk': 'số tài khoản',
      'đ': 'đồng',
      'k': 'nghìn',
      'tr': 'triệu',
      'cod': 'thanh toán khi nhận hàng',
      'sd': 'sử dụng',
      
      // Viết tắt yes/no
      'ko': 'không',
      'k': 'không',
      'kh': 'không',
      'hok': 'không',
      'dc': 'được',
      'đc': 'được',
      'dk': 'được',
      'r': 'rồi',
      'ừ': 'ừ',
      'ok': 'được',
      'oki': 'được',
      
      // Từ lóng câu hỏi
      'ntn': 'như thế nào',
      'sn': 'sinh nhật',
      'lm': 'làm',
      'bt': 'biết',
      'j': 'gì',
      'ji': 'gì',
      'z': 'vậy',
      'v': 'vậy',
      'ak': 'à',
      'ạk': 'ạ',
      'hen': 'hẹn',
      'nha': 'nhé',
      'nghe': 'nhé',
      
      // Cách gọi
      'a': 'anh',
      'e': 'em',
      'c': 'chị',
      'b': 'bạn',
      'mn': 'mọi người',
      'bro': 'bạn',
      'sis': 'chị',
      
      // Cảm xúc
      'xl': 'xin lỗi',
      'sorry': 'xin lỗi',
      'tks': 'cảm ơn',
      'thanks': 'cảm ơn',
      'thx': 'cảm ơn',
      'ty': 'cảm ơn',
      
      // Từ lóng mạng xã hội
      'trend': 'xu hướng',
      'hot': 'nổi tiếng',
      'real': 'thật',
      'fake': 'giả',
      'flex': 'khoe',
      'chill': 'thư giãn',
      'vibe': 'cảm giác',
      'slay': 'xuất sắc',
      'ship': 'giao hàng',
      'unbox': 'mở hộp',
      'review': 'đánh giá'
    };

    // Các biến thể phổ biến
    this.variants = {
      'xin chào': ['hello', 'hi', 'chào', 'alo', 'helo', 'helu'],
      'cảm ơn': ['thanks', 'tks', 'thx', 'thank', 'camon', 'cam on'],
      'không': ['ko', 'k', 'kh', 'khong', 'hok', 'hem'],
      'được': ['dc', 'đc', 'dk', 'đk', 'duoc'],
      'sản phẩm': ['sp', 'san pham', 'sanpham'],
      'điện thoại': ['đt', 'dt', 'dien thoai', 'fone', 'phone'],
      'bao nhiêu': ['bn', 'bao nhiu', 'baonhieu', 'nhiu'],
      'như thế nào': ['ntn', 'the nao', 'sao'],
    };
  }

  /**
   * Test một câu với intent mong đợi
   * @param {string} input - Câu input (có thể chứa từ lóng)
   * @param {string} expectedIntent - Intent mong đợi
   */
  async test(input, expectedIntent) {
    const result = await this.bot.detectIntent(input);
    
    const passed = result && result.name === expectedIntent;
    
    this.results.push({
      input,
      expectedIntent,
      actualIntent: result?.name || 'none',
      confidence: result?.confidence || 0,
      passed
    });

    const status = passed ? '✅' : '❌';
    console.log(`${status} "${input}" -> ${result?.name || 'none'} (expected: ${expectedIntent})`);
    
    return passed;
  }

  /**
   * Test tất cả biến thể của một phrase
   * @param {string} standardPhrase - Câu chuẩn
   * @param {string} expectedIntent - Intent mong đợi
   */
  async testVariants(standardPhrase, expectedIntent) {
    const variants = this.variants[standardPhrase] || [];
    
    console.log(`\n📝 Testing variants of "${standardPhrase}":`);
    
    // Test câu chuẩn
    await this.test(standardPhrase, expectedIntent);
    
    // Test các biến thể
    for (const variant of variants) {
      await this.test(variant, expectedIntent);
    }
  }

  /**
   * Tạo test cases từ từ điển slang
   * @param {string} intent - Intent để test
   * @param {array} basePatterns - Các pattern cơ bản
   */
  generateSlangTests(intent, basePatterns) {
    const tests = [];
    
    for (const pattern of basePatterns) {
      // Test pattern gốc
      tests.push({ input: pattern, intent });
      
      // Tạo biến thể với từ lóng
      for (const [slang, full] of Object.entries(this.slangDictionary)) {
        if (pattern.toLowerCase().includes(full)) {
          const slangVersion = pattern.replace(new RegExp(full, 'gi'), slang);
          tests.push({ input: slangVersion, intent });
        }
      }
    }
    
    return tests;
  }

  /**
   * Chạy toàn bộ test suite
   */
  async runAll() {
    console.log('\n🧪 Running Vietnamese Slang Tests...\n');
    console.log('=' .repeat(50));
    
    // Test greetings
    console.log('\n👋 Testing Greetings:');
    await this.test('xin chào', 'greeting');
    await this.test('hello', 'greeting');
    await this.test('hi shop', 'greeting');
    await this.test('alo có ai k', 'greeting');
    await this.test('chào b', 'greeting');
    
    // Test price inquiry với từ lóng
    console.log('\n💰 Testing Price Inquiry:');
    await this.test('giá bao nhiêu', 'price_inquiry');
    await this.test('sp này bn tiền', 'price_inquiry');
    await this.test('giá sp ntn', 'price_inquiry');
    await this.test('cái này bao nhiu', 'price_inquiry');
    await this.test('cho e hỏi giá', 'price_inquiry');
    await this.test('ib giá sp', 'price_inquiry');
    
    // Test shipping
    console.log('\n🚚 Testing Shipping:');
    await this.test('phí ship bn', 'shipping_inquiry');
    await this.test('có freeship k', 'shipping_inquiry');
    await this.test('mấy ngày nhận đc hàng', 'shipping_inquiry');
    await this.test('giao hàng ntn', 'shipping_inquiry');
    
    // Test payment
    console.log('\n💳 Testing Payment:');
    await this.test('ck hay cod', 'payment_inquiry');
    await this.test('cho e stk', 'payment_inquiry');
    await this.test('thanh toán ntn', 'payment_inquiry');
    await this.test('ship cod dc k', 'payment_inquiry');
    
    // Test order
    console.log('\n🛒 Testing Order:');
    await this.test('e muốn đặt hàng', 'order');
    await this.test('chốt đơn nha', 'order');
    await this.test('lấy cái này', 'order');
    await this.test('mua sp này', 'order');
    
    // Print summary
    this.printSummary();
  }

  /**
   * In kết quả tổng hợp
   */
  printSummary() {
    const total = this.results.length;
    const passed = this.results.filter(r => r.passed).length;
    const failed = total - passed;
    const accuracy = ((passed / total) * 100).toFixed(1);

    console.log('\n' + '=' .repeat(50));
    console.log('📊 TEST SUMMARY');
    console.log('=' .repeat(50));
    console.log(`Total tests: ${total}`);
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📈 Accuracy: ${accuracy}%`);
    
    if (failed > 0) {
      console.log('\n❌ Failed tests:');
      this.results
        .filter(r => !r.passed)
        .forEach(r => {
          console.log(`  - "${r.input}" expected "${r.expectedIntent}" but got "${r.actualIntent}"`);
        });
    }

    console.log('\n');
    return { total, passed, failed, accuracy: parseFloat(accuracy) };
  }

  /**
   * Export kết quả ra JSON
   */
  exportResults() {
    return {
      timestamp: new Date().toISOString(),
      summary: this.printSummary(),
      details: this.results
    };
  }

  /**
   * Reset kết quả test
   */
  reset() {
    this.results = [];
  }
}

module.exports = { SlangTester };
