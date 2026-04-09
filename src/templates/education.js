'use strict';

/**
 * Education Template
 *
 * Pre-built intents for schools, universities, and education platforms.
 */

module.exports = function educationTemplate(bot, config = {}) {
  const name = config.name || 'Trường';

  bot.addIntent('greeting', {
    patterns: ['xin chào', 'hello', 'hi', 'chào', 'alo'],
    keywords: ['chào', 'hello'],
    responses: [
      `Xin chào! Chào mừng đến với ${name}! 🎓\nBạn cần tư vấn thông tin gì ạ?`,
    ],
  });

  bot.addIntent('admission', {
    patterns: [
      'tuyển sinh', 'nhập học', 'đăng ký học', 'xét tuyển',
      'hồ sơ nhập học', 'điều kiện tuyển sinh', 'nộp hồ sơ',
    ],
    keywords: ['tuyển sinh', 'nhập học', 'xét tuyển', 'hồ sơ'],
    responses: [
      `📋 Thông tin tuyển sinh ${name}:\n\n` +
      '• Nộp hồ sơ online trên website\n' +
      '• Hoặc nộp trực tiếp tại phòng tuyển sinh\n\n' +
      'Hồ sơ gồm:\n1. Đơn đăng ký\n2. Bản sao CCCD\n' +
      '3. Bảng điểm / Bằng tốt nghiệp\n4. Ảnh 3x4\n\n' +
      'Bạn quan tâm ngành/chương trình nào ạ?',
    ],
  });

  bot.addIntent('tuition', {
    patterns: [
      'học phí', 'bao nhiêu tiền', 'chi phí học', 'phí',
      'đóng học phí', 'miễn giảm', 'học bổng',
    ],
    keywords: ['học phí', 'chi phí', 'học bổng', 'miễn giảm'],
    responses: config.tuitionResponse || [
      '💰 Thông tin học phí:\n\n' +
      '• Học phí tùy theo ngành/chương trình\n' +
      '• Có chính sách miễn giảm cho đối tượng ưu tiên\n' +
      '• Học bổng: Học bổng học tập, khuyến khích, tài năng\n\n' +
      'Bạn muốn hỏi học phí ngành nào ạ?',
    ],
  });

  bot.addIntent('schedule', {
    patterns: [
      'lịch học', 'thời khóa biểu', 'tkb', 'lịch thi',
      'khi nào bắt đầu', 'khai giảng', 'thời gian học',
    ],
    keywords: ['lịch', 'thời khóa biểu', 'thi', 'khai giảng'],
    responses: [
      '📅 Tra cứu lịch học:\n\n' +
      '• Đăng nhập hệ thống sinh viên\n• Chọn "Thời khóa biểu"\n\n' +
      'Bạn cần xem lịch học kỳ nào ạ?',
    ],
  });

  bot.addIntent('program_info', {
    patterns: [
      'ngành học', 'chương trình', 'có ngành nào', 'chuyên ngành',
      'đào tạo', 'khoa', 'major', 'giới thiệu ngành',
    ],
    keywords: ['ngành', 'chương trình', 'đào tạo', 'khoa'],
    responses: config.programResponse || [
      `🎓 Các ngành đào tạo tại ${name}:\n\n` +
      '• Công nghệ thông tin\n• Kinh tế\n• Quản trị kinh doanh\n' +
      '• Ngôn ngữ Anh\n• Kỹ thuật\n• Y Dược\n\n' +
      'Bạn quan tâm ngành nào? Mình sẽ tư vấn chi tiết ạ!',
    ],
  });

  bot.addIntent('score_inquiry', {
    patterns: [
      'xem điểm', 'tra điểm', 'kết quả học tập', 'điểm thi',
      'bảng điểm', 'GPA', 'điểm trung bình',
    ],
    keywords: ['điểm', 'kết quả', 'GPA', 'bảng điểm'],
    responses: [
      '📊 Tra cứu điểm:\n\n' +
      '1. Đăng nhập cổng sinh viên\n2. Chọn "Kết quả học tập"\n' +
      '3. Xem theo học kỳ hoặc tổng hợp\n\n' +
      'Nếu có thắc mắc về điểm, liên hệ phòng đào tạo nhé!',
    ],
  });

  bot.addIntent('certificate', {
    patterns: [
      'xin giấy xác nhận', 'bảng điểm chính thức', 'giấy chứng nhận',
      'xác nhận sinh viên', 'bằng tốt nghiệp', 'văn bằng',
    ],
    keywords: ['giấy', 'xác nhận', 'chứng nhận', 'bằng', 'văn bằng'],
    responses: [
      '📄 Cấp giấy tờ:\n\n' +
      '• Giấy xác nhận SV: 1-2 ngày\n• Bảng điểm: 3-5 ngày\n' +
      '• Bằng tốt nghiệp: Theo lịch cấp\n\n' +
      'Nộp đơn tại phòng đào tạo hoặc online trên cổng SV.',
    ],
  });

  bot.addIntent('thanks', {
    patterns: ['cảm ơn', 'thanks', 'tks'],
    responses: [`Không có gì! Chúc bạn học tập tốt! 🎓📚`],
  });

  return bot;
};
