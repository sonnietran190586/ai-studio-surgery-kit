# 🛠️ AI Studio Surgery Kit

Bộ công cụ (Toolkit) chuyên dụng để tối ưu hóa quy trình làm việc giữa Con người và AI trong môi trường **AI Studio Build**.

## 🚀 Tính năng cốt lõi
- **AST Surgery**: Thay vì ghi đè toàn bộ file (tốn token và rủi ro), Kit sử dụng `ts-morph` để sửa chính xác từng Function, Class, hoặc Import.
- **Repo Map Sync**: Tự động tạo bản đồ dự án (`REPO_MAP.md`) giúp AI nắm bắt cấu trúc toàn diện mà không cần đọc hết code.
- **Rules-Driven**: Hệ thống chỉ dẫn (`/instructions`) đã được tối ưu hóa qua hàng trăm turn để AI đạt hiệu suất cao nhất.

## 📦 Cài đặt (Dành cho App mới)

Trong System Prompt hoặc khung Chat của App mới, hãy chạy lệnh sau:

```bash
npx ai-surgery-kit init
```
*(Lưu ý: Nếu package chưa publish lên NPM, bạn có thể trỏ trực tiếp tới GitHub)*

## 🧩 Cấu trúc sau khi cài đặt
- `/scripts`: Động cơ phẫu thuật và quét Map.
- `/instructions`: Bộ quy tắc (UI, Dev, Surgery).
- `AGENTS.md`: File cấu hình điều hướng chính.
- `Document/REPO_MAP.md`: Bản đồ dự án dành cho AI.

## 📋 Lệnh AI sử dụng
- `npm run gen:repo-map`: Cập nhật bản đồ dự án.
- `npm run surgery`: Thực thi kế hoạch sửa mã (AI tự gọi sau khi bạn đồng ý).

## 📤 Đẩy lên GitHub (Lệnh nhanh)

Nếu bạn muốn lưu trữ bộ Kit này để dùng cho dự án khác, hãy chạy các lệnh sau trên terminal máy bạn:

```bash
git init
git add .
git commit -m "feat: AI Studio Surgery Kit v1.0"
git branch -M main
git remote add origin https://github.com/your-username/ai-surgery-kit.git
git push -u origin main
```

---
*Phát triển bởi Sonnie Tran - Tối ưu cho kỷ nguyên AI Coding.*
