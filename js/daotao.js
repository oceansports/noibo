function veKhoa(){
  const k = data.khoaHoc, qua = k.filter(x => data.daDat.includes(x.ten)).length;
  $('dt').innerHTML = `<h2>Khoá học</h2><p class="mo">Đã qua ${qua}/${k.length} khoá</p><div class="luoi">` + k.map((x, i) => {
    const ok = data.daDat.includes(x.ten);
    return `<div class="the"><span class="nhan ${ok ? 'xanh' : 'vang'}">${ok ? 'Đã qua' : 'Chưa qua'}</span><h3>${esc(x.ten)}</h3><div class="mo">${esc(x.moTa)}</div>
    <small class="mo">${x.bai.length} bài học, ${x.cau.length} câu hỏi, cần ${x.diemDat} điểm</small><button class="chinh" data-k="${i}">${ok ? 'Xem lại' : 'Vào học'}</button></div>`;
  }).join('') + '</div>';
}
function moKhoa(i){
  const k = data.khoaHoc[i];
  $('dt').innerHTML = `<p><button id="ve">Về danh sách khoá học</button></p><h2>${esc(k.ten)}</h2>` +
    k.bai.map(b => `<article class="the"><h3>${esc(b.BaiHoc)}</h3><div style="white-space:pre-wrap">${esc(b.NoiDung)}</div></article>`).join('') +
    (k.cau.length ? `<div class="the"><h3>Quiz (cần ${k.diemDat}/100 điểm)</h3>` + k.cau.map((c, n) =>
      `<fieldset><legend>${n + 1}. ${esc(c.CauHoi)}</legend>` + ['A','B','C','D'].filter(v => c[v] !== undefined && c[v] !== '').map(v =>
      `<label><input type="radio" name="c${n}" value="${v}">${esc(c[v])}</label>`).join('') + '</fieldset>').join('') +
      `<button class="chinh" id="nop" data-n="${i}">Nộp bài</button><p id="kq" role="status"></p></div>` : '');
  scrollTo(0, 0);
}
async function nop(i){
  const k = data.khoaHoc[i], chon = k.cau.map((c, n) => document.querySelector(`[name=c${n}]:checked`)?.value);
  const o = $('kq'), nut = $('nop');
  if (chon.includes(undefined)) return o.textContent = 'Bạn còn câu chưa trả lời.';
  nut.disabled = true; o.textContent = 'Đang chấm…';
  try{
    let r;
    if (API_URL) r = await goi({viec:'nop', khoa:k.ten, chon});
    else { const diem = Math.round(k.cau.filter((c, n) => c.dung === chon[n]).length * 100 / k.cau.length); r = {diem, dat: diem >= k.diemDat}; }
    if (r.dat) data.daDat.push(k.ten);
    o.className = r.dat ? 'xanh' : 'do';
    o.textContent = `${r.diem} điểm. ${r.dat ? 'Bạn đã qua khoá này.' : 'Chưa đạt, đọc lại bài rồi nộp lại.'}`;
  }catch(e){ o.textContent = e.message; }
  nut.disabled = false;
}
$('dt').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 've') veKhoa(); else if (b.id === 'nop') nop(+b.dataset.n); else moKhoa(+b.dataset.k);
};
