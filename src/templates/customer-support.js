'use strict';

/**
 * Customer Support Template
 *
 * Generic CSKH template for any business.
 * Handles FAQs, complaints, order tracking, account issues.
 */

module.exports = function customerSupportTemplate(bot, config = {}) {
  const companyName = config.name || config.companyName || 'Chúng tôi';
  const supportHours = config.supportHours || '8:00 - 22:00 (T2 - CN)';
  const hotline = config.hotline || '';
  const email = config.email || '';

  bot.addIntent('greeting', {
    patterns: [
      'xin chào', 'hello', 'hi', 'alo', 'chào bạn',
      'mình cần hỗ trợ', 'giúp mình', 'có ai giúp không',
    ],
    keywords: ['chào', 'hello', 'hỗ trợ', 'giúp'],
    responses: [
      `Xin chào! ${companyName} sẵn sàng hỗ trợ bạn! Bạn cần giúp gì ạ?`,
      `Hi bạn! Bạn đang gặp vấn đề gì? Mình sẽ hỗ trợ ngay ạ! 💪`,
    ],
  });

  bot.addIntent('order_tracking', {
    patterns: [
      'theo dõi đơn hàng', 'kiểm tra đơn', 'đơn hàng đâu rồi',
      'đơn hàng của tôi', 'track order', 'mã đơn', 'check đơn',
      'đơn hàng số', 'hàng đến đâu rồi', 'khi nào nhận hàng',
    ],
    keywords: ['đơn hàng', 'track', 'kiểm tra', 'theo dõi'],
    responses: [
      '📦 Để kiểm tra đơn hàng, bạn vui lòng cung cấp:\n\n' +
      '• Mã đơn hàng (VD: DH123456)\n• Hoặc SĐT đặt hàng\n\n' +
      'Mình sẽ kiểm tra ngay ạ!',
    ],
  });

  bot.addIntent('complaint', {
    patterns: [
      'khiếu nại', 'phàn nàn', 'không hài lòng', 'tệ quá',
      'kém chất lượng', 'giao sai', 'hàng lỗi', 'thất vọng',
      'muốn khiếu nại', 'report', 'gặp quản lý',
    ],
    keywords: ['khiếu nại', 'phàn nàn', 'tệ', 'lỗi', 'sai', 'thất vọng'],
    responses: [
      `${companyName} rất xin lỗi về trải nghiệm không tốt! 🙏\n\n` +
      `Để xử lý nhanh nhất, bạn vui lòng cung cấp:\n` +
      `1. Mã đơn hàng / Mã giao dịch\n2. Mô tả chi tiết vấn đề\n3. Hình ảnh minh chứng (nếu có)\n\n` +
      `Mình sẽ chuyển bộ phận xử lý trong 24h ạ!`,
    ],
  });

  bot.addIntent('refund', {
    patterns: [
      'hoàn tiền', 'refund', 'trả tiền lại', 'yêu cầu hoàn',
      'muốn hoàn tiền', 'hoàn trả', 'tiền về chưa',
    ],
    keywords: ['hoàn tiền', 'refund', 'trả tiền'],
    responses: [
      '💰 Quy trình hoàn tiền:\n\n' +
      '1. Gửi yêu cầu hoàn tiền (kèm mã đơn)\n' +
      '2. Bộ phận xử lý xác nhận (1-2 ngày làm việc)\n' +
      '3. Hoàn tiền về tài khoản gốc (3-5 ngày làm việc)\n\n' +
      'Bạn cho mình mã đơn hàng cần hoàn nhé!',
    ],
  });

  bot.addIntent('account_issue', {
    patterns: [
      'quên mật khẩu', 'không đăng nhập được', 'khóa tài khoản',
      'đổi mật khẩu', 'lỗi đăng nhập', 'tài khoản bị khóa',
      'reset password', 'không vào được', 'đổi email',
    ],
    keywords: ['mật khẩu', 'đăng nhập', 'tài khoản', 'khóa'],
    responses: [
      '🔐 Hỗ trợ tài khoản:\n\n' +
      '• Quên mật khẩu: Nhấn "Quên mật khẩu" tại trang đăng nhập\n' +
      '• Tài khoản bị khóa: Cung cấp email/SĐT đăng ký để mình kiểm tra\n' +
      '• Đổi thông tin: Cung cấp thông tin cũ + mới\n\n' +
      'Bạn đang gặp vấn đề gì ạ?',
    ],
  });

  bot.addIntent('technical_issue', {
    patterns: [
      'lỗi app', 'lỗi trang web', 'không load được', 'bug', 'crash',
      'bị lỗi', 'không hoạt động', 'error', 'lỗi kỹ thuật',
      'ứng dụng bị lỗi', 'website lỗi',
    ],
    keywords: ['lỗi', 'bug', 'error', 'crash', 'không hoạt động'],
    responses: [
      '🔧 Để mình hỗ trợ lỗi kỹ thuật, bạn cho biết:\n\n' +
      '1. Mô tả lỗi (lỗi gì, ở đâu)\n2. Thiết bị (iOS/Android/Web)\n' +
      '3. Screenshot lỗi (nếu có)\n\n' +
      'Bộ phận kỹ thuật sẽ xử lý sớm nhất ạ!',
    ],
  });

  bot.addIntent('contact_human', {
    patterns: [
      'gặp nhân viên', 'nói chuyện với người thật', 'gặp CSKH',
      'chuyển nhân viên', 'muốn gọi', 'liên hệ trực tiếp',
      'operator', 'agent', 'talk to human',
    ],
    keywords: ['nhân viên', 'người thật', 'CSKH', 'liên hệ', 'gọi'],
    responses: [
      `📞 Liên hệ ${companyName}:\n\n` +
      (hotline ? `• Hotline: ${hotline}\n` : '') +
      (email ? `• Email: ${email}\n` : '') +
      `• Giờ hỗ trợ: ${supportHours}\n\n` +
      `Mình sẽ chuyển bạn đến nhân viên hỗ trợ ngay ạ!`,
    ],
  });

  bot.addIntent('faq_general', {
    patterns: [
      'câu hỏi thường gặp', 'faq', 'hỏi đáp', 'thắc mắc',
      'mình muốn hỏi', 'có câu hỏi',
    ],
    keywords: ['faq', 'câu hỏi', 'hỏi đáp'],
    responses: [
      '❓ Các câu hỏi thường gặp:\n\n' +
      '1. Kiểm tra đơn hàng\n2. Chính sách đổi trả/hoàn tiền\n' +
      '3. Vấn đề tài khoản\n4. Lỗi kỹ thuật\n5. Liên hệ nhân viên\n\n' +
      'Bạn quan tâm vấn đề nào ạ?',
    ],
  });

  bot.addIntent('thanks', {
    patterns: ['cảm ơn', 'thanks', 'thank you', 'tks', 'cám ơn'],
    keywords: ['cảm ơn', 'thanks'],
    responses: [
      `Không có gì ạ! ${companyName} luôn sẵn sàng hỗ trợ bạn! 🙏`,
      'Rất vui khi giúp được bạn! Nếu cần thêm gì cứ nhắn mình nhé! 😊',
    ],
  });

  bot.addIntent('goodbye', {
    patterns: ['tạm biệt', 'bye', 'thôi nhé', 'ok vậy'],
    keywords: ['tạm biệt', 'bye'],
    responses: [`Tạm biệt bạn! Chúc bạn một ngày tốt lành! 👋`],
  });

  return bot;
};
