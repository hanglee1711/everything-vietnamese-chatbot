'use strict';

/**
 * Vietnamese Word Tokenizer
 *
 * Handles Vietnamese-specific word segmentation where compound words
 * are joined by underscores (e.g., "điện thoại" -> "điện_thoại").
 *
 * Uses a dictionary-based longest-match approach with fallback to
 * single-syllable tokenization.
 */

// Vietnamese compound word dictionary (most common compounds)
const COMPOUND_WORDS = new Set([
  // Technology
  'điện thoại', 'máy tính', 'phần mềm', 'trí tuệ', 'nhân tạo',
  'trí tuệ nhân tạo', 'công nghệ', 'thông tin', 'công nghệ thông tin',
  'mạng xã hội', 'thương mại', 'thương mại điện tử', 'ứng dụng',
  'cơ sở dữ liệu', 'trung tâm', 'hệ thống', 'dữ liệu',
  'lập trình', 'lập trình viên', 'kỹ sư', 'kỹ thuật',

  // E-commerce
  'sản phẩm', 'đặt hàng', 'giao hàng', 'thanh toán', 'giỏ hàng',
  'mã giảm giá', 'khuyến mãi', 'bán hàng', 'đổi trả', 'hoàn tiền',
  'tồn kho', 'xuất kho', 'nhập kho', 'đơn hàng', 'vận chuyển',
  'phí ship', 'miễn phí', 'bảo hành', 'chất lượng', 'hàng chính hãng',
  'giá cả', 'giá rẻ', 'giảm giá', 'khách hàng', 'chăm sóc khách hàng',
  'dịch vụ', 'mua hàng', 'tư vấn', 'hỗ trợ',

  // Banking & Finance
  'ngân hàng', 'tài khoản', 'chuyển khoản', 'lãi suất', 'tiết kiệm',
  'thẻ tín dụng', 'thẻ ghi nợ', 'rút tiền', 'nạp tiền', 'số dư',
  'giao dịch', 'tín dụng', 'vay vốn', 'trả góp', 'bất động sản',
  'chứng khoán', 'đầu tư', 'bảo hiểm',

  // Healthcare
  'bệnh viện', 'phòng khám', 'bác sĩ', 'y tá', 'thuốc men',
  'khám bệnh', 'đặt lịch', 'triệu chứng', 'sức khỏe', 'xét nghiệm',
  'chẩn đoán', 'điều trị', 'toa thuốc', 'bảo hiểm y tế',

  // Education
  'trường học', 'đại học', 'sinh viên', 'học sinh', 'giáo viên',
  'học phí', 'tuyển sinh', 'học bổng', 'kỳ thi', 'điểm số',
  'lớp học', 'bài giảng', 'thời khóa biểu', 'chương trình',
  'cao đẳng', 'thạc sĩ', 'tiến sĩ', 'nghiên cứu',

  // Food & Restaurant
  'nhà hàng', 'quán ăn', 'thực đơn', 'đặt bàn', 'gọi món',
  'phục vụ', 'thanh toán', 'hóa đơn', 'ăn uống', 'đồ uống',
  'cà phê', 'trà sữa', 'bánh mì', 'phở bò', 'bún chả',
  'cơm tấm', 'hủ tiếu', 'gỏi cuốn',

  // Common phrases
  'xin chào', 'cảm ơn', 'tạm biệt', 'xin lỗi', 'không có',
  'có thể', 'tất cả', 'như thế nào', 'bao nhiêu', 'tại sao',
  'khi nào', 'ở đâu', 'làm sao', 'thế nào', 'bao giờ',
  'bao lâu', 'vì sao', 'cái gì', 'là gì',

  // Time
  'hôm nay', 'ngày mai', 'hôm qua', 'tuần này', 'tháng này',
  'năm nay', 'cuối tuần', 'đầu tuần', 'buổi sáng', 'buổi chiều',
  'buổi tối', 'nửa đêm',

  // Places
  'thành phố', 'Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ',
  'Nha Trang', 'Đà Lạt', 'Hải Phòng', 'Huế',
]);

// Build a trie for efficient lookup
class TrieNode {
  constructor() {
    this.children = new Map();
    this.isEnd = false;
  }
}

class CompoundTrie {
  constructor() {
    this.root = new TrieNode();
  }

  insert(phrase) {
    const words = phrase.toLowerCase().split(/\s+/);
    let node = this.root;
    for (const word of words) {
      if (!node.children.has(word)) {
        node.children.set(word, new TrieNode());
      }
      node = node.children.get(word);
    }
    node.isEnd = true;
  }

  /**
   * Find the longest compound match starting at position `start` in the words array
   * @returns {number} Number of words in the longest match, or 0 if no match
   */
  longestMatch(words, start) {
    let node = this.root;
    let lastMatch = 0;
    for (let i = start; i < words.length; i++) {
      const word = words[i].toLowerCase();
      if (!node.children.has(word)) break;
      node = node.children.get(word);
      if (node.isEnd) {
        lastMatch = i - start + 1;
      }
    }
    return lastMatch;
  }
}

// Build trie on module load
const compoundTrie = new CompoundTrie();
for (const compound of COMPOUND_WORDS) {
  compoundTrie.insert(compound);
}

/**
 * Vietnamese punctuation and special characters
 */
const PUNCTUATION = /[.,;:!?()[\]{}""''«»…–—\-\/\\|@#$%^&*+=<>~`]/g;
const WHITESPACE = /\s+/g;

/**
 * Normalize Vietnamese text
 * - Normalize Unicode (NFC form)
 * - Trim whitespace
 * - Normalize multiple spaces
 */
function normalize(text) {
  if (typeof text !== 'string') return '';
  return text.normalize('NFC').trim().replace(WHITESPACE, ' ');
}

/**
 * Tokenize Vietnamese text into words
 *
 * @param {string} text - Input Vietnamese text
 * @param {Object} [options] - Tokenization options
 * @param {boolean} [options.keepPunctuation=false] - Keep punctuation as separate tokens
 * @param {boolean} [options.lowercase=false] - Convert tokens to lowercase
 * @param {boolean} [options.joinCompound=true] - Join compound words with underscore
 * @returns {string[]} Array of tokens
 */
function tokenize(text, options = {}) {
  const {
    keepPunctuation = false,
    lowercase = false,
    joinCompound = true,
  } = options;

  if (!text || typeof text !== 'string') return [];

  let normalized = normalize(text);

  // Extract punctuation positions if keeping them
  const punctuationTokens = [];
  if (keepPunctuation) {
    let match;
    const re = new RegExp(PUNCTUATION.source, 'g');
    while ((match = re.exec(normalized)) !== null) {
      punctuationTokens.push({ index: match.index, char: match[0] });
    }
  }

  // Remove punctuation for word segmentation
  const clean = normalized.replace(PUNCTUATION, ' ').replace(WHITESPACE, ' ').trim();
  if (!clean) return [];

  const syllables = clean.split(' ');
  const tokens = [];

  if (joinCompound) {
    let i = 0;
    while (i < syllables.length) {
      const matchLen = compoundTrie.longestMatch(syllables, i);
      if (matchLen >= 2) {
        const compound = syllables.slice(i, i + matchLen).join('_');
        tokens.push(compound);
        i += matchLen;
      } else {
        tokens.push(syllables[i]);
        i++;
      }
    }
  } else {
    tokens.push(...syllables);
  }

  // Insert punctuation tokens back
  if (keepPunctuation) {
    for (const p of punctuationTokens) {
      tokens.push(p.char);
    }
  }

  if (lowercase) {
    return tokens.map((t) => t.toLowerCase());
  }

  return tokens;
}

/**
 * Split text into sentences
 * @param {string} text
 * @returns {string[]}
 */
function splitSentences(text) {
  if (!text) return [];
  return text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Count syllables in Vietnamese text
 * @param {string} text
 * @returns {number}
 */
function countSyllables(text) {
  if (!text) return 0;
  return normalize(text)
    .replace(PUNCTUATION, '')
    .split(WHITESPACE)
    .filter(Boolean).length;
}

/**
 * Add custom compound words to the dictionary
 * @param {string[]} words - Array of compound word phrases
 */
function addCompoundWords(words) {
  for (const word of words) {
    COMPOUND_WORDS.add(word);
    compoundTrie.insert(word);
  }
}

module.exports = {
  tokenize,
  normalize,
  splitSentences,
  countSyllables,
  addCompoundWords,
  COMPOUND_WORDS,
};
