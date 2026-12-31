// Dùng chung: đăng nhập, gọi máy chủ, chuyển mục
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let ma = '', ten = '', data = MAU;

async function goi(body){
  const r = await fetch(API_URL, {method:'POST', body:JSON.stringify({ma, ten, ...body})});
  const d = await r.json();
  if (d.loi) throw new Error(d.loi);
  return d;
}
async function tai(){
  ten = $('ten').value.trim(); ma = $('ma').value;
  if (!ten) return $('tb').textContent = 'Nhập họ tên để lưu kết quả đào tạo.';
  $('tb').textContent = 'Đang tải…';
  try{
    if (API_URL) data = await goi({viec:'data'});
    const dau = !$('dn').hidden;
    $('dn').hidden = true; $('menu').hidden = $('bong').hidden = false;
    if (dau) $('sp').hidden = false;
    $('tb').textContent = API_URL ? '' : 'Đang chạy thử với dữ liệu mẫu.';
    veTrangSP(); veKhoa();
    nho();
  }catch(e){ $('tb').textContent = e.message; if (/không đúng/.test(e.message)) quen(); }
}

$('vao').onclick = tai;
$('ma').onkeydown = e => { if (e.key === 'Enter') tai(); };
document.querySelectorAll('#menu button[data-t]').forEach(b => b.onclick = () => {
  document.querySelectorAll('#menu button[data-t]').forEach(x => { x.setAttribute('aria-pressed', x === b); $(x.dataset.t).hidden = x !== b; });
});

// Nhớ đăng nhập trên máy này trong 7 ngày
const KHOA_NHO = 'osvn_dang_nhap';
function nho(){
  try{
    const cu = JSON.parse(localStorage.getItem(KHOA_NHO));
    const het = cu && cu.ten === ten && cu.ma === ma ? cu.het : Date.now() + 7 * 86400000;
    localStorage.setItem(KHOA_NHO, JSON.stringify({ten, ma, het}));
  }catch(e){}
}
function quen(){ try{ localStorage.removeItem(KHOA_NHO); }catch(e){} }

const thoat = document.createElement('button');
thoat.textContent = 'Đăng xuất';
thoat.onclick = () => { quen(); location.reload(); };
$('menu').append(thoat);

// Đợi các file khác nạp xong rồi mới tự đăng nhập
addEventListener('DOMContentLoaded', () => {
  try{
    const cu = JSON.parse(localStorage.getItem(KHOA_NHO));
    if (!cu || Date.now() > cu.het) return quen();
    $('ten').value = cu.ten; $('ma').value = cu.ma; tai();
  }catch(e){}
});
