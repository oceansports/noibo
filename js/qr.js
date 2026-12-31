// QR thanh toán: mặc định là tài khoản cá nhân
const QR = { canhan: ['img/qr-canhan.jpg', 'Tài khoản cá nhân'], congty: ['img/qr-congty.jpg', 'Tài khoản công ty'] };
let loaiQR = 'canhan';
function veQR(){
  $('qr').innerHTML = `<h2>QR thanh toán</h2><div class="the" style="max-width:380px;margin:auto;text-align:center">
  <h3>${QR[loaiQR][1]}</h3><img src="${QR[loaiQR][0]}" alt="Mã QR ${QR[loaiQR][1]}" style="max-width:100%;max-height:65vh;border-radius:8px">
  <p><button class="chinh" id="doiqr">⇄ Đổi sang ${loaiQR === 'canhan' ? 'công ty' : 'cá nhân'}</button></p></div>`;
  $('doiqr').onclick = () => { loaiQR = loaiQR === 'canhan' ? 'congty' : 'canhan'; veQR(); };
}
// Mỗi lần mở mục này đều quay về cá nhân
document.querySelector('[data-t=qr]').addEventListener('click', () => { loaiQR = 'canhan'; veQR(); });
