'use strict';

const { VietBot, createBot, fromTemplate } = require('../src');

describe('VietBot', () => {
  let bot;

  beforeEach(() => {
    bot = new VietBot({ name: 'TestBot', debug: false });
  });

  describe('constructor', () => {
    test('creates bot with default options', () => {
      expect(bot.name).toBe('TestBot');
      expect(bot.language).toBe('vi');
    });
  });

  describe('addIntent()', () => {
    test('adds intent and returns this for chaining', () => {
      const result = bot.addIntent('greeting', {
        patterns: ['xin chào'],
        responses: ['Chào bạn!'],
      });
      expect(result).toBe(bot);
    });
  });

  describe('handleMessage()', () => {
    beforeEach(() => {
      bot.addIntent('greeting', {
        patterns: ['xin chào', 'hello', 'hi'],
        responses: ['Chào bạn!'],
      });
    });

    test('handles text message and returns response', async () => {
      const result = await bot.handleMessage({
        platform: 'web',
        userId: 'user1',
        text: 'xin chào',
      });

      expect(result).toBeDefined();
      expect(result.intent).toBeDefined();
      expect(result.response).toBeTruthy();
    });

    test('returns fallback for unknown intent', async () => {
      const result = await bot.handleMessage({
        platform: 'web',
        userId: 'user1',
        text: 'asjdfhaksdjfh',
      });

      expect(result).toBeDefined();
      expect(result.response).toBeTruthy();
    });

    test('extracts entities from message', async () => {
      const result = await bot.handleMessage({
        platform: 'web',
        userId: 'user1',
        text: 'Giao về Hà Nội ngày 25/12/2024',
      });

      expect(result.entities).toBeDefined();
      expect(result.entities.length).toBeGreaterThan(0);
    });

    test('analyzes sentiment', async () => {
      const result = await bot.handleMessage({
        platform: 'web',
        userId: 'user1',
        text: 'Sản phẩm tuyệt vời!',
      });

      expect(result.sentiment).toBeDefined();
      expect(result.sentiment.sentiment).toBe('positive');
    });
  });

  describe('middleware', () => {
    test('runs middleware on message', async () => {
      let middlewareRan = false;
      bot.use(async (msg) => {
        middlewareRan = true;
      });

      await bot.handleMessage({
        platform: 'web',
        userId: 'user1',
        text: 'test',
      });

      expect(middlewareRan).toBe(true);
    });

    test('stops processing when middleware returns false', async () => {
      bot.use(async () => false);

      const result = await bot.handleMessage({
        platform: 'web',
        userId: 'user1',
        text: 'test',
      });

      expect(result).toBeNull();
    });
  });

  describe('getStats()', () => {
    test('returns stats object', () => {
      const stats = bot.getStats();
      expect(stats.messagesReceived).toBe(0);
      expect(stats.uptime).toBeGreaterThanOrEqual(0);
      expect(stats.intentsCount).toBeDefined();
    });
  });

  describe('plugin system', () => {
    test('installs plugin', () => {
      let installed = false;
      bot.plugin('test-plugin', {
        install(b) { installed = true; },
      });
      expect(installed).toBe(true);
    });

    test('rejects plugin without install method', () => {
      expect(() => bot.plugin('bad', {})).toThrow();
    });
  });

  describe('conversation context', () => {
    test('tracks conversation context', async () => {
      bot.addIntent('greeting', { patterns: ['hello'], responses: ['hi'] });

      await bot.handleMessage({ platform: 'web', userId: 'u1', text: 'hello' });
      const ctx = bot.getContext('u1', 'web');

      expect(ctx).toBeDefined();
      expect(ctx.messageCount).toBe(1);
    });

    test('clears context', async () => {
      bot.addIntent('greeting', { patterns: ['hello'], responses: ['hi'] });
      await bot.handleMessage({ platform: 'web', userId: 'u1', text: 'hello' });
      bot.clearContext('u1', 'web');

      expect(bot.getContext('u1', 'web')).toBeNull();
    });
  });
});

describe('createBot()', () => {
  test('creates VietBot instance', () => {
    const bot = createBot({ name: 'Test' });
    expect(bot).toBeInstanceOf(VietBot);
  });
});

describe('fromTemplate()', () => {
  test('creates bot from ecommerce template', () => {
    const bot = fromTemplate('ecommerce', { shopName: 'TestShop' });
    expect(bot).toBeInstanceOf(VietBot);
    expect(bot.intentDetector.intents.size).toBeGreaterThan(5);
  });

  test('creates bot from restaurant template', () => {
    const bot = fromTemplate('restaurant', { name: 'TestRestaurant' });
    expect(bot).toBeInstanceOf(VietBot);
  });

  test('throws for unknown template', () => {
    expect(() => fromTemplate('nonexistent')).toThrow();
  });
});
