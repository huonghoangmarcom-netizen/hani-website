# Hướng dẫn Xuất bản & Quản trị Website Cá nhân — Hoàng Thị Hường (Hani)

Website được xây dựng theo kiến trúc **tĩnh hoàn toàn (không cần cài Node.js hay build code)**, giúp bạn đưa lên mạng **100% miễn phí** và tự chỉnh sửa mọi nội dung trực tiếp trên trình duyệt.

---

## 1. Cách đưa website lên mạng miễn phí & mở trang quản trị

### Cách A (Khuyên dùng để vào trực tiếp `/admin` bằng Decap CMS)
1. Tạo 1 kho (Repository) miễn phí trên [GitHub](https://github.com) (ví dụ: `hani-website`) và tải toàn bộ thư mục này lên (chỉ cần kéo thả file trực tiếp trên web GitHub).
2. Đăng ký tài khoản [Netlify](https://www.netlify.com/) miễn phí bằng chính tài khoản GitHub vừa tạo.
3. Chọn **Add new site → Import an existing project → GitHub → chọn repo `hani-website` → Deploy site** (để trống mục Build command, Publish directory là `.`).
4. Trong trang quản trị Netlify, vào **Site configuration → Identity → Enable Identity** → kéo xuống mục **Services → Git Gateway → Enable Git Gateway**.
5. Mời email của bạn (`huonghoang.marcom@gmail.com`) ở tab **Identity → Invite users** và đặt mật khẩu.
6. Từ giờ trở đi, chỉ cần truy cập **`https://ten-web-cua-ban.netlify.app/admin`** là bạn có giao diện quản trị tiếng Việt trực tiếp ngay trên web!

### Cách B (Chỉ dùng duy nhất 1 tài khoản GitHub — dùng Pages CMS)
1. Tải toàn bộ thư mục lên kho GitHub công khai và bật **Settings → Pages → Deploy from branch `main`**.
2. Truy cập **[app.pagescms.org](https://app.pagescms.org)** và bấm **Sign in with GitHub**.
3. Chọn repo `hani-website` — Pages CMS sẽ tự động nhận diện file `.pages.yml` đã cấu hình sẵn để bạn chỉnh sửa ngay lập tức!

---

## 2. Hướng dẫn các thao tác thường dùng

- **Bật / Tắt mục Dịch vụ & Bảng giá:**
  Vào mục **1. Cài đặt chung & Bật/Tắt Dịch vụ** → gạt công tắc **Hiển thị mục Dịch vụ / Bảng giá** sang Bật/Tắt → bấm **Publish**. Website sẽ tự động ẩn/hiện cả mục Dịch vụ lẫn nút trên thanh menu.
- **Thêm / Sửa / Xóa Dự án:**
  Vào mục **3. Dự án / Sản phẩm** → thêm mới, sửa, kéo thả sắp xếp hoặc xóa dự án, tải ảnh trực tiếp và viết nội dung chi tiết.
- **Viết bài Blog (chèn ảnh & chèn video):**
  Vào mục **4. Blog / Bài viết** → chọn chuyên mục (ví dụ: *Kế hoạch kiếm tiền*, *Marketing & MarCom*, *Kinh nghiệm sống*, *Quản trị & Đội nhóm*).
  - Để chèn **video đầu bài**: dán link YouTube (ví dụ link kênh `@tanpofamily` của bạn) vào ô **Link Video**.
  - Để chèn **video giữa bài viết**: dán link YouTube trên một dòng riêng trong phần Nội dung bài viết.
  - Để chèn **ảnh giữa bài viết**: bấm nút chèn ảnh trên thanh soạn thảo.
- **Cập nhật file CV (PDF):**
  Vào mục **1. Cài đặt chung** → tải file PDF mới ở trường **File CV (PDF)** (hoặc ghi đè trực tiếp file `assets/docs/Hoang-Thi-Huong-CV.pdf`).

---

## 3. Kích hoạt Form Liên hệ nhận thông báo về Email

Form liên hệ đang được kết nối sẵn tới **`huonghoang.marcom@gmail.com`** qua dịch vụ miễn phí FormSubmit:
1. Sau khi đưa website lên mạng, hãy tự điền thử 1 tin nhắn trong mục **Liên hệ** và bấm gửi.
2. Mở hộp thư **`huonghoang.marcom@gmail.com`**, bạn sẽ thấy 1 email xác nhận từ **FormSubmit** → bấm nút **Activate Form** (chỉ cần làm đúng 1 lần duy nhất).
3. Từ lần thứ 2 trở đi, mọi tin nhắn từ nhà tuyển dụng và độc giả sẽ tự động bay thẳng về Gmail của bạn dưới dạng bảng rất gọn gàng!
