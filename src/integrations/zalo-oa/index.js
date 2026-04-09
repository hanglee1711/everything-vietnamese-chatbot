/**
 * Zalo Official Account Connector
 * Tích hợp chatbot với Zalo OA
 */

const axios = require('axios');
const express = require('express');

class ZaloConnector {
  constructor(config, bot) {
    this.oaId = config.oaId;
    this.accessToken = config.accessToken;
    this.secretKey = config.secretKey;
    this.webhookPath = config.webhookPath || '/webhook/zalo';
    this.port = config.port || 3001;
    
    this.bot = bot;
    this.baseUrl = 'https://openapi.zalo.me/v2.0';
    
    this._setupWebhook();
  }

  /**
   * Setup webhook server để nhận message từ Zalo
   */
  _setupWebhook() {
    const app = express();
    app.use(express.json());

    // Webhook endpoint
    app.post(this.webhookPath, async (req, res) => {
      try {
        const event = req.body;
        await this._handleEvent(event);
        res.status(200).json({ success: true });
      } catch (error) {
        console.error('Zalo webhook error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    // Health check
    app.get('/health', (req, res) => {
      res.json({ status: 'ok', platform: 'zalo' });
    });

    app.listen(this.port, () => {
      console.log(`📱 Zalo webhook listening on port ${this.port}`);
      console.log(`   Webhook URL: http://your-domain:${this.port}${this.webhookPath}`);
    });
  }

  /**
   * Xử lý event từ Zalo
   * @param {object} event - Zalo event object
   */
  async _handleEvent(event) {
    const eventName = event.event_name;
    
    switch (eventName) {
      case 'user_send_text':
        await this._handleTextMessage(event);
        break;
      case 'user_send_image':
        await this._handleImageMessage(event);
        break;
      case 'follow':
        await this._handleFollow(event);
        break;
      case 'unfollow':
        await this._handleUnfollow(event);
        break;
      default:
        console.log(`Unhandled Zalo event: ${eventName}`);
    }
  }

  /**
   * Xử lý tin nhắn text
   * @param {object} event - Text message event
   */
  async _handleTextMessage(event) {
    const message = {
      platform: 'zalo',
      userId: event.sender.id,
      userName: event.sender.name || 'User',
      text: event.message.text,
      timestamp: event.timestamp,
      raw: event
    };

    // Gửi cho bot xử lý
    await this.bot.handleMessage(message);
  }

  /**
   * Xử lý tin nhắn hình ảnh
   * @param {object} event - Image message event
   */
  async _handleImageMessage(event) {
    const message = {
      platform: 'zalo',
      userId: event.sender.id,
      userName: event.sender.name || 'User',
      text: '[Hình ảnh]',
      image: event.message.attachments,
      timestamp: event.timestamp,
      raw: event
    };

    await this.bot.handleMessage(message);
  }

  /**
   * Xử lý khi user follow OA
   * @param {object} event - Follow event
   */
  async _handleFollow(event) {
    const userId = event.follower.id;
    
    // Gửi tin nhắn chào mừng
    const welcomeMessage = `Chào mừng bạn đến với ${this.bot.name}! 🎉\n\nMình có thể giúp gì cho bạn?`;
    await this.send(userId, welcomeMessage);
    
    this.bot.emit('follow', { platform: 'zalo', userId });
  }

  /**
   * Xử lý khi user unfollow OA
   * @param {object} event - Unfollow event
   */
  async _handleUnfollow(event) {
    const userId = event.follower.id;
    this.bot.emit('unfollow', { platform: 'zalo', userId });
  }

  /**
   * Gửi tin nhắn text
   * @param {string} userId - User ID
   * @param {string} text - Nội dung tin nhắn
   */
  async send(userId, text) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/oa/message`,
        {
          recipient: { user_id: userId },
          message: { text }
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'access_token': this.accessToken
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Zalo send error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Gửi tin nhắn với buttons
   * @param {string} userId - User ID
   * @param {string} text - Nội dung tin nhắn
   * @param {array} buttons - Danh sách buttons
   */
  async sendButtons(userId, text, buttons) {
    const zaloButtons = buttons.map(btn => ({
      title: btn.title,
      type: btn.type || 'oa.query.show',
      payload: btn.payload || btn.title
    }));

    try {
      const response = await axios.post(
        `${this.baseUrl}/oa/message`,
        {
          recipient: { user_id: userId },
          message: {
            text,
            attachment: {
              type: 'template',
              payload: {
                template_type: 'button',
                buttons: zaloButtons
              }
            }
          }
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'access_token': this.accessToken
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Zalo sendButtons error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Gửi hình ảnh
   * @param {string} userId - User ID
   * @param {string} imageUrl - URL hình ảnh
   */
  async sendImage(userId, imageUrl) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/oa/message`,
        {
          recipient: { user_id: userId },
          message: {
            attachment: {
              type: 'image',
              payload: { url: imageUrl }
            }
          }
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'access_token': this.accessToken
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Zalo sendImage error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Lấy thông tin user
   * @param {string} userId - User ID
   */
  async getUserInfo(userId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/oa/getprofile`,
        {
          params: { data: JSON.stringify({ user_id: userId }) },
          headers: { 'access_token': this.accessToken }
        }
      );

      return response.data.data;
    } catch (error) {
      console.error('Zalo getUserInfo error:', error.response?.data || error.message);
      throw error;
    }
  }
}

module.exports = ZaloConnector;
