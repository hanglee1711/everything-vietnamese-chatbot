/**
 * Example: Chatbot cho Shopee Seller
 * Bot hỗ trợ bán hàng trên Shopee
 */

require('dotenv').config();
const { VietBot } = require('../core/VietBot');

// Khởi tạo bot
const bot = new VietBot({
  name: 'Shopee Helper Bot',
  language: 'vi',
  nlp: 'underthesea'
});

// ===== INTENTS =====

// Chào hỏi
bot.addIntent('greeting', {
  patterns: [
    'xin chào', 'hello', 'hi', 'chào shop', 'alo', 'chào bạn',
    'shop ơi', 'có ai không', 'mình muốn hỏi'
  ],
  responses: [
    'Chào bạn! 👋 Shop có thể giúp gì cho bạn ạ?',
    'Xin chào! Rất vui được hỗ trợ bạn 😊',
    'Hi bạn! Bạn cần tư vấn sản phẩm nào ạ?'
  ]
});

// Hỏi giá
bot.addIntent('price_inquiry', {
  patterns: [
    'giá bao nhiêu', 'bao nhiêu tiền', 'giá sản phẩm', 'giá sp',
    'cái này bao nhiêu', 'cho mình hỏi giá', 'báo giá', 'giá thế nào'
  ],
  responses: [
    'Bạn muốn hỏi giá sản phẩm nào ạ? Gửi tên hoặc hình ảnh để shop báo giá nha!',
    'Dạ bạn cho shop biết tên sản phẩm bạn quan tâm nhé ạ!'
  ]
});

// Hỏi về ship
bot.addIntent('shipping_inquiry', {
  patterns: [
    'phí ship', 'ship bao nhiêu', 'giao hàng', 'mấy ngày nhận',
    'bao lâu nhận được', 'freeship không', 'miễn phí ship'
  ],
  responses: [
    '🚚 Phí ship tùy theo khu vực:\n- Nội thành HCM/HN: 15-25k\n- Tỉnh khác: 25-40k\n- Freeship cho đơn từ 300k!\n\nThời gian giao: 2-4 ngày ạ!'
  ]
});

// Đổi trả
bot.addIntent('return_policy', {
  patterns: [
    'đổi trả', 'hoàn tiền', 'trả hàng', 'bảo hành',
    'sản phẩm lỗi', 'không vừa', 'muốn đổi'
  ],
  responses: [
    '📦 Chính sách đổi trả của shop:\n- Đổi size miễn phí trong 7 ngày\n- Hoàn tiền 100% nếu sản phẩm lỗi\n- Bảo hành 30 ngày\n\nBạn cần đổi sản phẩm nào ạ?'
  ]
});

// Thanh toán
bot.addIntent('payment_inquiry', {
  patterns: [
    'thanh toán', 'trả tiền', 'chuyển khoản', 'ck', 'cod',
    'thanh toán khi nhận hàng', 'số tài khoản'
  ],
  responses: [
    '💳 Hình thức thanh toán:\n1. COD - Thanh toán khi nhận hàng\n2. Chuyển khoản trước\n3. Ví Shopee/MoMo/ZaloPay\n\nBạn muốn thanh toán bằng hình thức nào ạ?'
  ]
});

// Tồn kho
bot.addIntent('stock_inquiry', {
  patterns: [
    'còn hàng không', 'còn size', 'hết hàng chưa',
    'có sẵn không', 'còn màu', 'check hàng'
  ],
  responses: [
    'Bạn cho shop biết tên sản phẩm và size/màu cần check nhé! Shop sẽ kiểm tra kho ngay ạ 📦'
  ]
});

// Đặt hàng
bot.addIntent('order', {
  patterns: [
    'đặt hàng', 'mua', 'order', 'lấy cái này', 'chốt đơn',
    'mình lấy', 'cho mình đặt'
  ],
  responses: [
    '🛒 Để đặt hàng, bạn vui lòng cung cấp:\n1. Tên sản phẩm\n2. Size/Màu\n3. Số lượng\n4. Địa chỉ nhận hàng\n5. SĐT liên hệ\n\nShop sẽ xác nhận đơn ngay ạ!'
  ]
});

// Khuyến mãi
bot.addIntent('promotion', {
  patterns: [
    'khuyến mãi', 'giảm giá', 'sale', 'voucher', 'mã giảm',
    'ưu đãi', 'có giảm không'
  ],
  responses: [
    '🎉 Ưu đãi hiện tại:\n- Giảm 10% cho khách mới\n- Freeship đơn từ 300k\n- Tặng quà đơn từ 500k\n\nĐừng quên lưu mã: NEWCUSTOMER10 nhé!'
  ]
});

// Cảm ơn
bot.addIntent('thanks', {
  patterns: [
    'cảm ơn', 'thanks', 'thank you', 'cám ơn shop', 'ok cảm ơn'
  ],
  responses: [
    'Không có gì ạ! 🙏 Cảm ơn bạn đã quan tâm đến shop!',
    'Shop cảm ơn bạn! Chúc bạn mua sắm vui vẻ nha! 😊'
  ]
});

// Tạm biệt
bot.addIntent('goodbye', {
  patterns: [
    'tạm biệt', 'bye', 'goodbye', 'hẹn gặp lại', 'thôi nhé'
  ],
  responses: [
    'Tạm biệt bạn! Hẹn gặp lại nha! 👋',
    'Bye bạn! Có gì inbox shop nhé! 💕'
  ]
});

// ===== KẾT NỐI =====

// Kết nối Zalo OA
if (process.env.ZALO_OA_ID && process.env.ZALO_ACCESS_TOKEN) {
  bot.connect('zalo', {
    oaId: process.env.ZALO_OA_ID,
    accessToken: process.env.ZALO_ACCESS_TOKEN,
    port: 3001
  });
}

// Kết nối Web Widget (cho test local)
bot.connect('web', {
  port: 3000
});

// ===== MIDDLEWARE =====

// Log tất cả messages
bot.use(async (message, bot) => {
  console.log(`[${message.platform}] ${message.userName}: ${message.text}`);
});

// ===== START BOT =====

bot.start();

// Event handlers
bot.on('follow', ({ platform, userId }) => {
  console.log(`🎉 New follower on ${platform}: ${userId}`);
});

bot.on('response', ({ platform, userId, response }) => {
  console.log(`[${platform}] Bot -> ${userId}: ${response.substring(0, 50)}...`);
});

console.log('\n📝 Hướng dẫn test:');
console.log('1. Mở http://localhost:3000 để test Web Widget');
console.log('2. Cấu hình Zalo webhook URL: http://your-domain:3001/webhook/zalo');
console.log('\nBot đã sẵn sàng! 🚀\n');
