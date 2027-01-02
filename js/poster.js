// Poster: ảnh "Hãng-Tên sản phẩm.png" -> tách nền trơn, ghép vào khung, đặt logo hãng
// Thêm hãng mới: đặt logo vào img/logo/tenhang.png (chữ thường, không dấu cách)
const TEN_KHAC = { c4carbon: 'c4' };
const napAnh = src => new Promise((ok, loi) => { const a = new Image(); a.onload = () => ok(a); a.onerror = () => loi(new Error('Không mở được ' + src)); a.src = src; });

// Xoá vùng cùng màu nền nối liền với mép ảnh, rồi cắt sát sản phẩm
function tachNen(anh, nguong){
  const tl = Math.min(1, 1600 / Math.max(anh.width, anh.height));
  const c = document.createElement('canvas'), w = c.width = Math.round(anh.width * tl), h = c.height = Math.round(anh.height * tl);
  const g = c.getContext('2d'); g.drawImage(anh, 0, 0, w, h);
  const du = g.getImageData(0, 0, w, h), d = du.data;
  if (d[3] > 10) { // ảnh đã trong suốt sẵn thì bỏ qua bước tách
    const nen = [d[0], d[1], d[2]], xoa = new Uint8Array(w * h), cho = [];
    const xet = i => {
      if (xoa[i]) return;
      const p = i * 4;
      if (Math.max(Math.abs(d[p] - nen[0]), Math.abs(d[p+1] - nen[1]), Math.abs(d[p+2] - nen[2])) <= nguong) { xoa[i] = 1; cho.push(i); }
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
      else if (xoa[i-1] || xoa[i+1] || xoa[i-w] || xoa[i+w]) d[i*4+3] = 150; // làm mềm viền
    }
    g.putImageData(du, 0, 0);
  }
  let t = h, duoi = 0, trai = w, phai = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y*w+x)*4+3] > 20) {
    t = Math.min(t, y); duoi = Math.max(duoi, y); trai = Math.min(trai, x); phai = Math.max(phai, x);
  }
  if (phai <= trai) throw new Error('Tách nền mất hết ảnh, hãy giảm độ tách.');
  const kq = document.createElement('canvas'); kq.width = phai - trai + 1; kq.height = duoi - t + 1;
  kq.getContext('2d').drawImage(c, trai, t, kq.width, kq.height, 0, 0, kq.width, kq.height);
  return kq;
}
// Vẽ vừa trong khung (x giữa, y trên), giữ tỉ lệ
function veVua(g, a, y, rong, cao){
  const tl = Math.min(rong / a.width, cao / a.height);
  g.drawImage(a, (g.canvas.width - a.width * tl) / 2, y + (cao - a.height * tl) / 2, a.width * tl, a.height * tl);
}
async function taoPoster(file){
  const the = document.createElement('div'); the.className = 'the'; $('p_kq').append(the);
  try{
    const goc = file.name.replace(/\.[^.]+$/, ''), gach = goc.indexOf('-');
    if (gach < 1) throw new Error('Tên file cần dạng Hãng-Tên sản phẩm.png');
    let hang = goc.slice(0, gach).toLowerCase().replace(/[^a-z0-9]/g, '');
    hang = TEN_KHAC[hang] || hang;
    const url = URL.createObjectURL(file);
    const [khung, logo, sp] = await Promise.all([napAnh('img/khung.png'), napAnh('img/logo/' + hang + '.png'), napAnh(url)]);
    URL.revokeObjectURL(url);
    const c = document.createElement('canvas'); c.width = 940; c.height = 788; c.style.maxWidth = '100%';
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    g.drawImage(khung, 0, 0, 940, 788);
    veVua(g, tachNen(sp, Number($('p_nguong').value)), 105, 860, 665);
    veVua(g, logo, 14, 260, 76);
    const nut = document.createElement('button'); nut.className = 'chinh'; nut.textContent = 'Tải PNG';
    nut.onclick = () => c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = goc + '-poster.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
    the.append(c, document.createElement('br'), nut);
  }catch(e){ the.textContent = file.name + ': ' + e.message; }
}
$('ps').innerHTML = `<h2>Poster</h2><div class="the"><p>Chọn ảnh đặt tên <b>Hãng-Tên sản phẩm.png</b>, nền trơn. Chọn được nhiều ảnh.</p>
<input id="p_file" type="file" accept="image/*" multiple><p>Độ tách nền <input id="p_nguong" type="range" min="5" max="90" value="28" style="vertical-align:middle;padding:0"></p></div><div id="p_kq"></div>`;
const veLai = async () => { $('p_kq').innerHTML = ''; for (const f of $('p_file').files) await taoPoster(f); };
$('p_file').onchange = veLai; $('p_nguong').onchange = veLai;
