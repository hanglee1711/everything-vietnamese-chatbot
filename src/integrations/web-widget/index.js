'use strict';

const express = require('express');
const http = require('http');
const path = require('path');

/**
 * Web Widget Connector
 *
 * Provides a real-time web chat widget using Socket.IO.
 * Can be embedded on any website.
 */
class WebConnector {
  constructor(config, bot) {
    this.port = config.port || 3000;
    this.corsOrigins = config.corsOrigins || '*';
    this.title = config.title || bot.name;
    this.theme = config.theme || { primary: '#0084ff', bg: '#ffffff' };

    this.bot = bot;
    this.io = null;
    this.sockets = new Map(); // userId -> socket

    this._setup();
  }

  _setup() {
    const app = express();
    const server = http.createServer(app);

    // Lazy-load socket.io
    let Server;
    try {
      Server = require('socket.io').Server;
    } catch (e) {
      console.warn('socket.io not installed. Web widget requires: npm install socket.io');
      return;
    }

    this.io = new Server(server, {
      cors: { origin: this.corsOrigins, methods: ['GET', 'POST'] },
    });

    // Serve embedded widget page
    app.get('/', (_req, res) => {
      res.send(this._getWidgetHTML());
    });

    app.get('/health', (_req, res) => {
      res.json({ status: 'ok', platform: 'web', connections: this.sockets.size });
    });

    // Socket.IO connection handling
    this.io.on('connection', (socket) => {
      const userId = socket.id;
      this.sockets.set(userId, socket);

      this.bot.emit('connect', { platform: 'web', userId });

      // Send welcome
      socket.emit('message', {
        from: 'bot',
        text: `Xin chào! 👋 Tôi là ${this.title}. Bạn cần hỗ trợ gì ạ?`,
        timestamp: Date.now(),
      });

      // Handle incoming messages
      socket.on('message', async (data) => {
        const message = {
          platform: 'web',
          userId,
          userName: data.userName || 'Web User',
          text: data.text,
          timestamp: Date.now(),
          raw: data,
        };

        await this.bot.handleMessage(message);
      });

      socket.on('disconnect', () => {
        this.sockets.delete(userId);
        this.bot.emit('disconnect', { platform: 'web', userId });
      });

      socket.on('typing', () => {
        // User is typing indicator
        this.bot.emit('typing', { platform: 'web', userId });
      });
    });

    server.listen(this.port, () => {
      console.log(`🌐 Web chat widget running at http://localhost:${this.port}`);
    });
  }

  /**
   * Send a message to a web user
   */
  async send(userId, text) {
    const socket = this.sockets.get(userId);
    if (socket) {
      socket.emit('message', {
        from: 'bot',
        text,
        timestamp: Date.now(),
      });
    }
  }

  /**
   * Send buttons to a web user
   */
  async sendButtons(userId, text, buttons) {
    const socket = this.sockets.get(userId);
    if (socket) {
      socket.emit('message', {
        from: 'bot',
        text,
        buttons: buttons.map((b) => (typeof b === 'string' ? { title: b, payload: b } : b)),
        timestamp: Date.now(),
      });
    }
  }

  /**
   * Send typing indicator
   */
  sendTyping(userId) {
    const socket = this.sockets.get(userId);
    if (socket) {
      socket.emit('typing', { from: 'bot' });
    }
  }

  /**
   * Broadcast message to all connected users
   */
  broadcast(text) {
    if (this.io) {
      this.io.emit('message', { from: 'bot', text, timestamp: Date.now() });
    }
  }

  _getWidgetHTML() {
    const primary = this.theme.primary;
    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${this.title}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f0f2f5; height: 100vh; display: flex; flex-direction: column; }
    .header { background: ${primary}; color: white; padding: 16px 20px; font-size: 18px; font-weight: 600; display: flex; align-items: center; gap: 10px; }
    .header .dot { width: 10px; height: 10px; background: #4caf50; border-radius: 50%; }
    .messages { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
    .message { max-width: 75%; padding: 10px 14px; border-radius: 18px; line-height: 1.4; font-size: 15px; word-wrap: break-word; animation: fadeIn 0.3s ease; }
    .message.bot { background: white; color: #1c1e21; align-self: flex-start; border-bottom-left-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.1); }
    .message.user { background: ${primary}; color: white; align-self: flex-end; border-bottom-right-radius: 4px; }
    .message .time { font-size: 11px; opacity: 0.6; margin-top: 4px; }
    .buttons { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .buttons button { background: none; border: 1px solid ${primary}; color: ${primary}; padding: 6px 14px; border-radius: 16px; cursor: pointer; font-size: 13px; transition: all 0.2s; }
    .buttons button:hover { background: ${primary}; color: white; }
    .input-area { display: flex; padding: 12px 16px; background: white; border-top: 1px solid #e4e6eb; gap: 8px; }
    .input-area input { flex: 1; padding: 10px 16px; border: 1px solid #e4e6eb; border-radius: 20px; font-size: 15px; outline: none; }
    .input-area input:focus { border-color: ${primary}; }
    .input-area button { background: ${primary}; color: white; border: none; width: 40px; height: 40px; border-radius: 50%; cursor: pointer; font-size: 18px; display: flex; align-items: center; justify-content: center; }
    .typing { font-style: italic; color: #65676b; font-size: 13px; padding: 4px 14px; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  </style>
</head>
<body>
  <div class="header"><span class="dot"></span> ${this.title}</div>
  <div class="messages" id="messages"></div>
  <div class="input-area">
    <input type="text" id="input" placeholder="Nhập tin nhắn..." autocomplete="off">
    <button onclick="sendMessage()">➤</button>
  </div>
  <script src="/socket.io/socket.io.js"></script>
  <script>
    const socket = io();
    const messagesEl = document.getElementById('messages');
    const inputEl = document.getElementById('input');

    socket.on('message', function(data) {
      addMessage(data.from, data.text, data.buttons);
    });

    socket.on('typing', function() {
      showTyping();
    });

    inputEl.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') sendMessage();
      else socket.emit('typing');
    });

    function sendMessage() {
      const text = inputEl.value.trim();
      if (!text) return;
      addMessage('user', text);
      socket.emit('message', { text: text });
      inputEl.value = '';
    }

    function addMessage(from, text, buttons) {
      removeTyping();
      var div = document.createElement('div');
      div.className = 'message ' + from;
      div.innerHTML = text.replace(/\\n/g, '<br>');
      if (buttons && buttons.length > 0) {
        var btnDiv = document.createElement('div');
        btnDiv.className = 'buttons';
        buttons.forEach(function(btn) {
          var b = document.createElement('button');
          b.textContent = btn.title || btn;
          b.onclick = function() {
            addMessage('user', btn.title || btn);
            socket.emit('message', { text: btn.payload || btn.title || btn });
          };
          btnDiv.appendChild(b);
        });
        div.appendChild(btnDiv);
      }
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function showTyping() {
      removeTyping();
      var div = document.createElement('div');
      div.className = 'typing';
      div.id = 'typing';
      div.textContent = 'Đang nhập...';
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      setTimeout(removeTyping, 3000);
    }

    function removeTyping() {
      var el = document.getElementById('typing');
      if (el) el.remove();
    }
  </script>
</body>
</html>`;
  }

  async stop() {
    if (this.io) this.io.close();
  }
}

module.exports = WebConnector;
