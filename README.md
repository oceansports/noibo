# noibo
Nội bộ dành cho Ocean Sports VN CO., Ltd

Cấu trúc
index.html          khung trang
css/style.css       màu sắc, bố cục
js/config.js        dán API_URL vào đây
js/core.js          đăng nhập, gọi máy chủ, chuyển mục
js/sanpham.js       bảng sản phẩm
js/daotao.js        khoá học và quiz
js/chat.js          bong bóng Hỏi chủ shop
js/mau.js           dữ liệu chạy thử
apps-script/        dán vào Apps Script, không cần đưa lên GitHub

Thêm mục mới: tạo js/ten-muc.js, thêm <section id="..."> và nút trong #menu ở index.html,
nạp file bằng thẻ <script> sau core.js. Cần dữ liệu mới thì thêm vào duLieu_ (Code.gs).
