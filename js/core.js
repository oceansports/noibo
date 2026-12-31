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
  }catch(e){ $('tb').textContent = e.message; }
}

$('vao').onclick = tai;
$('ma').onkeydown = e => { if (e.key === 'Enter') tai(); };
document.querySelectorAll('#menu button').forEach(b => b.onclick = () => {
  document.querySelectorAll('#menu button').forEach(x => { x.setAttribute('aria-pressed', x === b); $(x.dataset.t).hidden = x !== b; });
});
