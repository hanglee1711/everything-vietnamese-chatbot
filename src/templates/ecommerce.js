'use strict';

/**
 * E-commerce Template
 *
 * Pre-built intents for online shops: Shopee, Lazada, Tiki sellers.
 * Covers pricing, shipping, returns, payment, stock, orders, promotions.
 */

module.exports = function ecommerceTemplate(bot, config = {}) {
  const shopName = config.shopName || 'Shop';
  const shipping = config.shipping || {
    innerCity: '15-25k',
    province: '25-40k',
    freeShipMin: '300k',
    deliveryDays: '2-4 ngày',
  };
  const returnPolicy = config.returnPolicy || {
    days: 7,
    warranty: 30,
  };
  const paymentMethods = config.paymentMethods || ['COD', 'Chuyển khoản', 'Ví MoMo', 'ZaloPay'];

  // Greeting
  bot.addIntent('greeting', {
    patterns: [
      'xin chào', 'hello', 'hi', 'chào shop', 'alo', 'chào bạn',
      'shop ơi', 'có ai không', 'mình muốn hỏi', 'hi shop',
      'hey', 'chào', 'good morning', 'chào buổi sáng',
    ],
    keywords: ['chào', 'hello', 'hi', 'alo'],
    responses: [
      `Chào bạn! ${shopName} có thể giúp gì cho bạn ạ?`,
      `Xin chào! Rất vui được hỗ trợ bạn. Bạn cần tư vấn gì ạ?`,
      `Hi bạn! Bạn đang quan tâm đến sản phẩm nào ạ?`,
    ],
  });

  // Price inquiry
  bot.addIntent('price_inquiry', {
    patterns: [
      'giá bao nhiêu', 'bao nhiêu tiền', 'giá sản phẩm', 'giá sp',
      'cái này bao nhiêu', 'cho mình hỏi giá', 'báo giá', 'giá thế nào',
      'ib giá', 'inbox giá', 'cho hỏi giá', 'giá sao shop',
      'sp này bn tiền', 'giá sp ntn', 'cái này nhiu tiền',
    ],
    keywords: ['giá', 'bao nhiêu', 'tiền', 'báo giá'],
    responses: [
      'Bạn muốn hỏi giá sản phẩm nào ạ? Gửi tên hoặc hình để shop báo giá nha!',
      'Dạ bạn cho shop biết tên sản phẩm bạn quan tâm nhé!',
    ],
  });

  // Shipping
  bot.addIntent('shipping_inquiry', {
    patterns: [
      'phí ship', 'ship bao nhiêu', 'giao hàng', 'mấy ngày nhận',
      'bao lâu nhận được', 'freeship không', 'miễn phí ship',
      'phí vận chuyển', 'ship về tỉnh', 'giao hàng ntn',
      'có giao tận nơi không', 'ship cod không',
    ],
    keywords: ['ship', 'giao hàng', 'vận chuyển', 'freeship'],
    responses: [
      `🚚 Phí ship ${shopName}:\n` +
      `• Nội thành: ${shipping.innerCity}\n` +
      `• Tỉnh khác: ${shipping.province}\n` +
      `• Freeship cho đơn từ ${shipping.freeShipMin}!\n` +
      `• Thời gian giao: ${shipping.deliveryDays}\n\n` +
      `Bạn ở khu vực nào ạ?`,
    ],
  });

  // Return policy
  bot.addIntent('return_policy', {
    patterns: [
      'đổi trả', 'hoàn tiền', 'trả hàng', 'bảo hành',
      'sản phẩm lỗi', 'không vừa', 'muốn đổi', 'hàng bị lỗi',
      'chính sách đổi trả', 'trả hàng được không', 'đổi size',
    ],
    keywords: ['đổi', 'trả', 'hoàn', 'bảo hành', 'lỗi'],
    responses: [
      `📦 Chính sách đổi trả ${shopName}:\n` +
      `• Đổi size miễn phí trong ${returnPolicy.days} ngày\n` +
      `• Hoàn tiền 100% nếu sản phẩm lỗi\n` +
      `• Bảo hành ${returnPolicy.warranty} ngày\n\n` +
      `Bạn cần hỗ trợ đổi trả sản phẩm nào ạ?`,
    ],
  });

  // Payment
  bot.addIntent('payment_inquiry', {
    patterns: [
      'thanh toán', 'trả tiền', 'chuyển khoản', 'ck', 'cod',
      'thanh toán khi nhận hàng', 'số tài khoản', 'stk',
      'thanh toán ntn', 'cho e stk', 'ck hay cod',
      'momo', 'zalopay', 'ví điện tử',
    ],
    keywords: ['thanh toán', 'chuyển khoản', 'cod', 'trả tiền'],
    responses: [
      `💳 Hình thức thanh toán:\n` +
      paymentMethods.map((m, i) => `${i + 1}. ${m}`).join('\n') +
      `\n\nBạn muốn thanh toán bằng hình thức nào ạ?`,
    ],
  });

  // Stock check
  bot.addIntent('stock_inquiry', {
    patterns: [
      'còn hàng không', 'còn size', 'hết hàng chưa',
      'có sẵn không', 'còn màu', 'check hàng', 'kiểm tra hàng',
      'sp này còn không', 'có hàng không shop',
    ],
    keywords: ['còn', 'hết', 'sẵn', 'tồn kho', 'check'],
    responses: [
      'Bạn cho shop biết tên SP + size/màu cần check nhé! Shop kiểm tra kho ngay ạ 📦',
    ],
  });

  // Order
  bot.addIntent('order', {
    patterns: [
      'đặt hàng', 'mua', 'order', 'lấy cái này', 'chốt đơn',
      'mình lấy', 'cho mình đặt', 'muốn mua', 'đặt mua',
      'em muốn đặt', 'book hàng', 'đặt cho mình',
    ],
    keywords: ['đặt', 'mua', 'order', 'chốt', 'lấy'],
    responses: [
      '🛒 Để đặt hàng, bạn vui lòng cung cấp:\n' +
      '1. Tên sản phẩm\n2. Size/Màu\n3. Số lượng\n' +
      '4. Địa chỉ nhận hàng\n5. SĐT liên hệ\n\n' +
      'Shop sẽ xác nhận đơn ngay ạ!',
    ],
  });

  // Promotion
  bot.addIntent('promotion', {
    patterns: [
      'khuyến mãi', 'giảm giá', 'sale', 'voucher', 'mã giảm',
      'ưu đãi', 'có giảm không', 'khuyến mại', 'km', 'promo',
      'có mã giảm không', 'deal', 'flash sale',
    ],
    keywords: ['khuyến mãi', 'giảm giá', 'sale', 'voucher', 'ưu đãi'],
    responses: config.promotions || [
      '🎉 Ưu đãi hiện tại:\n• Giảm 10% cho khách mới\n• Freeship đơn từ 300k\n• Tặng quà đơn từ 500k',
    ],
  });

  // Product info
  bot.addIntent('product_info', {
    patterns: [
      'thông tin sản phẩm', 'mô tả', 'chất liệu', 'size chart',
      'bảng size', 'thông số', 'sp này ntn', 'review sản phẩm',
      'chất vải', 'có mấy màu', 'cho xem hình',
    ],
    keywords: ['thông tin', 'mô tả', 'chất liệu', 'size', 'thông số'],
    responses: [
      'Bạn muốn xem thông tin sản phẩm nào ạ? Gửi tên SP hoặc hình cho shop nhé!',
    ],
  });

  // Complaint
  bot.addIntent('complaint', {
    patterns: [
      'khiếu nại', 'phàn nàn', 'không hài lòng', 'tệ quá',
      'kém chất lượng', 'giao sai hàng', 'hàng lỗi', 'thất vọng',
      'muốn report', 'gặp quản lý',
    ],
    keywords: ['khiếu nại', 'phàn nàn', 'tệ', 'lỗi', 'sai'],
    responses: [
      `Shop xin lỗi bạn vì trải nghiệm không tốt! 🙏\n\n` +
      `Bạn vui lòng cung cấp:\n1. Mã đơn hàng\n2. Mô tả vấn đề\n3. Hình ảnh (nếu có)\n\n` +
      `${shopName} sẽ xử lý trong 24h ạ!`,
    ],
  });

  // Thanks
  bot.addIntent('thanks', {
    patterns: [
      'cảm ơn', 'thanks', 'thank you', 'cám ơn', 'ok cảm ơn',
      'tks', 'thankiu', 'cảm ơn shop', 'thank',
    ],
    keywords: ['cảm ơn', 'thanks'],
    responses: [
      'Không có gì ạ! Cảm ơn bạn đã quan tâm! 🙏',
      'Shop cảm ơn bạn! Chúc bạn mua sắm vui vẻ! 😊',
    ],
  });

  // Goodbye
  bot.addIntent('goodbye', {
    patterns: [
      'tạm biệt', 'bye', 'goodbye', 'hẹn gặp lại', 'thôi nhé', 'bye bye',
    ],
    keywords: ['tạm biệt', 'bye'],
    responses: [
      'Tạm biệt bạn! Hẹn gặp lại nha! 👋',
      'Bye bạn! Có gì inbox shop nhé! 💕',
    ],
  });

  return bot;
};
