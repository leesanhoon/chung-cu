/* Tiện ích dùng chung: VietQR (chuẩn NAPAS/EMVCo, quét được bằng app ngân hàng), đọc QR CCCD, che dữ liệu */
(function () {
  const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;
  function crc16(s) {
    let crc = 0xffff;
    for (let i = 0; i < s.length; i++) {
      crc ^= s.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }
  // Bỏ dấu tiếng Việt cho nội dung chuyển khoản (ngân hàng không nhận dấu)
  const noAccent = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');

  function vietqrPayload({ bin, account, amount, info }) {
    const acct = tlv('00', bin) + tlv('01', account);
    const merchant = tlv('00', 'A000000727') + tlv('01', acct) + tlv('02', 'QRIBFTTA');
    let p = tlv('00', '01') + tlv('01', amount ? '12' : '11') + tlv('38', merchant) + tlv('53', '704');
    if (amount) p += tlv('54', String(Math.round(amount)));
    p += tlv('58', 'VN');
    if (info) p += tlv('62', tlv('08', noAccent(info).slice(0, 50)));
    p += '6304';
    return p + crc16(p);
  }

  function qrSvg(text, cell = 4) {
    const q = qrcode(0, 'M');
    q.addData(unescape(encodeURIComponent(text)));
    q.make();
    return q.createSvgTag({ cellSize: cell, margin: 2, scalable: true });
  }

  // QR trên CCCD gắn chip: soCCCD|soCMNDcu|HoTen|NgaySinh(ddmmyyyy)|GioiTinh|DiaChi|NgayCap(ddmmyyyy)
  function parseCccd(raw) {
    const p = String(raw).split('|');
    if (p.length < 7 || !/^\d{12}$/.test(p[0])) return null;
    const d = (s) => (/^\d{8}$/.test(s) ? `${s.slice(4)}-${s.slice(2, 4)}-${s.slice(0, 2)}` : '');
    return { cccd: p[0], cmnd: p[1], name: p[2], dob: d(p[3]), gender: p[4], address: p[5], issued: d(p[6]) };
  }

  const maskCccd = (s) => (s ? s.slice(0, 3) + '******' + s.slice(-3) : '');
  const money = (n) => Math.round(n).toLocaleString('vi-VN') + ' đ';

  window.NCU = { vietqrPayload, qrSvg, parseCccd, maskCccd, money, noAccent };
})();
