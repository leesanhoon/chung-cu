# Chung Nhà — phần mềm quản lý chung cư

Phần mềm quản lý chung cư cho nhiều tòa nhà (SaaS): web cho ban quản lý, app cho cư dân và trang quản trị sản phẩm. Bản hiện tại là **màn hình mẫu bấm thử được** (prototype) để demo với khách hàng.

**▶ Demo: https://chungcu.tanninh.id.vn**
- Web ban quản lý: [/admin.html](https://chungcu.tanninh.id.vn/admin.html)
- App cư dân: [/resident.html](https://chungcu.tanninh.id.vn/resident.html)

## Tính năng chính

- Sơ đồ tầng tô màu theo trạng thái căn (trống / chủ ở / cho thuê), hồ sơ căn: cư dân, xe, thẻ, giấy tờ, phí
- Chuyển vào / chuyển đi, quét CCCD tự điền thông tin
- Thu phí bằng mã QR ngân hàng (VietQR), đối soát giao dịch tự động, gán tay giao dịch ghi sai nội dung
- Sự cố & giao việc kỹ thuật, bảng tin thông báo
- Phân quyền: quản trị, lễ tân, kế toán, ban quản trị chung cư; ẩn CCCD đầy đủ theo vai trò

## Tài liệu

- [Yêu cầu bản đầu (MVP)](docs/yeu-cau-ban-dau.md)
- [Thương hiệu & kịch bản demo 15 phút](docs/thuong-hieu-va-demo.md)
- [Phân tích đối thủ](docs/doi-thu.md)

## Chạy local

```bash
cd prototype && python3 -m http.server 8000   # mở http://localhost:8000
```

HTML/CSS/JavaScript thuần, deploy GitHub Pages qua `.github/workflows/pages.yml`. Dữ liệu trong demo là dữ liệu giả.
