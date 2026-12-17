# MySerectary 2.0 — bản chạy trên Cloudflare

Giao diện văn phòng isometric 9 nhân viên của artifact "MySerectary 2.0", chạy trên cùng kiểu máy chủ với web app Trợ lý cá nhân. Dữ liệu nằm trong CSDL D1 riêng, không chung với Trợ lý cá nhân.

Web app cài được lên điện thoại (iOS, Android) như một app thường. Mỗi người đăng nhập bằng Google và có bộ dữ liệu riêng: công việc, tài liệu, lịch, thư viện NCKH. App đồng bộ Google Calendar và Drive, tra PubMed, có trợ lý AI (Gemini) và đọc được ảnh lịch trực, lịch mổ.

## Kiến trúc

- `src/` — máy chủ chạy trên **Cloudflare Workers**: đăng nhập Google, API dữ liệu, cầu nối Calendar/Drive/PubMed, gọi Gemini.
- Dữ liệu lưu trong **Cloudflare D1** (SQLite). Bảng được tạo tự động ở lần chạy đầu.
- `public/` — giao diện. `runtime.js` thay các hàm của Claude artifact bằng lệnh gọi tới máy chủ. Có thêm `manifest.webmanifest`, `sw.js` và biểu tượng để cài như app (PWA).
- Refresh token của Google được mã hoá AES-256-GCM trước khi lưu.
- Mỗi người có hạn mức AI mỗi ngày (`AI_DAILY_LIMIT`, mặc định 150 lượt) để chặn chi phí vượt tầm.
- `wrangler.jsonc` chứa cấu hình chung. Các khoá bí mật đặt riêng trong Cloudflare, không nằm trong mã.

## Việc bác cần làm (khoảng 15 phút)

Bác đã có ứng dụng Google (OAuth) và khoá Gemini từ web app Trợ lý cá nhân, nên dùng lại được, không phải tạo mới.

### 1. Đưa app lên Cloudflare
1. Vào **dash.cloudflare.com → Workers & Pages → Create → Import a repository**, chọn repo `myserectary`.
2. Giữ nguyên cấu hình mặc định (Deploy command: `npx wrangler deploy`) rồi bấm **Deploy**. Tên Worker lấy từ `wrangler.jsonc` là `myserectary`, nên địa chỉ là **https://myserectary.drduyminh.workers.dev**.
3. Cơ sở dữ liệu D1 `myserectary` được tạo ở lần deploy đầu. Sau đó vào **Storage & Databases → D1 → myserectary**, chép *Database ID*, rồi thêm `"database_id": "<ID>"` vào dòng `d1_databases` trong `wrangler.jsonc` và commit (hoặc nhắn Claude làm). Nếu build báo lỗi D1 thì tự tạo database tên `myserectary` rồi làm như trên.

### 2. Thêm địa chỉ mới vào ứng dụng Google
Vào **console.cloud.google.com → Google Auth Platform → Clients**, mở client đang dùng cho Trợ lý cá nhân, thêm vào *Authorized redirect URIs*:
`https://myserectary.drduyminh.workers.dev/auth/callback`

### 3. Đặt biến và khoá trong Cloudflare
Vào Worker `myserectary` → **Settings → Variables and Secrets → Add**:

| Tên | Loại | Giá trị |
|---|---|---|
| `ALLOWED_EMAILS` | Text | email Google được dùng app, cách nhau bằng dấu phẩy. **Chưa đặt thì không ai đăng nhập được** |
| `OWNER_EMAIL` | Text | email của bác |
| `SESSION_SECRET` | Secret | chuỗi ngẫu nhiên **ít nhất 24 ký tự** (khác với của Trợ lý cá nhân) |
| `GOOGLE_CLIENT_ID` | Secret | giống Worker `tro-ly-ca-nhan` |
| `GOOGLE_CLIENT_SECRET` | Secret | giống Worker `tro-ly-ca-nhan` |
| `GEMINI_API_KEY` | Secret | giống Worker `tro-ly-ca-nhan` |
| `NCBI_API_KEY`, `NCBI_EMAIL` | Secret | tuỳ chọn |

Repo này công khai, nên email và khoá chỉ đặt ở Cloudflare, không ghi vào mã. Đừng đổi `SESSION_SECRET` sau khi đã dùng.

### 4. Mở app và cài lên điện thoại
Mở https://myserectary.drduyminh.workers.dev, đăng nhập Google, rồi cài lên màn hình chính:
- **iPhone (Safari):** nút *Chia sẻ* → *Thêm vào MH chính*.
- **Android (Chrome):** menu ⋮ → *Cài đặt ứng dụng*.

### Thêm người dùng
Thêm email vào `ALLOWED_EMAILS` trong Cloudflare, và vào *Test users* của ứng dụng Google.

## Trạng thái ứng dụng Google — cần biết

- Ở trạng thái *Testing*: tối đa 100 người dùng thử, và **quyền Calendar/Drive hết hạn sau 7 ngày**. Hết hạn thì vào Cài đặt → Đăng xuất → đăng nhập lại.
- Muốn dùng lâu dài thì bấm **Publish app**. Khi chưa xác minh, app vẫn giới hạn 100 người và hiện cảnh báo "ứng dụng chưa được xác minh". Người dùng bấm *Nâng cao → tiếp tục* để vào. Muốn bỏ cảnh báo thì phải gửi Google xác minh: các scope `calendar` và `drive.readonly` là scope nhạy cảm, quy trình lâu.
- Muốn bớt thủ tục thì thêm biến `DRIVE_SEARCH_ALL` = `0`. Khi đó app không xin `drive.readonly` và chỉ tìm được file do chính app tạo.

## Chi phí

- **Cloudflare Workers + D1, gói Free:** 0 đồng.
  - Giới hạn: 100.000 lượt gọi/ngày, D1 tối đa 500 MB, khoảng 10 ms CPU mỗi lượt. Thời gian chờ Google hay Gemini trả lời không tính vào giới hạn CPU.
  - Thừa cho dùng cá nhân hoặc một nhóm nhỏ.
  - Nếu thấy lỗi `1102` (vượt giới hạn CPU), nâng lên gói Workers Paid 5 USD/tháng.
- **Gemini API:** miễn phí trong hạn mức của Google. Vượt hạn mức, hoặc bật thanh toán để bảo vệ dữ liệu, thì trả theo lượt dùng.

## Chạy thử trên máy (cho người lập trình)

```bash
npm install
npm test          # 23 bài kiểm tra: chạy Worker + D1 thật bằng wrangler dev, dịch vụ Google/Gemini/PubMed là giả
node test/dev.js  # mở http://127.0.0.1:8787, đăng nhập giả để thử giao diện
```

Cần Node 22.13 trở lên.

## Dữ liệu người bệnh — cần lưu ý

- Không nhập họ tên, mã bệnh án hoặc ảnh có thông tin định danh người bệnh vào trợ lý AI hay thư viện nếu chưa có quy định cho phép của bệnh viện.
- Lịch mổ và ảnh lịch trực có thể chứa tên người bệnh. Nội dung đó được gửi tới Google (Gemini API) để đọc; xem lưu ý về gói miễn phí ở bước 1.
- Dữ liệu nằm trên hạ tầng của Cloudflare, ngoài Việt Nam. Với dữ liệu cá nhân, tham khảo Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.
- Mỗi người có thể tự xoá tài khoản và toàn bộ dữ liệu ở **Cài đặt → Tài khoản → Xoá tài khoản & dữ liệu**. Thao tác này đồng thời thu hồi quyền Google.

## Hạn chế đã biết

- Lệnh đọc ảnh lịch trực, lịch mổ được viết theo mẫu bảng của Bệnh viện Đa khoa Đồng Tháp. Bệnh viện khác có thể cần chỉnh lại `LT_PROMPT` trong `public/app.js`.
- Tên của mỗi người trong lịch trực được tự đoán từ tên Google. Chỉnh ở **Cài đặt → Tên của tôi trong lịch trực**.
- Lịch thi đấu: chủ app (`OWNER_EMAIL`) mặc định theo dõi Arsenal. Người khác chỉ thấy ô lịch thi đấu sau khi chọn đội trong Cài đặt.
- Trên iPhone, đăng nhập Google từ app đã cài có thể mở trong một cửa sổ Safari nhỏ. Nếu sau khi đăng nhập app chưa vào được, hãy đóng hẳn app rồi mở lại.
- Trả lời AI hiện ra một lần, chưa hiện dần từng chữ.
- D1 tự lưu bản khôi phục 7 ngày (Time Travel, gói Free). Ngoài ra nên dùng **Cài đặt → Sao lưu & khôi phục** định kỳ.
