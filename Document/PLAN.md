# KẾ HOẠCH DỰ ÁN: GEMINI DESKTOP PORTABLE

## 1. Thông tin chung
- Thiết kế: Bold Typography (Dark Mode mạnh, Contrast cao)
- Ngôn ngữ & Nền tảng: React, TypeScript, Vite, Tailwind CSS. Định hướng bundle bằng Tauri sau.

## 2. Các giai đoạn triển khai
### Giai đoạn 1: Prototype Giao diện (Đang thực hiện)
- [x] Tạo file kế hoạch.
- [ ] Dựng khung Desktop App: Title bar, Sidebar, Main Chat, Status Bar.
- [ ] Áp dụng style Bold Typography (chữ "GEMINI LOCAL" siêu lớn, viền gắt, dark mode).
- [ ] Ráp các component React tĩnh.

### Giai đoạn 2: Tích hợp logic AI (Đang thực hiện)
- [x] Connect với module `@google/genai` (Sử dụng SDK mới nhất).
- [x] Xử lý luồng chat AI-User (Hỗ trợ Streaming response).
- [x] Tích hợp Chat UI vào Layout (Hệ thống tin nhắn, auto-scroll).
- [ ] Lưu trữ lịch sử (local storage).
- [x] Cấu hình Dynamic Model & System Instruction.

### Giai đoạn 3: Phân phối (Tauri)
- [ ] Tích hợp cấu hình build cục bộ (executable).

---
**CẬP NHẬT 19/04/2026 (Lần 2): PIVOT SANG NATIVE APP (ELECTRON)**
Nhận được chỉ thị từ User: Chuyển đổi mã nguồn Web hiện tại thành một ứng dụng Desktop thực thụ để có thể tải file `.zip` mã nguồn về, từ đó build ra `.exe` chạy trơn tru trên môi trường Local của Windows/Mac.

### Giai đoạn 2: Tích hợp Kiến trúc Desktop App (Electron)
- [ ] Cài đặt môi trường `electron`, `electron-builder`.
- [ ] Viết file `electron/main.js` để khởi tạo cửa sổ Desktop độc lập.
- [ ] Thiết lập luồng giao tiếp IPC (Inter-Process Communication) giữa UI (React) và Hệ thống (NodeJS) nếu cần.
- [ ] Cập nhật `package.json` bổ sung lệnh `npm run build:exe` (click 1 phát là xuất ra file chạy).

**CẬP NHẬT 19/04/2026 (Lần 3): REDESIGN UI - GOOGLE AI STUDIO LAYOUT**
User yêu cầu điều chỉnh Layout giống hệt giao diện Google AI Studio (3 cột: Sidebar điều hướng - Main Content/Grid - Right Panel Settings).

### Giai đoạn 4: Redesign & Polishing (Đã hoàn thành phần UI)
- [x] Tái cấu trúc `App.tsx` thành hệ thống 3 cột.
- [x] Đổi tên "Playground" thành "Notebook" & Logo "NoteLM Studio".
- [x] Cập nhật Typography: Bitcount Single (SemiBold 600).
- [x] Thêm nút "+" (New notebook) ở Sidebar & Header.
- [x] Tối ưu Responsive (Ẩn Settings Panel khi cần, toggle bằng nút Settings ở Header).
- [x] Fix Horizontal Scroll & Sidebar transitions.

---

**CẬP NHẬT 20/04/2026: KHỞI TẠO HỆ THỐNG PHÂN TÍCH & ĐỒNG BỘ NGỮ CẢNH**

### Giai đoạn 5: Analysis & Workspace Management
- [x] Cài đặt `web-tree-sitter` (Phân tích mã nguồn).
- [ ] Cài đặt `clay-good/spec-gen` từ Github (Tự động tạo Repo Map).
- [x] Tạo `GEMINI.md` (Persona & Rules cho AI).
- [x] Di chuyển dự án vào thư mục `NoteLM_Project` (Cấu trúc phân tách logic/tài liệu).
- [x] Tạo `REPOMAP.md` trong `Document` để đồng bộ cấu trúc.

---

**CẬP NHẬT 22/04/2026: RÃ ĐÔNG COMPONENT (SURGICAL EXTRACTION)**
Kế hoạch tái cấu trúc không để lại sẹo:

### Giai đoạn 1: Tách mạch máu (Data Model & Constants)
- [x] Khoanh vùng các Type/Interface (`Mode`, `Message`, `ApiKey`) và đưa ra `src/types/index.ts`.
- [x] Rút các biến tĩnh (list Models mặc định) sang `src/utils/constants.ts`.
- [x] Cập nhật lại các file `App.tsx`, `geminiService.ts` lấy dữ liệu từ ống dẫn chung này.

### Giai đoạn 2: Bóc tách da thịt ngoại vi (UI Components)
- [x] Tách các thành phần tĩnh (Sidebar, Header, Tooltip) sang `src/components/layout/` và `src/components/ui/`.

### Giai đoạn 3: Khắc xuất khối não bộ phụ (Settings & Chat)
- [x] Rút code chức năng Cài đặt sang `src/components/settings/SettingsView.tsx`.
- [x] Rút ChatWindow và ChatMessage ra component riêng.

### Giai đoạn 4: Khâu ráp & Đồng bộ RAG
- [x] Ghép trở lại vào `App.tsx` thông qua imports.
- [x] Chạy lệnh `npm run gen:repo-map` (đã sử dụng `npx tsx`).

