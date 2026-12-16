# Champion Codex • Website Giới Thiệu Tướng

Website giới thiệu danh sách tướng, chi tiết kỹ năng (hiển thị bằng hình ảnh minh họa), bộ sưu tập trang phục và trang Admin CRUD lưu trữ dữ liệu dạng JSON (không cần database).

## Công nghệ sử dụng

- **React + TypeScript + Vite**
- **Tailwind CSS v4**
- **React Router DOM** (`HashRouter` tương thích tốt với GitHub Pages)
- **Lucide React**

## Cấu trúc thư mục chính

- `public/data/champions.json`: File dữ liệu JSON gốc lưu danh sách tướng, kỹ năng và trang phục.
- `public/images/skills/`: Hình ảnh minh họa kỹ năng mặc định.
- `src/services/championService.ts`: Lớp service xử lý dữ liệu (hiện tại đọc từ `champions.json` + lưu chỉnh sửa CRUD tạm thời vào `localStorage`, sẵn sàng thay bằng REST API khi ghép Backend).
- `src/pages/ChampionListPage.tsx`: Trang danh sách tướng kèm tìm kiếm, lọc theo vai trò và độ khó.
- `src/pages/ChampionDetailPage.tsx`: Trang chi tiết tướng (Hero Banner, Kỹ năng với ảnh minh họa thay cho video, Trang phục hiện có).
- `src/pages/AdminPage.tsx`: Trang quản trị CRUD + Export/Import JSON.

## Chạy dự án ở máy local

```bash
npm install
npm run dev
```

## Quy trình cập nhật dữ liệu JSON lên GitHub

1. Mở trang **Admin** (`/#/admin`).
2. Thêm, sửa, xóa, nhân bản tướng, kỹ năng và trang phục trực tiếp trên giao diện.
3. Nhấn **Export JSON** để tải file `champions.json`.
4. Ghi đè file vừa tải vào `public/data/champions.json` và `git push` lên GitHub.
