'use strict';

require('dotenv').config();
const { fromTemplate } = require('../../index');

const bot = fromTemplate('banking', {
  name: 'VietBank',
  hotline: '1900-9999',
  debug: true,
});

bot.connect('web', { port: 3000 });
bot.start();

console.log('\n🏦 VietBank Bot đang chạy!');
console.log('📱 Web: http://localhost:3000');
console.log('💬 Thử: "kiểm tra số dư", "chuyển khoản", "lãi suất tiết kiệm"\n');
