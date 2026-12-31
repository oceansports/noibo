// Danh sách đơn; quản lý xác nhận bán hoặc huỷ
async function taiDon(them){
  if (!API_URL) return $('don').textContent = 'Chưa kết nối Apps Script.';
  if (!them) $('don').textContent = 'Đang tải…';
  try{
    const r = await goi({viec:'don', ...them});
    $('don').innerHTML = `<h2>Đơn hàng</h2><p class="do">${esc(r.canhBao)}</p>` + (r.don.map(d => `<div class="the"><b>${esc(d.ma)}</b>
    <span class="nhan ${d.tt === 'Đã xác nhận' ? 'xanh' : d.tt === 'Đã huỷ' ? 'do' : 'vang'}">${esc(d.tt)}</span>
    <div class="mo">${esc(d.kenh)} ${esc(d.label)}, kho ${esc(d.kho)}, lập bởi ${esc(d.nguoi)}</div>
    ${d.dong.map(x => `<div>${esc(x.sl)} × ${esc(x.ten)}</div>`).join('')}
    ${r.quanLy && d.tt !== 'Đã huỷ' ? `<p>${d.tt === 'Nháp' ? `<button class="chinh" data-lam="xacnhan" data-ma="${esc(d.ma)}">Xác nhận bán</button> ` : ''}<button data-lam="huy" data-ma="${esc(d.ma)}">Huỷ đơn</button></p>` : ''}</div>`).join('') || '<p>Chưa có đơn.</p>');
  }catch(e){ $('don').textContent = e.message; }
}
$('don').onclick = e => {
  const b = e.target.closest('button[data-lam]');
  if (!b || !confirm(b.dataset.lam === 'huy' ? 'Huỷ đơn này?' : 'Xác nhận bán và trừ kho?')) return;
  b.disabled = true;
  taiDon({lam:b.dataset.lam, maDon:b.dataset.ma});
};
document.querySelector('[data-t=don]').addEventListener('click', () => taiDon());
