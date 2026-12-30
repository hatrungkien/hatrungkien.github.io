// Lõi tính lãi, dùng chung cho mọi mục của trang. Tiền tính bằng đồng, tỷ lệ là số thập phân.
// Phí shop thường, áp dụng từ 1/1/2027.
const SAN = {
  shopee:   {ten: 'Shopee',      giao_dich: .0611, phi_don: 3056, goi_ship: 2750, voucher: .056, thue: .015},
  tiktok:   {ten: 'TikTok Shop', giao_dich: .06,   phi_don: 3000, goi_ship: 1620, voucher: .05,  thue: .015},
  truc_tiep:{ten: 'Bán trực tiếp', giao_dich: 0,   phi_don: 0,    goi_ship: 0,    voucher: 0,    thue: 0}
};

// Phí ngành: lấy mức cao nhất tìm được cho shop thường. Shopee đã đổi từ thuế 8% sang 10%.
const len10 = x => x * 110 / 108;
const NGANH = {
  phu_kien_dt: {ten: 'Phụ kiện điện thoại', shopee: len10(.15),  tiktok: .14},
  phu_kien_tt: {ten: 'Phụ kiện thời trang, tóc', shopee: len10(.165), tiktok: .155},
  thoi_trang:  {ten: 'Quần áo, tất', hop_quy: true, shopee: len10(.165), tiktok: .15},
  giay_tui:    {ten: 'Giày, túi xách', shopee: len10(.165), tiktok: .155},
  nha_cua:     {ten: 'Nhà cửa, trang trí', shopee: len10(.16), tiktok: .15},
  gia_dung:    {ten: 'Điện gia dụng', hop_quy: true, shopee: len10(.13), tiktok: .15},
  suc_khoe:    {ten: 'Sức khỏe, làm đẹp', shopee: len10(.17), tiktok: .155},
  do_choi:     {ten: 'Đồ chơi, sưu tầm', hop_quy: true, shopee: len10(.17), tiktok: .155},
  me_be:       {ten: 'Mẹ và bé', hop_quy: true, shopee: len10(.16), tiktok: .15},
  thu_cung:    {ten: 'Thú cưng', shopee: len10(.14), tiktok: .14},
  thuc_pham:   {ten: 'Thực phẩm', shopee: len10(.15), tiktok: .13},
  van_phong:   {ten: 'Văn phòng phẩm', shopee: len10(.16), tiktok: .14},
  the_thao:    {ten: 'Thể thao, dã ngoại', shopee: len10(.165), tiktok: .14},
  khac:        {ten: 'Ngành khác', shopee: len10(.165), tiktok: .14}
};

const MAC_DINH = {
  ten: '', nganh: 'khac', gia_ban: 0, gia_nhap: 0, cuoc_ve: 0, so_cai: 1,
  hao_hut: .02, dong_goi: 2000, bom: .07, tra: .03, quang_cao: .08, hoa_hong: 0,
  dung_voucher: false, dung_goi_ship: true, cuoc_hoan: 25000, phi_rieng: null
};

// Trả về từng khoản trên mỗi đơn gửi đi, tính trung bình cả đơn bom và đơn trả.
function chiTiet(mon, san) {
  const m = {...MAC_DINH, ...mon}, s = SAN[san], p = m.gia_ban;
  const ok = 1 - m.bom - m.tra;
  const von = (m.gia_nhap + m.cuoc_ve) * m.so_cai / (1 - m.hao_hut);
  const tyNganh = san === 'truc_tiep' ? 0 : (m.phi_rieng ?? NGANH[m.nganh][san]);
  const goi = m.dung_goi_ship && san !== 'truc_tiep';
  const k = {
    thu: ok * p,
    hang: von * ok,
    phi_nganh: ok * p * tyNganh,
    phi_giao_dich: ok * (p * s.giao_dich + s.phi_don),
    thue: ok * p * s.thue,
    voucher: m.dung_voucher ? ok * p * s.voucher : 0,
    hoa_hong: ok * p * m.hoa_hong,
    hoan: von * (m.bom * .1 + m.tra * .5) + m.tra * (p * s.giao_dich + s.phi_don)
          + (goi ? s.goi_ship : (m.bom + m.tra) * m.cuoc_hoan),
    dong_goi: m.dong_goi,
    quang_cao: p * m.quang_cao
  };
  k.lai = k.thu - k.hang - k.phi_nganh - k.phi_giao_dich - k.thue - k.voucher - k.hoa_hong - k.hoan - k.dong_goi - k.quang_cao;
  return k;
}
const lai = (m, san) => chiTiet(m, san).lai;

function nguong(f, lo, hi) {
  if (f(hi) < 0) return null;
  for (let i = 0; i < 60; i++) { const g = (lo + hi) / 2; if (f(g) < 0) lo = g; else hi = g; }
  return hi;
}

// Số nhìn như ghi nhầm theo nghìn đồng. Trả về tên ô cần xem lại, rỗng là ổn.
function nghiNgo(mon) {
  const m = {...MAC_DINH, ...mon};
  return m.gia_ban < 1000 ? 'Giá bán' : m.gia_nhap * m.so_cai < .02 * m.gia_ban ? 'Giá nhập' : m.cuoc_ve > 0 && m.cuoc_ve < 50 ? 'Cước nhập' : '';
}

function phanTich(mon, san, bien = .15) {
  const m = {...MAC_DINH, ...mon}, p = m.gia_ban, thuong = chiTiet(m, san);
  const tot = lai({...m, bom: m.bom / 2, tra: m.tra / 2, quang_cao: m.quang_cao / 2}, san);
  const xau = lai({...m, gia_ban: p * .9, bom: Math.min(.45, m.bom * 2), tra: Math.min(.45, m.tra * 2), quang_cao: m.quang_cao * 1.5}, san);
  const hoa_von = p > 0 ? nguong(g => lai({...m, gia_ban: g}, san), 0, p * 20) : null;
  const ban_20 = p > 0 ? nguong(g => lai({...m, gia_ban: g}, san) - .2 * g, 0, p * 20) : null;
  const giam = p > 0 ? nguong(t => lai({...m, gia_nhap: p - t}, san) - bien * p, 0, p) : null;
  const nhap_toi_da = giam === null || p - giam < 1 ? null : p - giam;
  const truoc_qc = thuong.lai + thuong.quang_cao;
  let ket_luan = 'khong';
  if (thuong.lai > 0) ket_luan = xau > 0 && thuong.lai / p >= bien ? 'nen' : 'thu';
  if (nghiNgo(m)) ket_luan = 'sai';
  return {k: thuong, tot, thuong: thuong.lai, xau, bien: p ? thuong.lai / p : 0, hoa_von, ban_20, nhap_toi_da,
          truoc_qc, roas: truoc_qc > 0 ? p / truoc_qc : null, ket_luan};
}

// Chấm 100 điểm. Thiếu số liệu thì cho nửa điểm của mục đó.
const kep = (x, a, b) => Math.max(a, Math.min(b, x));
function chamDiem(mon, san, von) {
  const a = phanTich(mon, san), c = mon.cau || {};
  const d = {
    lai: 30 * kep(a.bien / .3, 0, 1),
    suc_mua: c.ban ? 25 * kep((Math.log10(c.ban) - 3) / 2, 0, 1) : 12.5,
    canh_tranh: c.ban && c.shop ? 20 * kep(Math.log10(c.ban / c.shop) / 2, 0, 1) : 10,
    rui_ro: Math.max(0, 15 - 5 * (mon.rui_ro || []).length),
    de_bat_dau: mon.toi_thieu ? 10 * kep((.4 - mon.toi_thieu * (mon.gia_nhap + (mon.cuoc_ve || 0)) / von) / .3, 0, 1) : 5
  };
  d.tong = Math.round(d.lai + d.suc_mua + d.canh_tranh + d.rui_ro + d.de_bat_dau);
  return d;
}

// Đổi số đơn thật của shop thành các tỷ lệ dùng để tính.
function soThat({don, bom, tra, qc, doanh_thu}) {
  if (!(don > 0) || bom + tra > don) return null;
  return {bom: bom / don, tra: tra / don, quang_cao: doanh_thu > 0 ? qc / doanh_thu : null, it: don < 30};
}

// Lô thử cho một mức vốn: mỗi món đủ khoảng 30 đơn, không quá 20% vốn, giữ lại ít nhất 30% tiền mặt.
// Chỉ lấy món 'nen', tối đa 3 món, không lấy hai cách bán của cùng một món hàng.
function goiY(ds, san, von) {
  const lo = {}, bo = []; let da = 0; const nhom = new Set();
  const xs = ds.filter(m => phanTich(m, san).ket_luan === 'nen').map(m => ({m, d: chamDiem(m, san, von).tong})).sort((a, b) => !!a.m.uoc - !!b.m.uoc || b.d - a.d); // món đã có giá bán thật đứng trước
  for (const {m} of xs) {
    if (Object.keys(lo).length === 3) break;
    const ten = m.nhom || m.id, gia = m.gia_nhap + m.cuoc_ve; if (nhom.has(ten)) continue;
    const it = Math.max(1, m.toi_thieu || 1), nhieu = Math.floor(Math.min(.2 * von, .7 * von - da) / gia);
    if (nhieu < it) { bo.push(m.id); continue; }
    const sl = Math.min(nhieu, Math.max(it, 30 * m.so_cai));
    lo[m.id] = sl; da += sl * gia; nhom.add(ten);
  }
  return {lo, tien: da, bo};
}

// Bao giờ nhập lại, nhập bao nhiêu để đủ bán số ngày hàng về + dự phòng + 30 ngày.
// han: số ngày từ hôm nay tới ngày chót còn bán được (hàng Tết, hàng mùa); bỏ trống nếu bán quanh năm.
function nhapLai({ton, ban, ngay, cho, han = null}) {
  const moi_ngay = ngay > 0 ? ban / ngay : 0;
  if (!moi_ngay) return {moi_ngay: 0, con: null, trang_thai: ton > 0 ? 'e' : 'trong', nhap: 0};
  const con = ton / moi_ngay, can = cho + 7;
  if (han !== null) {
    const ban_het = moi_ngay * Math.max(0, han), du = Math.floor(ton - ban_het);
    if (du > 0) return {moi_ngay, con, trang_thai: 'thua', nhap: 0, du};
    if (cho >= han) return {moi_ngay, con, trang_thai: 'muon', nhap: 0};
    // Trong lúc chờ hàng về, chỉ bán được số đang tồn.
    const nhap = Math.floor(moi_ngay * (han - Math.max(cho, Math.min(con, han))));
    const t = con <= cho ? 'gap' : con <= can ? 'nhap' : 'on';
    return {moi_ngay, con, trang_thai: nhap ? t : 'on', nhap: Math.max(0, Math.min(nhap, Math.ceil(moi_ngay * (can + 30) - ton)))};
  }
  return {moi_ngay, con, trang_thai: con <= cho ? 'gap' : con <= can ? 'nhap' : con > 90 ? 'du' : 'on',
          nhap: Math.max(0, Math.ceil(moi_ngay * (can + 30) - ton))};
}

if (typeof module !== 'undefined') module.exports = {SAN, NGANH, MAC_DINH, chiTiet, lai, phanTich, chamDiem, nhapLai, soThat, nghiNgo, goiY};
