# Quy trình cập nhật (đọc trước khi sửa gì trong repo này)

**Artifact "My Serectary" là nguồn duy nhất của giao diện.**
- Slug: `8f7b84cd-bd7f-4827-b4a3-93c26fc587a4`
- Địa chỉ: https://claude.ai/artifact/JidnHcpUGq8Fj4Znc9JXEs

**Từ 22/12/2026 mọi lần đẩy code My Serectary đều vào repo này** (Worker `myserectary`, https://myserectary.duyminh.io.vn). Repo `Tro-ly-ca-nhan` giữ nguyên bản Trợ lý cá nhân cũ, không đồng bộ My Serectary vào đó.

Repo này dựng theo repo riêng tư `drduyminh/Tro-ly-ca-nhan` (cùng máy chủ, khác giao diện). Repo này **công khai**: không ghi email, khoá hay dữ liệu cá nhân vào mã. Ngoại lệ duy nhất: thẻ liên hệ (`#foot`) mà người dùng tự đặt trong `index.html`.

Mọi thay đổi giao diện đều sửa trong artifact, không sửa ở đây. Các file `public/app.js`, `public/app.css`, `public/sport.js`, `public/bantin.js`, `public/office*.js`, `public/office*.css`, `public/three-0.160.0.min.js`, `public/index.html`, `public/avatar.jpg`, `public/staff/` và `public/canh/` chỉ là bản chép từ artifact.

## Khi người dùng bảo "đẩy code lên GitHub / Cloudflare"
0. Chỉ làm khi người dùng đã xem và duyệt bản artifact (bảo "được"). Mọi lần đẩy lên `main` đều tự deploy ngay. Chưa duyệt thì dừng ở artifact.
1. Đọc artifact: `get_artifact` lấy version, `list_files` lấy danh sách file. Sau đó `read_file` với `paths` để tải mọi file (`app.js`, `app.css`, `index.html`, `avatar.jpg`…) vào một thư mục mới rỗng, đúng tên file.
2. Chạy `node scripts/sync-artifact.mjs <thư mục đó> <version>`. Script làm các việc sau:
   - chép nguyên vẹn mọi file trừ `index.html`, kể cả thư mục con (`staff/`);
   - biến đổi `index.html`: nạp `runtime.js` thay cho `app.js`, chuyển các `<script>` đi sau app.js (như `office.js`) vào `data-after` để `runtime.js` nạp chúng sau app.js, thêm thẻ PWA, đổi chữ Claude thành Gemini;
   - ghi `public/artifact.json`.

   Script dừng lại nếu:
   - `app.js` thiếu dòng `const SRV=!!window.__ME`;
   - artifact dùng capability mà `public/runtime.js` chưa giả lập.

   Gặp capability mới thì thêm phần giả lập vào `public/runtime.js`, và vào `src/` nếu cần, rồi chạy lại script.
3. Chạy `npm ci && npm test`. Phải đạt hết.
4. Commit với lời nhắn `Đồng bộ từ artifact <version>` rồi `git push origin main`. Cloudflare Workers Builds tự deploy lên https://myserectary.duyminh.io.vn (và https://myserectary.drduyminh.workers.dev).
5. Kiểm tra `/healthz` trả về `ok`.

## Chế độ máy chủ trong app.js
- `const SRV=!!window.__ME`: `runtime.js` đặt `window.__ME` trước khi nạp `app.js`, còn trong Claude thì không có biến này.
- `AIN` là tên AI hiển thị: `'Gemini'` trên máy chủ, `'Claude'` trong artifact.
- Phần chỉ dành cho máy chủ được bọc trong `SRV`: nút Đăng xuất và Xoá tài khoản, ô "Tên của tôi trong lịch trực", thông báo lỗi Google, chân trang cá nhân hoá.
- Khi sửa artifact, giữ nguyên các nhánh `SRV` này.

## File chỉ có ở máy chủ (artifact không được trùng tên)
`runtime.js`, `sw.js`, `pwa.css`, `manifest.webmanifest`, `_headers`, các biểu tượng `*.png` và `artifact.json`.
