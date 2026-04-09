'use strict';

/**
 * Banking / Finance Template
 *
 * Pre-built intents for banks, fintech, and financial services.
 */

module.exports = function bankingTemplate(bot, config = {}) {
  const bankName = config.name || 'Ngân hàng';
  const hotline = config.hotline || '1900xxxx';

  bot.addIntent('greeting', {
    patterns: [
      'xin chào', 'hello', 'hi', 'chào ngân hàng', 'alo',
    ],
    keywords: ['chào', 'hello'],
    responses: [
      `Xin chào! Chào mừng đến với ${bankName}! 🏦\nBạn cần hỗ trợ dịch vụ nào ạ?`,
    ],
  });

  bot.addIntent('check_balance', {
    patterns: [
      'kiểm tra số dư', 'số dư tài khoản', 'xem số dư',
      'còn bao nhiêu tiền', 'check balance', 'tài khoản còn bao nhiêu',
    ],
    keywords: ['số dư', 'balance', 'còn bao nhiêu'],
    responses: [
      '💰 Để kiểm tra số dư:\n\n' +
      '1. Đăng nhập app/internet banking\n' +
      '2. Chọn "Tài khoản" → "Số dư"\n' +
      '3. Hoặc soạn tin: SD gửi 8xxx\n\n' +
      'Bạn cần hỗ trợ gì thêm ạ?',
    ],
  });

  bot.addIntent('transfer_money', {
    patterns: [
      'chuyển tiền', 'chuyển khoản', 'transfer', 'gửi tiền',
      'chuyển tiền nội bộ', 'chuyển liên ngân hàng',
    ],
    keywords: ['chuyển tiền', 'chuyển khoản', 'transfer'],
    responses: [
      '💸 Hướng dẫn chuyển khoản:\n\n' +
      '1. Mở app → Chuyển tiền\n2. Nhập STK người nhận\n' +
      '3. Nhập số tiền & nội dung\n4. Xác nhận OTP\n\n' +
      `Phí: Nội bộ ${bankName}: Miễn phí\nLiên ngân hàng: Miễn phí qua Napas 24/7`,
    ],
  });

  bot.addIntent('open_account', {
    patterns: [
      'mở tài khoản', 'đăng ký tài khoản', 'tạo tài khoản',
      'mở thẻ', 'làm thẻ', 'đăng ký thẻ',
    ],
    keywords: ['mở tài khoản', 'đăng ký', 'tạo', 'làm thẻ'],
    responses: [
      `🏦 Mở tài khoản ${bankName}:\n\n` +
      '📱 Online (eKYC):\n• Tải app → Đăng ký → Chụp CCCD → Xác thực khuôn mặt\n' +
      '• Hoàn tất trong 5 phút!\n\n' +
      '🏢 Tại quầy:\n• Mang CCCD/CMND bản gốc\n• Đến chi nhánh gần nhất\n\n' +
      'Bạn muốn mở tài khoản online hay tại quầy ạ?',
    ],
  });

  bot.addIntent('loan_inquiry', {
    patterns: [
      'vay tiền', 'vay vốn', 'khoản vay', 'lãi suất vay',
      'vay mua nhà', 'vay tiêu dùng', 'trả góp', 'muốn vay',
    ],
    keywords: ['vay', 'lãi suất', 'trả góp', 'khoản vay'],
    responses: [
      `💰 Sản phẩm vay ${bankName}:\n\n` +
      '1. Vay tiêu dùng: Lãi suất từ 7.5%/năm\n' +
      '2. Vay mua nhà: Lãi suất từ 6.5%/năm\n' +
      '3. Vay mua xe: Lãi suất từ 7%/năm\n' +
      '4. Vay tín chấp: Lãi suất từ 8%/năm\n\n' +
      'Bạn quan tâm gói vay nào? Mình sẽ tư vấn chi tiết ạ!',
    ],
  });

  bot.addIntent('savings', {
    patterns: [
      'gửi tiết kiệm', 'tiết kiệm', 'lãi suất tiết kiệm',
      'gửi tiền', 'lãi suất', 'sổ tiết kiệm',
    ],
    keywords: ['tiết kiệm', 'lãi suất', 'gửi tiền'],
    responses: [
      `📊 Lãi suất tiết kiệm ${bankName}:\n\n` +
      '• 1 tháng: 3.0%/năm\n• 3 tháng: 3.5%/năm\n' +
      '• 6 tháng: 4.5%/năm\n• 12 tháng: 5.5%/năm\n' +
      '• 24 tháng: 5.8%/năm\n\n' +
      'Gửi online được ưu đãi thêm 0.1%! Bạn muốn gửi kỳ hạn nào ạ?',
    ],
  });

  bot.addIntent('card_issue', {
    patterns: [
      'mất thẻ', 'thẻ bị khóa', 'khóa thẻ', 'thẻ hết hạn',
      'đổi thẻ', 'kích hoạt thẻ', 'quên PIN', 'block card',
    ],
    keywords: ['thẻ', 'mất', 'khóa', 'PIN', 'kích hoạt'],
    responses: [
      `🔒 Hỗ trợ thẻ:\n\n` +
      `• Mất/đánh rơi thẻ: Khóa ngay trên app hoặc gọi ${hotline}\n` +
      '• Quên PIN: Đổi PIN trên app hoặc tại ATM\n' +
      '• Kích hoạt thẻ mới: Mở app → Quản lý thẻ → Kích hoạt\n\n' +
      '⚠️ Nếu mất thẻ, hãy khóa NGAY để bảo vệ tài khoản!',
    ],
  });

  bot.addIntent('exchange_rate', {
    patterns: [
      'tỷ giá', 'đổi ngoại tệ', 'tỷ giá USD', 'exchange rate',
      'quy đổi', 'ngoại tệ', 'giá USD', 'giá Euro',
    ],
    keywords: ['tỷ giá', 'ngoại tệ', 'exchange', 'USD', 'EUR'],
    responses: [
      '💱 Vui lòng truy cập app hoặc website để xem tỷ giá mới nhất.\n\n' +
      'Tỷ giá cập nhật liên tục theo thị trường.\n' +
      'Bạn cần đổi loại ngoại tệ nào ạ?',
    ],
  });

  bot.addIntent('branch_atm', {
    patterns: [
      'chi nhánh gần nhất', 'ATM gần đây', 'tìm chi nhánh',
      'phòng giao dịch', 'ở đâu có ATM', 'địa chỉ chi nhánh',
    ],
    keywords: ['chi nhánh', 'ATM', 'phòng giao dịch', 'gần nhất'],
    responses: [
      `📍 Tìm chi nhánh/ATM ${bankName}:\n\n` +
      '• Mở app → "Chi nhánh & ATM"\n' +
      '• Cho phép truy cập vị trí để tìm gần nhất\n\n' +
      'Bạn đang ở khu vực nào ạ?',
    ],
  });

  bot.addIntent('security', {
    patterns: [
      'lừa đảo', 'bị hack', 'giao dịch lạ', 'nghi ngờ gian lận',
      'ai đó chuyển tiền', 'tin nhắn lạ', 'scam', 'bảo mật',
    ],
    keywords: ['lừa đảo', 'hack', 'gian lận', 'scam', 'bảo mật'],
    responses: [
      `⚠️ CẢNH BÁO BẢO MẬT:\n\n` +
      `Nếu bạn nghi ngờ bị lừa đảo:\n` +
      `1. KHÓA THẺ/TÀI KHOẢN NGAY trên app\n` +
      `2. Gọi hotline ${hotline} (24/7)\n` +
      `3. KHÔNG cung cấp OTP/mã xác nhận cho ai\n\n` +
      `${bankName} KHÔNG BAO GIỜ yêu cầu OTP qua điện thoại/tin nhắn!`,
    ],
  });

  bot.addIntent('thanks', {
    patterns: ['cảm ơn', 'thanks', 'tks'],
    keywords: ['cảm ơn'],
    responses: [`Cảm ơn bạn đã sử dụng dịch vụ ${bankName}! 🏦`],
  });

  return bot;
};
