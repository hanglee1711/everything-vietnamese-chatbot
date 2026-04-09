'use strict';

const { normalize } = require('./tokenizer');

/**
 * Vietnamese Entity Extraction Engine
 *
 * Extracts structured entities from Vietnamese text:
 * - Phone numbers (Vietnamese formats)
 * - Emails
 * - Money/prices (VND, USD)
 * - Dates & times (Vietnamese formats)
 * - Addresses (Vietnamese provinces/cities)
 * - Product names
 * - Person names
 * - Custom entities
 */

// Vietnamese phone number patterns
const PHONE_PATTERNS = [
  /(?:(?:\+84|84|0)(?:\s?|-?))(3[2-9]|5[2689]|7[0-9]|8[1-9]|9[0-9])(?:\s?|-?)\d{3}(?:\s?|-?)\d{4}/g,
  /(?:(?:\+84|84|0)(?:\s?|-?))(\d{2,3})(?:\s?|-?)(\d{3,4})(?:\s?|-?)(\d{3,4})/g,
];

// Vietnamese money patterns
const MONEY_PATTERNS = [
  // "500k", "1tr", "2 triệu", "100 nghìn", "1.500.000đ"
  /(\d[\d.,]*)\s*(triệu|tr|trieu|nghìn|nghin|nghìn|k|đồng|đ|vnd|usd|\$)/gi,
  /(\d{1,3}(?:[.,]\d{3})+)\s*(?:đồng|đ|vnd)?/gi,
  /(\d+(?:\.\d+)?)\s*(triệu|tr|trieu)/gi,
  /(\d+(?:\.\d+)?)\s*(nghìn|nghin|k)/gi,
];

// Date patterns (Vietnamese format: dd/mm/yyyy, dd-mm-yyyy, "ngày X tháng Y")
const DATE_PATTERNS = [
  /(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/g,
  /ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})(?:\s+năm\s+(\d{2,4}))?/gi,
  /(\d{1,2})\s+tháng\s+(\d{1,2})(?:\s+năm\s+(\d{2,4}))?/gi,
];

// Time patterns
const TIME_PATTERNS = [
  /(\d{1,2})[h:](\d{2})(?::(\d{2}))?/g,
  /(\d{1,2})\s*giờ(?:\s*(\d{1,2})\s*(?:phút)?)?/gi,
  /(\d{1,2})\s*(?:giờ\s*)?(?:sáng|chiều|tối|trưa)/gi,
];

// Email pattern
const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

// URL pattern
const URL_PATTERN = /https?:\/\/[^\s<>\"']+/g;

// Vietnamese provinces/cities
const PROVINCES = [
  'Hà Nội', 'Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ',
  'An Giang', 'Bà Rịa-Vũng Tàu', 'Bắc Giang', 'Bắc Kạn', 'Bạc Liêu',
  'Bắc Ninh', 'Bến Tre', 'Bình Định', 'Bình Dương', 'Bình Phước',
  'Bình Thuận', 'Cà Mau', 'Cao Bằng', 'Đắk Lắk', 'Đắk Nông',
  'Điện Biên', 'Đồng Nai', 'Đồng Tháp', 'Gia Lai', 'Hà Giang',
  'Hà Nam', 'Hà Tĩnh', 'Hải Dương', 'Hậu Giang', 'Hòa Bình',
  'Hưng Yên', 'Khánh Hòa', 'Kiên Giang', 'Kon Tum', 'Lai Châu',
  'Lâm Đồng', 'Lạng Sơn', 'Lào Cai', 'Long An', 'Nam Định',
  'Nghệ An', 'Ninh Bình', 'Ninh Thuận', 'Phú Thọ', 'Phú Yên',
  'Quảng Bình', 'Quảng Nam', 'Quảng Ngãi', 'Quảng Ninh', 'Quảng Trị',
  'Sóc Trăng', 'Sơn La', 'Tây Ninh', 'Thái Bình', 'Thái Nguyên',
  'Thanh Hóa', 'Thừa Thiên Huế', 'Tiền Giang', 'Trà Vinh',
  'Tuyên Quang', 'Vĩnh Long', 'Vĩnh Phúc', 'Yên Bái',
  // Common aliases
  'Sài Gòn', 'SG', 'HCM', 'HN', 'ĐN', 'Nha Trang', 'Đà Lạt',
  'Vũng Tàu', 'Phan Thiết', 'Quy Nhơn', 'Huế', 'Phú Quốc',
];

// Build province regex (case-insensitive, sorted by length desc for greedy match)
const provinceSorted = [...PROVINCES].sort((a, b) => b.length - a.length);
const PROVINCE_REGEX = new RegExp(
  `(?:${provinceSorted.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
  'gi'
);

/**
 * Entity Extractor class
 */
class EntityExtractor {
  constructor(options = {}) {
    this.customEntities = new Map();
    this.enabledTypes = new Set(
      options.enabledTypes || [
        'phone', 'email', 'money', 'date', 'time', 'location', 'url',
      ]
    );
  }

  /**
   * Register a custom entity type
   * @param {string} name - Entity type name
   * @param {Object} config
   * @param {RegExp[]} [config.patterns] - Regex patterns
   * @param {string[]} [config.dictionary] - Dictionary words
   * @param {Function} [config.extractor] - Custom extraction function
   */
  addEntity(name, config) {
    this.customEntities.set(name, {
      name,
      patterns: config.patterns || [],
      dictionary: (config.dictionary || []).map((d) => d.toLowerCase()),
      extractor: config.extractor || null,
    });
    this.enabledTypes.add(name);
  }

  /**
   * Extract all entities from text
   * @param {string} text
   * @returns {Object[]} Array of extracted entities
   */
  extract(text) {
    if (!text) return [];

    const normalized = normalize(text);
    const entities = [];

    if (this.enabledTypes.has('phone')) {
      entities.push(...this._extractPhones(normalized));
    }
    if (this.enabledTypes.has('email')) {
      entities.push(...this._extractEmails(normalized));
    }
    if (this.enabledTypes.has('money')) {
      entities.push(...this._extractMoney(normalized));
    }
    if (this.enabledTypes.has('date')) {
      entities.push(...this._extractDates(normalized));
    }
    if (this.enabledTypes.has('time')) {
      entities.push(...this._extractTimes(normalized));
    }
    if (this.enabledTypes.has('location')) {
      entities.push(...this._extractLocations(normalized));
    }
    if (this.enabledTypes.has('url')) {
      entities.push(...this._extractUrls(normalized));
    }

    // Custom entities
    for (const [name, config] of this.customEntities) {
      if (this.enabledTypes.has(name)) {
        entities.push(...this._extractCustom(normalized, config));
      }
    }

    // Sort by position
    entities.sort((a, b) => a.start - b.start);

    return entities;
  }

  _extractPhones(text) {
    const entities = [];
    const seen = new Set();
    for (const pattern of PHONE_PATTERNS) {
      const re = new RegExp(pattern.source, pattern.flags);
      let match;
      while ((match = re.exec(text)) !== null) {
        const raw = match[0];
        const cleaned = raw.replace(/[\s\-().]/g, '');
        if (!seen.has(cleaned) && cleaned.length >= 10) {
          seen.add(cleaned);
          entities.push({
            type: 'phone',
            value: cleaned,
            raw: raw,
            start: match.index,
            end: match.index + raw.length,
          });
        }
      }
    }
    return entities;
  }

  _extractEmails(text) {
    const entities = [];
    const re = new RegExp(EMAIL_PATTERN.source, 'g');
    let match;
    while ((match = re.exec(text)) !== null) {
      entities.push({
        type: 'email',
        value: match[0].toLowerCase(),
        raw: match[0],
        start: match.index,
        end: match.index + match[0].length,
      });
    }
    return entities;
  }

  _extractMoney(text) {
    const entities = [];
    const seen = new Set();

    // Handle "500k", "1tr", "2 triệu", "100 nghìn"
    const moneyRe = /(\d[\d.,]*)\s*(triệu|tr|trieu|nghìn|nghin|k|đồng|đ|vnd|usd|\$)/gi;
    let match;
    while ((match = moneyRe.exec(text)) !== null) {
      const raw = match[0];
      if (seen.has(match.index)) continue;
      seen.add(match.index);

      let amount = parseFloat(match[1].replace(/\./g, '').replace(',', '.'));
      const unit = match[2].toLowerCase();
      let currency = 'VND';

      if (['triệu', 'tr', 'trieu'].includes(unit)) {
        amount *= 1_000_000;
      } else if (['nghìn', 'nghin', 'k'].includes(unit)) {
        amount *= 1_000;
      } else if (['usd', '$'].includes(unit)) {
        currency = 'USD';
      }

      entities.push({
        type: 'money',
        value: amount,
        currency,
        raw,
        start: match.index,
        end: match.index + raw.length,
      });
    }

    // Handle "1.500.000" (Vietnamese number format)
    const bigNumRe = /(\d{1,3}(?:\.\d{3}){1,})\s*(?:đồng|đ|vnd)?/gi;
    while ((match = bigNumRe.exec(text)) !== null) {
      if (seen.has(match.index)) continue;
      seen.add(match.index);
      const amount = parseInt(match[1].replace(/\./g, ''), 10);
      if (amount >= 1000) {
        entities.push({
          type: 'money',
          value: amount,
          currency: 'VND',
          raw: match[0],
          start: match.index,
          end: match.index + match[0].length,
        });
      }
    }

    return entities;
  }

  _extractDates(text) {
    const entities = [];

    // dd/mm/yyyy
    const slashRe = /(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/g;
    let match;
    while ((match = slashRe.exec(text)) !== null) {
      const day = parseInt(match[1], 10);
      const month = parseInt(match[2], 10);
      let year = parseInt(match[3], 10);
      if (year < 100) year += 2000;

      if (day >= 1 && day <= 31 && month >= 1 && month <= 12) {
        entities.push({
          type: 'date',
          value: { day, month, year },
          raw: match[0],
          start: match.index,
          end: match.index + match[0].length,
        });
      }
    }

    // "ngày X tháng Y năm Z"
    const vietRe = /ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})(?:\s+năm\s+(\d{2,4}))?/gi;
    while ((match = vietRe.exec(text)) !== null) {
      const day = parseInt(match[1], 10);
      const month = parseInt(match[2], 10);
      let year = match[3] ? parseInt(match[3], 10) : new Date().getFullYear();
      if (year < 100) year += 2000;

      entities.push({
        type: 'date',
        value: { day, month, year },
        raw: match[0],
        start: match.index,
        end: match.index + match[0].length,
      });
    }

    return entities;
  }

  _extractTimes(text) {
    const entities = [];

    // "15h30", "9:30", "15:00:00"
    const colonRe = /(\d{1,2})[h:](\d{2})(?::(\d{2}))?/g;
    let match;
    while ((match = colonRe.exec(text)) !== null) {
      const hour = parseInt(match[1], 10);
      const minute = parseInt(match[2], 10);
      const second = match[3] ? parseInt(match[3], 10) : 0;

      if (hour <= 23 && minute <= 59) {
        entities.push({
          type: 'time',
          value: { hour, minute, second },
          raw: match[0],
          start: match.index,
          end: match.index + match[0].length,
        });
      }
    }

    // "3 giờ chiều", "8 giờ sáng"
    const vietTimeRe = /(\d{1,2})\s*giờ(?:\s*(\d{1,2})\s*(?:phút)?)?\s*(sáng|chiều|tối|trưa)?/gi;
    while ((match = vietTimeRe.exec(text)) !== null) {
      let hour = parseInt(match[1], 10);
      const minute = match[2] ? parseInt(match[2], 10) : 0;
      const period = match[3] ? match[3].toLowerCase() : null;

      if (period === 'chiều' || period === 'tối') {
        if (hour < 12) hour += 12;
      } else if (period === 'trưa' && hour === 12) {
        // keep 12
      }

      if (hour <= 23 && minute <= 59) {
        entities.push({
          type: 'time',
          value: { hour, minute, second: 0 },
          raw: match[0],
          start: match.index,
          end: match.index + match[0].length,
        });
      }
    }

    return entities;
  }

  _extractLocations(text) {
    const entities = [];
    const re = new RegExp(PROVINCE_REGEX.source, 'gi');
    let match;
    while ((match = re.exec(text)) !== null) {
      entities.push({
        type: 'location',
        value: match[0],
        raw: match[0],
        start: match.index,
        end: match.index + match[0].length,
      });
    }
    return entities;
  }

  _extractUrls(text) {
    const entities = [];
    const re = new RegExp(URL_PATTERN.source, 'g');
    let match;
    while ((match = re.exec(text)) !== null) {
      entities.push({
        type: 'url',
        value: match[0],
        raw: match[0],
        start: match.index,
        end: match.index + match[0].length,
      });
    }
    return entities;
  }

  _extractCustom(text, config) {
    const entities = [];
    const lower = text.toLowerCase();

    // Pattern-based
    for (const pattern of config.patterns) {
      const re = new RegExp(pattern.source, pattern.flags);
      let match;
      while ((match = re.exec(text)) !== null) {
        entities.push({
          type: config.name,
          value: match[1] || match[0],
          raw: match[0],
          start: match.index,
          end: match.index + match[0].length,
        });
      }
    }

    // Dictionary-based
    for (const word of config.dictionary) {
      let idx = lower.indexOf(word);
      while (idx !== -1) {
        entities.push({
          type: config.name,
          value: text.substring(idx, idx + word.length),
          raw: text.substring(idx, idx + word.length),
          start: idx,
          end: idx + word.length,
        });
        idx = lower.indexOf(word, idx + 1);
      }
    }

    // Custom extractor function
    if (config.extractor) {
      const custom = config.extractor(text);
      if (Array.isArray(custom)) {
        entities.push(...custom.map((e) => ({ ...e, type: config.name })));
      }
    }

    return entities;
  }
}

module.exports = {
  EntityExtractor,
  PROVINCES,
};
