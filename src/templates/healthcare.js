'use strict';

/**
 * Healthcare Template
 *
 * Pre-built intents for hospitals, clinics, and health services.
 */

module.exports = function healthcareTemplate(bot, config = {}) {
  const name = config.name || 'Phòng khám';
  const hotline = config.hotline || '';

  bot.addIntent('greeting', {
    patterns: ['xin chào', 'hello', 'hi', 'chào bác sĩ', 'alo'],
    keywords: ['chào', 'hello'],
    responses: [
      `Xin chào! ${name} xin hỗ trợ bạn. 🏥\nBạn cần đặt lịch khám hay tư vấn gì ạ?`,
    ],
  });

  bot.addIntent('book_appointment', {
    patterns: [
      'đặt lịch khám', 'đặt lịch', 'muốn khám', 'đăng ký khám',
      'hẹn khám', 'book lịch', 'khám bệnh', 'muốn đi khám',
    ],
    keywords: ['đặt lịch', 'khám', 'đăng ký', 'hẹn'],
    responses: [
      `📋 Đặt lịch khám ${name}:\n\n` +
      'Bạn vui lòng cung cấp:\n1. Họ tên\n2. Ngày sinh\n3. SĐT\n' +
      '4. Chuyên khoa cần khám\n5. Ngày giờ mong muốn\n\n' +
      'Hoặc đặt lịch online trên app/website!',
    ],
  });

  bot.addIntent('department_info', {
    patterns: [
      'có khoa nào', 'chuyên khoa', 'danh sách khoa', 'khoa gì',
      'khám chuyên khoa', 'bác sĩ chuyên khoa',
    ],
    keywords: ['khoa', 'chuyên khoa', 'bác sĩ'],
    responses: [
      `🏥 Các chuyên khoa tại ${name}:\n\n` +
      '• Nội khoa\n• Ngoại khoa\n• Sản phụ khoa\n• Nhi khoa\n' +
      '• Da liễu\n• Tai - Mũi - Họng\n• Mắt\n• Răng Hàm Mặt\n' +
      '• Tim mạch\n• Cơ xương khớp\n\n' +
      'Bạn cần khám chuyên khoa nào ạ?',
    ],
  });

  bot.addIntent('symptom_inquiry', {
    patterns: [
      'triệu chứng', 'bị đau', 'bị sốt', 'bị ho', 'khó thở',
      'đau đầu', 'đau bụng', 'bị ốm', 'không khỏe',
      'nên khám khoa nào', 'bị gì',
    ],
    keywords: ['triệu chứng', 'đau', 'sốt', 'ho', 'ốm'],
    responses: [
      '⚕️ Mình ghi nhận triệu chứng của bạn.\n\n' +
      '⚠️ Lưu ý: Bot chỉ hỗ trợ tham khảo, KHÔNG thay thế khám bác sĩ.\n\n' +
      'Bạn cho mình biết thêm:\n• Triệu chứng cụ thể?\n• Kéo dài bao lâu?\n• Có bệnh nền không?\n\n' +
      'Mình sẽ gợi ý chuyên khoa phù hợp ạ!',
    ],
  });

  bot.addIntent('insurance', {
    patterns: [
      'bảo hiểm y tế', 'BHYT', 'bảo hiểm', 'thanh toán BHYT',
      'có nhận BHYT không', 'bảo lãnh viện phí',
    ],
    keywords: ['bảo hiểm', 'BHYT', 'bảo lãnh'],
    responses: [
      `💳 Thông tin bảo hiểm tại ${name}:\n\n` +
      '• Chấp nhận BHYT nhà nước\n' +
      '• Bảo lãnh viện phí: Bảo Việt, PVI, Manulife, Prudential...\n' +
      '• Mang theo thẻ BHYT + CCCD khi đến khám\n\n' +
      'Bạn sử dụng loại bảo hiểm nào ạ?',
    ],
  });

  bot.addIntent('price_inquiry', {
    patterns: [
      'giá khám', 'chi phí khám', 'phí khám', 'bao nhiêu tiền khám',
      'bảng giá', 'chi phí xét nghiệm', 'viện phí',
    ],
    keywords: ['giá', 'chi phí', 'phí', 'viện phí'],
    responses: [
      `💰 Bảng giá tham khảo:\n\n` +
      '• Khám tổng quát: 200-500k\n• Khám chuyên khoa: 150-400k\n' +
      '• Xét nghiệm máu: 100-300k\n• Siêu âm: 150-350k\n' +
      '• Chụp X-quang: 100-200k\n\n' +
      '(Giá có thể thay đổi tùy dịch vụ cụ thể)',
    ],
  });

  bot.addIntent('working_hours', {
    patterns: [
      'giờ làm việc', 'mấy giờ mở cửa', 'giờ khám', 'thời gian khám',
      'khám ngoài giờ được không', 'cuối tuần có khám không',
    ],
    keywords: ['giờ', 'mở cửa', 'thời gian', 'cuối tuần'],
    responses: config.hoursResponse || [
      `⏰ Giờ làm việc ${name}:\n\n` +
      '• Thứ 2-6: 7:30 - 17:00\n• Thứ 7: 7:30 - 12:00\n' +
      '• Chủ nhật: Nghỉ\n• Cấp cứu: 24/7\n\n' +
      (hotline ? `📞 Hotline: ${hotline}` : ''),
    ],
  });

  bot.addIntent('emergency', {
    patterns: [
      'cấp cứu', 'khẩn cấp', 'emergency', 'nghiêm trọng',
      'nguy hiểm', 'cần cấp cứu ngay',
    ],
    keywords: ['cấp cứu', 'khẩn cấp', 'emergency', 'nguy hiểm'],
    responses: [
      '🚨 TRƯỜNG HỢP CẤP CỨU:\n\n' +
      '⚠️ GỌI NGAY 115 hoặc đến phòng cấp cứu gần nhất!\n\n' +
      (hotline ? `📞 Hotline cấp cứu ${name}: ${hotline}\n\n` : '') +
      'KHÔNG chờ đợi - hãy đến bệnh viện ngay!',
    ],
  });

  bot.addIntent('test_results', {
    patterns: [
      'kết quả xét nghiệm', 'lấy kết quả', 'kết quả khám',
      'bao giờ có kết quả', 'tra kết quả',
    ],
    keywords: ['kết quả', 'xét nghiệm'],
    responses: [
      '📄 Kết quả khám/xét nghiệm:\n\n' +
      '• Xét nghiệm máu: 2-4 giờ\n• Sinh thiết: 3-5 ngày\n' +
      '• Chẩn đoán hình ảnh: Ngay sau khám\n\n' +
      'Tra kết quả online: Mở app → Nhập mã bệnh nhân\n' +
      'Hoặc nhận tại quầy với phiếu hẹn.',
    ],
  });

  bot.addIntent('thanks', {
    patterns: ['cảm ơn', 'thanks', 'tks'],
    responses: [`Không có gì ạ! ${name} chúc bạn sức khỏe! 🏥💪`],
  });

  return bot;
};
