# Yêu cầu bản đầu (MVP): Quản lý căn hộ & cư dân

Tên tạm: **NhàChung**. Đây là phần mềm bán cho nhiều tòa nhà: một hệ thống phục vụ nhiều công ty quản lý, dữ liệu của mỗi bên tách riêng.

## 1. Ai dùng

- **Chủ sản phẩm (Hoon)**: tạo tài khoản cho công ty quản lý mới, khóa/mở tài khoản, xem số tòa và số căn mỗi khách đang dùng.
- **Ban quản lý tòa nhà** (dùng web trên máy tính):
  - Quản trị: được làm mọi thứ trong tòa mình, kể cả thêm nhân viên.
  - Lễ tân: xem, thêm, sửa cư dân, xe và thẻ. Không được xóa, không được sửa cấu trúc tòa.
  - Kế toán: hiện chỉ được xem. Quyền này để dành cho phần thu phí sau này.
- **Cư dân** (dùng app điện thoại): chủ hộ, người thuê, thành viên trong hộ.

## 2. Chức năng

### 2.1 Cấu trúc tòa nhà (web)
- Cấu trúc gồm 4 cấp: Dự án → Tòa → Tầng → Căn hộ.
- Mỗi căn hộ có: mã căn (ví dụ A-12.05), tầng, diện tích (m²), loại căn (studio, 1PN, 2PN, 3PN, shophouse), số phòng ngủ, hướng, ghi chú.
- Trạng thái căn tự suy ra từ cư dân đang ở: **Trống**, **Chủ ở**, **Cho thuê**.
- Tạo nhanh hàng loạt: nhập "tầng 1–30, mỗi tầng 8 căn, mã theo mẫu A-{tầng}.{số}" là sinh đủ căn.
- Sơ đồ tầng: lưới các căn, tô màu theo trạng thái, bấm vào một căn để mở chi tiết.

### 2.2 Cư dân (web)
- Thông tin: họ tên, số điện thoại, CCCD, ngày sinh, email.
- Gắn vào căn hộ với vai trò **Chủ hộ**, **Người thuê** hoặc **Thành viên**, kèm quan hệ với chủ hộ (vợ/chồng, con...).
- Một người có thể gắn với nhiều căn, ví dụ một chủ sở hữu 2 căn.
- **Chuyển vào / chuyển ra** có ngày cụ thể. Không xóa cư dân mà giữ lại lịch sử: căn này trước đây ai ở, từ ngày nào tới ngày nào.
- Tạm trú/tạm vắng: ghi nhận ngày bắt đầu, ngày kết thúc và trạng thái đã khai báo với công an hay chưa.
- Tìm theo tên, số điện thoại hoặc mã căn. Lọc theo tòa, trạng thái căn, vai trò.

### 2.3 Xe & thẻ (web)
- Xe gồm: loại (ô tô, xe máy, xe đạp), biển số, màu, gắn vào căn và vào người.
- Thẻ ra vào/thang máy gồm: số thẻ, gắn vào cư dân, trạng thái (đang dùng, khóa, mất).

### 2.4 Nhập/xuất Excel (web)
- Có file mẫu tải về để điền. Hệ thống nhập căn hộ, cư dân, xe từ file.
- Trước khi lưu, hiện trước các dòng lỗi (thiếu mã căn, số điện thoại sai, trùng...). Người dùng sửa xong mới nhập.
- Xuất danh sách đang lọc ra Excel.

### 2.5 Nhật ký thay đổi
- Ghi lại ai sửa gì, lúc nào trên căn hộ, cư dân, xe, thẻ. Mục đích là khi có tranh chấp thì có bằng chứng.

### 2.6 App cư dân
- Đăng nhập bằng số điện thoại và mã OTP. Chỉ đăng nhập được nếu ban quản lý đã nhập số điện thoại đó.
- Xem thông tin căn hộ của mình: mã căn, diện tích, danh sách người trong hộ, xe, thẻ.
- Nếu có nhiều căn thì có nút chuyển căn.
- Chủ hộ **mời người nhà** bằng số điện thoại. Ban quản lý duyệt xong thì người đó dùng được app.
- Cư dân **đề nghị sửa thông tin** (thêm xe, đổi số điện thoại...). Đề nghị gửi về ban quản lý duyệt, cư dân không tự sửa thẳng dữ liệu.
- Hồ sơ cá nhân, đăng xuất.

### 2.7 Quản trị sản phẩm (dành cho Hoon)
- Danh sách khách hàng (công ty quản lý), số tòa và số căn mỗi khách đang dùng, khóa/mở tài khoản.

## 3. Chưa làm ở bản này
Thu phí/hóa đơn, báo sự cố, thông báo/bảng tin, đặt tiện ích, thanh toán online, kết nối máy đọc thẻ. Dữ liệu đã chừa sẵn chỗ để gắn thêm sau.

## 4. Kỹ thuật (phương án B: TypeScript)
- Máy chủ: NestJS + PostgreSQL (Prisma). Mỗi bảng có cột `tenant_id` (khách hàng nào sở hữu dòng đó), và cơ sở dữ liệu tự chặn để khách này không đọc được dữ liệu của khách khác (Row-Level Security).
- Web ban quản lý: Next.js.
- App cư dân: React Native (Expo), chạy cả Android và iOS.
- Gom chung một repo (monorepo, pnpm + Turborepo). Kiểu dữ liệu và luật kiểm tra dữ liệu viết một lần trong `packages/shared`, cả web lẫn app dùng chung.
- OTP: lúc chạy thử in mã ra log, khi lên thật thì nối nhà cung cấp SMS (eSMS/Stringee). Việc chọn nhà cung cấp để sau.

## 5. Thứ tự làm
1. Màn hình mẫu bấm thử được (bước này), Hoon duyệt.
2. Máy chủ + cơ sở dữ liệu + phân quyền.
3. Web ban quản lý.
4. App cư dân.
5. Đưa lên `chungcu.tanninh.id.vn` (web) và bản app chạy thử (APK).
