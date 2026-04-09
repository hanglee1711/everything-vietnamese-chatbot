'use strict';

/**
 * Everything Vietnamese Chatbot
 * Framework chatbot AI hoàn chỉnh cho thị trường Việt Nam
 *
 * @license MIT
 */

const { VietBot } = require('./core/VietBot');

// NLP
const nlp = require('./nlp');

// Templates
const templates = require('./templates');

// Testing
const testing = require('./testing');

// Analytics
const analytics = require('./analytics');

// Integrations (lazy-loaded by VietBot.connect())
// Available: zalo, facebook, telegram, web

/**
 * Create a new VietBot instance
 * @param {Object} options - Bot configuration
 * @returns {VietBot}
 */
function createBot(options) {
  return new VietBot(options);
}

/**
 * Create a bot from a template
 * @param {string} templateName - Template name
 * @param {Object} config - Template configuration
 * @returns {VietBot}
 */
function fromTemplate(templateName, config = {}) {
  const templateFn = templates[templateName];
  if (!templateFn) {
    throw new Error(
      `Template "${templateName}" not found. Available: ${Object.keys(templates).join(', ')}`
    );
  }

  const bot = new VietBot({
    name: config.name || config.shopName || config.companyName || templateName,
    ...config,
  });

  templateFn(bot, config);
  return bot;
}

module.exports = {
  // Core
  VietBot,
  createBot,
  fromTemplate,

  // NLP
  ...nlp,

  // Templates
  templates,

  // Testing
  ...testing,

  // Analytics
  ...analytics,

  // Version
  version: require('../package.json').version,
};
