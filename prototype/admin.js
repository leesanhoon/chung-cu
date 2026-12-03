/* Prototype web Ban quản lý — chỉ chạy trên trình duyệt, dữ liệu giả trong data.js */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const initials = (n) => n.split(' ').slice(-2).map((w) => w[0]).join('');
const fmtDate = (d) => d ? d.split('-').reverse().join('/') : '';
const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200); };

const state = { tower: 'A', filters: { owner: true, rent: true, empty: true }, q: '', sel: null, resQ: '', resRole: '', page: 1 };
const audit = [
  { at: '03/12 09:42', who: 'Phạm Thu Hà', what: 'Chuyển ra: Lý Thu Hương khỏi căn A-12.05' },
  { at: '03/12 09:15', who: 'Lê Văn Tùng (lễ tân)', what: 'Thêm xe 51G-382.19 cho căn B-05.02' },
  { at: '02/12 17:03', who: 'Phạm Thu Hà', what: 'Nhập Excel: 312 cư dân, 2 dòng bị bỏ qua' },
  { at: '02/12 16:40', who: 'Lê Văn Tùng (lễ tân)', what: 'Khóa thẻ TH10042 (báo mất)' },
];

const titles = { tickets: 'Báo sự cố', news: 'Bảng tin', leases: 'Hợp đồng thuê', visitors: 'Khách ra vào', invoices: 'Thu phí', reconcile: 'Đối soát ngân hàng', fees: 'Biểu phí', privacy: 'Dữ liệu cá nhân', overview: 'Tổng quan', units: 'Căn hộ', residents: 'Cư dân', vehicles: 'Xe & thẻ', requests: 'Yêu cầu chờ duyệt', import: 'Nhập từ Excel', audit: 'Nhật ký thay đổi' };

function route() {
  const v = (location.hash.slice(1) || 'units').split('/')[0];
  document.querySelectorAll('aside.nav a').forEach((a) => a.classList.toggle('on', a.dataset.v === v));
  $('#title').textContent = titles[v] || '';
  $('#actions').innerHTML = '';
  closeDrawer();
  const views = Object.assign({ overview, units: unitsView, residents: residentsView, vehicles: vehiclesView, requests, import: importView, audit: auditView }, window.EXT_VIEWS || {});
  if (window.canSee && !window.canSee(v)) { location.hash = window.homeFor(); return; }
  (views[v] || unitsView)();
}
window.addEventListener('hashchange', route);

/* ---------- Tổng quan ---------- */
function overview() {
  const u = NC.units; const c = (s) => u.filter((x) => x.status === s).length;
  const pct = (n) => (n / u.length * 100).toFixed(1) + '%';
  const inApp = NC.residents.filter((r) => r.app).length;
  $('#view').innerHTML = `
    <div class="kpis">
      <div class="kpi"><small>Căn hộ</small><b class="num">${u.length}</b>
        <div class="bar"><i style="width:${pct(c('owner'))};background:var(--owner)"></i><i style="width:${pct(c('rent'))};background:var(--rent)"></i></div>
        <small>${c('owner')} chủ ở · ${c('rent')} cho thuê · ${c('empty')} trống</small></div>
      <div class="kpi"><small>Cư dân đang ở</small><b class="num">${NC.residents.length}</b><small>${inApp} người đã dùng app (${Math.round(inApp / NC.residents.length * 100)}%)</small></div>
      <div class="kpi"><small>Xe đăng ký</small><b class="num">${NC.vehicles.length}</b><small>${NC.vehicles.filter((v) => v.kind === 'Ô tô').length} ô tô · ${NC.vehicles.filter((v) => v.kind === 'Xe máy').length} xe máy</small></div>
      <div class="kpi"><small>Yêu cầu chờ duyệt</small><b class="num">${NC.pending.length}</b><small><a href="#requests">Xem và duyệt →</a></small></div>
    </div>
    <div class="two-col">
      <div class="panel"><h3>Việc cần làm</h3>
        ${NC.pending.map((p) => `<div class="req" style="grid-template-columns:130px 1fr"><div class="kind">${p.kind}</div><div>${esc(p.detail)}<small>Căn ${p.unit} · ${p.at}</small></div></div>`).join('')}
      </div>
      <div class="panel"><h3>Thay đổi gần đây</h3>${audit.map((a) => `<div class="line-item" style="padding:10px 16px;display:block">${esc(a.what)}<div class="muted" style="font-size:12px">${a.at} · ${esc(a.who)}</div></div>`).join('')}</div>
    </div>`;
}

/* ---------- Căn hộ: sơ đồ tầng ---------- */
function unitsView() {
  $('#actions').innerHTML = `<button class="btn" id="bBulk">Tạo căn hàng loạt</button> <a class="btn" href="#import">Nhập Excel</a>`;
  $('#bBulk').onclick = openBulk;
  const tw = NC.towers.find((t) => t.id === state.tower);
  const list = NC.units.filter((u) => u.tower === tw.id);
  const cnt = (s) => list.filter((u) => u.status === s).length;
  $('#view').innerHTML = `
    <div class="toolbar">
      <div class="tabs">${NC.towers.map((t) => `<button data-t="${t.id}" class="${t.id === state.tower ? 'on' : ''}">${t.name}</button>`).join('')}</div>
      <input class="input" id="q" placeholder="Tìm mã căn, tên, số điện thoại…" style="width:300px" value="${esc(state.q)}">
      <div class="grow"></div>
      <div class="legend">
        ${['owner', 'rent', 'empty'].map((s) => `<button class="chip ${s} ${state.filters[s] ? '' : 'off'}" data-f="${s}">${NC.statusLabel[s]} · ${cnt(s)}</button>`).join('')}
      </div>
    </div>
    <div class="summary"><span><b class="num">${tw.floors}</b>tầng</span><span><b class="num">${list.length}</b>căn</span><span><b class="num">${Math.round((list.length - cnt('empty')) / list.length * 100)}%</b>đang có người ở</span></div>
    <div class="floors" id="floors"></div>`;
  document.querySelectorAll('.tabs button').forEach((b) => b.onclick = () => { state.tower = b.dataset.t; unitsView(); });
  document.querySelectorAll('.legend button').forEach((b) => b.onclick = () => { state.filters[b.dataset.f] = !state.filters[b.dataset.f]; unitsView(); });
  const q = $('#q'); q.oninput = () => { state.q = q.value; drawFloors(); };
  drawFloors();
}

function matches(u, q) {
  if (!q) return true;
  q = q.toLowerCase();
  if (u.code.toLowerCase().includes(q)) return true;
  return u.members.some((id) => { const r = NC.byId(id); return r.name.toLowerCase().includes(q) || (r.phone || '').includes(q.replace(/\s/g, '')); });
}

function drawFloors() {
  const tw = NC.towers.find((t) => t.id === state.tower);
  let html = '';
  for (let f = tw.floors; f >= 1; f--) {
    html += `<div class="floor"><div class="fl">Tầng ${f}</div>`;
    NC.units.filter((u) => u.tower === tw.id && u.floor === f).forEach((u) => {
      const hide = !state.filters[u.status] || !matches(u, state.q);
      const head = u.members.length ? NC.byId(u.members[0]).name.split(' ').slice(-1)[0] + (u.members.length > 1 ? ` +${u.members.length - 1}` : '') : 'Trống';
      html += `<button class="unit ${u.status} ${hide ? 'dim' : ''} ${state.sel === u.code ? 'sel' : ''}" data-c="${u.code}" title="${u.code} · ${NC.statusLabel[u.status]}"><b>${u.code.slice(2)}</b><span>${u.type} · ${esc(head)}</span></button>`;
    });
    html += '</div>';
  }
  $('#floors').innerHTML = html;
  document.querySelectorAll('.unit').forEach((b) => b.onclick = () => openUnit(b.dataset.c));
}

/* ---------- Ngăn chi tiết căn hộ ---------- */
function openUnit(code) {
  state.sel = code;
  document.querySelectorAll('.unit').forEach((b) => b.classList.toggle('sel', b.dataset.c === code));
  const u = NC.unit(code);
  const people = u.members.map(NC.byId);
  const veh = NC.vehicles.filter((v) => v.unit === code);
  const crd = NC.cards.filter((c) => c.unit === code);
  const hist = NC.history[code] || [];
  $('#drawer').innerHTML = `
    <div class="hd">
      <div class="row"><h2>${code}</h2><span class="chip ${u.status}">${NC.statusLabel[u.status]}</span><button class="btn ghost sm" id="xClose" aria-label="Đóng">✕</button></div>
      <div class="facts"><div>Loại<b>${u.type}</b></div><div>Diện tích<b class="num">${u.area} m²</b></div><div>Tầng<b>${u.floor}</b></div><div>Hướng<b>${u.dir}</b></div></div>
    </div>
    <div class="bd">
      <div class="sec"><h3>Người đang ở (${people.length}) <button class="btn sm" id="bMoveIn">+ Chuyển vào</button></h3>
        ${people.length ? people.map((p) => `<div class="person"><div class="av">${initials(p.name)}</div><div>${esc(p.name)} ${p.app ? '<span class="chip plain">Có app</span>' : ''}<small>${p.role}${p.relation ? ' · ' + p.relation : ''} · ${p.phone ? p.phone.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3') : 'chưa có SĐT'} · từ ${fmtDate(p.since)}</small></div><button class="btn sm ghost" data-out="${p.id}">Chuyển ra</button></div>`).join('') : '<p class="muted">Căn đang trống. Bấm “Chuyển vào” để ghi nhận chủ hộ hoặc người thuê.</p>'}
      </div>
      <div class="sec"><h3>Xe (${veh.length})</h3>${veh.length ? veh.map((v) => `<div class="line-item"><span>${v.kind} · <span class="num">${v.plate}</span></span><span class="muted">${v.color}</span></div>`).join('') : '<p class="muted">Chưa đăng ký xe.</p>'}</div>
      <div class="sec"><h3>Thẻ ra vào (${crd.length})</h3>${crd.length ? crd.map((c) => `<div class="line-item"><span class="num">${c.no} · ${esc(NC.byId(c.resident).name)}</span><span class="chip ${c.state === 'Khóa' ? 'warn' : 'owner'}">${c.state}</span></div>`).join('') : '<p class="muted">Chưa cấp thẻ.</p>'}</div>
      <div id="extSecs"></div>
      <div class="sec"><h3>Lịch sử ở</h3><div class="timeline">
        ${people.length ? `<div class="now"><b>${esc(people[0].name)}</b> · ${people[0].role}<br><span class="muted">${fmtDate(people[0].since)} → nay</span></div>` : ''}
        ${hist.slice().reverse().map((h) => `<div><b>${esc(h.name)}</b> · ${h.role}<br><span class="muted">${fmtDate(h.from)} → ${fmtDate(h.to)}</span></div>`).join('') || (people.length ? '' : '<span class="muted">Chưa có ai ở.</span>')}
      </div></div>
    </div>
    <div class="ft"><button class="btn">Sửa thông tin căn</button><button class="btn">Xuất hồ sơ căn</button></div>`;
  $('#drawer').classList.add('open'); $('#scrim').classList.add('on');
  if (window.onUnitOpen) window.onUnitOpen(code);
  $('#xClose').onclick = closeDrawer;
  $('#bMoveIn').onclick = () => openMoveIn(code);
  document.querySelectorAll('[data-out]').forEach((b) => b.onclick = () => moveOut(code, +b.dataset.out));
}
function closeDrawer() { $('#drawer').classList.remove('open'); $('#scrim').classList.remove('on'); state.sel = null; document.querySelectorAll('.unit.sel').forEach((b) => b.classList.remove('sel')); }
$('#scrim').onclick = closeDrawer;
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

async function moveOut(code, id) {
  const u = NC.unit(code); const p = NC.byId(id);
  if (!await ask({ title: `Ghi nhận ${p.name} chuyển ra?`, body: `Chuyển ra khỏi căn <b>${code}</b> từ hôm nay. Thông tin vẫn được giữ trong lịch sử căn.`, ok: 'Ghi nhận chuyển ra' })) return;
  u.members = u.members.filter((x) => x !== id);
  (NC.history[code] = NC.history[code] || []).push({ name: p.name, role: p.role, from: p.since, to: new Date().toISOString().slice(0, 10) });
  if (!u.members.length) u.status = 'empty';
  audit.unshift({ at: 'vừa xong', who: 'Phạm Thu Hà', what: `Chuyển ra: ${p.name} khỏi căn ${code}` });
  toast(`Đã ghi nhận ${p.name} chuyển ra`);
  if ($('#floors')) drawFloors(); openUnit(code);
}

function openMoveIn(code) {
  const u = NC.unit(code); const hasHead = u.members.length > 0;
  const d = $('#dlgMoveIn');
  d.innerHTML = `<form method="dialog">
    <div class="hd"><h2>Chuyển vào căn ${code}</h2><p>${hasHead ? 'Thêm người vào hộ đang ở.' : 'Căn đang trống — người đầu tiên sẽ là chủ hộ hoặc người thuê chính.'}</p></div>
    <div class="bd">
      <button type="button" class="btn" id="bScan" style="justify-content:center;border-style:dashed;height:44px">📷 Quét QR trên CCCD để tự điền</button>
      <div class="two"><label class="field">Họ và tên<input class="input" name="name" required placeholder="Nguyễn Văn A"></label>
      <label class="field">Số điện thoại<input class="input" name="phone" inputmode="tel" placeholder="09xx xxx xxx"></label></div>
      <div class="two"><label class="field">Vai trò<select class="input" name="role">${hasHead ? '<option>Thành viên</option>' : '<option>Chủ hộ</option><option>Người thuê</option>'}</select></label>
      <label class="field">${hasHead ? 'Quan hệ với chủ hộ' : 'Ngày chuyển vào'}${hasHead ? '<select class="input" name="rel"><option>Vợ/Chồng</option><option>Con</option><option>Bố/Mẹ</option><option>Khác</option></select>' : `<input class="input" type="date" name="since" value="${new Date().toISOString().slice(0, 10)}">`}</label></div>
      <div class="two"><label class="field">Số CCCD<input class="input" name="cccd" placeholder="12 số"></label><label class="field">Ngày sinh<input class="input" type="date" name="dob"></label></div>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="invite" checked> Gửi tin nhắn mời dùng app cho số điện thoại này</label>
    </div>
    <div class="ft"><button class="btn" value="cancel" formnovalidate>Hủy</button><button class="btn primary" value="ok">Lưu</button></div></form>`;
  d.showModal();
  $('#bScan').onclick = () => window.openScan((p) => { const fm = d.querySelector('form'); fm.name.value = p.name; fm.cccd.value = p.cccd; fm.dob.value = p.dob; toast('Đã điền từ CCCD: ' + p.name); });
  d.onclose = () => {
    if (d.returnValue !== 'ok') return;
    const f = new FormData(d.querySelector('form'));
    const r = { id: NC.residents.length + 1000, name: f.get('name'), phone: (f.get('phone') || '').replace(/\s/g, ''), role: f.get('role'), relation: f.get('rel') || '', unit: code, since: f.get('since') || new Date().toISOString().slice(0, 10), app: false, cccd: f.get('cccd'), dob: f.get('dob') };
    NC.residents.push(r); u.members.push(r.id);
    if (u.status === 'empty') u.status = r.role === 'Chủ hộ' ? 'owner' : 'rent';
    audit.unshift({ at: 'vừa xong', who: 'Phạm Thu Hà', what: `Chuyển vào: ${r.name} (${r.role}) căn ${code}` });
    toast(`Đã thêm ${r.name} vào ${code}`);
    if ($('#floors')) drawFloors(); openUnit(code);
  };
}

/* ---------- Tạo căn hàng loạt ---------- */
function openBulk() {
  const d = $('#dlgBulk');
  d.innerHTML = `<form method="dialog">
    <div class="hd"><h2>Tạo căn hàng loạt</h2><p>Dùng khi khai báo tòa mới. Căn đã có sẽ không bị ghi đè.</p></div>
    <div class="bd">
      <div class="two"><label class="field">Tòa<input class="input" name="tw" value="C"></label><label class="field">Số căn mỗi tầng<input class="input" type="number" name="per" value="8" min="1" max="40"></label></div>
      <div class="two"><label class="field">Từ tầng<input class="input" type="number" name="f1" value="1"></label><label class="field">Đến tầng<input class="input" type="number" name="f2" value="25"></label></div>
      <label class="field">Mẫu mã căn<input class="input" name="pat" value="{toa}-{tang}.{so}"></label>
      <div class="preview-codes" id="bulkPrev"></div>
    </div>
    <div class="ft"><button class="btn" value="cancel" formnovalidate>Hủy</button><button class="btn primary" value="ok">Tạo căn</button></div></form>`;
  const upd = () => {
    const f = new FormData(d.querySelector('form'));
    const per = +f.get('per'), f1 = +f.get('f1'), f2 = +f.get('f2');
    const mk = (fl, n) => f.get('pat').replace('{toa}', f.get('tw')).replace('{tang}', String(fl).padStart(2, '0')).replace('{so}', String(n).padStart(2, '0'));
    const total = Math.max(0, (f2 - f1 + 1) * per);
    $('#bulkPrev').innerHTML = total ? `Sẽ tạo <b>${total}</b> căn: <span class="num">${mk(f1, 1)}, ${mk(f1, 2)} … ${mk(f2, per)}</span>` : '<span style="color:var(--danger)">Khoảng tầng không hợp lệ</span>';
  };
  d.querySelector('form').oninput = upd; upd();
  d.showModal();
  d.onclose = () => { if (d.returnValue === 'ok') toast('Đã tạo căn theo mẫu mã căn'); };
}

/* ---------- Cư dân ---------- */
function residentsView() {
  $('#actions').innerHTML = `<button class="btn" id="bExp">Xuất Excel</button>`;
  $('#bExp').onclick = () => toast('Đã tải file Excel danh sách đang lọc (ghi vào nhật ký truy cập)');
  $('#view').innerHTML = `
    <div class="toolbar">
      <input class="input" id="rq" placeholder="Tìm tên, số điện thoại, mã căn…" style="width:320px" value="${esc(state.resQ)}">
      <select class="input" id="rrole"><option value="">Mọi vai trò</option><option>Chủ hộ</option><option>Người thuê</option><option>Thành viên</option></select>
      <select class="input" id="rapp"><option value="">Có/không app</option><option value="1">Đã dùng app</option><option value="0">Chưa dùng app</option></select>
      <div class="grow"></div><span class="muted" id="rcount"></span>
    </div>
    <div class="panel"><table class="grid"><thead><tr><th>Họ tên</th><th>Căn</th><th>Vai trò</th><th>Số điện thoại</th><th>Chuyển vào</th><th>App</th></tr></thead><tbody id="rbody"></tbody></table>
    <div class="pager"><span id="rpage"></span><span><button class="btn sm" id="pPrev">‹ Trước</button> <button class="btn sm" id="pNext">Sau ›</button></span></div></div>`;
  $('#rrole').value = state.resRole;
  const draw = () => {
    const q = state.resQ.toLowerCase().replace(/\s/g, '');
    const app = $('#rapp').value;
    const rows = NC.residents.filter((r) => NC.unit(r.unit).members.includes(r.id))
      .filter((r) => !state.resRole || r.role === state.resRole)
      .filter((r) => app === '' || String(+r.app) === app)
      .filter((r) => !q || r.name.toLowerCase().replace(/\s/g, '').includes(q) || r.unit.toLowerCase().includes(q) || (r.phone || '').includes(q));
    const per = 15, pages = Math.max(1, Math.ceil(rows.length / per));
    state.page = Math.min(state.page, pages);
    $('#rcount').textContent = `${rows.length} người`;
    $('#rpage').textContent = `Trang ${state.page}/${pages}`;
    $('#rbody').innerHTML = rows.slice((state.page - 1) * per, state.page * per).map((r) => `<tr class="click" data-u="${r.unit}"><td><div style="display:flex;gap:10px;align-items:center"><div class="av">${initials(r.name)}</div>${esc(r.name)}</div></td><td class="num">${r.unit}</td><td>${r.role}${r.relation ? ` <span class="muted">· ${r.relation}</span>` : ''}</td><td class="num">${r.phone || '<span class="muted">—</span>'}</td><td class="num">${fmtDate(r.since)}</td><td>${r.app ? '<span class="chip owner">Đã dùng</span>' : '<span class="chip plain">Chưa</span>'}</td></tr>`).join('') || '<tr><td colspan="6" class="muted" style="text-align:center;padding:30px">Không tìm thấy cư dân phù hợp.</td></tr>';
    document.querySelectorAll('#rbody tr.click').forEach((tr) => tr.onclick = () => openUnit(tr.dataset.u));
    $('#pPrev').disabled = state.page <= 1; $('#pNext').disabled = state.page >= pages;
  };
  $('#rq').oninput = (e) => { state.resQ = e.target.value; state.page = 1; draw(); };
  $('#rrole').onchange = (e) => { state.resRole = e.target.value; state.page = 1; draw(); };
  $('#rapp').onchange = () => { state.page = 1; draw(); };
  $('#pPrev').onclick = () => { state.page--; draw(); };
  $('#pNext').onclick = () => { state.page++; draw(); };
  draw();
}

/* ---------- Xe & thẻ ---------- */
function vehiclesView() {
  $('#view').innerHTML = `
    <div class="toolbar"><div class="tabs" id="vt"><button class="on" data-k="veh">Xe (${NC.vehicles.length})</button><button data-k="card">Thẻ (${NC.cards.length})</button></div>
    <input class="input" id="vq" placeholder="Tìm biển số, số thẻ, mã căn…" style="width:300px"></div>
    <div class="panel"><table class="grid"><thead id="vh"></thead><tbody id="vb"></tbody></table></div>`;
  let k = 'veh';
  const draw = () => {
    const q = $('#vq').value.toLowerCase();
    if (k === 'veh') {
      $('#vh').innerHTML = '<tr><th>Biển số</th><th>Loại</th><th>Màu</th><th>Căn</th><th>Chủ xe</th></tr>';
      $('#vb').innerHTML = NC.vehicles.filter((v) => !q || (v.plate + v.unit).toLowerCase().includes(q)).slice(0, 40).map((v) => `<tr class="click" data-u="${v.unit}"><td class="num"><b>${v.plate}</b></td><td>${v.kind}</td><td>${v.color}</td><td class="num">${v.unit}</td><td>${esc(NC.byId(v.owner).name)}</td></tr>`).join('');
    } else {
      $('#vh').innerHTML = '<tr><th>Số thẻ</th><th>Người giữ</th><th>Căn</th><th>Trạng thái</th><th></th></tr>';
      $('#vb').innerHTML = NC.cards.filter((c) => !q || (c.no + c.unit).toLowerCase().includes(q)).slice(0, 40).map((c) => `<tr><td class="num"><b>${c.no}</b></td><td>${esc(NC.byId(c.resident).name)}</td><td class="num">${c.unit}</td><td><span class="chip ${c.state === 'Khóa' ? 'warn' : 'owner'}">${c.state}</span></td><td style="text-align:right"><button class="btn sm" data-card="${c.no}">${c.state === 'Khóa' ? 'Mở khóa' : 'Khóa thẻ'}</button></td></tr>`).join('');
      document.querySelectorAll('[data-card]').forEach((b) => b.onclick = () => { const c = NC.cards.find((x) => x.no === b.dataset.card); c.state = c.state === 'Khóa' ? 'Đang dùng' : 'Khóa'; toast(`Thẻ ${c.no}: ${c.state}`); draw(); });
    }
    document.querySelectorAll('#vb tr.click').forEach((tr) => tr.onclick = () => openUnit(tr.dataset.u));
  };
  document.querySelectorAll('#vt button').forEach((b) => b.onclick = () => { k = b.dataset.k; document.querySelectorAll('#vt button').forEach((x) => x.classList.toggle('on', x === b)); draw(); });
  $('#vq').oninput = draw;
  draw();
}

/* ---------- Yêu cầu chờ duyệt ---------- */
function requests() {
  const draw = () => {
    $('#reqBadge').textContent = NC.pending.length; $('#reqBadge').style.display = NC.pending.length ? '' : 'none';
    $('#view').innerHTML = `<p class="muted" style="margin:0 0 14px">Cư dân gửi từ app. Duyệt thì thông tin được cập nhật vào hồ sơ căn; từ chối thì cư dân nhận thông báo kèm lý do.</p>
      <div class="panel">${NC.pending.map((p) => `<div class="req"><div><div class="kind">${p.kind}</div><small>${p.at}</small></div><div>${esc(p.detail)}<small>Gửi bởi ${esc(p.by)} · căn ${p.unit}</small></div><div style="display:flex;gap:8px"><button class="btn sm" data-no="${p.id}">Từ chối</button><button class="btn sm primary" data-ok="${p.id}">Duyệt</button></div></div>`).join('') || '<p class="muted" style="padding:30px;text-align:center;margin:0">Không còn yêu cầu nào. 👍</p>'}</div>`;
    const done = (id, ok) => { const i = NC.pending.findIndex((p) => p.id === id); const p = NC.pending.splice(i, 1)[0]; toast(`${ok ? 'Đã duyệt' : 'Đã từ chối'}: ${p.kind} — ${p.unit}`); draw(); };
    document.querySelectorAll('[data-ok]').forEach((b) => b.onclick = () => done(+b.dataset.ok, true));
    document.querySelectorAll('[data-no]').forEach((b) => b.onclick = async () => { if (await ask({ title: 'Từ chối yêu cầu', body: 'Cư dân sẽ nhận thông báo kèm lý do này.', ok: 'Từ chối', danger: true, input: { label: 'Lý do', value: 'Thông tin chưa khớp giấy tờ' } })) done(+b.dataset.no, false); });
  };
  draw();
}

/* ---------- Nhập Excel ---------- */
function importView(step = 1) {
  const rows = [
    { code: 'C-01.01', name: 'Nguyễn Hữu Phước', phone: '0903445120', role: 'Chủ hộ', ok: true },
    { code: 'C-01.02', name: 'Đỗ Thị Mai', phone: '0912 88 7', role: 'Chủ hộ', ok: false, err: 'Số điện thoại không đủ 10 số' },
    { code: 'C-01.03', name: 'Bùi Quang Long', phone: '0938221004', role: 'Người thuê', ok: true },
    { code: 'C-01.09', name: 'Vũ Ngọc Ánh', phone: '0977311452', role: 'Chủ hộ', ok: false, err: 'Mã căn C-01.09 chưa có trong hệ thống' },
    { code: 'C-02.01', name: 'Trịnh Gia Hân', phone: '0868003117', role: 'Chủ hộ', ok: true },
  ];
  const head = `<div class="steps">${['Tải file', 'Kiểm tra dữ liệu', 'Hoàn tất'].map((s, i) => `<div class="${i + 1 <= step ? 'on' : ''}">${s}</div>`).join('')}</div>`;
  if (step === 1) {
    $('#view').innerHTML = `${head}<div class="drop"><h3 style="margin-bottom:6px">Kéo file Excel vào đây</h3><p class="muted">Chấp nhận .xlsx, .csv · tối đa 5.000 dòng mỗi lần</p><p><button class="btn primary" id="pick">Chọn file…</button></p><p class="muted" style="font-size:13px">Chưa có file? <a href="#import" onclick="toast('Đã tải file mẫu cu-dan.xlsx');return false">Tải file mẫu</a> gồm các cột: Mã căn, Họ tên, SĐT, Vai trò, CCCD, Ngày chuyển vào.</p></div>`;
    $('#pick').onclick = () => importView(2);
  } else if (step === 2) {
    const bad = rows.filter((r) => !r.ok).length;
    $('#view').innerHTML = `${head}<div class="toolbar"><b>cu-dan-toa-C.xlsx</b><span class="muted">${rows.length} dòng · <span style="color:var(--danger)">${bad} dòng lỗi</span></span><div class="grow"></div><button class="btn" id="back">Chọn file khác</button><button class="btn primary" id="go">Nhập ${rows.length - bad} dòng hợp lệ</button></div>
      <div class="panel"><table class="grid"><thead><tr><th>Dòng</th><th>Mã căn</th><th>Họ tên</th><th>SĐT</th><th>Vai trò</th><th>Kết quả kiểm tra</th></tr></thead><tbody>${rows.map((r, i) => `<tr class="${r.ok ? '' : 'bad'}"><td class="num">${i + 2}</td><td class="num">${r.code}</td><td>${r.name}</td><td class="num">${r.phone}</td><td>${r.role}</td><td>${r.ok ? '<span class="chip owner">Hợp lệ</span>' : `<span class="err">${r.err}</span>`}</td></tr>`).join('')}</tbody></table></div>
      <p class="muted" style="font-size:13px">Dòng lỗi sẽ được bỏ qua. Bạn có thể sửa file rồi nhập lại riêng các dòng đó.</p>`;
    $('#back').onclick = () => importView(1); $('#go').onclick = () => importView(3);
  } else {
    $('#view').innerHTML = `${head}<div class="drop"><h3>Đã nhập 3 cư dân</h3><p class="muted">2 dòng lỗi được bỏ qua. <a href="#import" onclick="toast('Đã tải file các dòng lỗi');return false">Tải file các dòng lỗi</a> để sửa.</p><p><a class="btn" href="#residents">Xem danh sách cư dân</a></p></div>`;
    audit.unshift({ at: 'vừa xong', who: 'Phạm Thu Hà', what: 'Nhập Excel: 3 cư dân, 2 dòng bị bỏ qua' });
  }
}

/* ---------- Nhật ký ---------- */
function auditView() {
  $('#view').innerHTML = `<div class="panel"><table class="grid"><thead><tr><th style="width:140px">Lúc</th><th style="width:220px">Người thực hiện</th><th>Thay đổi</th></tr></thead><tbody>${audit.map((a) => `<tr><td class="num">${a.at}</td><td>${esc(a.who)}</td><td>${esc(a.what)}</td></tr>`).join('')}</tbody></table></div>`;
}

