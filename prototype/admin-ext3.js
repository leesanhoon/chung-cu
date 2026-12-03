/* Phần bổ sung web BQL (3): báo sự cố, bảng tin */
const TK_ST = { new: ['Mới', 'warn'], doing: ['Đang xử lý', 'rent'], done: ['Đã xong', 'owner'] };
const STAFF = ['Kỹ thuật: Anh Dũng', 'Kỹ thuật: Anh Lộc', 'Vệ sinh: Chị Hạnh', 'Bảo vệ: Ca trực'];
function tkBadge() { const n = NC.tickets.filter((t) => t.status === 'new').length, b = $('#tkBadge'); if (b) { b.textContent = n; b.style.display = n ? '' : 'none'; } }
const nowStr = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const photoPh = (k) => `<div style="width:120px;height:90px;border-radius:8px;background:linear-gradient(135deg,#cfd8d3,#9fb0a7);display:grid;place-items:end start;padding:6px;color:#fff;font-size:11px">Ảnh ${k}</div>`;

function openTicket(id) {
  const t = NC.tickets.find((x) => x.id === id);
  openDlg(`<form method="dialog"><div class="hd"><h2>${esc(t.title)}</h2><p>${t.id} · căn ${t.unit} · ${esc(t.by)} · ${t.cat} · <span class="chip ${TK_ST[t.status][1]}">${TK_ST[t.status][0]}</span></p></div>
    <div class="bd">${t.photo ? `<div style="display:flex;gap:8px">${photoPh(1)}${photoPh(2)}</div>` : ''}
      <div class="two rw"><label class="field">Giao cho<select class="input" id="tkWho"><option value="">Chưa giao</option>${STAFF.map((s) => `<option ${s === t.who ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
        <label class="field">Trạng thái<select class="input" id="tkSt">${Object.entries(TK_ST).map(([k, v]) => `<option value="${k}" ${k === t.status ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label></div>
      <label class="field rw">Ghi chú gửi cư dân<input class="input" id="tkNote" placeholder="VD: Kỹ thuật sẽ lên kiểm tra lúc 14:00"></label>
      <div><b style="font-size:13px">Diễn biến</b><div class="timeline" style="margin-top:8px">${t.log.map((l, k) => `<div class="${k === t.log.length - 1 ? 'now' : ''}"><span class="muted num">${l.at}</span> · ${esc(l.t)}</div>`).join('')}</div></div>
      ${t.rating ? `<p style="margin:0">Cư dân đánh giá: <b>${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</b></p>` : ''}</div>
    <div class="ft"><button class="btn" value="cancel">Đóng</button><button class="btn primary rw" value="save">Lưu & báo cư dân</button></div></form>`, (d) => {
    d.onclose = () => {
      if (d.returnValue !== 'save') return;
      const who = $('#tkWho').value, st = $('#tkSt').value, note = $('#tkNote').value.trim();
      if (who !== t.who) { t.who = who; t.log.push({ at: nowStr(), t: who ? 'Giao ' + who : 'Bỏ giao việc' }); if (st === 'new' && who) t.status = 'doing'; }
      if (st !== t.status && !(st === 'new' && who)) { t.status = st; t.log.push({ at: nowStr(), t: 'Chuyển sang: ' + TK_ST[st][0] }); }
      if (note) t.log.push({ at: nowStr(), t: 'BQL: ' + note });
      logAudit(`Cập nhật sự cố ${t.id} (${TK_ST[t.status][0]})`); toast('Đã lưu, cư dân nhận thông báo trên app'); tkBadge(); route();
    };
  });
}

EXT_VIEWS.tickets = function () {
  let f = 'open', cat = '';
  const draw = () => {
    const T = NC.tickets, cats = [...new Set(T.map((t) => t.cat))];
    const rows = T.filter((t) => (f === 'all' || (f === 'open' ? t.status !== 'done' : t.status === f)) && (!cat || t.cat === cat));
    const done = T.filter((t) => t.rating), avg = done.length ? (done.reduce((s, t) => s + t.rating, 0) / done.length).toFixed(1) : '–';
    $('#view').innerHTML = `<div class="kpis"><div class="kpi"><small>Mới, chưa giao</small><b class="num" style="color:var(--danger)">${T.filter((t) => t.status === 'new').length}</b><small>Cần giao trong 2 giờ</small></div>
      <div class="kpi"><small>Đang xử lý</small><b class="num">${T.filter((t) => t.status === 'doing').length}</b></div>
      <div class="kpi"><small>Xong trong 30 ngày</small><b class="num">${T.filter((t) => t.status === 'done').length}</b><small>Trung bình 6,5 giờ</small></div>
      <div class="kpi"><small>Cư dân hài lòng</small><b class="num">${avg} ★</b><small>${done.length} đánh giá</small></div></div>
      <div class="toolbar"><div class="tabs" id="tkF">${[['open', 'Chưa xong'], ['new', 'Mới'], ['doing', 'Đang xử lý'], ['done', 'Đã xong'], ['all', 'Tất cả']].map(([k, n]) => `<button data-f="${k}" class="${f === k ? 'on' : ''}">${n}</button>`).join('')}</div>
        <select class="input" id="tkC" style="width:160px"><option value="">Mọi loại</option>${cats.map((c) => `<option ${c === cat ? 'selected' : ''}>${c}</option>`).join('')}</select><div class="grow"></div><span class="muted">${rows.length} sự cố</span></div>
      <div class="panel"><table class="grid"><thead><tr><th>Mã</th><th>Nội dung</th><th>Căn</th><th>Loại</th><th>Gửi lúc</th><th>Người xử lý</th><th>Trạng thái</th></tr></thead><tbody>${rows.map((t) => `<tr class="click" data-tk="${t.id}" style="cursor:pointer"><td class="num muted">${t.id}</td><td><b>${esc(t.title)}</b>${t.photo ? ' <span class="chip plain">có ảnh</span>' : ''}<br><small class="muted">${esc(t.by)}</small></td><td class="num">${t.unit}</td><td>${t.cat}</td><td class="num muted">${fmtDate(t.at.slice(0, 10))} ${t.at.slice(11)}</td><td>${t.who ? esc(t.who) : '<span class="muted">Chưa giao</span>'}</td><td><span class="chip ${TK_ST[t.status][1]}">${TK_ST[t.status][0]}</span></td></tr>`).join('') || '<tr><td colspan="7" class="muted" style="text-align:center;padding:30px">Không có sự cố nào.</td></tr>'}</tbody></table></div>`;
    document.querySelectorAll('#tkF button').forEach((b) => b.onclick = () => { f = b.dataset.f; draw(); });
    $('#tkC').onchange = (e) => { cat = e.target.value; draw(); };
    document.querySelectorAll('[data-tk]').forEach((r) => r.onclick = () => openTicket(r.dataset.tk));
  };
  draw();
};

EXT_VIEWS.news = function () {
  if (!ro()) { $('#actions').innerHTML = '<button class="btn primary" id="bNews">+ Đăng thông báo</button>'; $('#bNews').onclick = composeNews; }
  const N = [...NC.news].sort((a, b) => (b.pin - a.pin) || b.at.localeCompare(a.at));
  $('#view').innerHTML = `<div class="panel">${N.map((n) => `<div class="req" style="grid-template-columns:1fr 170px"><div><b style="font-size:15px">${n.pin ? '<span class="chip plain" style="margin-right:6px">Ghim</span>' : ''}${esc(n.title)}</b><small style="margin-top:4px;color:var(--ink);line-height:1.6">${esc(n.body)}</small><small style="margin-top:6px">${fmtDate(n.at)} · gửi tới ${n.to}</small></div>
    <div style="font-size:13px"><b class="num">${n.reads}/${n.sent}</b> <span class="muted">đã đọc</span><div class="bar"><i style="width:${Math.round(n.reads / n.sent * 100)}%;background:var(--accent)"></i></div></div></div>`).join('')}</div>`;
};
function composeNews() {
  openDlg(`<form method="dialog"><div class="hd"><h2>Đăng thông báo</h2><p>Hiện trên app cư dân; chọn gửi thêm qua Zalo cho người không mở app.</p></div><div class="bd">
    <label class="field">Tiêu đề<input class="input" id="nT" placeholder="VD: Bảo trì thang máy tòa B ngày 10/12"></label>
    <label class="field">Nội dung<textarea class="input" id="nB" rows="4" style="height:auto;padding:10px 12px" placeholder="Thời gian, ảnh hưởng, việc cư dân cần làm…"></textarea></label>
    <div class="two"><label class="field">Gửi tới<select class="input" id="nTo"><option>Toàn dự án</option><option>Tòa A</option><option>Tòa B</option><option>Chủ hộ</option><option>Người thuê</option></select></label>
      <div style="display:grid;gap:8px;align-content:end;font-size:13px"><label style="display:flex;gap:8px"><input type="checkbox" id="nZ" checked> Gửi qua Zalo</label><label style="display:flex;gap:8px"><input type="checkbox" id="nP"> Ghim lên đầu</label></div></div></div>
    <div class="ft"><button class="btn" value="cancel">Hủy</button><button class="btn primary" value="ok">Đăng</button></div></form>`, (d) => {
    d.querySelector('form').onsubmit = (e) => { if (e.submitter && e.submitter.value === 'ok' && !$('#nT').value.trim()) { e.preventDefault(); toast('Nhập tiêu đề'); } };
    d.onclose = () => {
      if (d.returnValue !== 'ok') return;
      const to = $('#nTo').value, sent = to === 'Tòa A' ? 236 : to === 'Tòa B' ? 252 : to === 'Toàn dự án' ? 488 : 300;
      NC.news.push({ id: Date.now(), title: $('#nT').value.trim(), body: $('#nB').value.trim(), at: NC.today.toISOString().slice(0, 10), to, pin: $('#nP').checked, reads: 0, sent });
      logAudit('Đăng thông báo: ' + $('#nT').value.trim()); toast(`Đã đăng cho ${sent} cư dân${$('#nZ').checked ? ', đồng thời gửi Zalo' : ''}`); route();
    };
  });
}
tkBadge();
