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

  window.NC = { towers, units, residents, vehicles, cards, history, pending,
    byId: (id) => residents.find((r) => r.id === id),
    unit: (code) => units.find((u) => u.code === code),
    statusLabel: { empty: 'Trống', owner: 'Chủ ở', rent: 'Cho thuê' },
  };
})();
