'use strict';

const { EntityExtractor } = require('../src/nlp/entity-extraction');

describe('Entity Extraction', () => {
  let extractor;

  beforeEach(() => {
    extractor = new EntityExtractor();
  });

  describe('phone numbers', () => {
    test('extracts Vietnamese mobile numbers', () => {
      const entities = extractor.extract('SĐT: 0912345678');
      const phones = entities.filter((e) => e.type === 'phone');
      expect(phones.length).toBeGreaterThanOrEqual(1);
    });

    test('extracts +84 format', () => {
      const entities = extractor.extract('Gọi +84912345678');
      const phones = entities.filter((e) => e.type === 'phone');
      expect(phones.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('email', () => {
    test('extracts email addresses', () => {
      const entities = extractor.extract('Email: test@example.com');
      const emails = entities.filter((e) => e.type === 'email');
      expect(emails).toHaveLength(1);
      expect(emails[0].value).toBe('test@example.com');
    });
  });

  describe('money', () => {
    test('extracts VND amounts with k suffix', () => {
      const entities = extractor.extract('Giá 500k');
      const money = entities.filter((e) => e.type === 'money');
      expect(money.length).toBeGreaterThanOrEqual(1);
      expect(money[0].value).toBe(500000);
    });

    test('extracts triệu amounts', () => {
      const entities = extractor.extract('Giá 2 triệu');
      const money = entities.filter((e) => e.type === 'money');
      expect(money.length).toBeGreaterThanOrEqual(1);
      expect(money[0].value).toBe(2000000);
    });

    test('extracts Vietnamese number format', () => {
      const entities = extractor.extract('Tổng 1.500.000');
      const money = entities.filter((e) => e.type === 'money');
      expect(money.length).toBeGreaterThanOrEqual(1);
      expect(money[0].value).toBe(1500000);
    });
  });

  describe('dates', () => {
    test('extracts dd/mm/yyyy', () => {
      const entities = extractor.extract('Ngày giao: 25/12/2024');
      const dates = entities.filter((e) => e.type === 'date');
      expect(dates).toHaveLength(1);
      expect(dates[0].value).toEqual({ day: 25, month: 12, year: 2024 });
    });

    test('extracts Vietnamese date format', () => {
      const entities = extractor.extract('ngày 15 tháng 3 năm 2024');
      const dates = entities.filter((e) => e.type === 'date');
      expect(dates).toHaveLength(1);
      expect(dates[0].value.day).toBe(15);
      expect(dates[0].value.month).toBe(3);
    });
  });

  describe('times', () => {
    test('extracts HH:MM format', () => {
      const entities = extractor.extract('Hẹn lúc 15:30');
      const times = entities.filter((e) => e.type === 'time');
      expect(times).toHaveLength(1);
      expect(times[0].value.hour).toBe(15);
      expect(times[0].value.minute).toBe(30);
    });

    test('extracts Vietnamese time (giờ chiều)', () => {
      const entities = extractor.extract('3 giờ chiều');
      const times = entities.filter((e) => e.type === 'time');
      expect(times.length).toBeGreaterThanOrEqual(1);
      expect(times[0].value.hour).toBe(15);
    });
  });

  describe('locations', () => {
    test('extracts Vietnamese cities', () => {
      const entities = extractor.extract('Giao hàng về Hà Nội');
      const locations = entities.filter((e) => e.type === 'location');
      expect(locations.length).toBeGreaterThanOrEqual(1);
    });

    test('extracts Ho Chi Minh aliases', () => {
      const entities = extractor.extract('Ship về Sài Gòn');
      const locations = entities.filter((e) => e.type === 'location');
      expect(locations.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('custom entities', () => {
    test('extracts custom dictionary entities', () => {
      extractor.addEntity('product', {
        dictionary: ['iPhone 15', 'Samsung Galaxy', 'Xiaomi'],
      });
      const entities = extractor.extract('Tôi muốn mua iPhone 15');
      const products = entities.filter((e) => e.type === 'product');
      expect(products).toHaveLength(1);
    });

    test('extracts custom regex entities', () => {
      extractor.addEntity('order_id', {
        patterns: [/DH\d{6}/g],
      });
      const entities = extractor.extract('Mã đơn DH123456');
      const orders = entities.filter((e) => e.type === 'order_id');
      expect(orders).toHaveLength(1);
      expect(orders[0].value).toBe('DH123456');
    });
  });
});
