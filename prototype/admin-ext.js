/* Phần bổ sung web BQL: vai trò, quét CCCD, hợp đồng thuê, giấy tờ, thu phí + VietQR, đối soát, khách, dữ liệu cá nhân */
const money = NCU.money;
const daysLeft = (d) => Math.round((new Date(d) - NC.today) / 864e5);
const dlg = $('#dlgGeneric');
function openDlg(html, onReady) { dlg.innerHTML = html; dlg.showModal(); onReady && onReady(dlg); }
function logAudit(what) { audit.unshift({ at: 'vừa xong', who: ROLES[role].user, what }); }
const accessLog = [
  { at: '03/12 10:05', who: 'Phạm Thu Hà (Quản trị)', what: 'Xem CCCD đầy đủ của Đỗ Thanh Mai (A-04.03)', why: 'Khai báo tạm trú' },
  { at: '02/12 15:20', who: 'Lê Văn Tùng (Lễ tân)', what: 'Xuất danh sách cư dân tòa B (Excel)', why: 'Báo cáo công an phường' },
];
const delReqs = [{ name: 'Võ Hoài Nam', unit: 'B-11.04', at: '01/12', note: 'Đã chuyển đi từ 08/2026', done: false }];

/* ---------- Vai trò ---------- */
const ROLES = {
  admin: { user: 'Phạm Thu Hà', label: 'Quản trị · BQL Căn hộ Mẫu', views: '*', home: 'overview' },
  front: { user: 'Lê Văn Tùng', label: 'Lễ tân · BQL Căn hộ Mẫu', views: ['overview', 'units', 'residents', 'vehicles', 'requests', 'leases', 'visitors', 'tickets', 'news'], home: 'units' },
  acct: { user: 'Ngô Thị Lan', label: 'Kế toán · BQL Căn hộ Mẫu', views: ['overview', 'units', 'residents', 'invoices', 'reconcile', 'fees'], home: 'invoices' },
  board: { user: 'Đặng Quốc Hải', label: 'Ban quản trị (đại diện cư dân)', views: ['overview', 'invoices', 'fees', 'tickets', 'news'], home: 'overview', readOnly: true },
};
let role = 'admin';
window.canSee = (v) => ROLES[role].views === '*' || ROLES[role].views.includes(v);
window.homeFor = () => ROLES[role].home;
function applyRole() {
  const R = ROLES[role];
  $('#uName').textContent = R.user; $('#uRole').textContent = R.label;
  document.querySelectorAll('aside.nav a[data-v]').forEach((a) => (a.style.display = canSee(a.dataset.v) ? '' : 'none'));
  document.body.classList.toggle('ro', !!R.readOnly);
}
$('#roleSel').onchange = (e) => { role = e.target.value; applyRole(); toast('Đang xem với vai trò: ' + ROLES[role].label); location.hash = homeFor(); route(); };
const ro = () => !!ROLES[role].readOnly;
const st = document.createElement('style');
st.textContent = `body.ro #actions, body.ro .rw { display: none !important; }
  aside.nav { overflow: auto; }
  .alert { display: flex; gap: 12px; align-items: center; padding: 12px 16px; border-radius: var(--radius); background: var(--rent-soft); color: #6d4a10; margin-bottom: 14px; }
  .alert.green { background: var(--accent-soft); color: #1d4d3e; } .alert .grow { flex: 1; }
  #dlgGeneric { width: 680px; }
  .qr svg { width: 100%; height: auto; display: block; }
  .inv { display: grid; grid-template-columns: 1fr 210px; gap: 20px; }
  .inv .line-item { font-size: 13px; }
  .tot { display: flex; justify-content: space-between; font-weight: 600; font-size: 16px; padding-top: 10px; }
  video.cam { width: 100%; border-radius: var(--radius); background: #111; aspect-ratio: 4/3; object-fit: cover; }
  .doc { display: flex; gap: 10px; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--line); font-size: 13px; }
  .doc .ic { width: 32px; height: 32px; border-radius: 6px; background: var(--empty-soft); display: grid; place-items: center; font-size: 11px; font-weight: 600; color: var(--muted); }
  .kv { display: grid; grid-template-columns: 120px 1fr; gap: 6px 10px; font-size: 13px; } .kv span { color: var(--muted); }`;
document.head.appendChild(st);

/* ---------- Quét CCCD ---------- */
const SAMPLE_CCCD = '079203012345|025123456|Nguyễn Gia Huy|14082003|Nam|123 Nguyễn Văn Cừ, Phường 2, Quận 5, TP Hồ Chí Minh|20092021';
let camStream = null;
window.openScan = (cb) => {
  const d = $('#dlgScan');
  d.innerHTML = `<form method="dialog"><div class="hd"><h2>Quét CCCD</h2><p>Đưa mã QR ở góc trên bên phải mặt trước CCCD vào khung hình.</p></div>
    <div class="bd"><video class="cam" id="cam" playsinline muted></video><canvas id="camC" hidden></canvas>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn">Chọn ảnh CCCD…<input type="file" accept="image/*" id="scanFile" hidden></label><button type="button" class="btn demo-ctl" id="scanDemo">Thử với CCCD mẫu</button></div>
    <p class="muted" id="scanMsg" style="margin:0;font-size:13px">Đang mở camera…</p></div>
    <div class="ft"><button class="btn" value="cancel">Đóng</button></div></form>`;
  d.showModal();
  let done = false;
  const finish = (raw) => {
    const p = NCU.parseCccd(raw);
    if (!p) { $('#scanMsg').textContent = 'Không đọc được mã — mã QR không phải CCCD gắn chip.'; return false; }
    done = true; stopCam(); d.close(); cb(p); return true;
  };
  const stopCam = () => { if (camStream) camStream.getTracks().forEach((t) => t.stop()); camStream = null; };
  d.onclose = stopCam;
  const scanFrame = (src, w, h) => { const c = $('#camC'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(src, 0, 0, w, h); const r = jsQR(x.getImageData(0, 0, w, h).data, w, h); return r && r.data; };
  $('#scanDemo').onclick = () => finish(SAMPLE_CCCD);
  $('#scanFile').onchange = (e) => { const f = e.target.files[0]; if (!f) return; const img = new Image(); img.onload = () => { const s = Math.min(1, 1600 / img.width); const data = scanFrame(img, img.width * s, img.height * s); if (!data) $('#scanMsg').textContent = 'Không tìm thấy mã QR trong ảnh. Chụp gần và rõ hơn.'; else finish(data); }; img.src = URL.createObjectURL(f); };
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then((s) => {
      camStream = s; const v = $('#cam'); v.srcObject = s; v.play(); $('#scanMsg').textContent = 'Camera đã mở, đang tìm mã QR…';
      const tick = () => { if (done || !camStream) return; if (v.readyState >= 2) { const data = scanFrame(v, v.videoWidth, v.videoHeight); if (data && finish(data)) return; } requestAnimationFrame(tick); };
      tick();
    }).catch(() => { $('#scanMsg').textContent = 'Không mở được camera. Hãy chọn ảnh CCCD hoặc dùng mẫu.'; $('#cam').hidden = true; });
  } else { $('#scanMsg').textContent = 'Trình duyệt không hỗ trợ camera.'; $('#cam').hidden = true; }
};

/* ---------- Bổ sung vào ngăn chi tiết căn ---------- */
window.onUnitOpen = (code) => {
  const u = NC.unit(code), box = $('#extSecs'); if (!box) return;
  const people = u.members.map(NC.byId);
  const lease = NC.leases.find((l) => l.unit === code);
  const inv = NC.invoices.find((i) => i.unit === code);
  const docs = NC.docs[code] = NC.docs[code] || [];
  let h = '';
  if (people.length) h += `<div class="sec"><h3>Giấy tờ tùy thân</h3>${people.map((p) => `<div class="line-item"><span>${esc(p.name)}<br><small class="muted">CCCD <span class="num" data-cc="${p.id}">${NCU.maskCccd(p.cccd)}</span> · sinh ${fmtDate(p.dob)}</small></span>${role === 'admin' ? `<button class="btn sm ghost" data-full="${p.id}">Xem đủ</button>` : ''}</div>`).join('')}</div>`;
  if (lease) {
    const dl = daysLeft(lease.end);
    h += `<div class="sec"><h3>Hợp đồng thuê ${dl < 0 ? '<span class="chip warn">Đã hết hạn</span>' : dl <= 30 ? `<span class="chip rent">Còn ${dl} ngày</span>` : ''}</h3><div class="kv"><span>Chủ nhà</span><b>${esc(lease.landlord)} · ${lease.landlordPhone}</b><span>Người thuê</span><b>${esc(lease.tenant)}</b><span>Thời hạn</span><b class="num">${fmtDate(lease.start)} → ${fmtDate(lease.end)}</b></div>
      <div class="rw" style="display:flex;gap:8px;margin-top:10px"><button class="btn sm" data-renew="${code}">Gia hạn</button><button class="btn sm" data-endl="${code}">Kết thúc thuê</button></div></div>`;
  }
  h += `<div class="sec"><h3>Giấy tờ căn hộ (${docs.length}) <label class="btn sm rw">+ Tải lên<input type="file" hidden id="docUp" multiple></label></h3>${docs.map((d) => `<div class="doc"><div class="ic">${d.name.split('.').pop().toUpperCase()}</div><div style="flex:1">${esc(d.name)}<br><small class="muted">${d.kind} · ${d.size} · ${fmtDate(d.at)}</small></div></div>`).join('') || '<p class="muted" style="font-size:13px">Chưa có. Nên lưu biên bản bàn giao, hợp đồng thuê, giấy đăng ký xe.</p>'}</div>`;
  if (inv) h += `<div class="sec"><h3>Phí tháng ${inv.period}</h3><div class="line-item"><span class="num"><b>${money(inv.total)}</b> · hạn ${fmtDate(inv.due)}</span><span>${invChip(inv)}</span></div><button class="btn sm" data-inv="${inv.no}" style="margin-top:8px">Xem hóa đơn & mã QR</button></div>`;
  box.innerHTML = h;
  box.querySelectorAll('[data-full]').forEach((b) => b.onclick = async () => {
    const why = await ask({ title: 'Xem số CCCD đầy đủ', body: 'Lần xem này được ghi vào nhật ký truy cập dữ liệu (ai, lúc nào, lý do).', ok: 'Xem', input: { label: 'Lý do (bắt buộc)', choices: ['Khai báo tạm trú', 'Làm thẻ ra vào', 'Đối chiếu hợp đồng thuê', 'Yêu cầu của cơ quan chức năng'], value: 'Khai báo tạm trú' } }); if (!why) return;
    const p = NC.byId(+b.dataset.full); box.querySelector(`[data-cc="${p.id}"]`).textContent = p.cccd; b.remove();
    accessLog.unshift({ at: 'vừa xong', who: ROLES[role].user + ' (Quản trị)', what: `Xem CCCD đầy đủ của ${p.name} (${code})`, why });
    toast('Đã ghi nhật ký truy cập dữ liệu');
  });
  const up = $('#docUp'); if (up) up.onchange = (e) => { [...e.target.files].forEach((f) => docs.push({ name: f.name, kind: 'Khác', size: (f.size / 1024 < 1024 ? Math.ceil(f.size / 1024) + ' KB' : (f.size / 1048576).toFixed(1) + ' MB'), at: new Date().toISOString().slice(0, 10) })); logAudit(`Tải lên ${e.target.files.length} giấy tờ cho căn ${code}`); toast('Đã lưu giấy tờ'); openUnit(code); };
  box.querySelectorAll('[data-renew]').forEach((b) => b.onclick = () => renewLease(code));
  box.querySelectorAll('[data-endl]').forEach((b) => b.onclick = () => endLease(code));
  box.querySelectorAll('[data-inv]').forEach((b) => b.onclick = () => openInvoice(b.dataset.inv));
};

/* ---------- Hợp đồng thuê ---------- */
async function renewLease(code) {
  const l = NC.leases.find((x) => x.unit === code);
  const m = await ask({ title: `Gia hạn hợp đồng ${code}`, body: `Đang hết hạn ngày <b>${fmtDate(l.end)}</b>. Hệ thống sẽ báo chủ nhà và người thuê qua Zalo.`, ok: 'Gia hạn', input: { label: 'Gia hạn thêm', choices: ['6 tháng', '12 tháng', '24 tháng'], value: '12 tháng' } }); if (!m) return;
  const d = new Date(Math.max(new Date(l.end), NC.today)); d.setMonth(d.getMonth() + parseInt(m)); l.end = d.toISOString().slice(0, 10);
  logAudit(`Gia hạn hợp đồng thuê ${code} đến ${fmtDate(l.end)}`); toast(`Đã gia hạn đến ${fmtDate(l.end)}`); refreshBadges(); rerender(code);
}
async function endLease(code) {
  const u = NC.unit(code), l = NC.leases.find((x) => x.unit === code);
  const cards = NC.cards.filter((c) => c.unit === code && c.state !== 'Khóa');
  if (!await ask({ title: `Kết thúc thuê căn ${code}?`, danger: true, ok: 'Kết thúc thuê', body: `Một lần bấm, hệ thống làm luôn:<ul><li>Ghi nhận ${u.members.length} người chuyển ra (giữ lịch sử)</li><li>Khóa ${cards.length} thẻ ra vào</li><li>Ngừng tính phí gửi ${NC.vehicles.filter((v) => v.unit === code).length} xe</li></ul>` })) return;
  u.members.forEach((id) => { const p = NC.byId(id); (NC.history[code] = NC.history[code] || []).push({ name: p.name, role: p.role, from: p.since, to: NC.today.toISOString().slice(0, 10) }); });
  u.members = []; u.status = 'empty'; cards.forEach((c) => (c.state = 'Khóa'));
  NC.vehicles.splice(0, NC.vehicles.length, ...NC.vehicles.filter((v) => v.unit !== code));
  NC.leases.splice(NC.leases.indexOf(l), 1);
  logAudit(`Kết thúc thuê ${code}: chuyển ra ${l.tenant}, khóa ${cards.length} thẻ`); toast(`Đã kết thúc thuê, khóa ${cards.length} thẻ`); refreshBadges(); rerender(code);
}
function rerender(code) { route(); if (code && $('#drawer') && location.hash.startsWith('#units')) openUnit(code); }

EXT_VIEWS = window.EXT_VIEWS = {};
EXT_VIEWS.leases = function () {
  let f = 'soon';
  const draw = () => {
    const rows = NC.leases.map((l) => ({ ...l, dl: daysLeft(l.end) })).filter((l) => f === 'all' || (f === 'soon' ? l.dl >= 0 && l.dl <= 30 : l.dl < 0)).sort((a, b) => a.dl - b.dl);
    const soon = NC.leases.filter((l) => { const d = daysLeft(l.end); return d >= 0 && d <= 30; }).length, over = NC.leases.filter((l) => daysLeft(l.end) < 0).length;
    $('#view').innerHTML = `<div class="alert green"><span class="grow">Hệ thống tự nhắc qua Zalo cho <b>chủ nhà, người thuê và ban quản lý</b> khi hợp đồng còn 30 ngày và 7 ngày. Hết hạn mà chưa gia hạn thì thẻ ra vào tự bị đánh dấu cần kiểm tra.</span></div>
      <div class="toolbar"><div class="tabs" id="lt"><button data-f="soon">Sắp hết hạn · ${soon}</button><button data-f="over">Đã hết hạn · ${over}</button><button data-f="all">Tất cả · ${NC.leases.length}</button></div></div>
      <div class="panel"><table class="grid"><thead><tr><th>Căn</th><th>Người thuê</th><th>Chủ nhà</th><th>Thời hạn</th><th>Còn lại</th><th></th></tr></thead><tbody>${rows.map((l) => `<tr><td class="num"><a href="#units" data-open="${l.unit}">${l.unit}</a></td><td>${esc(l.tenant)}</td><td>${esc(l.landlord)}<br><small class="muted num">${l.landlordPhone}</small></td><td class="num">${fmtDate(l.start)} → ${fmtDate(l.end)}</td><td>${l.dl < 0 ? `<span class="chip warn">Quá ${-l.dl} ngày</span>` : l.dl <= 30 ? `<span class="chip rent">${l.dl} ngày</span>` : `<span class="muted num">${l.dl} ngày</span>`}</td>
        <td style="text-align:right;white-space:nowrap" class="rw"><button class="btn sm" data-remind="${l.unit}">Nhắc qua Zalo</button> <button class="btn sm" data-renew="${l.unit}">Gia hạn</button> <button class="btn sm" data-endl="${l.unit}">Kết thúc</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted" style="text-align:center;padding:30px">Không có hợp đồng nào.</td></tr>'}</tbody></table></div>`;
    document.querySelectorAll('#lt button').forEach((b) => { b.classList.toggle('on', b.dataset.f === f); b.onclick = () => { f = b.dataset.f; draw(); }; });
    document.querySelectorAll('[data-remind]').forEach((b) => b.onclick = () => { logAudit(`Gửi nhắc hết hạn hợp đồng căn ${b.dataset.remind} qua Zalo`); toast('Đã gửi Zalo cho chủ nhà và người thuê'); b.disabled = true; b.textContent = 'Đã nhắc'; });
    document.querySelectorAll('[data-renew]').forEach((b) => b.onclick = () => { renewLease(b.dataset.renew); });
    document.querySelectorAll('[data-endl]').forEach((b) => b.onclick = () => { endLease(b.dataset.endl); });
    document.querySelectorAll('[data-open]').forEach((a) => a.onclick = (e) => { e.preventDefault(); openUnit(a.dataset.open); });
  };
  draw();
};
