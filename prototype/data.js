/* Dữ liệu mẫu cho bản prototype — sinh cố định (seeded) để mọi lần mở giống nhau */
(function () {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = (a) => a[Math.floor(rnd() * a.length)];

  const ho = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Ngô', 'Dương'];
  const dem = ['Văn', 'Thị', 'Minh', 'Thanh', 'Ngọc', 'Quốc', 'Hữu', 'Thu', 'Gia', 'Hoài'];
  const ten = ['An', 'Bình', 'Châu', 'Dũng', 'Hà', 'Hải', 'Hạnh', 'Khoa', 'Lan', 'Long', 'Mai', 'Nam', 'Phúc', 'Quân', 'Thảo', 'Trang', 'Tuấn', 'Vy', 'Yến', 'Sơn'];
  const name = () => `${pick(ho)} ${pick(dem)} ${pick(ten)}`;
  const phone = () => '09' + String(Math.floor(rnd() * 1e8)).padStart(8, '0');

  const types = [
    { t: '1PN', a: 52 }, { t: '2PN', a: 68 }, { t: '2PN', a: 74 }, { t: '3PN', a: 96 },
    { t: '2PN', a: 70 }, { t: '1PN', a: 48 }, { t: 'Studio', a: 35 }, { t: '3PN', a: 102 },
  ];
  const huong = ['Đông Nam', 'Tây Bắc', 'Đông Bắc', 'Tây Nam', 'Đông', 'Tây', 'Nam', 'Bắc'];

  const towers = [
    { id: 'A', name: 'Tòa A', floors: 20, per: 8 },
    { id: 'B', name: 'Tòa B', floors: 18, per: 8 },
  ];

  const units = [];
  const residents = [];
  const vehicles = [];
  const cards = [];
  let rid = 1;

  towers.forEach((tw) => {
    for (let f = 1; f <= tw.floors; f++) {
      for (let n = 1; n <= tw.per; n++) {
        const ty = types[n - 1];
        const code = `${tw.id}-${String(f).padStart(2, '0')}.${String(n).padStart(2, '0')}`;
        const r = rnd();
        const status = r < 0.14 ? 'empty' : r < 0.72 ? 'owner' : 'rent';
        const u = { code, tower: tw.id, floor: f, no: n, type: ty.t, area: ty.a, dir: huong[n - 1], status, members: [] };
        if (status !== 'empty') {
          const owner = { id: rid++, name: name(), phone: phone(), role: status === 'owner' ? 'Chủ hộ' : 'Người thuê', relation: '', unit: code, since: `2024-${String(1 + Math.floor(rnd() * 12)).padStart(2, '0')}-${String(1 + Math.floor(rnd() * 27)).padStart(2, '0')}`, app: rnd() < 0.6 };
          residents.push(owner); u.members.push(owner.id);
          const k = Math.floor(rnd() * 4);
          const rels = ['Vợ/Chồng', 'Con', 'Con', 'Bố/Mẹ'];
          for (let i = 0; i < k; i++) {
            const m = { id: rid++, name: name(), phone: rnd() < 0.7 ? phone() : '', role: 'Thành viên', relation: rels[i], unit: code, since: owner.since, app: rnd() < 0.3 };
            residents.push(m); u.members.push(m.id);
          }
          if (rnd() < 0.5) vehicles.push({ unit: code, kind: 'Ô tô', plate: `51${pick(['F', 'G', 'H', 'K'])}-${Math.floor(100 + rnd() * 899)}.${Math.floor(10 + rnd() * 89)}`, color: pick(['Trắng', 'Đen', 'Xám', 'Đỏ']), owner: owner.id });
          const mb = 1 + Math.floor(rnd() * 2);
          for (let i = 0; i < mb; i++) vehicles.push({ unit: code, kind: 'Xe máy', plate: `59-${pick(['X1', 'T2', 'P1', 'H5'])} ${Math.floor(100 + rnd() * 899)}.${Math.floor(10 + rnd() * 89)}`, color: pick(['Trắng', 'Đen', 'Xanh', 'Đỏ']), owner: owner.id });
          u.members.forEach((id) => cards.push({ no: 'TH' + String(10000 + cards.length * 7).slice(-5), resident: id, unit: code, state: rnd() < 0.94 ? 'Đang dùng' : 'Khóa' }));
        }
        units.push(u);
      }
    }
  });

  const history = {
    'A-12.05': [
      { name: 'Phan Quốc Bảo', role: 'Người thuê', from: '2021-03-01', to: '2023-02-28' },
      { name: 'Lý Thu Hương', role: 'Người thuê', from: '2023-04-10', to: '2024-05-31' },
    ],
  };

  const pending = [
    { id: 1, kind: 'Mời người nhà', unit: 'A-12.05', by: null, detail: 'Thêm thành viên: Nguyễn Gia Huy (Con) — 0912 448 120', at: '2 giờ trước' },
    { id: 2, kind: 'Thêm xe', unit: 'A-07.03', by: null, detail: 'Xe máy 59-T2 418.55, màu Đen', at: 'Hôm qua' },
    { id: 3, kind: 'Đổi số điện thoại', unit: 'B-03.08', by: null, detail: '0903 112 908 → 0938 551 276', at: 'Hôm qua' },
  ];

  // Ép A-12.05 là căn mẫu có đủ dữ liệu cho app cư dân
  const demo = units.find((u) => u.code === 'A-12.05');
  if (demo.status === 'empty') demo.status = 'owner';
  if (!demo.members.length) {
    const o = { id: rid++, name: 'Trần Minh Khoa', phone: '0908123456', role: 'Chủ hộ', relation: '', unit: 'A-12.05', since: '2024-06-15', app: true };
    residents.push(o); demo.members.push(o.id);
  }
  const demoOwner = residents.find((r) => r.id === demo.members[0]);
  Object.assign(demoOwner, { name: 'Trần Minh Khoa', phone: '0908123456', role: 'Chủ hộ', since: '2024-06-15', app: true });
  demo.status = 'owner';
  pending.forEach((p) => { const u = units.find((x) => x.code === p.unit); p.by = u && u.members.length ? residents.find((r) => r.id === u.members[0]).name : 'Cư dân'; });

  /* ---- Bổ sung: CCCD, hợp đồng thuê, giấy tờ, phí, khách, Ban quản trị ---- */
  const provinces = ['079', '001', '048', '075', '092'];
  residents.forEach((r) => {
    r.cccd = pick(provinces) + (rnd() < 0.5 ? '0' : '1') + String(Math.floor(rnd() * 1e8)).padStart(8, '0');
    r.dob = `${1955 + Math.floor(rnd() * 50)}-${String(1 + Math.floor(rnd() * 12)).padStart(2, '0')}-${String(1 + Math.floor(rnd() * 27)).padStart(2, '0')}`;
    r.consent = r.app ? '2026-0' + (1 + Math.floor(rnd() * 9)) + '-1' + Math.floor(rnd() * 9) : null;
  });

  // Hợp đồng thuê cho mọi căn "Cho thuê"; vài căn sắp hết hạn để minh họa nhắc nhở
  const today = new Date('2026-12-03');
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const leases = [];
  units.filter((u) => u.status === 'rent').forEach((u, i) => {
    const end = i < 5 ? addDays(today, [6, 13, 21, 27, 29][i]) : i < 7 ? addDays(today, -[3, 10][i - 5]) : addDays(today, 40 + Math.floor(rnd() * 300));
    const start = addDays(end, -365);
    const ownerName = name();
    leases.push({ unit: u.code, tenant: residents.find((r) => r.id === u.members[0]).name, landlord: ownerName, landlordPhone: phone(), start, end, rent: (8 + Math.floor(rnd() * 12)) * 1e6 });
  });

  const docs = {
    'A-12.05': [
      { name: 'Biên bản bàn giao căn hộ.pdf', kind: 'Bàn giao', size: '1,2 MB', at: '2024-06-15' },
      { name: 'Giấy đăng ký xe 51G-382.19.jpg', kind: 'Xe', size: '640 KB', at: '2024-07-02' },
    ],
  };

  // Biểu phí của dự án
  const fees = { mgmtPerM2: 16500, car: 1200000, moto: 120000, bike: 30000, water: 15929, elecFlat: false };
  const bank = { bin: '970436', bankName: 'Vietcombank', account: '1023456789', holder: 'CONG TY QL CAN HO MAU' };

  // Hóa đơn tháng 11/2026 cho mọi căn có người
  const invoices = [];
  units.filter((u) => u.status !== 'empty').forEach((u) => {
    const v = vehicles.filter((x) => x.unit === u.code);
    const water = 6 + Math.floor(rnd() * 20);
    const lines = [
      { k: `Phí quản lý (${u.area} m² × ${fees.mgmtPerM2.toLocaleString('vi-VN')})`, amt: u.area * fees.mgmtPerM2 },
      ...v.map((x) => ({ k: `Gửi ${x.kind.toLowerCase()} ${x.plate}`, amt: x.kind === 'Ô tô' ? fees.car : fees.moto })),
      { k: `Nước (${water} m³)`, amt: water * fees.water },
    ];
    const total = lines.reduce((s, l) => s + l.amt, 0);
    const r = rnd();
    const st = u.code === 'A-12.05' ? 'unpaid' : r < 0.62 ? 'paid' : r < 0.9 ? 'unpaid' : 'overdue';
    invoices.push({ no: `HD2611-${u.code.replace(/[-.]/g, '')}`, unit: u.code, period: '11/2026', due: '2026-12-10', lines, total, status: st,
      paidAt: st === 'paid' ? `2026-12-0${1 + Math.floor(rnd() * 3)} ${String(8 + Math.floor(rnd() * 12)).padStart(2, '0')}:${String(Math.floor(rnd() * 60)).padStart(2, '0')}` : null,
      via: st === 'paid' ? (rnd() < 0.85 ? 'Chuyển khoản (tự khớp)' : 'Tiền mặt') : null,
      memo: `CM ${u.code.replace(/[-.]/g, '')} T11` });
  });

  // Giao dịch ngân hàng chưa khớp được (sai nội dung)
  const openInv = invoices.filter((i) => i.status === 'overdue');
  const unmatched = [
    { at: '2026-12-02 19:44', amount: openInv[0].total, memo: `chuyen tien phi nha thang 11 can ${openInv[0].unit.replace(/[-.]/g, '').toLowerCase()}`, from: 'NGUYEN THI HOA' },
    { at: '2026-12-03 07:12', amount: 2350000, memo: 'CK phi', from: 'TRAN VAN BINH' },
  ];

  const visitors = [
    { name: 'Shipper giao đồ ăn', unit: 'A-12.05', when: 'Hôm nay 11:00–12:00', kind: 'Giao hàng', status: 'Đã vào', code: 'K8F2Q' },
    { name: 'Lê Hoàng Phúc', unit: 'B-03.02', when: 'Hôm nay 14:00–18:00', kind: 'Khách', status: 'Chờ đến', code: 'P3M9X' },
    { name: 'Thợ sửa máy lạnh', unit: 'A-07.06', when: 'Hôm nay 09:00–11:00', kind: 'Thợ', status: 'Đã ra', code: 'Z7T1C' },
  ];

  const tenants = [
    { name: 'Công ty QL Căn hộ Mẫu', projects: 1, units: units.length, plan: 'Chuẩn', perUnit: 3000, until: '2027-06-30', status: 'Đang dùng' },
    { name: 'Khách hàng mẫu A', projects: 2, units: 1240, plan: 'Chuẩn', perUnit: 3000, until: '2026-12-20', status: 'Đang dùng' },
    { name: 'Khách hàng mẫu B', projects: 1, units: 412, plan: 'Dùng thử', perUnit: 0, until: '2026-12-31', status: 'Dùng thử' },
    { name: 'Khách hàng mẫu C', projects: 1, units: 600, plan: 'Chuẩn', perUnit: 3000, until: '2026-11-30', status: 'Quá hạn' },
  ];

  // Báo sự cố
  const tickets = [
    { id: 'SC-1042', unit: 'A-12.05', by: 'Trần Minh Khoa', cat: 'Điện nước', title: 'Rò nước dưới bồn rửa bếp', at: '2026-12-03 08:20', status: 'new', who: '', photo: true, log: [{ at: '03/12 08:20', t: 'Cư dân gửi kèm 2 ảnh' }] },
    { id: 'SC-1041', unit: 'B-03.02', by: 'Lê Hoàng Phúc', cat: 'Thang máy', title: 'Thang máy số 2 tòa B kêu to khi lên tầng 10', at: '2026-12-02 21:05', status: 'doing', who: 'Kỹ thuật: Anh Dũng', photo: false, log: [{ at: '02/12 21:05', t: 'Cư dân gửi' }, { at: '03/12 07:30', t: 'Giao kỹ thuật Anh Dũng, hẹn kiểm tra 10:00' }] },
    { id: 'SC-1039', unit: 'A-07.06', by: 'Ngô Thu Trang', cat: 'Vệ sinh', title: 'Hành lang tầng 7 có mùi rác', at: '2026-12-01 18:40', status: 'doing', who: 'Vệ sinh: Chị Hạnh', photo: true, log: [{ at: '01/12 18:40', t: 'Cư dân gửi kèm ảnh' }, { at: '02/12 08:00', t: 'Giao tổ vệ sinh' }] },
    { id: 'SC-1036', unit: 'B-11.01', by: 'Đặng Quốc Hải', cat: 'An ninh', title: 'Camera hầm B2 không quay được khu xe máy', at: '2026-11-29 10:12', status: 'done', who: 'Kỹ thuật: Anh Dũng', photo: false, rating: 5, log: [{ at: '29/11 10:12', t: 'Cư dân gửi' }, { at: '29/11 14:00', t: 'Đã thay nguồn camera' }, { at: '29/11 16:20', t: 'Cư dân đánh giá 5★' }] },
    { id: 'SC-1031', unit: 'A-15.03', by: 'Bùi Ngọc Lan', cat: 'Điện nước', title: 'Đèn hành lang tầng 15 chập chờn', at: '2026-11-27 19:30', status: 'done', who: 'Kỹ thuật: Anh Dũng', photo: false, rating: 4, log: [{ at: '27/11 19:30', t: 'Cư dân gửi' }, { at: '28/11 09:10', t: 'Đã thay bóng' }] },
  ];
  // Bảng tin
  const news = [
    { id: 3, title: 'Cắt nước tòa A từ 9:00 đến 11:00 ngày 06/12', body: 'Ban quản lý vệ sinh bể nước định kỳ. Cư dân vui lòng trữ nước trước. Tòa B không bị ảnh hưởng.', at: '2026-12-03', to: 'Tòa A', pin: true, reads: 214, sent: 236 },
    { id: 2, title: 'Phí tháng 11 đã phát hành, hạn đóng 10/12', body: 'Mở app → Phí để xem chi tiết và quét mã QR thanh toán. Tiền về sẽ tự xác nhận, không cần gửi ảnh chuyển khoản.', at: '2026-12-01', to: 'Toàn dự án', pin: false, reads: 401, sent: 488 },
    { id: 1, title: 'Diễn tập phòng cháy chữa cháy sáng Chủ nhật 14/12', body: 'Chuông báo cháy sẽ kêu khoảng 5 phút lúc 8:30. Mời cư dân tham gia tại sảnh tòa A.', at: '2026-11-28', to: 'Toàn dự án', pin: false, reads: 356, sent: 488 },
  ];

  window.NC = { towers, units, residents, vehicles, cards, history, pending, leases, docs, fees, bank, invoices, unmatched, visitors, tenants, tickets, news, today,
    byId: (id) => residents.find((r) => r.id === id),
    unit: (code) => units.find((u) => u.code === code),
    statusLabel: { empty: 'Trống', owner: 'Chủ ở', rent: 'Cho thuê' },
  };
})();
