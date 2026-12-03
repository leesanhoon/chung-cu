# Chung Nhà — thương hiệu & kịch bản demo

## Tên và logo
- **Tên: Chung Nhà.** Lấy từ "chung một mái nhà": ai sống trong tòa cũng có phần chăm lo. Tên ngắn, dễ nói, ai nghe cũng hiểu là chuyện nhà chung cư. Ngày 03/12/2026 đã tìm trên web, chưa thấy phần mềm quản lý chung cư nào trùng tên (Hoon chọn tên này thay cho "Cùng Mái").
- **Logo** (`prototype/brand/mark.svg`): một mái nhà chung che hai cửa: cửa trắng và cửa vàng là hai gia đình, hai bên của tòa nhà (cư dân và ban quản lý) cùng ở dưới một mái. Nền xanh lá #1f6b55.
- Bản một màu dùng khi in, khắc dấu: `brand/mark-mono.svg`.
- Màu chính:
  - Xanh lá #1f6b55
  - Vàng cửa #f2c46d
  - Nền giấy #f6f5f1
  - Chữ #1d2320
- Font: Be Vietnam Pro.
- **Việc cần làm trước khi dùng tên chính thức:**
  - Tra cứu nhãn hiệu tại Cục Sở hữu trí tuệ (iplib.ipvietnam.gov.vn), nhóm 9 và 42.
  - Mua tên miền. `chungnha.app` và `chungnha.com.vn` có vẻ còn trống, vì khi kiểm DNS ngày 03/12/2026 chưa thấy máy chủ tên nào trả lời. `chungnha.vn` đã có người dùng. Cần kiểm lại ở nhà đăng ký trước khi mua.
  - Đăng ký Zalo Official Account mang tên Chung Nhà.

## Đường dẫn demo
- Trang giới thiệu + bảng giá: https://chungcu.tanninh.id.vn
- Web ban quản lý: `/admin.html`
- App cư dân: `/resident.html`
- Quản trị sản phẩm (chỉ Hoon, không có link công khai): `/ops-7k2q.html`

## Kịch bản demo 15 phút (ngồi cùng khách)
1. **Mở đầu (1 phút)**: hỏi khách đang thu phí và nhận phản ánh thế nào. Thường câu trả lời là Excel, sao kê và nhóm Zalo.
2. **Tổng quan → Căn hộ (2 phút)**: sơ đồ tầng theo màu. Bấm một căn để xem hồ sơ: cư dân, xe, thẻ, giấy tờ, phí.
3. **Chuyển vào + quét CCCD (2 phút)**: ở một căn trống, bấm "Chuyển vào", rồi "Quét CCCD", rồi "Thử với CCCD mẫu". Thông tin tự điền.
4. **Thu phí (3 phút)**: vào Thu phí, mở một hóa đơn. Đưa khách quét mã QR bằng app ngân hàng của họ: app hiện sẵn số tiền và nội dung. **Không chuyển tiền thật**, vì số tài khoản trong demo là giả. Sang Đối soát, bấm "Thử: 1 cư dân chuyển khoản" để thấy hóa đơn tự chuyển sang đã thu. Gán tay một giao dịch ghi sai nội dung.
5. **Sự cố + Bảng tin (2 phút)**: giao một sự cố cho kỹ thuật, rồi đăng một thông báo cắt nước.
6. **App cư dân (3 phút)**: đăng nhập, đóng phí, báo sự cố. Khoảng 4 giây sau sẽ nhận thông báo "đã giao kỹ thuật". Tạo mã cho shipper.
7. **Hợp đồng thuê + dữ liệu cá nhân (1 phút)**: kết thúc thuê một căn, thẻ tự khóa. Che CCCD, xem đầy đủ thì phải ghi lý do.
8. **Đổi vai trò (1 phút)**: xem như Ban quản trị để thấy họ chỉ xem được số liệu tổng hợp.
9. **Chốt**: mời khách làm tòa dùng thử đầu tiên, giảm 50% năm đầu, đổi lại góp ý.

## Nói thật với khách
- Đây là **bản demo**. Bản dùng thật còn cần làm phần máy chủ, app và kết nối Zalo/SePay. Ước lượng thô khoảng **3–4 tháng**, nên xác nhận lại sau khi lập kế hoạch máy chủ.
- Về Luật BVDLCN chỉ nói "**thiết kế theo luật**". Chưa có luật sư rà soát thì không nói "tuân thủ đầy đủ".
- Hóa đơn điện tử VAT **chưa có**, mới nằm trong kế hoạch.
- Đặt tiện ích và kết nối barrier/máy đọc thẻ **chưa có**.
- Nút có nhãn **DEMO** (viền vàng đứt) chỉ có trong bản demo để mô phỏng việc từ bên ngoài, ví dụ ngân hàng báo tiền về. Bản thật không có các nút này.
