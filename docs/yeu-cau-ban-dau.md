# Yêu cầu bản đầu (MVP): Chung Nhà — quản lý chung cư cho nhiều tòa nhà

Đây là phần mềm bán cho nhiều tòa nhà: một hệ thống phục vụ nhiều công ty quản lý, dữ liệu của mỗi bên tách riêng. Có 3 phần: **web cho ban quản lý**, **app cho cư dân** (Android/iOS) và **trang quản trị sản phẩm** (dành cho Hoon).

Màn hình mẫu bấm thử được: https://chungcu.tanninh.id.vn

## 1. Ai dùng

- **Chủ sản phẩm (Hoon)**: tạo khách hàng, quản lý gói và hạn dùng, khóa/mở tài khoản, xem doanh thu định kỳ.
- **Ban quản lý (BQL)**, dùng web:
  - **Quản trị**: làm được mọi việc, xem được số CCCD đầy đủ (phải ghi lý do), xử lý yêu cầu xóa dữ liệu.
  - **Lễ tân**: cư dân, xe, thẻ, hợp đồng thuê, khách ra vào, duyệt yêu cầu. Không được xóa, không được xem CCCD đầy đủ.
  - **Kế toán**: thu phí, đối soát ngân hàng, biểu phí. Chỉ được xem cư dân.
  - **Ban quản trị chung cư** (đại diện cư dân): chỉ xem số liệu tổng hợp và thu phí. Không thấy thông tin cá nhân, không sửa được gì.
- **Cư dân**, dùng app: chủ hộ, người thuê, thành viên trong hộ.

## 2. Quản lý căn hộ & cư dân

### 2.1 Cấu trúc tòa nhà
- Cấu trúc gồm 4 cấp: Dự án → Tòa → Tầng → Căn hộ.
- Mỗi căn có: mã căn (ví dụ A-12.05), tầng, diện tích, loại căn, hướng, ghi chú.
- Trạng thái căn tự suy ra từ cư dân đang ở: Trống / Chủ ở / Cho thuê.
- Tạo căn hàng loạt theo mẫu mã căn, có hiện trước danh sách sẽ tạo.
- Sơ đồ tầng tô màu theo trạng thái, bấm vào căn để mở chi tiết. Lọc được, tìm theo mã căn, tên hoặc số điện thoại.

### 2.2 Cư dân
- Thông tin: họ tên, số điện thoại, CCCD, ngày sinh, email.
- Vai trò: Chủ hộ / Người thuê / Thành viên, kèm quan hệ với chủ hộ. Một người có thể ở nhiều căn.
- Chuyển vào / chuyển ra có ngày cụ thể. Không xóa cư dân mà giữ lại lịch sử ở của căn.
- Tạm trú/tạm vắng: ngày bắt đầu, ngày kết thúc, trạng thái đã khai báo với công an hay chưa.

### 2.3 Quét CCCD
- Lễ tân quét mã QR trên CCCD gắn chip bằng webcam, camera điện thoại hoặc ảnh chụp, hệ thống tự điền họ tên, số CCCD, ngày sinh, giới tính, địa chỉ thường trú.
- Nội dung mã QR có dạng `soCCCD|soCMNDcu|HoTen|ddmmyyyy|GioiTinh|DiaChi|NgayCap`.
- Mã không phải của CCCD thì báo lỗi, không điền.

### 2.4 Hợp đồng thuê
- Căn cho thuê có hợp đồng gồm: chủ nhà (tên, số điện thoại), người thuê, ngày bắt đầu, ngày kết thúc, ghi chú.
- **Nhắc tự động qua Zalo** khi hợp đồng còn 30 ngày và còn 7 ngày, gửi cho chủ nhà, người thuê và BQL.
- Danh sách lọc theo: Sắp hết hạn (≤30 ngày) / Đã hết hạn / Tất cả.
- **Gia hạn**: cộng thêm số tháng vào ngày kết thúc.
- **Kết thúc thuê**: một thao tác làm luôn 3 việc: ghi nhận người thuê chuyển ra (giữ lịch sử), khóa thẻ ra vào, ngừng tính phí gửi xe của căn.

### 2.5 Giấy tờ căn hộ
- Tải lên hợp đồng thuê, biên bản bàn giao, giấy đăng ký xe… (PDF, ảnh), mỗi file gắn với căn và có loại giấy tờ.
- Lưu trữ: Cloudflare R2, mã hóa khi lưu. Mở file bằng link có thời hạn.

### 2.6 Xe & thẻ
- Xe: loại, biển số, màu, gắn vào căn và vào người.
- Thẻ ra vào: số thẻ, người giữ, trạng thái (Đang dùng / Khóa / Mất).

### 2.7 Nhập/xuất Excel
- Có file mẫu. Hệ thống kiểm tra và hiện dòng lỗi trước khi nhập, chỉ nhập dòng hợp lệ, cho tải file các dòng lỗi về sửa.
- Xuất danh sách đang lọc ra Excel. Mỗi lần xuất danh sách cư dân đều ghi vào nhật ký truy cập dữ liệu (xem 2.8).

### 2.8 Bảo vệ dữ liệu cá nhân (Luật BVDLCN, hiệu lực 01/01/2026)
- **Đồng ý điều khoản**: lần đầu vào app, cư dân đọc và đồng ý (thu thập gì, dùng làm gì, ai được xem, quyền của cư dân). Nhận tin qua Zalo là lựa chọn riêng, không bắt buộc. Cư dân không dùng app thì ký giấy tại lễ tân, BQL ghi nhận vào hệ thống.
- **Che CCCD**: hiển thị dạng `079******895`. Chỉ vai trò Quản trị bấm "Xem đủ" được và phải nhập lý do.
- **Nhật ký truy cập**: ghi lại mọi lần xem CCCD đầy đủ và mọi lần xuất danh sách (ai, lúc nào, lý do).
- **Quyền của cư dân trong app**: xem dữ liệu đang lưu, tải bản sao, bật/tắt nhận tin Zalo, yêu cầu xóa.
- **Xử lý yêu cầu xóa** (hạn 72 giờ): ẩn danh hóa, tức là xóa tên, số điện thoại, CCCD, chỉ giữ hóa đơn và lịch sử ở dưới dạng "Cư dân #id" để còn đối chiếu kế toán.
- Kỹ thuật: cột CCCD mã hóa ở tầng ứng dụng (AES-GCM, khóa riêng cho từng khách hàng), sao lưu được mã hóa.

### 2.9 Nhật ký thay đổi
- Ghi lại ai làm gì, lúc nào, trên căn, cư dân, xe, thẻ, hợp đồng, hóa đơn.

## 3. Thu phí

### 3.1 Biểu phí
- Mỗi dự án có biểu phí riêng: phí quản lý (đ/m²), gửi ô tô / xe máy / xe đạp (đ/tháng), nước (đ/m³).
- Thay đổi biểu phí chỉ áp dụng từ kỳ sau, không sửa hóa đơn đã phát hành.
- Tài khoản nhận tiền: chọn ngân hàng và nhập số tài khoản. Có mã QR thử 10.000 đ để BQL quét kiểm tra trước khi phát hành hóa đơn.

### 3.2 Hóa đơn
- **Phát hành hóa đơn tháng**: hệ thống tự tính phí quản lý (diện tích × đơn giá), phí gửi xe (theo danh sách xe đang gửi), tiền nước (theo chỉ số nhập Excel).
- Mỗi hóa đơn có mã QR theo **chuẩn VietQR (NAPAS/EMVCo)**. Quét bằng app ngân hàng bất kỳ là điền sẵn số tài khoản, số tiền và nội dung `CN <mã căn> T<tháng>`.
- Trạng thái: Chưa thu / Quá hạn / Đã thu (ghi lúc nào và thu bằng cách nào).
- Thu tiền mặt: kế toán ghi nhận tay. Nhắc phí qua Zalo cho từng căn hoặc tất cả căn chưa đóng. In/xuất PDF.

### 3.3 Đối soát ngân hàng tự động
- Nối tài khoản BQL với dịch vụ báo biến động số dư (**SePay** hoặc Casso). Dịch vụ gọi webhook về hệ thống khi có tiền vào.
- Hệ thống đọc nội dung chuyển khoản, nếu có `CN <mã căn> T<tháng>` và đúng số tiền thì tự đánh dấu đã thu và báo cư dân qua app/Zalo.
- Giao dịch không tự khớp được (ghi sai nội dung) nằm trong danh sách **Cần gán tay**. Hệ thống gợi ý hóa đơn khớp số tiền hoặc khớp mã căn trong nội dung, kế toán bấm Gán. Số tiền lệch thì phải xác nhận.
- Webhook phải kiểm tra chữ ký và không ghi trùng một giao dịch hai lần (idempotent).

### 3.4 App cư dân: Phí
- Xem hóa đơn tháng, chi tiết từng khoản, mã VietQR, lịch sử đã đóng. Có tiền vào thì trạng thái tự chuyển thành "Đã đóng".

## 4. Đặc thù Việt Nam

### 4.1 Zalo
- Mặc định gửi OTP qua **Zalo ZNS**, cư dân chọn được SMS. Nhắc phí, nhắc hết hạn hợp đồng, thông báo duyệt yêu cầu đều gửi qua ZNS.
- Cần: Zalo Official Account (của từng khách hàng hoặc của Chung Nhà), mẫu tin ZNS được Zalo duyệt. Phí tính theo tin.

### 4.2 Khách ra vào
- Cư dân tạo mã cho khách: tên khách, loại (Khách / Giao hàng / Thợ sửa chữa), hiệu lực (2 giờ / hết hôm nay / 3 ngày). App sinh mã QR + mã 5 ký tự, gửi qua Zalo.
- Bảo vệ quét QR hoặc nhập mã trên web/tablet. Mã hợp lệ thì ghi "Đã vào" và báo cư dân. Mã hết hạn hoặc đã dùng thì từ chối.

### 4.3 Ban quản trị chung cư
- Vai trò riêng, chỉ xem: tổng quan, tỷ lệ thu phí, biểu phí. Không thấy thông tin cá nhân, không có nút thao tác.

## 5. App cư dân (tổng hợp)
- Đăng nhập: số điện thoại + OTP (Zalo/SMS). Chỉ đăng nhập được khi BQL đã nhập số điện thoại đó.
- Lần đầu vào phải đồng ý điều khoản dữ liệu cá nhân.
- Trang chủ: thông tin căn, người trong hộ, xe & thẻ, phí tháng này, hợp đồng cho thuê (nếu là chủ nhà), tạo mã cho khách. Chuyển căn được nếu có nhiều căn.
- Hộ gia đình: mời người nhà, chờ BQL duyệt.
- Xe & thẻ: đề nghị thêm xe, chờ BQL duyệt.
- Cư dân không sửa thẳng dữ liệu, mọi đề nghị sửa đều chờ BQL duyệt.
- Tài khoản: dữ liệu của tôi, đề nghị sửa thông tin, yêu cầu đã gửi, đăng xuất.

## 6. Quản trị sản phẩm & gói bán
- Danh sách khách hàng: số dự án, số căn, gói, tiền mỗi tháng, ngày hết hạn, trạng thái (Dùng thử / Đang dùng / Quá hạn / Đã khóa).
- Gia hạn, khóa/mở. Khách đã khóa hoặc quá hạn chỉ xem được, không thao tác được.
- Đề xuất gói:
  - **Dùng thử**: 60 ngày, tối đa 500 căn.
  - **Chuẩn**: 3.000 đ/căn/tháng.
  - **Nâng cao**: 5.000 đ/căn/tháng, thêm nhiều dự án, báo cáo cho Ban quản trị, hỗ trợ ưu tiên. Phí tin Zalo tính riêng.
- Nên chạy 1 tòa dùng thật trước khi bán rộng.

## 7. Để sau
- Báo sự cố / yêu cầu sửa chữa.
- Thông báo/bảng tin.
- Đặt tiện ích.
- Kết nối máy đọc thẻ / barrier bãi xe.
- Hóa đơn điện tử (VAT).

## 8. Kỹ thuật (phương án B: TypeScript)
- Máy chủ: NestJS + PostgreSQL (Prisma). Mỗi bảng có `tenant_id` (khách hàng nào sở hữu dòng đó), kèm Row-Level Security để khách này không đọc được dữ liệu của khách khác.
- Web BQL + trang quản trị sản phẩm: Next.js. App cư dân: React Native (Expo).
- Gom chung một repo: pnpm + Turborepo, `packages/shared` chứa kiểu dữ liệu, luật kiểm tra, cách tạo VietQR, cách đọc QR CCCD.
- Hàng đợi việc chạy nền (nhắc hợp đồng, phát hành hóa đơn, gửi ZNS): BullMQ + Redis.
- File: Cloudflare R2. OTP/ZNS: Zalo ZNS, SMS dự phòng (eSMS). Báo biến động số dư: SePay webhook.

## 9. Thứ tự làm
1. ✅ Màn hình mẫu: bản 1 (căn hộ & cư dân) và bản 2 (toàn bộ đề xuất bổ sung).
2. Máy chủ + cơ sở dữ liệu + phân quyền + nhật ký + mã hóa CCCD.
3. Web BQL: căn hộ, cư dân, CCCD, hợp đồng, giấy tờ, Excel.
4. App cư dân: đăng nhập, đồng ý điều khoản, căn hộ, hộ gia đình, khách.
5. Thu phí + VietQR + webhook SePay.
6. Zalo ZNS (cần OA + duyệt mẫu tin), quản trị sản phẩm.
7. Chạy thử 1 tòa thật.
