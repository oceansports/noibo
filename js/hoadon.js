// Hoá đơn nháp, gửi sang file invoice
const VANCHUYEN = ['Nhận hàng','Viettel','Cod-Viettel','GHTK','Cod-GHTK','Futa','Chành xe','Shopee'];
const DIACHI = ['bán tại showroom Nha Trang, Khánh Hoà','bán tại cửa hàng Nha Trang, Khánh Hoà','bán tại cửa hàng Quy Nhơn, Bình Định','bán tại showroom Tam Son Yachting, Hồ Chí Minh',
  ...['Sơn Tùng, Đà Nẵng','Minh Chánh, Hồ Chí Minh','Toàn Vũ, Nha Trang','Kim Đô, Phan Thiết','Futa, Nha Trang, Khánh Hoà','Futa, Cam Ranh, Khánh Hoà','Futa BX Miền Đông, Hồ Chí Minh','Futa BX Miền Tây, Hồ Chí Minh','Futa XLHN, Hồ Chí Minh'].map(x => 'nhận hàng tại văn phòng ' + x)];
const CK = [0,5,7,7.5,8, ...Array.from({length:41}, (_, i) => i + 10)];
// true: giá trên web đã gồm VAT, thuế chỉ được tách ra. false: cộng thêm thuế vào tổng.
const GIA_DA_GOM_THUE = false;
const tien = n => Math.round(n).toLocaleString('vi-VN') + ' ₫';
const chon = ds => ds.map(x => `<option>${esc(x)}</option>`).join('');

$('hd').innerHTML = `<h2>Hoá đơn nháp</h2>
<div class="the o"><input id="h_sdt" inputmode="tel" placeholder="Số điện thoại"><input id="h_ten" placeholder="Người mua">
<input id="h_dc" list="dsdc" placeholder="Địa chỉ"><input id="h_dv" placeholder="Đơn vị"><input id="h_mst" placeholder="Mã số thuế">
<select id="h_vc" aria-label="Vận chuyển">${chon(VANCHUYEN)}</select>
<select id="h_kenh" aria-label="Kênh bán">${chon(['Tại shop','Website','Shopee','Lazada'])}</select>
<input id="h_label" placeholder="Mã đơn trên label"><select id="h_kho" aria-label="Trừ kho">${chon(['Nha Trang','Quy Nhơn'])}</select>
<label style="border:0;padding:0;margin:0">Mã đơn <select id="h_ma">${chon(['NT-','QN-','PQ-','HCM-','HN-'])}</select></label></div>
<datalist id="dsdc">${chon(DIACHI)}</datalist><datalist id="dssp"></datalist>
<div class="the"><div id="dong"></div><button id="themdong">+ Thêm sản phẩm</button><p style="text-align:right">Thuế GTGT <select id="h_thue">${[0,5,8,10].map(x => `<option value="${x}"${x === 0 ? ' selected' : ''}>${x}%</option>`).join('')}</select></p><h3 id="tong" style="text-align:right"></h3></div>
<h3>Xem trước</h3><div id="xem" style="background:#fff;color:#111;border:3px double #333;padding:18px;margin-bottom:14px;overflow-x:auto"></div>
<button class="chinh" id="guihd">Gửi sang invoice</button><p id="h_kq" role="status"></p>`;

function themDong(){
  if ($('dong').children.length >= 22) return;
  const d = document.createElement('div');
  d.className = 'dong';
  d.innerHTML = `<input class="sp" list="dssp" placeholder="Chọn sản phẩm" aria-label="Sản phẩm"><input class="sl" type="number" min="1" value="1" aria-label="Số lượng">
  <input class="gia" type="number" min="0" placeholder="Đơn giá" aria-label="Đơn giá"><select class="ck" aria-label="Chiết khấu">${CK.map(c => `<option value="${c}">${c}%</option>`).join('')}</select><button aria-label="Xoá dòng">✕</button>`;
  d.querySelector('button').onclick = () => { d.remove(); tinh(); };
  d.querySelector('.sp').onchange = e => {
    const p = data.sanPham.find(x => String(x.Ten) === e.target.value);
    d.querySelector('.gia').value = p ? p.GiaBan : ''; tinh();
  };
  $('dong').append(d);
}
const layDong = () => [...$('dong').children].map(d => ({ten:d.querySelector('.sp').value.trim(), sl:Number(d.querySelector('.sl').value), gia:Number(d.querySelector('.gia').value), ck:Number(d.querySelector('.ck').value)})).filter(x => x.ten);
const tamTinh = () => layDong().reduce((t, x) => t + x.sl * x.gia * (1 - x.ck / 100), 0);
function tinh(){
  const t = tamTinh(), r = Number($('h_thue').value);
  const thue = GIA_DA_GOM_THUE ? t * r / (100 + r) : t * r / 100;
  $('tong').textContent = 'Cộng tiền hàng: ' + tien(t);
  const v = id => esc($(id).value.trim());
  const o = 'style="border:1px solid #ccc;padding:4px 8px"';
  const cuoi = (nhan, gt) => `<tr><td ${o} colspan="5" align="right">${nhan}</td><td ${o} align="right">${gt}</td></tr>`;
  $('xem').innerHTML = `<h2 style="color:#4a7de0;margin:0 0 8px">Phiếu báo giá</h2>
  <div>Người mua: ${v('h_ten')}<br>Địa chỉ: ${v('h_dc')}<br>Số điện thoại: ${v('h_sdt')}<br>Đơn vị: ${v('h_dv')}<br>Mã số thuế: ${v('h_mst')}</div>
  <p style="text-align:right">Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}<br>Mã đơn: ${v('h_ma')}</p>
  <table style="font-size:13px"><tr>${['STT','Sản phẩm','SL','Đơn giá','CK','Thành tiền'].map(x => `<td ${o}><b>${x}</b></td>`).join('')}</tr>
  ${layDong().map((x, i) => `<tr><td ${o}>${i + 1}</td><td ${o}>${esc(x.ten)}</td><td ${o}>${x.sl}</td><td ${o} align="right">${tien(x.gia)}</td><td ${o}>${x.ck}%</td><td ${o} align="right">${tien(x.sl * x.gia * (1 - x.ck / 100))}</td></tr>`).join('')}
  ${cuoi('Dịch vụ vận chuyển', v('h_vc'))}${cuoi(`Thuế GTGT (${r}%)${r === 0 ? ', đã gồm trong giá' : ''}`, tien(thue))}${cuoi('<b>Tổng tiền thanh toán</b>', '<b>' + tien(GIA_DA_GOM_THUE ? t : t + thue) + '</b>')}</table>
  <div style="border:1px solid #333;padding:8px;margin-top:10px"><b><u>Thông tin thêm</u>:</b>${['Shopee','Lazada'].includes($('h_kenh').value) && v('h_label') ? `<br>Mã đơn ${v('h_kenh')}: ${v('h_label')}` : ''}</div>
  <p style="text-align:center;font-size:12px">Công ty TNHH Ocean Sports VN, 71 Bùi Thị Xuân, Quy Nhơn, Bình Định<br>Chi nhánh Nha Trang, 39 Mạc Đĩnh Chi, Nha Trang, Khánh Hoà</p>`;
}

$('hd').oninput = tinh;
$('themdong').onclick = themDong;
$('guihd').onclick = async () => {
  const dong = layDong(), o = $('h_kq');
  const trongGia = [...$('dong').children].some(d => d.querySelector('.sp').value.trim() && d.querySelector('.gia').value === '');
  if (trongGia || !dong.length || dong.some(x => !(x.sl > 0) || !(x.gia >= 0))) return o.textContent = 'Kiểm tra lại: mỗi dòng cần sản phẩm, số lượng và đơn giá.';
  if (!API_URL) return o.textContent = 'Chưa kết nối Apps Script.';
  $('guihd').disabled = true; o.textContent = 'Đang gửi…';
  try{
    const khach = {};
    ['sdt','ten','dc','dv','mst','vc','ma','thue','kenh','label','kho'].forEach(k => khach[k] = $('h_' + k).value.trim());
    const r = await goi({viec:'hoadon', khach, dong, gomThue: GIA_DA_GOM_THUE});
    o.textContent = `Đã tạo tab "${r.tab}". Thuế GTGT: ${r.thue}. Tổng thanh toán: ${r.tong}.`;
    $('h_label').value = ''; $('dong').innerHTML = ''; themDong(); tinh();
  }catch(e){ o.textContent = e.message + ' Kiểm tra file invoice trước khi gửi lại.'; }
  $('guihd').disabled = false;
};
document.querySelector('[data-t=hd]').addEventListener('click', () => { $('dssp').innerHTML = data.sanPham.map(p => `<option value="${esc(p.Ten)}">`).join(''); });
themDong(); tinh();
