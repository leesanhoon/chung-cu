/* Hộp thoại dùng chung thay cho confirm/prompt của trình duyệt */
(function () {
  const css = document.createElement('style');
  css.textContent = `
  dialog.ui-ask { border: 0; border-radius: 14px; padding: 0; width: 440px; max-width: calc(100vw - 32px); box-shadow: 0 1px 2px rgba(20,30,25,.06), 0 18px 48px rgba(20,30,25,.18); color: var(--ink); }
  dialog.ui-ask::backdrop { background: rgba(20,25,22,.38); }
  .ui-ask .h { padding: 20px 22px 0; display: flex; gap: 12px; align-items: flex-start; }
  .ui-ask .h .ic { flex: none; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); font-weight: 700; }
  .ui-ask.danger .h .ic { background: var(--danger-soft); color: var(--danger); }
  .ui-ask h2 { font-size: 17px; margin: 5px 0 0; }
  .ui-ask .b { padding: 10px 22px 4px 68px; color: var(--muted); font-size: 14px; line-height: 1.6; }
  .ui-ask .b ul { margin: 6px 0 0; padding-left: 18px; color: var(--ink); }
  .ui-ask .b .input { width: 100%; margin-top: 10px; height: 40px; }
  .ui-ask .b .lbl { display: block; color: var(--ink); font-weight: 500; font-size: 13px; margin-top: 8px; }
  .ui-ask .f { padding: 16px 22px 18px; display: flex; justify-content: flex-end; gap: 8px; }
  .ui-ask .btn.danger-fill { background: var(--danger); border-color: var(--danger); color: #fff; }
  .ui-ask .err { color: var(--danger); font-size: 12px; min-height: 16px; display: block; margin-top: 4px; }
  @media (max-width: 480px) { .ui-ask .b { padding-left: 22px; } }`;
  document.head.appendChild(css);

  const escH = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /**
   * ask({ title, body (HTML), ok, cancel, danger, input: { label, value, placeholder, type, required, choices } })
   * → Promise: true (xác nhận) | chuỗi đã nhập | null (hủy)
   */
  window.ask = function (o) {
    return new Promise((resolve) => {
      const d = document.createElement('dialog');
      d.className = 'ui-ask' + (o.danger ? ' danger' : '');
      const inp = o.input;
      const field = !inp ? '' : inp.choices
        ? `<label class="lbl">${escH(inp.label || '')}</label><select class="input" id="uaIn">${inp.choices.map((c) => `<option ${c == inp.value ? 'selected' : ''}>${escH(c)}</option>`).join('')}</select>`
        : `<label class="lbl" for="uaIn">${escH(inp.label || '')}</label><input class="input" id="uaIn" type="${inp.type || 'text'}" value="${escH(inp.value || '')}" placeholder="${escH(inp.placeholder || '')}"><span class="err" id="uaErr"></span>`;
      d.innerHTML = `<form method="dialog"><div class="h"><div class="ic">${o.danger ? '!' : o.input ? '✎' : '?'}</div><h2>${escH(o.title)}</h2></div>
        <div class="b">${o.body || ''}${field}</div>
        <div class="f"><button class="btn" value="cancel" type="button" data-x>${escH(o.cancel || 'Hủy')}</button><button class="btn ${o.danger ? 'danger-fill' : 'primary'}" value="ok">${escH(o.ok || 'Đồng ý')}</button></div></form>`;
      (document.querySelector('.phone') || document.body).appendChild(d);
      let out = null;
      d.querySelector('[data-x]').onclick = () => d.close();
      d.querySelector('form').onsubmit = (e) => {
        if (inp) {
          const v = d.querySelector('#uaIn').value.trim();
          if (inp.required !== false && !v) { e.preventDefault(); const er = d.querySelector('#uaErr'); if (er) er.textContent = 'Không được để trống'; return; }
          out = v;
        } else out = true;
      };
      d.addEventListener('close', () => { d.remove(); resolve(out); });
      d.showModal();
      const f = d.querySelector('#uaIn'); if (f) { f.focus(); f.select && f.select(); }
    });
  };
})();
