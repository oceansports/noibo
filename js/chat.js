let lichSu = [];
function tin(vai, chu){
  const d = document.createElement('div');
  d.className = 'tin ' + vai; d.textContent = chu;
  $('chat').append(d); $('chat').scrollTop = $('chat').scrollHeight;
  return d;
}
async function gui(){
  const q = $('hoi').value.trim();
  if (!q || $('gui').disabled) return;
  $('hoi').value = ''; $('gui').disabled = true;
  tin('user', q); lichSu.push({role:'user', content:q});
  const o = tin('', 'Đang trả lời…');
  try{
    if (!API_URL) throw new Error('Chat AI cần kết nối Apps Script trước.');
    const d = await goi({viec:'chat', tinNhan:lichSu});
    o.innerHTML = dinhDang(d.traLoi); $('chat').scrollTop = o.offsetTop - $('chat').offsetTop; lichSu.push({role:'assistant', content:d.traLoi});
  }catch(e){ o.textContent = e.message; lichSu.pop(); }
  $('gui').disabled = false;
}
function hop(mo){ $('hop').hidden = !mo; $('bong').setAttribute('aria-expanded', mo); if (mo) $('hoi').focus(); }
$('bong').onclick = () => hop($('hop').hidden);
document.onkeydown = e => { if (e.key === 'Escape') hop(false); };
$('gui').onclick = gui;
$('hoi').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) gui(); };

// Đổi ký hiệu markdown thành chữ đậm, trích dẫn (luôn esc trước để an toàn)
function dinhDang(t){
  return esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/^#{1,6} +(.*)$/gm, '<b>$1</b>')
    .replace(/^&gt; ?(.*)$/gm, '<i>$1</i>');
}
