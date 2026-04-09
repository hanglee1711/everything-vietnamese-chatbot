'use strict';

require('dotenv').config();
const { fromTemplate, Analytics, Dashboard } = require('../../index');

// Tạo bot CSKH từ template
const bot = fromTemplate('customerSupport', {
  name: 'TechCorp',
  companyName: 'TechCorp',
  supportHours: '8:00 - 22:00 (T2 - CN)',
  hotline: '1900-1234',
  email: 'support@techcorp.vn',
  debug: true,
});

// Analytics
const analytics = new Analytics(bot);
const dashboard = new Dashboard(analytics, { port: 8080 });

// Middleware: auto-detect urgency
bot.use(async (msg, botInstance) => {
  const urgentKeywords = ['gấp', 'khẩn', 'ngay', 'cấp', 'lỗi nghiêm trọng'];
  const isUrgent = urgentKeywords.some((kw) => msg.text?.toLowerCase().includes(kw));

  if (isUrgent) {
    msg.priority = 'urgent';
    botInstance.emit('urgent', msg);
  }
});

// Kết nối platforms
bot.connect('web', { port: 3000 });

if (process.env.TELEGRAM_BOT_TOKEN) {
  bot.connect('telegram', {
    botToken: process.env.TELEGRAM_BOT_TOKEN,
    mode: 'polling',
  });
}

bot.start();
dashboard.start();

console.log('\n🎧 TechCorp Support Bot đang chạy!');
console.log('📱 Web: http://localhost:3000');
console.log('📊 Dashboard: http://localhost:8080');
console.log('💬 Thử: "kiểm tra đơn hàng", "mình muốn khiếu nại", "quên mật khẩu"\n');
