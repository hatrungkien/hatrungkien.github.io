// Tiếng quân cờ, tự tạo bằng Web Audio nên không cần tệp âm thanh. Lựa chọn bật tắt lưu riêng trên từng máy.
const K='co-vua-am';let ctx=null,bat=true,truoc='';try{bat=localStorage.getItem(K)!=='0'}catch{}
export const amThanh=v=>{if(v!==undefined){bat=v;try{localStorage.setItem(K,v?'1':'0')}catch{}}return bat};
// trình duyệt chỉ cho phát tiếng sau khi người dùng đã chạm vào trang
addEventListener('pointerdown',()=>{if(!bat)return;ctx??=window.AudioContext?new AudioContext():null;if(ctx?.state==='suspended')ctx.resume().catch(()=>{})},true);
function go(tan,dai,to,kieu='triangle',tre=0){if(!ctx||ctx.state!=='running')return;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+tre;o.type=kieu;o.frequency.setValueAtTime(tan,t);o.frequency.exponentialRampToValueAtTime(tan*.55,t+dai);g.gain.setValueAtTime(to,t);g.gain.exponentialRampToValueAtTime(.0001,t+dai);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dai)}
/** m: nước vừa đi (đối tượng của chess.js), hoặc 'sai'. c: thế cờ sau nước đó. */
export function tieng(m,c){if(!m||!bat)return;if(m==='sai'){go(170,.16,.12,'sine');navigator.vibrate?.(40);return}
 const k=c.fen();if(k===truoc)return;truoc=k;go(330,.07,.25);if(m.captured)go(210,.1,.28,'triangle',.03);if(c.inCheck())go(620,.12,.1,'sine',.05)}
