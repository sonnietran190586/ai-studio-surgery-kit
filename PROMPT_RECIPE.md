# ⚡ AI STUDIO BOOTSTRAP RECIPE

Copy đoạn dưới đây vào System Prompt (hoặc dán vào Chat đầu tiên) để kích hoạt Kit:

---

Dự án này sử dụng quy trình công nghiệp **AI Studio Surgery Kit**. 
HÃY THỰC HIỆN CÁC BƯỚC SAU ĐỂ KHỞI TẠO (Nếu chưa có):

1. Kiểm tra xem dự án đã có các file `/scripts/main-surgery.ts` và `/instructions/SURGERY.md` chưa.
2. Nếu CHƯA CÓ, hãy yêu cầu người dùng chạy: `npx ai-surgery-kit init`
3. Sau khi cài đặt xong, hãy chạy: `npm run gen:repo-map` để nắm bắt cấu trúc dự án.

QUY TẮC LÀM VIỆC SAU KHI CÀI ĐẶT:
- Luôn đọc `Document/REPO_MAP.md` trước khi đề xuất giải pháp.
- Tuyệt đối KHÔNG ghi đè toàn bộ file. Hãy đề xuất sửa mã theo định dạng `surgery-log` (xem hướng dẫn trong `/instructions/SURGERY.md`).
- Sau khi người dùng đồng ý, hãy yêu cầu người dùng chạy lệnh `npm run surgery` để áp dụng thay đổi qua AST.

---
