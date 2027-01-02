// Poster: tách nền, chỉnh tay (xoá / khôi phục), ghép khung và logo hãng
const TEN_KHAC = { c4carbon: 'c4', cetmacomposites: 'cetma' };
// Mỗi mẫu: cỡ ảnh, ô sản phẩm và ô logo [x, y, rộng, cao], dt = diện tích logo
const MAU_POSTER = {
  'template-1': { ten: 'Logo trên, giữa', co: [940, 788], sp: [40, 105, 860, 665], logo: [320, 8, 300, 90], dt: 14000 },
  'template-2': { ten: 'Logo dưới, phải', co: [1080, 1080], sp: [60, 70, 960, 860], logo: [720, 940, 320, 110], dt: 18000, phai: true }
};
let dsAnh = [], mauChon = 'template-1';
const napAnh = src => new Promise((ok, loi) => { const a = new Image(); a.onload = () => ok(a); a.onerror = () => loi(new Error('Không mở được ' + src)); a.src = src; });
const tamVe = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

function tachNen(goc, nguong){
  const w = goc.width, h = goc.height, c = tamVe(w, h), g = c.getContext('2d');
  g.drawImage(goc, 0, 0);
  const du = g.getImageData(0, 0, w, h), d = du.data;
  if (d[3] <= 10) return c; // đã trong suốt sẵn
  const nen = [d[0], d[1], d[2]], xoa = new Uint8Array(w * h), cho = [];
  const xet = i => {
    const p = i * 4;
    if (!xoa[i] && Math.max(Math.abs(d[p] - nen[0]), Math.abs(d[p+1] - nen[1]), Math.abs(d[p+2] - nen[2])) <= nguong) { xoa[i] = 1; cho.push(i); }
  };
  for (let x = 0; x < w; x++) { xet(x); xet((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { xet(y * w); xet(y * w + w - 1); }
  while (cho.length) {
    const i = cho.pop(), x = i % w;
    if (x > 0) xet(i - 1);
    if (x < w - 1) xet(i + 1);
    if (i >= w) xet(i - w);
    if (i < w * (h - 1)) xet(i + w);
  }
  for (let i = 0; i < w * h; i++) {
    if (xoa[i]) d[i*4+3] = 0;
    else if (xoa[i-1] || xoa[i+1] || xoa[i-w] || xoa[i+w]) d[i*4+3] = 150;
  }
  g.putImageData(du, 0, 0);
  return c;
}
function catSat(c){
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data;
  let t = h, b = 0, l = w, r = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y*w+x)*4+3] > 20) { t = Math.min(t, y); b = Math.max(b, y); l = Math.min(l, x); r = Math.max(r, x); }
  if (r <= l) throw new Error('Ảnh đã bị xoá hết, hãy giảm độ tách hoặc khôi phục.');
  const kq = tamVe(r - l + 1, b - t + 1);
  kq.getContext('2d').drawImage(c, l, t, kq.width, kq.height, 0, 0, kq.width, kq.height);
  return kq;
}
function veVua(g, a, [x, y, rong, cao], phai, dt = Infinity){
  const tl = Math.min(rong / a.width, cao / a.height, Math.sqrt(dt / (a.width * a.height))), w = a.width * tl, h = a.height * tl;
  g.drawImage(a, x + (rong - w) / (phai ? 1 : 2), y + (cao - h) / (phai ? 1 : 2), w, h);
}
async function ghep(m){
  try{
    if (m.loi) throw new Error(m.loi);
    const mau = MAU_POSTER[mauChon];
    const [khung, logo] = await Promise.all([napAnh('img/' + mauChon + '.png'), napAnh('img/logo/' + m.hang + '.png')]);
    const c = tamVe(...mau.co), g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(khung, 0, 0, c.width, c.height);
    veVua(g, catSat(m.cat), mau.sp);
    veVua(g, logo, mau.logo, mau.phai, mau.dt);
    const tai = document.createElement('button'); tai.className = 'chinh'; tai.textContent = 'Tải PNG';
    tai.onclick = () => c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = m.ten + '-' + mauChon + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
    m.the.replaceChildren(c, hang_(m, tai));
  }catch(e){ const p = document.createElement('p'); p.textContent = m.ten + ': ' + e.message; m.the.replaceChildren(p, m.cat ? hang_(m) : ''); }
}
function hang_(m, ...nut){
  const d = document.createElement('div'); d.className = 'p-nut';
  const ten = document.createElement('span'); ten.textContent = m.ten;
  const sua = document.createElement('button'); sua.textContent = '✎ Chỉnh tay'; sua.onclick = () => moSua(m);
  d.append(ten, sua, ...nut); return d;
}
function moSua(m){
  const nen = document.createElement('div'); nen.className = 'p-sua';
  nen.innerHTML = `<div class="p-thanh"><button data-cc="xoa" aria-pressed="true">Erase (xoá)</button><button data-cc="phuc">Restore (khôi phục)</button>
  <label>Cọ <input type="range" min="4" max="80" value="24"></label><label><input type="checkbox"> Phóng to</label><button data-cc="lui">↶ Hoàn tác</button><button data-cc="xong" class="chinh">Xong</button></div><div class="p-vung"></div>`;
  const c = m.cat, g = c.getContext('2d'), lui = [], [co, zoom] = nen.querySelectorAll('input');
  let cc = 'xoa', truoc = null;
  c.className = 'p-caro'; nen.querySelector('.p-vung').append(c);
  zoom.onchange = () => c.classList.toggle('to', zoom.checked);
  const diem = e => { const r = c.getBoundingClientRect(), k = c.width / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k, Number(co.value) * k / 2]; };
  const cham = (x, y, r) => {
    g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
    g.clearRect(x - r, y - r, 2 * r, 2 * r);
    if (cc === 'phuc') g.drawImage(m.goc, 0, 0);
    g.restore();
  };
  c.onpointerdown = e => {
    c.setPointerCapture(e.pointerId);
    lui.push(g.getImageData(0, 0, c.width, c.height)); if (lui.length > 10) lui.shift();
    truoc = diem(e); cham(...truoc);
  };
  c.onpointermove = e => {
    if (!truoc) return;
    const [x, y, r] = diem(e), n = Math.ceil(Math.hypot(x - truoc[0], y - truoc[1]) / (r / 3)) || 1;
    for (let i = 1; i <= n; i++) cham(truoc[0] + (x - truoc[0]) * i / n, truoc[1] + (y - truoc[1]) * i / n, r);
    truoc = [x, y, r];
  };
  c.onpointerup = c.onpointercancel = () => truoc = null;
  nen.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const v = b.dataset.cc;
    if (v === 'xong') { nen.remove(); ghep(m); }
    else if (v === 'lui') { const a = lui.pop(); if (a) g.putImageData(a, 0, 0); }
    else { cc = v; nen.querySelectorAll('[aria-pressed],[data-cc=phuc]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  };
  document.body.append(nen);
}
async function themAnh(files){
  for (const f of files) {
    const ten = f.name.replace(/\.[^.]+$/, ''), gach = ten.indexOf('-');
    const the = document.createElement('div'); the.className = 'the p-the'; $('p_kq').prepend(the);
    const m = { ten, the };
    try{
      if (gach < 1) throw new Error('Tên file cần dạng Hãng-Tên sản phẩm.png');
      const h = ten.slice(0, gach).toLowerCase().replace(/[^a-z0-9]/g, '');
      m.hang = TEN_KHAC[h] || h;
      const url = URL.createObjectURL(f), a = await napAnh(url); URL.revokeObjectURL(url);
      const k = Math.min(1, 1600 / Math.max(a.width, a.height));
      m.goc = tamVe(Math.round(a.width * k), Math.round(a.height * k));
      m.goc.getContext('2d').drawImage(a, 0, 0, m.goc.width, m.goc.height);
      m.cat = tachNen(m.goc, Number($('p_nguong').value));
      dsAnh.push(m);
    }catch(e){ m.loi = e.message; }
    await ghep(m);
  }
}
document.head.insertAdjacentHTML('beforeend', `<style>
.p-luoi{display:grid;grid-template-columns:300px 1fr;gap:20px;align-items:start}@media(max-width:760px){.p-luoi{grid-template-columns:1fr}}
.p-tha{display:block;text-align:center;border:2px dashed var(--nhan);border-radius:14px;padding:28px 12px;margin:0 0 16px}.p-tha input{display:none}.p-tha.keo{background:var(--nen)}
.p-mau{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0 16px}.p-mau button{padding:6px;font-size:12px}.p-mau img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px}
.p-mau [aria-pressed=true]{border:2px solid var(--nhan)}
.p-the canvas{display:block;max-width:100%;max-height:70vh;margin:auto;border-radius:10px}.p-nut{display:flex;gap:8px;align-items:center;margin-top:12px}.p-nut span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.p-sua{position:fixed;inset:0;z-index:10;background:var(--nen);display:flex;flex-direction:column}.p-thanh{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px;background:var(--the)}.p-thanh label{border:0;margin:0;padding:0 6px}
.p-thanh [aria-pressed=true]{background:var(--nhan);color:var(--trennhan)}.p-vung{flex:1;overflow:auto;padding:16px;text-align:center}
.p-caro{max-width:100%;max-height:100%;touch-action:none;cursor:crosshair;background:repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0/20px 20px}.p-caro.to{max-width:250%;max-height:none;width:200%}
</style>`);
$('ps').innerHTML = `<h2>Tạo poster</h2><div class="p-luoi"><div class="the">
<label class="p-tha" id="p_tha"><b>Kéo ảnh vào đây</b><br><span class="mo">hoặc bấm để chọn. Tên file: Hãng-Tên sản phẩm</span><input id="p_file" type="file" accept="image/*" multiple></label>
<b>Mẫu</b><div class="p-mau">${Object.entries(MAU_POSTER).map(([k, m]) => `<button data-m="${k}" aria-pressed="${k === mauChon}"><img src="img/${k}.png" alt="">${m.ten}</button>`).join('')}</div>
<b>Độ tách nền</b><input id="p_nguong" type="range" min="5" max="90" value="28" style="width:100%;padding:0"><small class="mo">Đổi độ tách sẽ bỏ các chỉnh tay.</small></div><div id="p_kq"></div></div>`;
$('p_file').onchange = e => { themAnh([...e.target.files]); e.target.value = ''; };
$('p_tha').ondragover = e => { e.preventDefault(); $('p_tha').classList.add('keo'); };
$('p_tha').ondragleave = () => $('p_tha').classList.remove('keo');
$('p_tha').ondrop = e => { e.preventDefault(); $('p_tha').classList.remove('keo'); themAnh([...e.dataTransfer.files]); };
document.querySelectorAll('.p-mau button').forEach(b => b.onclick = () => {
  mauChon = b.dataset.m;
  document.querySelectorAll('.p-mau button').forEach(x => x.setAttribute('aria-pressed', x === b));
  dsAnh.forEach(ghep);
});
$('p_nguong').onchange = () => dsAnh.forEach(m => { m.cat = tachNen(m.goc, Number($('p_nguong').value)); ghep(m); });
