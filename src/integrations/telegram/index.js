'use strict';

const axios = require('axios');
const express = require('express');

/**
 * Telegram Bot Connector
 * Tích hợp chatbot với Telegram Bot API
 *
 * Supports both webhook and polling modes.
 */
class TelegramConnector {
  constructor(config, bot) {
    this.botToken = config.botToken;
    this.webhookPath = config.webhookPath || '/webhook/telegram';
    this.port = config.port || 3003;
    this.mode = config.mode || 'webhook'; // 'webhook' or 'polling'
    this.pollingInterval = config.pollingInterval || 1000;

    this.bot = bot;
    this.baseUrl = `https://api.telegram.org/bot${this.botToken}`;
    this._offset = 0;
    this._polling = false;

    if (this.mode === 'webhook') {
      this._setupWebhook();
    } else {
      this._startPolling();
    }
  }

  _setupWebhook() {
    const app = express();
    app.use(express.json());

    app.post(this.webhookPath, async (req, res) => {
      res.sendStatus(200);
      try {
        await this._handleUpdate(req.body);
      } catch (error) {
        console.error('Telegram webhook error:', error.message);
      }
    });

    app.get('/health', (req, res) => {
      res.json({ status: 'ok', platform: 'telegram' });
    });

    app.listen(this.port, () => {
      console.log(`🤖 Telegram webhook listening on port ${this.port}`);
    });
  }

  async _startPolling() {
    this._polling = true;
    console.log('🤖 Telegram polling started');

    while (this._polling) {
      try {
        const { data } = await axios.get(`${this.baseUrl}/getUpdates`, {
          params: { offset: this._offset, timeout: 30 },
          timeout: 35000,
        });

        if (data.ok && data.result.length > 0) {
          for (const update of data.result) {
            this._offset = update.update_id + 1;
            await this._handleUpdate(update);
          }
        }
      } catch (error) {
        if (error.code !== 'ECONNABORTED') {
          console.error('Telegram polling error:', error.message);
        }
      }

      await new Promise((r) => setTimeout(r, this.pollingInterval));
    }
  }

  async _handleUpdate(update) {
    if (update.message) {
      await this._handleMessage(update.message);
    } else if (update.callback_query) {
      await this._handleCallbackQuery(update.callback_query);
    } else if (update.edited_message) {
      // Optionally handle edited messages
      this.bot.emit('message:edited', {
        platform: 'telegram',
        raw: update.edited_message,
      });
    }
  }

  async _handleMessage(msg) {
    const chatId = msg.chat.id;

    // Typing indicator
    await this._sendChatAction(chatId, 'typing');

    if (msg.text) {
      // Handle commands
      if (msg.text.startsWith('/')) {
        return this._handleCommand(chatId, msg);
      }

      const message = {
        platform: 'telegram',
        userId: String(chatId),
        userName: this._getUserName(msg.from),
        text: msg.text,
        messageId: msg.message_id,
        timestamp: msg.date * 1000,
        chatType: msg.chat.type, // 'private', 'group', 'supergroup'
        raw: msg,
      };

      await this.bot.handleMessage(message);
    } else if (msg.photo) {
      const message = {
        platform: 'telegram',
        userId: String(chatId),
        userName: this._getUserName(msg.from),
        text: msg.caption || '[Photo]',
        photo: msg.photo,
        timestamp: msg.date * 1000,
        raw: msg,
      };
      await this.bot.handleMessage(message);
    } else if (msg.voice || msg.audio) {
      const message = {
        platform: 'telegram',
        userId: String(chatId),
        userName: this._getUserName(msg.from),
        text: '[Voice/Audio]',
        audio: msg.voice || msg.audio,
        timestamp: msg.date * 1000,
        raw: msg,
      };
      await this.bot.handleMessage(message);
    } else if (msg.sticker) {
      const message = {
        platform: 'telegram',
        userId: String(chatId),
        userName: this._getUserName(msg.from),
        text: msg.sticker.emoji || '[Sticker]',
        sticker: msg.sticker,
        timestamp: msg.date * 1000,
        raw: msg,
      };
      await this.bot.handleMessage(message);
    }
  }

  async _handleCommand(chatId, msg) {
    const [command, ...args] = msg.text.split(' ');
    const cmd = command.replace(/^\//, '').replace(/@.*$/, '');

    this.bot.emit('command', {
      platform: 'telegram',
      userId: String(chatId),
      command: cmd,
      args,
      raw: msg,
    });

    // Built-in commands
    switch (cmd) {
      case 'start':
        await this.send(String(chatId),
          `Xin chào! 👋 Tôi là ${this.bot.name}.\nGửi tin nhắn để bắt đầu trò chuyện!`
        );
        break;
      case 'help':
        await this.send(String(chatId),
          `📖 Trợ giúp:\n- Gửi tin nhắn bất kỳ để trò chuyện\n- /start - Bắt đầu\n- /help - Trợ giúp`
        );
        break;
    }
  }

  async _handleCallbackQuery(query) {
    const chatId = query.message.chat.id;

    // Answer the callback to remove loading state
    await this._answerCallbackQuery(query.id);

    const message = {
      platform: 'telegram',
      userId: String(chatId),
      text: query.data,
      isCallback: true,
      callbackQueryId: query.id,
      timestamp: Date.now(),
      raw: query,
    };

    await this.bot.handleMessage(message);
  }

  // ─── Send Methods ───────────────────────────────────────

  async send(userId, text, options = {}) {
    return this._apiCall('sendMessage', {
      chat_id: userId,
      text,
      parse_mode: options.parseMode || 'HTML',
      disable_web_page_preview: options.disablePreview || false,
    });
  }

  async sendButtons(userId, text, buttons) {
    const keyboard = buttons.map((btn) => {
      if (typeof btn === 'string') {
        return [{ text: btn, callback_data: btn }];
      }
      return [{ text: btn.title, callback_data: btn.payload || btn.title, url: btn.url }];
    });

    return this._apiCall('sendMessage', {
      chat_id: userId,
      text,
      parse_mode: 'HTML',
      reply_markup: JSON.stringify({ inline_keyboard: keyboard }),
    });
  }

  async sendKeyboard(userId, text, buttons) {
    const keyboard = [];
    for (let i = 0; i < buttons.length; i += 2) {
      keyboard.push(buttons.slice(i, i + 2).map((b) => ({ text: b })));
    }

    return this._apiCall('sendMessage', {
      chat_id: userId,
      text,
      reply_markup: JSON.stringify({
        keyboard,
        resize_keyboard: true,
        one_time_keyboard: true,
      }),
    });
  }

  async sendPhoto(userId, photoUrl, caption) {
    return this._apiCall('sendPhoto', {
      chat_id: userId,
      photo: photoUrl,
      caption,
      parse_mode: 'HTML',
    });
  }

  async sendDocument(userId, documentUrl, caption) {
    return this._apiCall('sendDocument', {
      chat_id: userId,
      document: documentUrl,
      caption,
    });
  }

  async _sendChatAction(chatId, action) {
    try {
      await this._apiCall('sendChatAction', { chat_id: chatId, action });
    } catch (_) {
      // Ignore
    }
  }

  async _answerCallbackQuery(queryId, text) {
    try {
      await this._apiCall('answerCallbackQuery', {
        callback_query_id: queryId,
        text,
      });
    } catch (_) {
      // Ignore
    }
  }

  async _apiCall(method, params) {
    try {
      const { data } = await axios.post(`${this.baseUrl}/${method}`, params);
      return data;
    } catch (error) {
      console.error(`Telegram ${method} error:`, error.response?.data || error.message);
      throw error;
    }
  }

  _getUserName(from) {
    if (!from) return 'User';
    return [from.first_name, from.last_name].filter(Boolean).join(' ') || from.username || 'User';
  }

  /**
   * Set webhook URL for Telegram
   */
  async setWebhook(url) {
    return this._apiCall('setWebhook', { url: `${url}${this.webhookPath}` });
  }

  async stop() {
    this._polling = false;
  }
}

module.exports = TelegramConnector;
