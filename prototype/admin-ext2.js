/* Phần bổ sung web BQL (2): thu phí + VietQR, đối soát ngân hàng, biểu phí, khách ra vào, dữ liệu cá nhân, tổng quan */
function invChip(i) { return { paid: '<span class="chip owner">Đã thu</span>', unpaid: '<span class="chip rent">Chưa thu</span>', overdue: '<span class="chip warn">Quá hạn</span>' }[i.status]; }
function refreshBadges() {
  const soon = NC.leases.filter((l) => daysLeft(l.end) <= 30).length;
  const b1 = $('#leaseBadge'); b1.textContent = soon; b1.style.display = soon ? '' : 'none';
  const b2 = $('#recBadge'); b2.textContent = NC.unmatched.length; b2.style.display = NC.unmatched.length ? '' : 'none';
  const b3 = $('#reqBadge'); b3.textContent = NC.pending.length; b3.style.display = NC.pending.length ? '' : 'none';
}
function payQr(inv) { return NCU.qrSvg(NCU.vietqrPayload({ bin: NC.bank.bin, account: NC.bank.account, amount: inv.total, info: inv.memo })); }
function markPaid(inv, via) { inv.status = 'paid'; inv.via = via; inv.paidAt = new Date().toISOString().slice(0, 16).replace('T', ' '); }

function openInvoice(no) {
  const i = NC.invoices.find((x) => x.no === no);
  openDlg(`<form method="dialog"><div class="hd"><h2>Hóa đơn ${i.unit} · tháng ${i.period}</h2><p>Số ${i.no} · hạn ${fmtDate(i.due)} · ${invChip(i)}</p></div>
    <div class="bd"><div class="inv"><div>${i.lines.map((l) => `<div class="line-item"><span>${esc(l.k)}</span><span class="num">${money(l.amt)}</span></div>`).join('')}<div class="tot"><span>Tổng cộng</span><span class="num">${money(i.total)}</span></div>
      ${i.status === 'paid' ? `<p class="muted" style="font-size:13px">Đã thu lúc ${i.paidAt} · ${i.via}</p>` : ''}</div>
      <div><div class="qr">${payQr(i)}</div><p class="muted" style="font-size:12px;margin:6px 0 0;text-align:center">${NC.bank.bankName} · ${NC.bank.account}<br>Nội dung: <b class="num">${i.memo}</b></p></div></div>
      <p class="muted" style="font-size:12px;margin:0">Mã QR theo chuẩn VietQR: quét bằng app ngân hàng bất kỳ là điền sẵn số tiền và nội dung. Tiền về tài khoản, hệ thống tự đánh dấu đã thu.</p></div>
    <div class="ft">${i.status !== 'paid' ? '<button class="btn rw" value="zalo">Nhắc qua Zalo</button><button class="btn rw" value="cash">Thu tiền mặt</button>' : ''}<button class="btn" value="print">In / PDF</button><button class="btn primary" value="close">Đóng</button></div></form>`, (d) => {
    d.onclose = () => {
      if (d.returnValue === 'cash') { markPaid(i, 'Tiền mặt'); logAudit(`Thu tiền mặt ${money(i.total)} căn ${i.unit} (${i.no})`); toast('Đã ghi nhận thu tiền mặt'); route(); }
      if (d.returnValue === 'zalo') { toast(`Đã gửi hóa đơn kèm mã QR qua Zalo cho chủ hộ ${i.unit}`); }
      if (d.returnValue === 'print') toast('Đã tạo file PDF hóa đơn kèm mã QR');
    };
  });
}

EXT_VIEWS.invoices = function () {
  let f = '', q = '';
  if (!ro()) $('#actions').innerHTML = `<button class="btn" id="bRemindAll">Nhắc tất cả căn chưa đóng</button> <button class="btn primary" id="bIssue">Phát hành hóa đơn tháng 12</button>`;
  const draw = () => {
    const all = NC.invoices, sum = (a) => a.reduce((s, i) => s + i.total, 0);
    const paid = all.filter((i) => i.status === 'paid'), over = all.filter((i) => i.status === 'overdue');
    const rows = all.filter((i) => (!f || i.status === f) && (!q || i.unit.toLowerCase().includes(q.toLowerCase())));
    $('#view').innerHTML = `<div class="kpis"><div class="kpi"><small>Phải thu tháng 11/2026</small><b class="num">${money(sum(all))}</b><small>${all.length} căn</small></div>
      <div class="kpi"><small>Đã thu</small><b class="num" style="color:var(--owner)">${money(sum(paid))}</b><div class="bar"><i style="width:${(sum(paid) / sum(all) * 100).toFixed(1)}%;background:var(--owner)"></i></div><small>${paid.length} căn · ${Math.round(sum(paid) / sum(all) * 100)}%</small></div>
      <div class="kpi"><small>Tự khớp qua chuyển khoản</small><b class="num">${paid.filter((i) => i.via && i.via.includes('tự khớp')).length}</b><small>kế toán không phải nhập tay</small></div>
      <div class="kpi"><small>Quá hạn</small><b class="num" style="color:var(--danger)">${over.length}</b><small>${money(sum(over))}</small></div></div>
      <div class="toolbar"><div class="tabs" id="it">${[['', 'Tất cả'], ['unpaid', 'Chưa thu'], ['overdue', 'Quá hạn'], ['paid', 'Đã thu']].map(([k, n]) => `<button data-f="${k}" class="${f === k ? 'on' : ''}">${n}</button>`).join('')}</div><input class="input" id="iq" placeholder="Tìm mã căn…" value="${esc(q)}" style="width:200px"><div class="grow"></div><span class="muted">${rows.length} hóa đơn</span></div>
      <div class="panel"><table class="grid"><thead><tr><th>Căn</th><th>Số hóa đơn</th><th style="text-align:right">Số tiền</th><th>Trạng thái</th><th>Thu lúc</th><th>Cách thu</th></tr></thead><tbody>${rows.slice(0, 60).map((i) => `<tr class="click" data-no="${i.no}"><td class="num"><b>${i.unit}</b></td><td class="num muted">${i.no}</td><td class="num" style="text-align:right">${money(i.total)}</td><td>${invChip(i)}</td><td class="num muted">${i.paidAt || ''}</td><td class="muted">${i.via || ''}</td></tr>`).join('')}</tbody></table>${rows.length > 60 ? `<div class="pager">Hiện 60/${rows.length} — lọc hoặc tìm để thu hẹp</div>` : ''}</div>`;
    document.querySelectorAll('#it button').forEach((b) => b.onclick = () => { f = b.dataset.f; draw(); });
    const iq = $('#iq'); iq.oninput = () => { q = iq.value; draw(); const n = $('#iq'); n.focus(); n.setSelectionRange(q.length, q.length); };
    document.querySelectorAll('tr[data-no]').forEach((tr) => tr.onclick = () => openInvoice(tr.dataset.no));
  };
  draw();
  if (!ro()) {
    $('#bIssue').onclick = () => openDlg(`<form method="dialog"><div class="hd"><h2>Phát hành hóa đơn tháng 12/2026</h2><p>Hệ thống tự tính từ diện tích căn, xe đang gửi và chỉ số nước.</p></div><div class="bd">
      <div class="kv"><span>Số căn</span><b>${NC.invoices.length} căn có người ở</b><span>Phí quản lý</span><b>${NC.fees.mgmtPerM2.toLocaleString('vi-VN')} đ/m²</b><span>Gửi xe</span><b>Ô tô ${money(NC.fees.car)} · xe máy ${money(NC.fees.moto)}</b><span>Nước</span><b>Theo chỉ số tháng (nhập Excel hoặc đồng hồ thông minh)</b><span>Hạn đóng</span><b>10/01/2027</b></div>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" checked> Gửi hóa đơn kèm mã QR qua Zalo cho chủ hộ</label></div>
      <div class="ft"><button class="btn" value="cancel">Hủy</button><button class="btn primary" value="ok">Phát hành</button></div></form>`, (d) => { d.onclose = () => { if (d.returnValue === 'ok') { logAudit(`Phát hành ${NC.invoices.length} hóa đơn tháng 12/2026`); toast(`Đã phát hành ${NC.invoices.length} hóa đơn và gửi Zalo cho chủ hộ`); } }; });
    $('#bRemindAll').onclick = () => { const n = NC.invoices.filter((i) => i.status !== 'paid').length; logAudit(`Gửi nhắc phí qua Zalo cho ${n} căn`); toast(`Đã gửi nhắc qua Zalo cho ${n} căn chưa đóng`); };
  }
};

EXT_VIEWS.reconcile = function () {
  const draw = () => {
    refreshBadges();
    const auto = NC.invoices.filter((i) => i.via && i.via.includes('tự khớp')).sort((a, b) => b.paidAt.localeCompare(a.paidAt)).slice(0, 8);
    const open = NC.invoices.filter((i) => i.status !== 'paid');
    $('#view').innerHTML = `<div class="alert green"><span class="grow"><b>Cách hoạt động:</b> tài khoản ngân hàng của BQL được nối với dịch vụ báo biến động số dư (SePay/Casso). Có tiền vào, hệ thống đọc nội dung chuyển khoản (ví dụ <b class="num">CN A1205 T11</b>) và số tiền, khớp đúng hóa đơn là tự đánh dấu đã thu và báo cho cư dân. Giao dịch ghi sai nội dung sẽ nằm ở danh sách dưới để kế toán gán tay.</span>
      <button class="btn rw demo-ctl" id="bSim">Thử: 1 cư dân chuyển khoản</button></div>
      <div class="two-col"><div class="panel"><h3>Cần gán tay (${NC.unmatched.length})</h3>${NC.unmatched.map((t, k) => `<div class="req" style="grid-template-columns:1fr auto"><div><b class="num">${money(t.amount)}</b> từ ${esc(t.from)}<small>“${esc(t.memo)}” · ${t.at}</small>
          <select class="input rw" data-k="${k}" style="margin-top:8px;width:100%"><option value="">Chọn hóa đơn để gán…</option>${open.map((i) => `<option value="${i.no}" ${Math.abs(i.total - t.amount) < 1 || t.memo.toLowerCase().includes(i.unit.replace(/[-.]/g, '').toLowerCase()) ? 'selected' : ''}>${i.unit} · ${money(i.total)}${Math.abs(i.total - t.amount) < 1 ? ' — khớp số tiền' : ''}</option>`).join('')}</select></div>
          <button class="btn sm primary rw" data-assign="${k}">Gán</button></div>`).join('') || '<p class="muted" style="padding:24px;text-align:center;margin:0">Mọi giao dịch đã được khớp. 👍</p>'}</div>
      <div class="panel"><h3>Tự khớp gần đây</h3>${auto.map((i) => `<div class="line-item" style="padding:10px 16px"><span><b class="num">${i.unit}</b> · ${money(i.total)}<br><small class="muted num">${i.memo}</small></span><span class="muted num" style="font-size:12px">${i.paidAt}</span></div>`).join('')}</div></div>`;
    document.querySelectorAll('[data-assign]').forEach((b) => b.onclick = async () => {
      const k = +b.dataset.assign, sel = document.querySelector(`select[data-k="${k}"]`).value; if (!sel) return toast('Chọn hóa đơn trước');
      const i = NC.invoices.find((x) => x.no === sel), t = NC.unmatched[k];
      if (Math.abs(i.total - t.amount) > 0 && !await ask({ title: 'Số tiền không khớp', body: `Cư dân chuyển <b>${money(t.amount)}</b>, hóa đơn ${i.unit} là <b>${money(i.total)}</b> (lệch ${money(Math.abs(i.total - t.amount))}). Vẫn gán?`, ok: 'Vẫn gán' })) return;
      markPaid(i, 'Chuyển khoản (gán tay)'); NC.unmatched.splice(k, 1); logAudit(`Gán giao dịch ${money(t.amount)} của ${t.from} cho ${i.unit}`); toast(`Đã gán cho ${i.unit}`); draw();
    });
    const sim = $('#bSim'); if (sim) sim.onclick = () => {
      const i = NC.invoices.find((x) => x.status !== 'paid'); if (!i) return toast('Không còn hóa đơn chưa thu');
      markPaid(i, 'Chuyển khoản (tự khớp)'); toast(`Tiền về: ${money(i.total)} “${i.memo}” → tự khớp ${i.unit}`); draw();
    };
  };
  draw();
};

EXT_VIEWS.fees = function () {
  const F = NC.fees, B = NC.bank, dis = ro() ? 'disabled' : '';
  $('#view').innerHTML = `<div class="two-col"><div class="panel"><h3>Biểu phí dự án Căn hộ Mẫu</h3><div style="padding:16px;display:grid;gap:14px">
      <div class="two"><label class="field">Phí quản lý (đ/m²/tháng)<input class="input num" data-f="mgmtPerM2" value="${F.mgmtPerM2}" ${dis}></label><label class="field">Nước (đ/m³)<input class="input num" data-f="water" value="${F.water}" ${dis}></label></div>
      <div class="two"><label class="field">Gửi ô tô (đ/tháng)<input class="input num" data-f="car" value="${F.car}" ${dis}></label><label class="field">Gửi xe máy (đ/tháng)<input class="input num" data-f="moto" value="${F.moto}" ${dis}></label></div>
      <label class="field">Gửi xe đạp (đ/tháng)<input class="input num" data-f="bike" value="${F.bike}" ${dis}></label>
      <p class="muted" style="font-size:12px;margin:0">Thay đổi áp dụng từ kỳ hóa đơn kế tiếp, không sửa hóa đơn đã phát hành. Ví dụ căn 70 m²: phí quản lý <b id="exM">${money(70 * F.mgmtPerM2)}</b>/tháng.</p>
      <button class="btn primary rw" id="bSaveFee" style="justify-self:start">Lưu biểu phí</button></div></div>
    <div class="panel"><h3>Tài khoản nhận tiền</h3><div style="padding:16px;display:grid;gap:12px">
      <label class="field">Ngân hàng<select class="input" id="bk" ${dis}><option value="970436">Vietcombank</option><option value="970415">VietinBank</option><option value="970418">BIDV</option><option value="970422">MB Bank</option><option value="970407">Techcombank</option></select></label>
      <label class="field">Số tài khoản<input class="input num" id="ba" value="${B.account}" ${dis}></label><label class="field">Chủ tài khoản<input class="input" value="${B.holder}" ${dis}></label>
      <div style="display:flex;gap:12px;align-items:center"><div class="qr" id="qrPrev" style="width:120px"></div><small class="muted">Mã QR thử 10.000 đ. Quét bằng app ngân hàng để kiểm tra đúng tài khoản trước khi phát hành.</small></div>
      <div class="kv"><span>Báo biến động</span><b style="color:var(--owner)">● Đã kết nối SePay</b></div></div></div></div>`;
  $('#bk').value = B.bin;
  const prev = () => { $('#qrPrev').innerHTML = NCU.qrSvg(NCU.vietqrPayload({ bin: $('#bk').value, account: $('#ba').value, amount: 10000, info: 'CN TEST' })); };
  $('#bk').onchange = prev; $('#ba').oninput = prev; prev();
  document.querySelector('[data-f="mgmtPerM2"]').oninput = (e) => ($('#exM').textContent = money(70 * (+e.target.value || 0)));
  const sv = $('#bSaveFee'); if (sv) sv.onclick = () => { document.querySelectorAll('[data-f]').forEach((i) => (F[i.dataset.f] = +i.value || 0)); B.bin = $('#bk').value; B.account = $('#ba').value; B.bankName = $('#bk').selectedOptions[0].text; logAudit('Cập nhật biểu phí và tài khoản nhận tiền'); toast('Đã lưu, áp dụng từ kỳ sau'); };
};

EXT_VIEWS.visitors = function () {
  const draw = () => {
    $('#view').innerHTML = `<div class="toolbar"><input class="input" id="vcode" placeholder="Nhập hoặc quét mã khách (VD: P3M9X)" style="width:320px;text-transform:uppercase"><button class="btn primary" id="vcheck">Kiểm tra mã</button><div class="grow"></div><span class="muted">Cư dân tạo mã QR cho khách trong app, bảo vệ quét để cho vào.</span></div>
      <div class="panel"><table class="grid"><thead><tr><th>Mã</th><th>Khách</th><th>Loại</th><th>Đến căn</th><th>Thời gian</th><th>Trạng thái</th></tr></thead><tbody>${NC.visitors.map((v) => `<tr><td class="num"><b>${v.code}</b></td><td>${esc(v.name)}</td><td>${v.kind}</td><td class="num">${v.unit}</td><td>${v.when}</td><td><span class="chip ${v.status === 'Đã vào' ? 'owner' : v.status === 'Chờ đến' ? 'rent' : 'plain'}">${v.status}</span></td></tr>`).join('')}</tbody></table></div>`;
    $('#vcheck').onclick = () => {
      const c = $('#vcode').value.trim().toUpperCase(), v = NC.visitors.find((x) => x.code === c);
      if (!v) return toast('Mã không hợp lệ hoặc đã hết hạn');
      if (v.status !== 'Chờ đến') return toast(`Mã ${c} đã dùng (${v.status})`);
      v.status = 'Đã vào'; logAudit(`Cho khách ${v.name} vào căn ${v.unit} (mã ${c})`); toast(`✓ Hợp lệ: ${v.name} → căn ${v.unit}. Đã báo cư dân.`); draw();
    };
    $('#vcode').onkeydown = (e) => { if (e.key === 'Enter') $('#vcheck').click(); };
  };
  draw();
};

EXT_VIEWS.privacy = function () {
  const rs = NC.residents, cons = rs.filter((r) => r.consent).length;
  const draw = () => {
    $('#view').innerHTML = `<div class="alert"><span class="grow">Theo <b>Luật Bảo vệ dữ liệu cá nhân</b> (hiệu lực 01/01/2026): cư dân phải đồng ý trước khi dữ liệu được xử lý, có quyền xem và yêu cầu xóa; số CCCD chỉ người được phân quyền xem đầy đủ và mọi lần xem đều ghi lại.</span></div>
      <div class="kpis" style="grid-template-columns:repeat(3,1fr)"><div class="kpi"><small>Đã đồng ý điều khoản</small><b class="num">${cons}/${rs.length}</b><small>Cư dân chưa dùng app ký giấy tại lễ tân</small></div>
        <div class="kpi"><small>CCCD hiển thị</small><b>Che 6 số giữa</b><small>Chỉ Quản trị xem đủ, phải nêu lý do</small></div><div class="kpi"><small>Yêu cầu xóa chờ xử lý</small><b class="num">${delReqs.filter((d) => !d.done).length}</b><small>Hạn xử lý 72 giờ</small></div></div>
      <div class="two-col"><div class="panel"><h3>Nhật ký truy cập dữ liệu nhạy cảm</h3><table class="grid"><thead><tr><th>Lúc</th><th>Ai</th><th>Xem/xuất gì</th><th>Lý do</th></tr></thead><tbody>${accessLog.map((a) => `<tr><td class="num">${a.at}</td><td>${esc(a.who)}</td><td>${esc(a.what)}</td><td class="muted">${esc(a.why)}</td></tr>`).join('')}</tbody></table></div>
      <div class="panel"><h3>Yêu cầu xóa dữ liệu</h3>${delReqs.map((d, k) => `<div class="req" style="grid-template-columns:1fr auto"><div><b>${esc(d.name)}</b> · ${d.unit}<small>Gửi ${d.at} · ${esc(d.note)}</small></div>${d.done ? '<span class="chip plain">Đã ẩn danh</span>' : `<button class="btn sm primary" data-del="${k}">Ẩn danh hóa</button>`}</div>`).join('')}
        <p class="muted" style="font-size:12px;padding:0 16px 12px">Ẩn danh hóa: xóa tên, số điện thoại, CCCD; giữ lại hóa đơn và lịch sử ở căn dưới dạng “Cư dân #id” để đối chiếu kế toán.</p></div></div>`;
    document.querySelectorAll('[data-del]').forEach((b) => b.onclick = async () => { const d = delReqs[+b.dataset.del]; if (!await ask({ title: `Ẩn danh hóa dữ liệu của ${d.name}?`, danger: true, ok: 'Ẩn danh hóa', body: 'Xóa tên, số điện thoại, CCCD. Hóa đơn và lịch sử ở căn được giữ dưới dạng “Cư dân #id”. <b>Không thể hoàn tác.</b>' })) return; d.done = true; logAudit(`Ẩn danh hóa dữ liệu cư dân cũ căn ${d.unit} theo yêu cầu`); toast('Đã ẩn danh hóa'); draw(); });
  };
  draw();
};

/* Tổng quan: thêm cảnh báo hợp đồng + thu phí; Ban quản trị chỉ thấy số liệu tổng */
EXT_VIEWS.overview = function () {
  overview();
  const soon = NC.leases.filter((l) => { const d = daysLeft(l.end); return d >= 0 && d <= 30; }).length, over = NC.leases.filter((l) => daysLeft(l.end) < 0).length;
  const paid = NC.invoices.filter((i) => i.status === 'paid'), sum = (a) => a.reduce((s, i) => s + i.total, 0);
  const pct = Math.round(sum(paid) / sum(NC.invoices) * 100);
  const top = document.createElement('div');
  top.innerHTML = `${role === 'board' ? '<div class="alert green"><span class="grow">Bạn đang xem với vai trò <b>Ban quản trị</b>: thấy số liệu tổng hợp và thu chi, không thấy thông tin cá nhân của cư dân.</span></div>' : ''}
    ${!ro() && (soon || over) ? `<div class="alert"><span class="grow"><b>${soon}</b> hợp đồng thuê sắp hết hạn trong 30 ngày, <b>${over}</b> đã hết hạn nhưng chưa xử lý.</span><a class="btn sm" href="#leases">Xem hợp đồng</a></div>` : ''}
    <div class="alert green"><span class="grow">Thu phí tháng 11: đã thu <b>${pct}%</b> (${money(sum(paid))}), trong đó <b>${paid.filter((i) => i.via && i.via.includes('tự khớp')).length}</b> căn tự khớp qua chuyển khoản.</span><a class="btn sm" href="#invoices">Xem thu phí</a></div>`;
  $('#view').prepend(top);
  if (role === 'board') document.querySelectorAll('#view .two-col').forEach((x) => x.remove());
};

applyRole(); refreshBadges(); route();
