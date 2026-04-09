'use strict';

const axios = require('axios');
const express = require('express');
const crypto = require('crypto');

/**
 * Facebook Messenger Connector
 * Tích hợp chatbot với Facebook Messenger Platform
 */
class FacebookConnector {
  constructor(config, bot) {
    this.pageId = config.pageId;
    this.accessToken = config.accessToken;
    this.verifyToken = config.verifyToken || 'vietbot_verify';
    this.appSecret = config.appSecret || '';
    this.webhookPath = config.webhookPath || '/webhook/facebook';
    this.port = config.port || 3002;

    this.bot = bot;
    this.baseUrl = 'https://graph.facebook.com/v18.0';

    this._setupWebhook();
  }

  _setupWebhook() {
    const app = express();
    app.use(express.json({ verify: this._verifySignature.bind(this) }));

    // Webhook verification (GET)
    app.get(this.webhookPath, (req, res) => {
      const mode = req.query['hub.mode'];
      const token = req.query['hub.verify_token'];
      const challenge = req.query['hub.challenge'];

      if (mode === 'subscribe' && token === this.verifyToken) {
        res.status(200).send(challenge);
      } else {
        res.sendStatus(403);
      }
    });

    // Webhook events (POST)
    app.post(this.webhookPath, async (req, res) => {
      res.sendStatus(200); // Respond immediately

      try {
        const body = req.body;
        if (body.object !== 'page') return;

        for (const entry of body.entry || []) {
          for (const event of entry.messaging || []) {
            await this._handleEvent(event);
          }
        }
      } catch (error) {
        console.error('Facebook webhook error:', error.message);
      }
    });

    app.get('/health', (req, res) => {
      res.json({ status: 'ok', platform: 'facebook' });
    });

    app.listen(this.port, () => {
      console.log(`💬 Facebook Messenger webhook listening on port ${this.port}`);
    });
  }

  _verifySignature(req, _res, buf) {
    if (!this.appSecret) return;
    const signature = req.headers['x-hub-signature-256'];
    if (!signature) return;

    const expected = 'sha256=' + crypto
      .createHmac('sha256', this.appSecret)
      .update(buf)
      .digest('hex');

    if (signature !== expected) {
      throw new Error('Invalid Facebook signature');
    }
  }

  async _handleEvent(event) {
    const senderId = event.sender?.id;
    if (!senderId) return;

    if (event.message) {
      if (event.message.text) {
        await this._handleTextMessage(senderId, event.message);
      } else if (event.message.attachments) {
        await this._handleAttachments(senderId, event.message);
      }
    } else if (event.postback) {
      await this._handlePostback(senderId, event.postback);
    } else if (event.referral) {
      this.bot.emit('referral', {
        platform: 'facebook',
        userId: senderId,
        ref: event.referral.ref,
      });
    }
  }

  async _handleTextMessage(senderId, msg) {
    // Mark as seen
    await this._sendAction(senderId, 'mark_seen');
    // Typing indicator
    await this._sendAction(senderId, 'typing_on');

    const message = {
      platform: 'facebook',
      userId: senderId,
      text: msg.text,
      messageId: msg.mid,
      timestamp: Date.now(),
      raw: msg,
    };

    await this.bot.handleMessage(message);
  }

  async _handleAttachments(senderId, msg) {
    const message = {
      platform: 'facebook',
      userId: senderId,
      text: '[Attachment]',
      attachments: msg.attachments,
      timestamp: Date.now(),
      raw: msg,
    };
    await this.bot.handleMessage(message);
  }

  async _handlePostback(senderId, postback) {
    const message = {
      platform: 'facebook',
      userId: senderId,
      text: postback.payload,
      isPostback: true,
      timestamp: Date.now(),
      raw: postback,
    };
    await this.bot.handleMessage(message);
  }

  /**
   * Send text message
   */
  async send(userId, text) {
    return this._callSendAPI({
      recipient: { id: userId },
      message: { text },
    });
  }

  /**
   * Send quick replies
   */
  async sendQuickReplies(userId, text, quickReplies) {
    return this._callSendAPI({
      recipient: { id: userId },
      message: {
        text,
        quick_replies: quickReplies.map((qr) => ({
          content_type: 'text',
          title: qr.title || qr,
          payload: qr.payload || qr.title || qr,
        })),
      },
    });
  }

  /**
   * Send button template
   */
  async sendButtons(userId, text, buttons) {
    return this._callSendAPI({
      recipient: { id: userId },
      message: {
        attachment: {
          type: 'template',
          payload: {
            template_type: 'button',
            text,
            buttons: buttons.map((btn) => ({
              type: btn.type || 'postback',
              title: btn.title,
              payload: btn.payload || btn.title,
              url: btn.url,
            })),
          },
        },
      },
    });
  }

  /**
   * Send generic template (carousel)
   */
  async sendCarousel(userId, elements) {
    return this._callSendAPI({
      recipient: { id: userId },
      message: {
        attachment: {
          type: 'template',
          payload: {
            template_type: 'generic',
            elements: elements.map((el) => ({
              title: el.title,
              subtitle: el.subtitle,
              image_url: el.imageUrl,
              buttons: el.buttons,
            })),
          },
        },
      },
    });
  }

  /**
   * Send image
   */
  async sendImage(userId, imageUrl) {
    return this._callSendAPI({
      recipient: { id: userId },
      message: {
        attachment: {
          type: 'image',
          payload: { url: imageUrl, is_reusable: true },
        },
      },
    });
  }

  /**
   * Get user profile
   */
  async getUserProfile(userId) {
    try {
      const { data } = await axios.get(
        `${this.baseUrl}/${userId}`,
        { params: { fields: 'first_name,last_name,profile_pic', access_token: this.accessToken } }
      );
      return data;
    } catch (error) {
      console.error('Facebook getUserProfile error:', error.response?.data || error.message);
      return null;
    }
  }

  async _sendAction(userId, action) {
    try {
      await this._callSendAPI({
        recipient: { id: userId },
        sender_action: action,
      });
    } catch (_) {
      // Ignore action errors
    }
  }

  async _callSendAPI(body) {
    try {
      const { data } = await axios.post(
        `${this.baseUrl}/me/messages`,
        body,
        { params: { access_token: this.accessToken } }
      );
      return data;
    } catch (error) {
      console.error('Facebook API error:', error.response?.data || error.message);
      throw error;
    }
  }

  async stop() {
    // Cleanup if needed
  }
}

module.exports = FacebookConnector;
