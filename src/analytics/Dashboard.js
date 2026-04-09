'use strict';

const express = require('express');

/**
 * Analytics Dashboard
 *
 * Web-based dashboard to monitor chatbot metrics in real-time.
 * Provides both a JSON API and a visual HTML dashboard.
 */
class Dashboard {
  constructor(analytics, options = {}) {
    this.analytics = analytics;
    this.port = options.port || 8080;
    this.auth = options.auth || null; // { username, password }
  }

  /**
   * Start the dashboard server
   */
  start() {
    const app = express();

    // Basic auth middleware
    if (this.auth) {
      app.use((req, res, next) => {
        const b64 = (req.headers.authorization || '').split(' ')[1] || '';
        const [user, pass] = Buffer.from(b64, 'base64').toString().split(':');
        if (user === this.auth.username && pass === this.auth.password) return next();
        res.set('WWW-Authenticate', 'Basic realm="Dashboard"');
        res.status(401).send('Authentication required');
      });
    }

    // API endpoints
    app.get('/api/metrics', (_req, res) => {
      res.json(this.analytics.getMetrics('all'));
    });

    app.get('/api/metrics/:period', (req, res) => {
      res.json(this.analytics.getMetrics(req.params.period));
    });

    app.get('/api/hourly', (_req, res) => {
      res.json(this.analytics.getHourlyStats());
    });

    app.get('/api/daily', (_req, res) => {
      res.json(this.analytics.getDailyStats());
    });

    app.get('/api/export', (_req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=metrics.json');
      res.send(this.analytics.exportJSON());
    });

    // Dashboard HTML
    app.get('/', (_req, res) => {
      res.send(this._getDashboardHTML());
    });

    app.listen(this.port, () => {
      console.log(`📊 Analytics Dashboard running at http://localhost:${this.port}`);
    });
  }

  _getDashboardHTML() {
    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>VietBot Analytics</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f5f7fa; color: #333; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 24px 32px; }
    .header h1 { font-size: 24px; font-weight: 600; }
    .header p { opacity: 0.8; margin-top: 4px; }
    .container { max-width: 1200px; margin: 0 auto; padding: 24px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-bottom: 24px; }
    .card { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .card .label { font-size: 13px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; }
    .card .value { font-size: 32px; font-weight: 700; color: #333; margin-top: 4px; }
    .card .sub { font-size: 13px; color: #999; margin-top: 4px; }
    .section { background: white; border-radius: 12px; padding: 20px; margin-bottom: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .section h2 { font-size: 16px; margin-bottom: 12px; color: #555; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 8px 12px; border-bottom: 1px solid #eee; }
    th { font-size: 12px; color: #888; text-transform: uppercase; }
    .bar { height: 8px; background: #667eea; border-radius: 4px; }
    .sentiment { display: flex; gap: 12px; }
    .sentiment .seg { flex: 1; text-align: center; padding: 12px; border-radius: 8px; }
    .sentiment .positive { background: #e8f5e9; color: #2e7d32; }
    .sentiment .neutral { background: #fff3e0; color: #e65100; }
    .sentiment .negative { background: #ffebee; color: #c62828; }
    .refresh { cursor: pointer; background: #667eea; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-size: 13px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>VietBot Analytics Dashboard</h1>
    <p>Real-time chatbot metrics</p>
  </div>
  <div class="container">
    <div style="margin-bottom:16px;text-align:right;">
      <button class="refresh" onclick="loadData()">Refresh</button>
      <select id="period" onchange="loadData()" style="padding:8px;border-radius:6px;border:1px solid #ddd;">
        <option value="today">Today</option>
        <option value="week">This Week</option>
        <option value="month">This Month</option>
        <option value="all" selected>All Time</option>
      </select>
    </div>
    <div class="grid" id="cards"></div>
    <div class="section" id="sentiment-section">
      <h2>Sentiment Breakdown</h2>
      <div class="sentiment" id="sentiment"></div>
    </div>
    <div class="section">
      <h2>Top Intents</h2>
      <table id="intents-table"><thead><tr><th>Intent</th><th>Count</th><th></th></tr></thead><tbody></tbody></table>
    </div>
  </div>
  <script>
    async function loadData() {
      const period = document.getElementById('period').value;
      const res = await fetch('/api/metrics/' + period);
      const data = await res.json();

      document.getElementById('cards').innerHTML =
        card('Total Conversations', data.totalConversations) +
        card('Unique Users', data.uniqueUsers) +
        card('Avg Response', data.avgResponseTimeMs + 'ms') +
        card('Avg Sentiment', data.avgSentiment);

      const s = data.sentimentBreakdown;
      document.getElementById('sentiment').innerHTML =
        '<div class="seg positive"><div style="font-size:24px;font-weight:700;">' + s.positive + '%</div><div>Positive</div></div>' +
        '<div class="seg neutral"><div style="font-size:24px;font-weight:700;">' + s.neutral + '%</div><div>Neutral</div></div>' +
        '<div class="seg negative"><div style="font-size:24px;font-weight:700;">' + s.negative + '%</div><div>Negative</div></div>';

      const maxCount = data.topIntents.length > 0 ? data.topIntents[0].count : 1;
      const tbody = document.querySelector('#intents-table tbody');
      tbody.innerHTML = data.topIntents.map(function(i) {
        return '<tr><td>' + i.name + '</td><td>' + i.count + '</td><td><div class="bar" style="width:' + (i.count/maxCount*100) + '%"></div></td></tr>';
      }).join('');
    }

    function card(label, value) {
      return '<div class="card"><div class="label">' + label + '</div><div class="value">' + value + '</div></div>';
    }

    loadData();
    setInterval(loadData, 30000);
  </script>
</body>
</html>`;
  }
}

module.exports = { Dashboard };
