// Hoá đơn nháp, gửi sang file invoice
const VANCHUYEN = ['Nhận hàng','Viettel','Cod-Viettel','GHTK','Cod-GHTK','Futa','Chành xe','Shopee'];
const DIACHI = ['bán tại showroom Nha Trang, Khánh Hoà','bán tại cửa hàng Nha Trang, Khánh Hoà','bán tại cửa hàng Quy Nhơn, Bình Định','bán tại showroom Tam Son Yachting, Hồ Chí Minh',
  ...['Sơn Tùng, Đà Nẵng','Minh Chánh, Hồ Chí Minh','Toàn Vũ, Nha Trang','Kim Đô, Phan Thiết','Futa, Nha Trang, Khánh Hoà','Futa, Cam Ranh, Khánh Hoà','Futa BX Miền Đông, Hồ Chí Minh','Futa BX Miền Tây, Hồ Chí Minh','Futa XLHN, Hồ Chí Minh'].map(x => 'nhận hàng tại văn phòng ' + x)];
const CK = [0,5,7,7.5,8, ...Array.from({length:41}, (_, i) => i + 10)];
const tien = n => Math.round(n).toLocaleString('vi-VN') + ' ₫';
const chon = ds => ds.map(x => `<option>${esc(x)}</option>`).join('');

$('hd').innerHTML = `<h2>Hoá đơn nháp</h2>
<div class="the o"><input id="h_sdt" inputmode="tel" placeholder="Số điện thoại"><input id="h_ten" placeholder="Người mua">
<input id="h_dc" list="dsdc" placeholder="Địa chỉ"><input id="h_dv" placeholder="Đơn vị"><input id="h_mst" placeholder="Mã số thuế">
<select id="h_vc" aria-label="Vận chuyển">${chon(VANCHUYEN)}</select></div>
<datalist id="dsdc">${chon(DIACHI)}</datalist><datalist id="dssp"></datalist>
<div class="the"><div id="dong"></div><button id="themdong">+ Thêm sản phẩm</button><h3 id="tong" style="text-align:right"></h3></div>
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
function tinh(){ $('tong').textContent = 'Cộng tiền hàng: ' + tien(tamTinh()); }

$('dong').oninput = tinh;
$('themdong').onclick = themDong;
$('guihd').onclick = async () => {
  const dong = layDong(), o = $('h_kq');
  if (!dong.length || dong.some(x => !(x.sl > 0) || !(x.gia > 0))) return o.textContent = 'Kiểm tra lại: mỗi dòng cần sản phẩm, số lượng và đơn giá.';
  if (!API_URL) return o.textContent = 'Chưa kết nối Apps Script.';
  $('guihd').disabled = true; o.textContent = 'Đang gửi…';
  try{
    const khach = {};
    ['sdt','ten','dc','dv','mst','vc'].forEach(k => khach[k] = $('h_' + k).value.trim());
    const r = await goi({viec:'hoadon', khach, dong});
    o.textContent = `Đã tạo tab "${r.tab}". Thuế GTGT: ${r.thue}. Tổng thanh toán: ${r.tong}.`;
    $('dong').innerHTML = ''; themDong(); tinh();
  }catch(e){ o.textContent = e.message + ' Kiểm tra file invoice trước khi gửi lại.'; }
  $('guihd').disabled = false;
};
document.querySelector('[data-t=hd]').addEventListener('click', () => { $('dssp').innerHTML = data.sanPham.map(p => `<option value="${esc(p.Ten)}">`).join(''); });
themDong(); tinh();
