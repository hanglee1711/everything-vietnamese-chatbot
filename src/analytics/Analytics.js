'use strict';

const EventEmitter = require('events');

/**
 * Analytics Engine
 *
 * Tracks chatbot metrics: conversations, intents, response times,
 * user satisfaction, and sentiment distribution.
 */
class Analytics extends EventEmitter {
  constructor(bot, options = {}) {
    super();

    this.bot = bot;
    this.retentionHours = options.retentionHours || 24 * 7; // 7 days default
    this.metrics = {
      conversations: [],
      intents: new Map(),
      responseTimeMs: [],
      sentimentScores: [],
      platforms: new Map(),
      hourly: new Map(),
      daily: new Map(),
      users: new Set(),
    };

    this._attachListeners();
  }

  _attachListeners() {
    if (!this.bot) return;

    this.bot.on('message:received', (msg) => {
      const now = Date.now();
      this.metrics.conversations.push({ timestamp: now, userId: msg.userId, platform: msg.platform });
      this.metrics.users.add(msg.userId);

      // Platform stats
      const plat = this.metrics.platforms.get(msg.platform) || { count: 0 };
      plat.count++;
      this.metrics.platforms.set(msg.platform, plat);

      // Hourly stats
      const hourKey = new Date(now).toISOString().slice(0, 13);
      this.metrics.hourly.set(hourKey, (this.metrics.hourly.get(hourKey) || 0) + 1);

      // Daily stats
      const dayKey = new Date(now).toISOString().slice(0, 10);
      this.metrics.daily.set(dayKey, (this.metrics.daily.get(dayKey) || 0) + 1);
    });

    this.bot.on('message:responded', (result) => {
      // Track intent
      if (result.intent?.intent) {
        const name = result.intent.intent;
        const count = this.metrics.intents.get(name) || 0;
        this.metrics.intents.set(name, count + 1);
      }

      // Track sentiment
      if (result.sentiment?.score !== undefined) {
        this.metrics.sentimentScores.push(result.sentiment.score);
      }
    });
  }

  /**
   * Get current metrics snapshot
   * @param {string} [period='today'] - 'today', 'week', 'all'
   */
  getMetrics(period = 'all') {
    const now = Date.now();
    let since = 0;

    switch (period) {
      case 'today': since = now - 24 * 60 * 60 * 1000; break;
      case 'week': since = now - 7 * 24 * 60 * 60 * 1000; break;
      case 'month': since = now - 30 * 24 * 60 * 60 * 1000; break;
      default: since = 0;
    }

    const convos = this.metrics.conversations.filter((c) => c.timestamp >= since);
    const sentiments = this.metrics.sentimentScores;

    // Top intents
    const topIntents = [...this.metrics.intents.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    // Platform breakdown
    const platforms = {};
    for (const [name, data] of this.metrics.platforms) {
      platforms[name] = data.count;
    }

    // Sentiment breakdown
    const positive = sentiments.filter((s) => s >= 0.2).length;
    const neutral = sentiments.filter((s) => s > -0.2 && s < 0.2).length;
    const negative = sentiments.filter((s) => s <= -0.2).length;
    const total = sentiments.length || 1;

    // Average response time
    const avgResponseTime = this.metrics.responseTimeMs.length > 0
      ? Math.round(this.metrics.responseTimeMs.reduce((a, b) => a + b, 0) / this.metrics.responseTimeMs.length)
      : 0;

    return {
      period,
      totalConversations: convos.length,
      uniqueUsers: this.metrics.users.size,
      avgResponseTimeMs: avgResponseTime,
      topIntents,
      platforms,
      sentimentBreakdown: {
        positive: Math.round((positive / total) * 100),
        neutral: Math.round((neutral / total) * 100),
        negative: Math.round((negative / total) * 100),
      },
      avgSentiment: sentiments.length > 0
        ? Math.round((sentiments.reduce((a, b) => a + b, 0) / sentiments.length) * 100) / 100
        : 0,
      botStats: this.bot?.getStats() || {},
    };
  }

  /**
   * Get hourly message counts
   */
  getHourlyStats() {
    return Object.fromEntries(this.metrics.hourly);
  }

  /**
   * Get daily message counts
   */
  getDailyStats() {
    return Object.fromEntries(this.metrics.daily);
  }

  /**
   * Export metrics as JSON
   */
  exportJSON() {
    return JSON.stringify(this.getMetrics('all'), null, 2);
  }

  /**
   * Reset all metrics
   */
  reset() {
    this.metrics.conversations = [];
    this.metrics.intents.clear();
    this.metrics.responseTimeMs = [];
    this.metrics.sentimentScores = [];
    this.metrics.platforms.clear();
    this.metrics.hourly.clear();
    this.metrics.daily.clear();
    this.metrics.users.clear();
  }
}

module.exports = { Analytics };
