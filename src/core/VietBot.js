'use strict';

const EventEmitter = require('events');
const { IntentDetector, normalizeSlang } = require('../nlp/intent-detection');
const { EntityExtractor } = require('../nlp/entity-extraction');
const { SentimentAnalyzer } = require('../nlp/sentiment');

/**
 * VietBot - Vietnamese Chatbot Engine
 *
 * Full-featured chatbot framework optimized for Vietnamese language.
 * Supports multi-channel deployment, NLP pipeline, middleware,
 * conversation context, and plugin system.
 */
class VietBot extends EventEmitter {
  constructor(options = {}) {
    super();

    this.name = options.name || 'VietBot';
    this.language = options.language || 'vi';
    this.debug = options.debug || false;

    // NLP engines
    this.intentDetector = new IntentDetector({
      threshold: options.intentThreshold || 0.4,
      fallbackIntent: options.fallbackIntent || 'unknown',
    });
    this.entityExtractor = new EntityExtractor(options.entities || {});
    this.sentimentAnalyzer = new SentimentAnalyzer(options.sentiment || {});

    // Connectors, middleware, plugins
    this.connectors = new Map();
    this.middleware = [];
    this.plugins = new Map();

    // Conversation context store (userId -> context)
    this.conversations = new Map();
    this.conversationTimeout = options.conversationTimeout || 30 * 60 * 1000; // 30 min

    // Fallback responses
    this.fallbackResponses = options.fallbackResponses || [
      'Xin lỗi, mình chưa hiểu ý bạn. Bạn có thể nói rõ hơn được không ạ?',
      'Mình chưa hiểu lắm. Bạn thử diễn đạt cách khác giúp mình nhé!',
      'Dạ mình chưa nắm được ý bạn. Bạn có thể mô tả chi tiết hơn không ạ?',
    ];

    // Stats
    this.stats = {
      messagesReceived: 0,
      messagesSent: 0,
      intentsMatched: 0,
      intentsFailed: 0,
      startTime: Date.now(),
    };

    this._log(`${this.name} initialized`);
  }

  // ─── Intent Management ──────────────────────────────────

  /**
   * Register a new intent
   * @param {string} name - Intent name
   * @param {Object} config - Intent configuration
   * @param {string[]} config.patterns - Training phrases
   * @param {string[]} [config.responses] - Response templates
   * @param {string[]} [config.keywords] - High-weight keywords
   * @param {Function} [config.handler] - Custom response handler
   * @param {Object} [config.followUp] - Follow-up configuration
   * @returns {VietBot} this (chainable)
   */
  addIntent(name, config) {
    this.intentDetector.addIntent(name, {
      patterns: config.patterns || [],
      keywords: config.keywords || [],
      regexPatterns: config.regexPatterns || [],
      priority: config.priority || 0,
      responses: config.responses || [],
    });

    // Store handler and followUp separately
    if (config.handler || config.followUp) {
      this.intentDetector.intents.get(name).handler = config.handler || null;
      this.intentDetector.intents.get(name).followUp = config.followUp || null;
    }

    this._log(`Intent added: ${name} (${(config.patterns || []).length} patterns)`);
    return this;
  }

  /**
   * Remove an intent
   */
  removeIntent(name) {
    this.intentDetector.removeIntent(name);
    return this;
  }

  // ─── Entity Management ──────────────────────────────────

  /**
   * Register a custom entity type
   */
  addEntity(name, config) {
    this.entityExtractor.addEntity(name, config);
    return this;
  }

  // ─── Middleware ──────────────────────────────────────────

  /**
   * Add middleware function
   * @param {Function} fn - async (message, bot) => void
   */
  use(fn) {
    if (typeof fn !== 'function') throw new Error('Middleware must be a function');
    this.middleware.push(fn);
    return this;
  }

  // ─── Plugin System ──────────────────────────────────────

  /**
   * Register a plugin
   * @param {string} name - Plugin name
   * @param {Object} plugin - Plugin object with install(bot) method
   */
  plugin(name, pluginObj) {
    if (typeof pluginObj.install !== 'function') {
      throw new Error(`Plugin "${name}" must have an install(bot) method`);
    }
    pluginObj.install(this);
    this.plugins.set(name, pluginObj);
    this._log(`Plugin installed: ${name}`);
    return this;
  }

  // ─── Platform Connection ────────────────────────────────

  /**
   * Connect to a messaging platform
   * @param {string} platform - Platform name (zalo, facebook, telegram, web)
   * @param {Object} config - Platform configuration
   */
  connect(platform, config = {}) {
    const loaders = {
      zalo: () => {
        const ZaloConnector = require('../integrations/zalo-oa');
        return new ZaloConnector(config, this);
      },
      facebook: () => {
        const FacebookConnector = require('../integrations/facebook-messenger');
        return new FacebookConnector(config, this);
      },
      telegram: () => {
        const TelegramConnector = require('../integrations/telegram');
        return new TelegramConnector(config, this);
      },
      web: () => {
        const WebConnector = require('../integrations/web-widget');
        return new WebConnector(config, this);
      },
    };

    const loader = loaders[platform];
    if (!loader) {
      throw new Error(`Unknown platform: ${platform}. Available: ${Object.keys(loaders).join(', ')}`);
    }

    const connector = loader();
    this.connectors.set(platform, connector);
    this._log(`Connected to ${platform}`);
    return this;
  }

  // ─── Message Handling ───────────────────────────────────

  /**
   * Handle incoming message through the full NLP pipeline
   * @param {Object} message - Message object
   * @param {string} message.platform - Source platform
   * @param {string} message.userId - User identifier
   * @param {string} message.text - Message text
   * @returns {Object} Response object
   */
  async handleMessage(message) {
    this.stats.messagesReceived++;
    this.emit('message:received', message);

    // Run middleware pipeline
    for (const mw of this.middleware) {
      const result = await mw(message, this);
      // If middleware returns false, stop processing
      if (result === false) return null;
    }

    const text = message.text || '';

    // NLP Pipeline: entities + sentiment + intent
    const entities = this.entityExtractor.extract(text);
    const sentiment = this.sentimentAnalyzer.analyze(text);
    const intentResult = this.intentDetector.detect(text);

    // Build context
    const context = this._getOrCreateContext(message.userId, message.platform);
    context.lastMessage = text;
    context.lastEntities = entities;
    context.lastSentiment = sentiment;
    context.lastIntent = intentResult;
    context.lastActivity = Date.now();
    context.messageCount++;

    // Enrich message object
    message.entities = entities;
    message.sentiment = sentiment;
    message.intent = intentResult;
    message.context = context;

    this.emit('message:processed', message);

    // Generate response
    let response;
    if (intentResult.intent && intentResult.intent !== 'unknown') {
      this.stats.intentsMatched++;
      const intentData = this.intentDetector.intents.get(intentResult.intent);

      // Custom handler takes priority
      if (intentData?.handler) {
        response = await intentData.handler(message, this);
      } else if (intentResult.response) {
        response = intentResult.response;
      } else if (intentData?.responses?.length > 0) {
        response = intentData.responses[Math.floor(Math.random() * intentData.responses.length)];
      } else {
        response = this._getFallback();
      }

      // Follow-up handling
      if (intentData?.followUp) {
        context.awaitingFollowUp = intentData.followUp;
      }
    } else {
      this.stats.intentsFailed++;

      // Check if we're in a follow-up context
      if (context.awaitingFollowUp) {
        const followUp = context.awaitingFollowUp;
        if (followUp.handler) {
          response = await followUp.handler(message, this);
        }
        context.awaitingFollowUp = null;
      } else {
        response = this._getFallback();
      }
    }

    // Send response
    if (response) {
      await this.sendResponse(message.platform, message.userId, response);
    }

    const result = {
      input: text,
      intent: intentResult,
      entities,
      sentiment,
      response,
    };

    this.emit('message:responded', result);
    return result;
  }

  /**
   * Send a response to a user
   */
  async sendResponse(platform, userId, response) {
    this.stats.messagesSent++;

    const connector = this.connectors.get(platform);
    if (connector && connector.send) {
      await connector.send(userId, response);
    }

    this.emit('response', { platform, userId, response });
  }

  // ─── Conversation Context ───────────────────────────────

  _getOrCreateContext(userId, platform) {
    const key = `${platform}:${userId}`;
    if (!this.conversations.has(key)) {
      this.conversations.set(key, {
        userId,
        platform,
        messageCount: 0,
        startedAt: Date.now(),
        lastActivity: Date.now(),
        data: {},
      });
    }

    const ctx = this.conversations.get(key);

    // Reset if timed out
    if (Date.now() - ctx.lastActivity > this.conversationTimeout) {
      ctx.messageCount = 0;
      ctx.data = {};
      ctx.awaitingFollowUp = null;
      ctx.startedAt = Date.now();
    }

    return ctx;
  }

  /**
   * Get conversation context for a user
   */
  getContext(userId, platform) {
    return this.conversations.get(`${platform}:${userId}`) || null;
  }

  /**
   * Clear conversation context
   */
  clearContext(userId, platform) {
    this.conversations.delete(`${platform}:${userId}`);
  }

  // ─── Lifecycle ──────────────────────────────────────────

  /**
   * Start the bot
   */
  start() {
    this._log(`${this.name} is now running!`);
    this._log(`Loaded ${this.intentDetector.intents.size} intents`);
    this._log(`Connected to ${this.connectors.size} platforms`);
    this.emit('start');
    return this;
  }

  /**
   * Stop the bot gracefully
   */
  async stop() {
    this._log(`${this.name} is shutting down...`);
    this.emit('stop');
    for (const [name, connector] of this.connectors) {
      if (connector.stop) await connector.stop();
    }
    this.conversations.clear();
  }

  /**
   * Get bot statistics
   */
  getStats() {
    const uptime = Date.now() - this.stats.startTime;
    return {
      ...this.stats,
      uptime,
      uptimeHuman: this._formatUptime(uptime),
      intentsCount: this.intentDetector.intents.size,
      platformsCount: this.connectors.size,
      activeConversations: this.conversations.size,
      intentAccuracy: this.stats.intentsMatched + this.stats.intentsFailed > 0
        ? Math.round(
            (this.stats.intentsMatched / (this.stats.intentsMatched + this.stats.intentsFailed)) * 100
          )
        : 0,
    };
  }

  // ─── Helpers ────────────────────────────────────────────

  _getFallback() {
    return this.fallbackResponses[Math.floor(Math.random() * this.fallbackResponses.length)];
  }

  _formatUptime(ms) {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    const d = Math.floor(h / 24);
    if (d > 0) return `${d}d ${h % 24}h`;
    if (h > 0) return `${h}h ${m % 60}m`;
    if (m > 0) return `${m}m ${s % 60}s`;
    return `${s}s`;
  }

  _log(...args) {
    if (this.debug) {
      console.log(`[VietBot]`, ...args);
    }
  }
}

module.exports = { VietBot };
