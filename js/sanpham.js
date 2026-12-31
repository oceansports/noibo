function veTrangSP(){
    $('loai').innerHTML = '<option value="">Tất cả loại</option>' + [...new Set(data.sanPham.map(p => p.Loai).filter(Boolean))].map(l => `<option>${esc(l)}</option>`).join('');
    const sl = data.sanPham.map(p => Number(p.SoLuong) || 0);
    $('so').innerHTML = [['Mặt hàng', sl.length, ''], ['Sắp hết', sl.filter(n => n > 0 && n <= 3).length, 'vang'], ['Hết hàng', sl.filter(n => n <= 0).length, 'do']]
      .map(x => `<div><span class="mo">${x[0]}</span><b class="${x[2]}">${x[1]}</b></div>`).join('');
    veSP();
}
function veSP(){
  const q = $('tim').value.toLowerCase(), l = $('loai').value;
  $('ds').innerHTML = data.sanPham.filter(p => (!l || String(p.Loai) === l) && [p.Ma,p.Ten,p.Hang].join(' ').toLowerCase().includes(q)).map(p => {
    const n = Number(p.SoLuong) || 0;
    return `<tr><td><b>${/^https?:/.test(p.Link) ? `<a href="${esc(p.Link)}" target="_blank" rel="noopener" style="color:var(--nhan)">${esc(p.Ten)}</a>` : esc(p.Ten)}</b><br><small class="mo">${esc([p.Ma, p.Hang].filter(Boolean).join(', '))}${p.MoTa ? '. ' + esc(p.MoTa) : ''}</small></td><td class="cot">${esc(p.Loai)}</td>
    <td class="gia">${p.GiaBan === '' ? 'Chưa có' : Number(p.GiaBan).toLocaleString('vi-VN') + ' ₫'}</td>
    <td><span class="nhan ${n <= 0 ? 'do' : n <= 3 ? 'vang' : 'xanh'}">${n <= 0 ? 'Hết hàng' : 'Còn ' + n}</span><br><small class="mo">Nha Trang ${Number(p.NhaTrang) || 0}, Quy Nhơn ${Number(p.QuyNhon) || 0}</small></td></tr>`;
  }).join('') || '<tr><td colspan="4">Không tìm thấy sản phẩm.</td></tr>';
}
$('moi').onclick = tai;
$('tim').oninput = veSP;
$('loai').onchange = veSP;
