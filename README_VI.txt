FUN COIN – BỘ MÃ NGUỒN WEBSITE HOÀN CHỈNH (BẢN 1.0)

TÍNH NĂNG ĐÃ CÓ
- Giao diện tiếng Việt, tương thích điện thoại và máy tính.
- Đăng ký bằng tên hiển thị, email và mật khẩu.
- Đăng nhập / đăng xuất; phiên đăng nhập bằng cookie HttpOnly.
- Mỗi tài khoản mới nhận 1.000 FC xu chào mừng.
- Điểm danh mỗi ngày nhận 100 FC (mỗi ngày một lần theo UTC).
- Trò chơi đố vui (+20 FC nếu đúng), đoán số (+10 FC nếu đúng).
- Ví xu, lịch sử giao dịch và bảng xếp hạng.
- Trang quản trị: thống kê, danh sách thành viên, lịch sử giao dịch, cộng/trừ xu có ghi nhật ký.
- Dữ liệu lưu trong SQLite trên máy chủ.
- Giới hạn tốc độ API, hash mật khẩu bằng bcrypt, xác thực JWT trong cookie HttpOnly.

CÁCH CHẠY THỬ TRÊN MÁY TÍNH
Yêu cầu Node.js 20 trở lên.
1. Giải nén ZIP.
2. Mở Terminal/CMD trong thư mục FUN_COIN_Complete.
3. Chạy: npm install
4. Sao chép .env.example thành .env.
5. Sửa các giá trị trong .env:
   - JWT_SECRET: chuỗi ngẫu nhiên dài ít nhất 32 ký tự.
   - ADMIN_EMAIL: email quản trị của bạn.
   - ADMIN_PASSWORD: mật khẩu quản trị mạnh, ít nhất 12 ký tự.
6. Chạy: npm start
7. Mở: http://localhost:3000

ĐƯA WEBSITE LÊN INTERNET
Bộ mã nguồn đã chuẩn bị để triển khai trên dịch vụ Node.js hosting (ví dụ Render hoặc VPS).
Các bước tổng quát:
1. Tạo tài khoản hosting và đưa toàn bộ thư mục dự án lên GitHub riêng tư hoặc tải lên hosting.
2. Tạo Web Service dạng Node.
3. Build command: npm install
4. Start command: npm start
5. Thêm Environment Variables theo .env.example; tuyệt đối không đăng tải .env lên GitHub.
6. Cần dùng ổ đĩa lưu trữ bền vững (persistent disk) gắn tại thư mục dự án /data để SQLite không mất dữ liệu khi máy chủ khởi động lại/triển khai lại.
7. Sau khi deploy, hosting sẽ cung cấp URL công khai. Gắn tên miền riêng nếu muốn.

LƯU Ý QUAN TRỌNG
- Đây là mã nguồn ứng dụng, KHÔNG có nghĩa website đã được xuất bản công khai. Cần tài khoản hosting và thao tác triển khai.
- Không gửi mật khẩu quản trị, JWT_SECRET hoặc thông tin đăng nhập cho người khác.
- Admin được tạo lần đầu từ ADMIN_EMAIL và ADMIN_PASSWORD trong biến môi trường. Đổi mật khẩu quản trị ngay sau khi cài đặt; bản hiện tại chưa có trang đổi mật khẩu.
- Với hệ thống thực tế quy mô lớn, nên chuyển SQLite sang PostgreSQL, bổ sung xác minh email, khôi phục mật khẩu, CSRF hardening, nhật ký bảo mật, backup tự động và kiểm thử độc lập.
- Xu chỉ là điểm giải trí nội bộ, không có giá trị tiền tệ; không mua bán, nạp, rút, chuyển nhượng hoặc đổi thành tiền/tài sản. Không dùng hệ thống để nhận cược hoặc trả thưởng bằng tiền.
- Trò chơi và phần thưởng hiện ở mức đơn giản, cần kiểm thử trước khi mở cho công chúng.


CAP NHAT PHIEN BAN DANG KY BANG SO DIEN THOAI
- Dang ky moi can ho ten that, ten dang nhap, email, so dien thoai, mat khau va xac nhan mat khau.
- Thanh vien dang nhap bang so dien thoai + mat khau. Tai khoan cu chua co so dien thoai van co the dang nhap bang email de tuong thich.
- Admin van dang nhap bang email + mat khau.
- Trang quan tri hien thi ho ten, ten dang nhap, so dien thoai va email.
- Cac cot ho ten/so dien thoai duoc them bang migration an toan, khong xoa bang users hay so du xu cu.
- Render trust proxy duoc dat cho mot reverse proxy.
- Thu thach nhanh duoc tach endpoint va thuong +10 FC moi ngay, khong goi nham endpoint do vui +20 FC.

LUU Y TRUOC KHI DEPLOY
- Hay sao luu database hien tai (data/funcoin.sqlite) truoc khi deploy.
- Render Free voi SQLite tren disk tam thoi co the mat du lieu khi restart/redeploy; nen dung persistent disk/database truoc khi mo rong cho nhieu nguoi dung.
- Khong chia se ADMIN_PASSWORD hoac JWT_SECRET cong khai. Neu mat khau admin da tung duoc gui trong chat/anh, hay doi mat khau rieng.
