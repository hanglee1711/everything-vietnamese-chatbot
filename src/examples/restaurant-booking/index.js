'use strict';

require('dotenv').config();
const { fromTemplate } = require('../../index');

// Tạo bot nhà hàng từ template
const bot = fromTemplate('restaurant', {
  name: 'Phở Hà Nội',
  address: '123 Nguyễn Huệ, Q.1, TP.HCM',
  openHours: '6:00 - 22:00',
  phone: '028-1234-5678',
  debug: true,
});

// Thêm custom intent cho nhà hàng cụ thể
bot.addIntent('best_seller', {
  patterns: [
    'món nào ngon nhất', 'best seller', 'món bán chạy',
    'gợi ý món', 'nên ăn gì', 'đặc biệt',
  ],
  keywords: ['ngon nhất', 'bán chạy', 'gợi ý', 'đặc biệt'],
  responses: [
    '⭐ Top 3 món bán chạy nhất:\n\n' +
    '1. Phở bò tái nạm đặc biệt - 75k\n' +
    '2. Bún chả Hà Nội - 65k\n' +
    '3. Bún bò Huế - 70k\n\n' +
    'Bạn muốn thử món nào?',
  ],
});

// Middleware: log all messages
bot.use(async (msg) => {
  console.log(`[${msg.platform}] ${msg.userName || 'User'}: ${msg.text}`);
});

// Kết nối Web Widget cho test local
bot.connect('web', { port: 3000 });

// Kết nối Zalo (nếu có config)
if (process.env.ZALO_OA_ID) {
  bot.connect('zalo', {
    oaId: process.env.ZALO_OA_ID,
    accessToken: process.env.ZALO_ACCESS_TOKEN,
    port: 3001,
  });
}

bot.start();

console.log('\n🍜 Phở Hà Nội Bot đang chạy!');
console.log('📱 Web: http://localhost:3000');
console.log('💬 Thử: "xem menu", "đặt bàn cho 4 người", "có giao hàng không"\n');
