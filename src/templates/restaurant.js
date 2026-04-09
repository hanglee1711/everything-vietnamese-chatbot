'use strict';

/**
 * Restaurant / F&B Template
 *
 * Pre-built intents for restaurants, cafes, and food delivery services.
 */

module.exports = function restaurantTemplate(bot, config = {}) {
  const name = config.name || 'Nhà hàng';
  const address = config.address || '';
  const openHours = config.openHours || '10:00 - 22:00';
  const phone = config.phone || '';

  bot.addIntent('greeting', {
    patterns: [
      'xin chào', 'hello', 'hi', 'chào nhà hàng', 'alo',
      'cho mình hỏi', 'có ai không',
    ],
    keywords: ['chào', 'hello', 'hi'],
    responses: [
      `Chào bạn! Chào mừng đến với ${name}! 🍽️ Bạn cần hỗ trợ gì ạ?`,
      `Xin chào! ${name} xin phục vụ bạn. Bạn muốn đặt bàn hay xem thực đơn ạ?`,
    ],
  });

  bot.addIntent('view_menu', {
    patterns: [
      'xem thực đơn', 'menu', 'có món gì', 'thực đơn',
      'danh sách món', 'cho xem menu', 'món ăn', 'đồ uống',
      'có gì ngon', 'giới thiệu món',
    ],
    keywords: ['thực đơn', 'menu', 'món', 'đồ ăn', 'đồ uống'],
    responses: config.menuResponse || [
      `📋 Thực đơn ${name}:\n\n` +
      `🥘 Món chính:\n• Phở bò đặc biệt - 65k\n• Bún chả Hà Nội - 55k\n• Cơm tấm sườn - 50k\n• Bánh mì pate - 30k\n\n` +
      `🥤 Đồ uống:\n• Cà phê sữa đá - 25k\n• Trà đào - 30k\n• Sinh tố - 35k\n\n` +
      `Bạn muốn gọi món nào ạ?`,
    ],
  });

  bot.addIntent('book_table', {
    patterns: [
      'đặt bàn', 'book bàn', 'đặt chỗ', 'giữ bàn',
      'muốn đặt bàn', 'reservation', 'có bàn trống không',
      'đặt bàn cho', 'muốn đặt trước',
    ],
    keywords: ['đặt bàn', 'book', 'đặt chỗ', 'bàn trống'],
    responses: [
      `📝 Để đặt bàn, bạn vui lòng cho ${name} biết:\n\n` +
      `1. Số người\n2. Ngày giờ\n3. Yêu cầu đặc biệt (nếu có)\n4. Tên + SĐT\n\n` +
      `Giờ mở cửa: ${openHours}`,
    ],
  });

  bot.addIntent('order_food', {
    patterns: [
      'gọi món', 'order', 'đặt món', 'cho mình', 'mình lấy',
      'lấy cho mình', 'muốn gọi', 'cho tôi', 'thêm món',
    ],
    keywords: ['gọi', 'order', 'đặt món', 'lấy'],
    responses: [
      'Bạn muốn gọi món gì ạ? Cho mình biết tên món và số lượng nhé! 🍽️',
    ],
  });

  bot.addIntent('delivery', {
    patterns: [
      'giao tận nơi', 'delivery', 'ship đồ ăn', 'giao hàng',
      'có giao không', 'ship về', 'đặt giao', 'giao đồ ăn',
    ],
    keywords: ['giao', 'delivery', 'ship'],
    responses: config.deliveryResponse || [
      `🛵 ${name} có giao hàng trong bán kính 5km!\n\n` +
      `• Phí giao: 15-30k tùy khoảng cách\n• Thời gian: 30-45 phút\n• Đặt qua: GrabFood, ShopeeFood, hoặc gọi trực tiếp\n\n` +
      (phone ? `📞 Hotline: ${phone}` : 'Bạn muốn đặt giao món gì ạ?'),
    ],
  });

  bot.addIntent('open_hours', {
    patterns: [
      'giờ mở cửa', 'mấy giờ mở', 'mấy giờ đóng', 'giờ hoạt động',
      'thời gian mở', 'open time', 'mở cửa lúc mấy giờ',
    ],
    keywords: ['giờ', 'mở cửa', 'đóng cửa', 'hoạt động'],
    responses: [
      `⏰ ${name} mở cửa: ${openHours}\n` +
      (address ? `📍 Địa chỉ: ${address}\n` : '') +
      (phone ? `📞 Hotline: ${phone}` : ''),
    ],
  });

  bot.addIntent('location', {
    patterns: [
      'ở đâu', 'địa chỉ', 'chỉ đường', 'location', 'tìm đường',
      'quán ở đâu', 'nhà hàng ở đâu', 'chỗ nào',
    ],
    keywords: ['địa chỉ', 'ở đâu', 'đường', 'location'],
    responses: [
      `📍 ${name}\n` +
      (address ? `Địa chỉ: ${address}\n` : 'Vui lòng liên hệ để biết địa chỉ.\n') +
      `⏰ Giờ mở cửa: ${openHours}\n` +
      (phone ? `📞 Hotline: ${phone}` : ''),
    ],
  });

  bot.addIntent('special_request', {
    patterns: [
      'dị ứng', 'không ăn được', 'chay', 'vegetarian', 'halal',
      'ăn kiêng', 'diet', 'không cay', 'ít đường', 'không đá',
    ],
    keywords: ['dị ứng', 'chay', 'kiêng', 'không ăn'],
    responses: [
      `Dạ ${name} ghi nhận yêu cầu đặc biệt của bạn! 📝\n\n` +
      `Bạn vui lòng cho biết chi tiết:\n• Dị ứng thành phần nào?\n• Yêu cầu khác?\n\n` +
      `Bếp sẽ chuẩn bị phù hợp cho bạn ạ!`,
    ],
  });

  bot.addIntent('promotion', {
    patterns: [
      'khuyến mãi', 'giảm giá', 'ưu đãi', 'combo', 'deal',
      'có giảm không', 'voucher', 'mã giảm', 'happy hour',
    ],
    keywords: ['khuyến mãi', 'giảm giá', 'ưu đãi', 'combo', 'deal'],
    responses: config.promotions || [
      `🎉 Ưu đãi hôm nay:\n• Combo 2 người: 150k (tiết kiệm 30k)\n• Happy Hour 14h-17h: Giảm 20% đồ uống\n• Buffet cuối tuần: 199k/người`,
    ],
  });

  bot.addIntent('feedback', {
    patterns: [
      'phản hồi', 'đánh giá', 'review', 'góp ý', 'khen',
      'nhận xét', 'feedback', 'ý kiến',
    ],
    keywords: ['phản hồi', 'đánh giá', 'review', 'góp ý'],
    responses: [
      `Cảm ơn bạn đã dành thời gian góp ý! 🙏\n\n` +
      `Bạn vui lòng chia sẻ:\n• Món ăn bạn đã thử?\n• Điểm hài lòng / chưa hài lòng?\n\n` +
      `Mọi ý kiến đều quý giá với ${name}!`,
    ],
  });

  bot.addIntent('thanks', {
    patterns: ['cảm ơn', 'thanks', 'thank you', 'tks'],
    keywords: ['cảm ơn', 'thanks'],
    responses: [
      `Cảm ơn bạn! ${name} chúc bạn ngon miệng! 😊🍽️`,
    ],
  });

  bot.addIntent('goodbye', {
    patterns: ['tạm biệt', 'bye', 'goodbye', 'bai'],
    keywords: ['tạm biệt', 'bye'],
    responses: [`Hẹn gặp lại bạn tại ${name}! 👋🍽️`],
  });

  return bot;
};
