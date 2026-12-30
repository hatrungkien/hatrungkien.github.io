{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const tien = x => Math.round(x).toLocaleString('vi-VN') + 'đ';
const pt = (x, n = 0) => (x * 100).toLocaleString('vi-VN', {maximumFractionDigits: n}) + '%';
const doc = s => { // "48.400", "48,4k", "10 triệu"
  s = String(s).trim().toLowerCase();
  const nhan = /tr/.test(s) ? 1e6 : /k|ngh/.test(s) ? 1e3 : 1;
  s = s.replace(/[^\d.,]/g, '');
  s = nhan > 1 ? s.replace(',', '.') : s.replace(/[.,]/g, '');
  return Math.max(0, Math.round((parseFloat(s) || 0) * nhan));
};
const docPt = s => Math.max(0, Math.min(90, parseFloat(String(s).replace(',', '.')) || 0)) / 100;

const TIEN = ['gia_ban', 'gia_nhap', 'cuoc_ve', 'dong_goi', 'cuoc_hoan'], PT = ['quang_cao', 'hoa_hong', 'bom', 'tra', 'hao_hut'];
const KL = {nen: ['Đáng thử', 'co'], thu: ['Chỉ thử lô nhỏ', 'thu'], khong: ['Đừng nhập', 'lo'], sai: ['Xem lại số', 'lo']};
const chuan = m => ({...MAC_DINH, cau: {}, rui_ro: [], nguon: [], ghi: '', ...m});

let cua = [];                      // món người dùng đã lưu
let cd = {von: 10000000, lo: {}, nl: []};  // cài đặt: vốn, số lượng từng món, bảng nhập lại
let st = {san: 'shopee', muc: 'tinh', mon: chuan(MAU[1])};
const moiMon = () => [...cua, ...MAU].map(chuan);

/* ---------- lưu trữ: tài khoản nếu có, không thì trình duyệt ---------- */
let kho = null, tuKho = false, cdSua = false; const choGhi = new Set(), choXoa = new Set();
const mayDoc = () => { try { return JSON.parse(localStorage.getItem('so-tinh-lai') || 'null'); } catch { return null; } };
const mayGhi = () => { try { localStorage.setItem('so-tinh-lai', JSON.stringify({cua, cd})); return true; } catch { return false; } };
const hang = {};
function ghiKho(id, data) { // mỗi tài liệu ghi lần lượt
  hang[id] = (hang[id] || Promise.resolve()).then(() => data ? kho.doc(id).set(data) : kho.doc(id).delete())
    .catch(() => bao('Chưa lưu được lên tài khoản. Bản trên máy này vẫn còn.'));
  return hang[id];
}
const luuMon = m => { mayGhi(); if (!kho) choGhi.add(m.id), choXoa.delete(m.id); if (kho) ghiKho(m.id, JSON.parse(JSON.stringify({loai: 'mon', ...m}))); };
let hen; const luuCd = () => { mayGhi(); if (!kho) cdSua = true; clearTimeout(hen); hen = setTimeout(() => kho && ghiKho('cai-dat', JSON.parse(JSON.stringify({loai: 'cd', ...cd}))), 600); };

async function noiKho() {
  const c = window.claude; if (!c?.use) return;
  const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
  const id = db && user ? await user.id() : null;
  if (!id) return;
  const col = db.collection('data/users/' + id);
  col.onSnapshot(sn => {
    const moi = !sn.metadata?.fromCache; // bản trong bộ nhớ đệm có thể cũ: chỉ hiện, không ghi gì dựa vào nó
    if (!moi && !sn.docs.length) return;
    const xs = sn.docs.map(d => ({...d.data(), id: d.id})), lanDau = moi && !tuKho;
    const k = xs.find(x => x.loai === 'cd'), tuXa = xs.filter(x => x.loai === 'mon');
    if (lanDau) {
      tuKho = true; kho = {doc: i => db.doc('data/users/' + id + '/' + i)};
      // Món lưu trước khi nối được tài khoản, hoặc sổ cũ trên máy khi tài khoản còn trống.
      const gui = xs.length ? cua.filter(m => choGhi.has(m.id)) : cua;
      const bo = new Set(xs.length ? choXoa : []);
      cua = [...gui, ...tuXa.filter(x => !gui.some(m => m.id === x.id) && !bo.has(x.id))];
      gui.forEach(luuMon); bo.forEach(x => ghiKho(x, null));
      if (k) {
        const o = cd; cd = {von: +k.von || 1e7, lo: {...k.lo}, nl: (k.nl || []).map(x => ({...x}))};
        if (cdSua) { cd = {von: o.von, lo: {...cd.lo, ...o.lo}, nl: [...cd.nl.filter(x => !o.nl.some(y => y.ten === x.ten)), ...o.nl]}; luuCd(); }
      } else if (cdSua || cd.nl.length || Object.keys(cd.lo).length) luuCd();
    } else {
      cua = tuKho ? tuXa : [...cua.filter(m => !tuXa.some(x => x.id === m.id)), ...tuXa];
    }
    mayGhi(); veHet(false);
  }, () => {});
}

/* ---------- thông báo ---------- */
let tat;
function bao(chu, lui) {
  $('tin').firstElementChild.textContent = chu;
  const b = $('tin').lastElementChild; b.hidden = !lui; b.onclick = () => { lui(); $('tin').hidden = true; };
  $('tin').hidden = false; clearTimeout(tat); tat = setTimeout(() => $('tin').hidden = true, lui ? 8000 : 3500);
}

/* ---------- mục tính lãi ---------- */
function dienForm() {
  const m = st.mon;
  $('ten').value = m.ten; $('nganh').value = m.nganh; $('so_cai').value = m.so_cai;
  TIEN.forEach(k => $(k).value = Math.round(m[k]).toLocaleString('vi-VN'));
  PT.forEach(k => $(k).value = +(m[k] * 100).toFixed(2));
  $('phi_rieng').value = m.phi_rieng === null ? '' : +(m.phi_rieng * 100).toFixed(2);
  $('dung_voucher').checked = m.dung_voucher; $('dung_goi_ship').checked = m.dung_goi_ship;
  $('c_ban').value = m.cau.ban ? m.cau.ban.toLocaleString('vi-VN') : ''; $('c_shop').value = m.cau.shop ? m.cau.shop.toLocaleString('vi-VN') : '';
  veNguon();
  $('toi_thieu').value = m.toi_thieu || ''; $('rui_ro').value = m.rui_ro.join(', ');
}
function docForm() {
  const m = st.mon;
  if (doc($('gia_ban').value) !== m.gia_ban) m.uoc = false; // đã gõ giá của mình
  m.ten = $('ten').value; m.nganh = $('nganh').value; m.so_cai = Math.max(1, doc($('so_cai').value));
  TIEN.forEach(k => m[k] = doc($(k).value)); PT.forEach(k => m[k] = docPt($(k).value));
  if (m.bom + m.tra > .9) m.tra = .9 - m.bom;
  m.phi_rieng = $('phi_rieng').value.trim() === '' ? null : docPt($('phi_rieng').value);
  m.dung_voucher = $('dung_voucher').checked; m.dung_goi_ship = $('dung_goi_ship').checked;
  m.cau = {ban: doc($('c_ban').value), shop: doc($('c_shop').value)}; m.toi_thieu = doc($('toi_thieu').value);
  m.rui_ro = $('rui_ro').value.split(',').map(s => s.trim()).filter(Boolean);
}
function veTinh() {
  const m = st.mon, a = phanTich(m, st.san), k = a.k, thieu = !m.gia_ban || !m.gia_nhap;
  const laCua = cua.some(x => x.id === m.id);
  $('xoa').hidden = !laCua;
  $('mo-mon').innerHTML = (laCua || MAU.some(x => x.id === m.id) ? '' : '<option value="">Món đang nhập</option>')
    + (cua.length ? '<optgroup label="Món của bạn">' + cua.map(x => `<option value="${esc(x.id)}">${esc(x.ten || 'Chưa đặt tên')}</option>`).join('') + '</optgroup>' : '')
    + '<optgroup label="Mẫu tham khảo, giá tra 28/12/2026">' + MAU.map(x => `<option value="${x.id}">${esc(x.ten)}</option>`).join('') + '</optgroup>';
  $('mo-mon').value = laCua || MAU.some(x => x.id === m.id) ? m.id : '';
  document.querySelectorAll('#chon-san button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === st.san));
  $('noi-luu').textContent = kho ? 'Món đã lưu nằm trong tài khoản của bạn, mở trên điện thoại hay máy tính đều thấy.' : 'Món đã lưu nằm trong trình duyệt này.';

  if (thieu) {
    $('phieu').innerHTML = '<b>Nhập giá bán và giá nhập để xem lãi.</b><p class="mo">Gõ 48.400, 48,4k hay 1,2tr đều được.</p>';
    ['moc', 'so-san', 'so-combo', 'combo-ghi', 'ghi-mon'].forEach(i => $(i).innerHTML = ''); return;
  }
  const [chu, lop] = KL[a.ket_luan];
  const dong = [['Tiền hàng', k.hang], ['Phí ngành', k.phi_nganh], ['Phí giao dịch và phí đơn', k.phi_giao_dich], ['Thuế sàn khấu trừ', k.thue],
    ['Voucher Xtra', k.voucher], ['Hoa hồng giới thiệu', k.hoa_hong], ['Đơn bom, đơn trả', k.hoan], ['Đóng gói', k.dong_goi], ['Quảng cáo', k.quang_cao]].filter(d => d[1] > .5);
  $('phieu').innerHTML = `<span class="mo">${esc(m.ten || 'Món chưa đặt tên')}, ${SAN[st.san].ten}</span>
    <p class="to ${a.thuong > 0 ? 'co' : 'lo'}">${tien(a.thuong)}</p><div class="mo">${a.thuong > 0 ? 'lãi' : 'lỗ'} trung bình mỗi đơn gửi đi, bằng ${pt(a.bien)} giá bán</div>
    <div class="dau ${lop}">${chu}</div>
    <dl><div><dt>Tiền khách trả</dt><dd>${tien(k.thu)}</dd></div>
    ${dong.map(([t, v]) => `<div><dt>${t}</dt><dd>-${tien(v)}</dd><span class="vach"><i class="${t === 'Tiền hàng' ? '' : 'd'}" style="width:${Math.min(100, v / k.thu * 100)}%"></i></span></div>`).join('')}
    <div class="tong"><dt>Còn lại</dt><dd class="${a.thuong > 0 ? 'co' : 'lo'}">${tien(a.thuong)}</dd></div></dl>
    <small>Tiền khách trả thấp hơn giá bán vì có ${pt(m.bom + m.tra, 1)} đơn bị hoàn.</small>${NGANH[m.nganh].hop_quy ? '<p style="margin:10px 0 0"><b>Hỏi dấu hợp quy (CR) trước khi nhập.</b> Nhiều món trong ngành này phải có.</p>' : ''}`;
  const nghi = nghiNgo(m);
  if (nghi) $('phieu').insertAdjacentHTML('afterbegin', `<p><b class="lo">${nghi} nhỏ bất thường.</b> Có phải bạn đang ghi theo nghìn đồng? Gõ đủ số, ví dụ 35.000 hoặc 35k.</p>`);
  if (!m.quang_cao) $('phieu').insertAdjacentHTML('beforeend', '<p style="margin:10px 0 0"><b>Đang tính không có quảng cáo.</b> Shop mới thường phải chi, thử lại với 8%.</p>');
  $('moc').innerHTML = [
    ['Nếu mọi thứ thuận', tien(a.tot), a.tot], ['Nếu xấu: hạ giá 10%, hoàn gấp đôi', tien(a.xau), a.xau],
    ['Giá bán hòa vốn', a.hoa_von ? tien(a.hoa_von) : 'Không có', 1],
    ['Giá bán để lãi 20%', a.ban_20 ? tien(a.ban_20) : 'Không mức nào đạt', a.ban_20 ? 1 : -1],
    ['Giá nhập tối đa một cái để lãi 15%', a.nhap_toi_da ? tien(a.nhap_toi_da) : 'Không mức nào đạt', a.nhap_toi_da ? 1 : -1],
    ['Tiền quảng cáo tối đa mỗi đơn', a.truoc_qc > 0 ? tien(a.truoc_qc) : 'Không còn chỗ', a.truoc_qc],
    ['Quảng cáo Shopee: phải ra đơn trong', a.truoc_qc >= 1500 ? Math.floor(a.truoc_qc / 1500) + ' lượt bấm' : 'Không chạy được', a.truoc_qc - 1500],
    ['ROAS hòa vốn', a.roas ? a.roas.toLocaleString('vi-VN', {maximumFractionDigits: 1}) : 'Không có', a.roas ? 1 : -1]
  ].map(([t, v, d]) => `<div><small>${t}</small><b class="${d < 0 ? 'am' : ''}">${v}</b></div>`).join('');
  $('so-san').innerHTML = '<tr><th>Nơi bán</th><th class="so">Lãi mỗi đơn</th><th class="so">Biên</th></tr>' + Object.keys(SAN).map(s => { const b = phanTich(m, s);
    return `<tr><td>${SAN[s].ten}</td><td class="so ${b.thuong < 0 ? 'am' : ''}">${tien(b.thuong)}</td><td class="so">${pt(b.bien)}</td></tr>`; }).join('');
  const le = m.gia_ban / m.so_cai / (1 - .05 * (Math.min(m.so_cai, 5) - 1));
  $('so-combo').innerHTML = '<tr><th>Một đơn</th><th class="so">Giá bán</th><th class="so">Lãi mỗi đơn</th></tr>' + [1, 2, 3, 5].map(n => {
    const g = n === m.so_cai ? m.gia_ban : Math.round(le * n * (1 - .05 * (n - 1)) / 100) * 100, l = lai({...m, so_cai: n, gia_ban: g}, st.san);
    return `<tr><td>${n} cái${n === m.so_cai ? ' (đang chọn)' : ''}</td><td class="so">${tien(g)}</td><td class="so ${l < 0 ? 'am' : ''}">${tien(l)}</td></tr>`; }).join('');
  $('combo-ghi').textContent = 'Giả sử mỗi cái thêm vào được bớt 5% giá.';
  $('ghi-mon').innerHTML = esc(m.ghi) + (m.ghi && m.nguon.length ? ' ' : '') + m.nguon.filter(n => /^https:\/\//.test(n[0])).map(n => `<a href="${esc(n[0])}">${esc(n[1])}</a>`).join(', ');
}

/* ---------- mục so món ---------- */
function veSo() {
  const s = $('so-theo').value || 'shopee', kieu = $('xep').value;
  const xs = moiMon().filter(m => m.gia_ban && m.gia_nhap).map(m => ({m, a: phanTich(m, s), d: chamDiem(m, s, cd.von), shop: m.cau.ban && m.cau.shop ? m.cau.ban / m.cau.shop : 0}));
  const khoa = {diem: x => x.d.tong - (/khong|sai/.test(x.a.ket_luan) ? 1000 : 0), lai: x => x.a.thuong, bien: x => x.a.bien, shop: x => x.shop}[kieu];
  xs.sort((x, y) => khoa(y) - khoa(x));
  $('ds-mon').innerHTML = xs.map(({m, a, d, shop}) => `<div class="mon"><span class="diem">${d.tong}</span>
    <div><strong>${esc(m.ten || 'Chưa đặt tên')}</strong> <span class="mo">${cua.some(x => x.id === m.id) ? 'của bạn' : 'mẫu'}, ${KL[a.ket_luan][0].toLowerCase()}${m.uoc ? ', giá bán ước tính' : ''}</span>
    <div class="thanh"><i class="${a.bien < 0 ? 'am' : ''}" style="width:${Math.min(100, Math.abs(a.bien) * 250)}%"></i></div>
    <small>${shop ? `Mỗi shop bán khoảng ${Math.round(shop).toLocaleString('vi-VN')} cái trong 30 ngày` : 'Thiếu số liệu sức mua'}${m.rui_ro.length ? '. Rủi ro: ' + esc(m.rui_ro.join(', ')) : ''}</small></div>
    <div class="phai"><b class="${a.thuong < 0 ? 'am' : ''}">${tien(a.thuong)}</b><small>${pt(a.bien)} giá bán</small><br><button type="button" data-mo="${esc(m.id)}">Mở</button></div></div>`).join('');
}

/* ---------- mục chia vốn ---------- */
const MAUSAC = ['#1b49b0', '#d42c3a', '#4f86ff', '#f08a92', '#0f2c70', '#8a1420'];
function dsLo() { return moiMon().filter(m => m.gia_nhap && phanTich(m, 'shopee').thuong > 0 || cd.lo[m.id]); }
// Tiền thu về mỗi đơn = lãi + tiền hàng của đơn đó. Phần lô cần bán = tiền nhập / tổng tiền thu về nếu bán hết.
const hoiVon = co => { const n = co.reduce((s, x) => s + x.tien, 0), v = co.reduce((s, x) => s + x.don * (x.lai + (x.m.gia_nhap + x.m.cuoc_ve) * x.m.so_cai), 0); return !n ? 'Chưa có' : v < n ? 'Không đủ' : pt(n / v); };
function veVon(veDs = true) {
  if (veDs) {
    $('von').value = cd.von.toLocaleString('vi-VN');
    $('ds-von').innerHTML = '<h3 style="margin-top:20px">Số lượng nhập</h3><p class="mo">Chỉ hiện món đang có lãi trên Shopee.</p>' + dsLo().map(m => `<div class="mon" style="grid-template-columns:minmax(0,1fr) 110px"><div><strong>${esc(m.ten)}</strong><br><small id="tv-${esc(m.id)}"></small></div><label><span class="mo">Số cái</span><input inputmode="numeric" data-lo="${esc(m.id)}" id="lo-${esc(m.id)}" value="${cd.lo[m.id] || ''}"></label></div>`).join('');
  }
  const xs = dsLo().map(m => { const sl = cd.lo[m.id] || 0; return {m, sl, tien: sl * (m.gia_nhap + m.cuoc_ve), lai: lai(m, 'shopee'), don: Math.floor(sl / m.so_cai)}; });
  xs.forEach(x => { const e = $('tv-' + x.m.id); if (e) e.textContent = x.sl ? `${tien(x.tien)}, ${pt(x.tien / cd.von)} vốn. Bán hết: ${x.don} đơn, lãi khoảng ${tien(x.don * x.lai)}` + (x.m.toi_thieu > x.sl ? `. Nơi bán sỉ yêu cầu từ ${x.m.toi_thieu} cái` : '') : `${tien(x.m.gia_nhap + x.m.cuoc_ve)} một cái` + (x.m.toi_thieu ? `, lấy từ ${x.m.toi_thieu} cái` : ''); });
  const co = xs.filter(x => x.sl), tong = co.reduce((s, x) => s + x.tien, 0), con = cd.von - tong;
  $('dai-von').innerHTML = co.map((x, i) => `<i style="width:${x.tien / Math.max(cd.von, tong) * 100}%;background:${MAUSAC[i % 6]}"></i>`).join('');
  const nhac = co.filter(x => x.tien > .2 * cd.von).map(x => `${esc(x.m.ten)} chiếm ${pt(x.tien / cd.von)} vốn, quá mức 20%.`);
  const uoc = co.filter(x => x.m.uoc).map(x => esc(x.m.ten));
  if (uoc.length) nhac.push(`Giá bán còn là ước tính: ${uoc.join('; ')}. Tra giá thật trên sàn trước khi nhập.`);
  if (tong && con < .3 * cd.von) nhac.push(con < 0 ? `Vượt vốn ${tien(-con)}.` : `Chỉ còn ${pt(con / cd.von)} tiền mặt, nên giữ từ 30%.`);
  $('tom-von').innerHTML = `<div class="moc" style="margin:10px 0"><div><small>Tiền nhập hàng</small><b>${tien(tong)}</b></div><div><small>Tiền còn lại</small><b class="${con < 0 ? 'am' : ''}">${tien(con)}</b></div><div><small>Bán được bao nhiêu phần lô thì thu lại tiền hàng</small><b>${hoiVon(co)}</b></div><div><small>Lãi nếu bán hết</small><b>${tien(co.reduce((s, x) => s + x.don * x.lai, 0))}</b></div></div>`
    + (nhac.length ? `<div class="bao"><ul>${nhac.map(n => `<li>${n}</li>`).join('')}</ul></div>` : '');
}

/* ---------- mục nhập lại ---------- */
const TT = {gap: ['Nhập gấp', 'hết trước khi hàng mới về'], nhap: ['Nhập ngay', 'vừa kịp'], on: ['Còn ổn', ''], du: ['Tồn nhiều', 'đủ bán hơn 90 ngày, đừng nhập'], thua: ['Sẽ bán không hết', ''], muon: ['Đừng nhập thêm', 'hàng về sau ngày chót'], e: ['Chưa bán được', 'sửa ảnh, giá hoặc bán theo bộ'], trong: ['Chưa có số liệu', '']};
const denNgay = s => { if (!/^\d{4}-\d\d-\d\d$/.test(s || '')) return null; const [y, m, d] = s.split('-').map(Number), n = new Date(); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };
const kqNl = x => { const r = nhapLai({...x, han: denNgay(x.han)}), [a, b] = TT[r.trang_thai]; return `<b class="${r.trang_thai === 'gap' || r.trang_thai === 'e' ? 'am' : ''}">${a}</b><br><small>${r.con === null ? b : `còn khoảng ${Math.floor(r.con)} ngày${b ? ', ' + b : ''}${r.nhap && (r.trang_thai === 'gap' || r.trang_thai === 'nhap') ? `. Nên nhập ${r.nhap} cái` : ''}${r.du ? `. Tới ngày chót còn dư khoảng ${r.du} cái, nên hạ giá sớm` : ''}`}</small>`; };
function veNl() {
  $('ds-nl').innerHTML = cd.nl.length ? cd.nl.map((x, i) => `<div class="dong"><label class="rong">Tên món<input data-i="${i}" data-k="ten" id="nl-ten-${i}" value="${esc(x.ten)}" maxlength="80"></label>
    ${[['ton', 'Đang tồn'], ['ban', 'Đã bán'], ['ngay', 'Trong số ngày'], ['cho', 'Hàng về sau (ngày)']].map(([k, t]) => `<label>${t}<input inputmode="numeric" data-i="${i}" data-k="${k}" id="nl-${k}-${i}" value="${x[k]}"></label>`).join('')}
    <label class="rong">Ngày chót còn bán được, nếu là hàng mùa<input type="date" data-i="${i}" data-k="han" id="nl-han-${i}" value="${esc(x.han || '')}"></label>
    <div id="nl-kq-${i}">${kqNl(x)}</div><button type="button" class="xoa" data-bo="${i}" aria-label="Bỏ ${esc(x.ten || 'món này')}">Bỏ</button></div>`).join('')
    : '<div class="bao">Chưa theo dõi món nào. Khi có hàng về, thêm món vào đây để biết lúc nào cần nhập tiếp.</div>';
}

/* ---------- mục phí ---------- */
function vePhi() {
  const d = x => x ? tien(x) : 'Không', q = x => x ? pt(x, 2) : 'Không', S = Object.values(SAN);
  $('bang-phi').innerHTML = `<tr><th>Khoản</th>${S.slice(0, 2).map(s => `<th class="so">${s.ten}</th>`).join('')}</tr>` + [['Phí giao dịch', 'giao_dich', q], ['Phí mỗi đơn', 'phi_don', d], ['Gói đỡ cước hoàn, tự chọn', 'goi_ship', d], ['Voucher Xtra, tự chọn', 'voucher', q], ['Thuế sàn khấu trừ', 'thue', q]].map(([t, k, f]) => `<tr><td>${t}</td>${S.slice(0, 2).map(s => `<td class="so">${f(s[k])}</td>`).join('')}</tr>`).join('');
  $('bang-nganh').innerHTML = '<tr><th>Ngành</th><th class="so">Shopee</th><th class="so">TikTok Shop</th></tr>' + Object.values(NGANH).map(n => `<tr><td>${n.ten}</td><td class="so">${pt(n.shopee, 1)}</td><td class="so">${pt(n.tiktok, 1)}</td></tr>`).join('');
}

/* ---------- điều hướng ---------- */
const MUC = ['tinh', 'so-mon', 'von', 'nhap-lai', 'phi'];
function veMuc() { ({'tinh': veTinh, 'so-mon': veSo, 'von': veVon, 'nhap-lai': veNl, 'phi': vePhi})[st.muc](); }
function doiMuc() {
  const h = location.hash.slice(1); st.muc = MUC.includes(h) ? h : 'tinh';
  MUC.forEach(m => $('v-' + m).hidden = m !== st.muc);
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + st.muc ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  veMuc();
}
// Dữ liệu mới từ tài khoản không được đè lên ô đang gõ.
function veHet(ep) { const e = document.activeElement; if (ep || !e || !/INPUT|SELECT/.test(e.tagName) || st.muc === 'tinh') veMuc(); }
const moMon = id => { const m = moiMon().find(x => x.id === id); if (m) { st.mon = JSON.parse(JSON.stringify(m)); dienForm(); } };

/* ---------- sự kiện ---------- */
$('chon-san').innerHTML = Object.keys(SAN).map(s => `<button type="button" data-s="${s}">${SAN[s].ten}</button>`).join('');
$('so-theo').innerHTML = Object.keys(SAN).map(s => `<option value="${s}">${SAN[s].ten}</option>`).join('');
$('nganh').innerHTML = Object.entries(NGANH).map(([k, n]) => `<option value="${k}">${n.ten}</option>`).join('');
$('chon-san').onclick = e => { const s = e.target.dataset.s; if (s) { st.san = s; veTinh(); nho(); } };
$('f').oninput = e => { if (e.target.id === 'mo-mon' || e.target.id.startsWith('t_')) return; docForm(); veTinh(); nho(); };
$('f').addEventListener('change', e => { if (TIEN.includes(e.target.id)) e.target.value = doc(e.target.value).toLocaleString('vi-VN'); });
$('mo-mon').onchange = e => { moMon(e.target.value); veTinh(); nho(); };
$('f').onsubmit = e => {
  e.preventDefault(); docForm();
  if (!st.mon.gia_ban || !st.mon.gia_nhap) return bao('Cần có giá bán và giá nhập trước khi lưu.');
  if (!st.mon.ten.trim()) { $('ten').focus(); return bao('Đặt tên món để lưu.'); }
  const cu = cua.findIndex(x => x.id === st.mon.id);
  if (cu < 0) st.mon.id = 'c' + Date.now().toString(36);
  const m = JSON.parse(JSON.stringify(st.mon));
  if (cu < 0) cua.unshift(m); else cua[cu] = m;
  luuMon(m); veTinh(); bao('Đã lưu món.');
};
$('dung-that').onclick = () => {
  const [don, bom, tra, qc, doanh_thu] = ['t_don', 't_bom', 't_tra', 't_qc', 't_dt'].map(i => doc($(i).value)), r = soThat({don, bom, tra, qc, doanh_thu});
  if (!r) return bao('Cần số đơn đã gửi, và số đơn hoàn không được lớn hơn số đó.');
  if (r.bom + r.tra > .9) return bao('Hơn 90% đơn bị hoàn. Kiểm tra lại các số vừa nhập.');
  Object.assign(st.mon, {bom: r.bom, tra: r.tra}); if (r.quang_cao !== null) st.mon.quang_cao = Math.min(.9, r.quang_cao);
  dienForm(); veTinh(); nho();
  bao(r.it ? 'Đã dùng số thật. Dưới 30 đơn thì tỷ lệ còn dao động nhiều.' : 'Đã dùng số thật.');
};
// So nơi bán sỉ: giá về tay một cái = giá sỉ + cước cả lô chia cho số cái.
const veTay = n => n.gia && n.sl ? n.gia + n.cuoc / n.sl : null;
const kqNguon = (n, i) => {
  const xs = (st.mon.noi_si || []).map(veTay), v = xs[i];
  if (v === null || v === undefined) return '<small>Cần giá và số lượng</small>';
  const re = v === Math.min(...xs.filter(x => x !== null)) && xs.filter(x => x !== null).length > 1;
  return `<b>${tien(v)}</b> một cái về tay${re ? ', rẻ nhất' : ''}<br><small>Cả lô ${tien(n.gia * n.sl + n.cuoc)}, ${pt((n.gia * n.sl + n.cuoc) / cd.von)} vốn</small>`;
};
const veKqNguon = () => (st.mon.noi_si || []).forEach((n, i) => { $('ng-kq-' + i).innerHTML = kqNguon(n, i); });
function veNguon() {
  $('ds-nguon').innerHTML = (st.mon.noi_si || []).map((n, i) => `<div class="nguon"><label class="rong">Nơi bán<input data-n="${i}" data-k="ten" id="ng-ten-${i}" maxlength="80" value="${esc(n.ten)}"></label>
    ${[['gia', 'Giá một cái'], ['sl', 'Số cái'], ['cuoc', 'Cước cả lô']].map(([k, t]) => `<label>${t}<input inputmode="numeric" data-n="${i}" data-k="${k}" id="ng-${k}-${i}" value="${n[k] ? (+n[k]).toLocaleString('vi-VN') : ''}"></label>`).join('')}
    <div class="rong" id="ng-kq-${i}"></div><div class="nut rong"><button type="button" data-dung="${i}">Dùng giá này</button><button type="button" class="xoa" data-bon="${i}">Bỏ</button></div></div>`).join('');
  veKqNguon();
}
$('them-nguon').onclick = () => { (st.mon.noi_si = st.mon.noi_si || []).push({ten: '', gia: 0, sl: st.mon.toi_thieu || 100, cuoc: 0}); veNguon(); $('ng-ten-' + (st.mon.noi_si.length - 1)).focus(); nho(); };
$('ds-nguon').addEventListener('input', e => { const {n, k} = e.target.dataset; if (n === undefined) return; st.mon.noi_si[n][k] = k === 'ten' ? e.target.value : doc(e.target.value); veKqNguon(); });
$('ds-nguon').onclick = e => {
  const {dung, bon} = e.target.dataset;
  if (bon !== undefined) { st.mon.noi_si.splice(+bon, 1); veNguon(); nho(); }
  if (dung !== undefined) {
    const n = st.mon.noi_si[dung]; if (veTay(n) === null) return bao('Cần giá và số lượng của nơi này.');
    Object.assign(st.mon, {gia_nhap: n.gia, cuoc_ve: Math.round(n.cuoc / n.sl), toi_thieu: n.sl}); dienForm(); veTinh(); nho(); bao('Đã đưa giá này vào phép tính.');
  }
};
$('mon-moi').onclick = () => { st.mon = chuan({}); dienForm(); veTinh(); $('ten').focus(); };
$('xoa').onclick = () => {
  const m = cua.find(x => x.id === st.mon.id); if (!m) return;
  cua = cua.filter(x => x !== m); mayGhi(); if (kho) ghiKho(m.id, null); else choXoa.add(m.id), choGhi.delete(m.id);
  st.mon = chuan({}); dienForm(); veTinh();
  bao('Đã xóa món.', () => { cua.unshift(m); luuMon(m); moMon(m.id); veTinh(); });
};
$('chep').onclick = async () => {
  const m = st.mon, a = phanTich(m, st.san);
  const t = `${m.ten || 'Món hàng'} (${SAN[st.san].ten})\nGiá bán ${tien(m.gia_ban)}, giá nhập ${tien(m.gia_nhap)} + cước ${tien(m.cuoc_ve)}, ${m.so_cai} cái một đơn\nLãi mỗi đơn: ${tien(a.thuong)} (${pt(a.bien)}). Thuận ${tien(a.tot)}, xấu ${tien(a.xau)}\nHòa vốn ở ${a.hoa_von ? tien(a.hoa_von) : 'không mức nào'}. Giá nhập tối đa để lãi 15%: ${a.nhap_toi_da ? tien(a.nhap_toi_da) : 'không mức nào'}\nGiả định: quảng cáo ${pt(m.quang_cao, 1)}, khách không nhận ${pt(m.bom, 1)}, khách trả ${pt(m.tra, 1)}`;
  try { await navigator.clipboard.writeText(t); bao('Đã chép kết quả.'); } catch { bao('Trình duyệt không cho chép.'); }
};
$('so-theo').onchange = $('xep').onchange = veSo;
$('ds-mon').onclick = e => { const id = e.target.dataset.mo; if (id) { moMon(id); st.san = $('so-theo').value; location.hash = 'tinh'; scrollTo(0, 0); nho(); } };
$('von').oninput = e => { const v = doc(e.target.value); if (v >= 10000) { cd.von = v; veVon(false); luuCd(); } };
$('von').onchange = () => $('von').value = cd.von.toLocaleString('vi-VN');
$('muc-von').onclick = e => {
  const v = +e.target.dataset.v; if (!v) return;
  const cu = {von: cd.von, lo: cd.lo}, g = goiY(moiMon().filter(m => m.gia_ban && m.gia_nhap), 'shopee', v);
  cd.von = v; cd.lo = g.lo; veVon(); luuCd();
  bao(Object.keys(g.lo).length ? 'Đã điền lô thử gợi ý.' : 'Chưa có món nào vừa mức vốn này.', () => { Object.assign(cd, cu); veVon(); luuCd(); });
};
$('ds-von').oninput = e => { const id = e.target.dataset.lo; if (!id) return; const n = doc(e.target.value); if (n) cd.lo[id] = n; else delete cd.lo[id]; veVon(false); luuCd(); };
$('ds-nl').oninput = e => { const {i, k} = e.target.dataset; if (!k) return; cd.nl[i][k] = k === 'ten' || k === 'han' ? e.target.value : doc(e.target.value); $('nl-kq-' + i).innerHTML = kqNl(cd.nl[i]); luuCd(); };
$('ds-nl').onclick = e => { const i = e.target.dataset.bo; if (i === undefined) return; const [x] = cd.nl.splice(+i, 1); veNl(); luuCd(); bao('Đã bỏ món.', () => { cd.nl.splice(+i, 0, x); veNl(); luuCd(); }); };
$('them-nl').onclick = () => { cd.nl.push({ten: '', ton: 0, ban: 0, ngay: 14, cho: 4}); veNl(); luuCd(); $('nl-ten-' + (cd.nl.length - 1)).focus(); };
addEventListener('hashchange', doiMuc);

/* ---------- khởi động, giữ lại phần đang gõ khi trang tải bản mới ---------- */
const nho = () => window.claude?.hot?.snapshot?.(() => ({mon: st.mon, san: st.san}));
function chay(d) {
  const l = mayDoc(); if (l) { cua = l.cua || []; cd = {...cd, ...l.cd}; }
  if (d?.mon) { st.mon = chuan(d.mon); st.san = d.san in SAN ? d.san : 'shopee'; }
  dienForm(); doiMuc(); nho(); noiKho().catch(() => {});
}
window.claude?.hot?.ready ? window.claude.hot.ready(chay) : chay(window.claude?.hot?.data);
}
