// Phân loại theo từ khoá trong tên hàng; thêm từ khoá vào đây khi cần
const LOAI = {
  'Chân nhái': ['chân nhái','chân vịt','gót'],
  'Kính': ['kính'],
  'Ống thở': ['ống thở'],
  'Đồ lặn': ['đồ lặn','áo lặn','quần lặn','wetsuit','rashguard'],
  'Găng và tất': ['găng tay','bao tay','tất','vớ'],
  'Chì và đai': ['chì','đai','nịt'],
  'Phao': ['phao'],
  'Đèn, dao, đồng hồ': ['đèn','dao','đồng hồ'],
  'Túi và balo': ['túi','balo']
};
// Từ khoá xuất hiện sớm nhất trong tên quyết định loại ("Túi đựng chân nhái" là Túi)
function loaiCua(p){
  const ten = ' ' + String(p.Ten).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ';
  let kq = 'Khác', som = Infinity;
  for (const [loai, tu] of Object.entries(LOAI)) for (const t of tu) {
    const i = ten.indexOf(' ' + t + ' ');
    if (i >= 0 && i < som) { som = i; kq = loai; }
  }
  return kq;
}
function veTrangSP(){
    data.sanPham.forEach(p => p.Loai = loaiCua(p));
    $('loai').innerHTML = '<option value="">Tất cả loại</option>' + [...new Set(data.sanPham.map(p => p.Loai).filter(Boolean))].map(l => `<option>${esc(l)}</option>`).join('');
    const sl = data.sanPham.map(p => Number(p.SoLuong) || 0);
    $('so').innerHTML = [['Mặt hàng', sl.length, ''], ['Sắp hết', sl.filter(n => n > 0 && n <= 3).length, 'vang'], ['Hết hàng', sl.filter(n => n <= 0).length, 'do']]
      .map(x => `<div><span class="mo">${x[0]}</span><b class="${x[2]}">${x[1]}</b></div>`).join('');
    veSP();
}
function veSP(){
  const ql = !!data.quanLy;
  document.querySelector('[data-t=tt]').hidden = !ql;
  document.querySelector('#sp thead tr').innerHTML = `<th>Sản phẩm</th><th class="cot">Loại</th>${ql ? '<th>Giá nhập</th>' : ''}<th>Giá bán</th>${ql ? '<th>Biên lợi nhuận</th>' : ''}<th>Tồn kho</th>`;
  const q = $('tim').value.toLowerCase(), l = $('loai').value, t = $('ton').value;
  $('ds').innerHTML = data.sanPham.filter(p => (!l || p.Loai === l) && (t !== 'con' && t !== 'het' || (Number(p.SoLuong) > 0) === (t === 'con')) && [p.Ma,p.Ten,p.Hang].join(' ').toLowerCase().includes(q)).sort(theoTon).map(p => {
    const n = Number(p.SoLuong) || 0;
    return `<tr><td><b>${/^https?:/.test(p.Link) ? `<a href="${esc(p.Link)}" target="_blank" rel="noopener" style="color:var(--nhan)">${esc(p.Ten)}</a>` : esc(p.Ten)}</b><br><small class="mo">${esc([p.Ma, p.Hang].filter(Boolean).join(', '))}${p.MoTa ? '. ' + esc(p.MoTa) : ''}</small></td><td class="cot">${esc(p.Loai)}</td>
    ${ql ? `<td>${p.GiaNhap ? Number(p.GiaNhap).toLocaleString('vi-VN') + ' ₫' : '—'}</td>` : ''}<td class="gia">${p.GiaBan === '' ? 'Chưa có' : Number(p.GiaBan).toLocaleString('vi-VN') + ' ₫'}</td>${ql ? oLai(p) : ''}
    <td><span class="nhan ${n <= 0 ? 'do' : n <= 3 ? 'vang' : 'xanh'}">${n <= 0 ? 'Hết hàng' : 'Còn ' + n}</span><br><small class="mo">Nha Trang ${Number(p.NhaTrang) || 0}, Quy Nhơn ${Number(p.QuyNhon) || 0}</small></td></tr>`;
  }).join('') || '<tr><td colspan="4">Không tìm thấy sản phẩm.</td></tr>';
}
$('moi').onclick = tai;
$('tim').oninput = veSP;
$('loai').onchange = veSP;
$('ton').onchange = veSP;

// Thêm 2 lựa chọn sắp xếp vào ô tồn kho (tính theo tổng Nha Trang + Quy Nhơn)
$('ton').insertAdjacentHTML('beforeend', '<option value="tang">Tồn: ít đến nhiều</option><option value="giam">Tồn: nhiều đến ít</option>');
function theoTon(a, b){
  const kieu = $('ton').value;
  const chieu = kieu === 'tang' ? 1 : kieu === 'giam' ? -1 : 0;
  return chieu * ((Number(a.SoLuong) || 0) - (Number(b.SoLuong) || 0));
}

// Biên = (giá bán - giá nhập) / giá bán; lời càng nhiều màu xanh càng đậm, lỗ màu đỏ
function oLai(p){
  const ban = Number(p.GiaBan), nhap = Number(p.GiaNhap);
  if (!ban || !nhap) return '<td>—</td>';
  const m = (ban - nhap) / ban * 100;
  const mau = m < 0 ? 'rgba(180,35,24,.45)' : `rgba(21,135,75,${(0.1 + Math.min(m, 60) / 60 * 0.65).toFixed(2)})`;
  return `<td style="background:${mau};font-weight:700">${m.toFixed(1)}%</td>`;
}
