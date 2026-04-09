# 🤝 Hướng dẫn đóng góp

Cảm ơn bạn đã quan tâm đến dự án **Everything Vietnamese Chatbot**! Mọi đóng góp đều được hoan nghênh.

## 📋 Cách đóng góp

### 1. Báo lỗi (Bug Reports)

Nếu bạn gặp lỗi, hãy tạo Issue với thông tin:

- **Mô tả lỗi**: Lỗi gì xảy ra?
- **Các bước tái tạo**: Làm sao để tái tạo lỗi?
- **Kết quả mong đợi**: Bạn mong đợi điều gì xảy ra?
- **Screenshots**: Nếu có
- **Môi trường**: Node version, OS, platform (Zalo/FB/Telegram)

### 2. Yêu cầu tính năng (Feature Requests)

Tạo Issue với label `enhancement`:

- Mô tả tính năng bạn muốn
- Tại sao tính năng này hữu ích?
- Ví dụ cách sử dụng

### 3. Pull Requests

#### Setup môi trường

```bash
# Fork repo trước, sau đó:
git clone https://github.com/YOUR_USERNAME/everything-vietnamese-chatbot.git
cd everything-vietnamese-chatbot
npm install

# Tạo branch mới
git checkout -b feature/your-feature-name
```

#### Coding Guidelines

1. **Code style**: Sử dụng ESLint config có sẵn
2. **Comments**: Viết comments bằng tiếng Việt hoặc tiếng Anh
3. **Naming**: camelCase cho variables, PascalCase cho classes
4. **Tests**: Viết tests cho features mới

#### Commit Messages

Sử dụng format:

```
type(scope): message

Types:
- feat: Tính năng mới
- fix: Sửa lỗi
- docs: Cập nhật documentation
- style: Format code
- refactor: Refactor code
- test: Thêm tests
- chore: Maintenance tasks
```

Ví dụ:
```
feat(zalo): thêm support cho Zalo ZNS
fix(nlp): sửa lỗi tokenize từ có dấu
docs(readme): cập nhật hướng dẫn cài đặt
```

#### Trước khi tạo PR

```bash
# Chạy tests
npm test

# Chạy linter
npm run lint

# Đảm bảo code build được
npm run build
```

## 🎯 Các lĩnh vực cần đóng góp

### Ưu tiên cao

- [ ] **Vietnamese NLP**: Cải thiện accuracy của intent detection
- [ ] **Từ lóng mới**: Cập nhật từ điển slang Gen Z
- [ ] **Templates**: Thêm templates cho ngành mới

### Ưu tiên trung bình

- [ ] **Integrations**: Thêm platforms mới (Viber, Instagram, etc.)
- [ ] **Testing**: Viết thêm test cases
- [ ] **Documentation**: Cải thiện docs

### Good First Issues

Các issues phù hợp cho người mới:

- Sửa typos trong documentation
- Thêm từ lóng vào từ điển
- Viết examples mới
- Dịch docs sang tiếng Anh

## 📁 Cấu trúc dự án

```
src/
├── core/           # Core classes (VietBot, etc.)
├── integrations/   # Platform connectors
├── nlp/            # NLP utilities
├── templates/      # Industry templates
├── testing/        # Testing framework
└── analytics/      # Analytics & dashboard
```

## 🔍 Code Review Process

1. Tạo PR với description đầy đủ
2. Chờ CI/CD pass
3. Reviewer sẽ review trong 2-3 ngày
4. Address feedback nếu có
5. Merge sau khi approved

## 📞 Liên hệ

- **Issues**: Dùng cho bugs và feature requests
- **Discussions**: Dùng cho questions và ideas
- **Email**: your.email@example.com

## 🙏 Cảm ơn

Cảm ơn tất cả contributors đã giúp dự án phát triển!

---

<p align="center">
  Made with ❤️ by Vietnamese Developers
</p>
