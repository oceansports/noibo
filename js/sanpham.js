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
  const q = $('tim').value.toLowerCase(), l = $('loai').value, t = $('ton').value;
  $('ds').innerHTML = data.sanPham.filter(p => (!l || p.Loai === l) && (t !== 'con' && t !== 'het' || (Number(p.SoLuong) > 0) === (t === 'con')) && [p.Ma,p.Ten,p.Hang].join(' ').toLowerCase().includes(q)).sort(theoTon).map(p => {
    const n = Number(p.SoLuong) || 0;
    return `<tr><td><b>${/^https?:/.test(p.Link) ? `<a href="${esc(p.Link)}" target="_blank" rel="noopener" style="color:var(--nhan)">${esc(p.Ten)}</a>` : esc(p.Ten)}</b><br><small class="mo">${esc([p.Ma, p.Hang].filter(Boolean).join(', '))}${p.MoTa ? '. ' + esc(p.MoTa) : ''}</small></td><td class="cot">${esc(p.Loai)}</td>
    <td class="gia">${p.GiaBan === '' ? 'Chưa có' : Number(p.GiaBan).toLocaleString('vi-VN') + ' ₫'}</td>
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
