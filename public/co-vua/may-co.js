// Máy cờ: Stockfish 19 lite chạy trong Web Worker. Nếu trình duyệt không cho chạy, dùng máy dự phòng rất đơn giản ở cuối tệp.
import {Chess} from './lib/chess.js';
let w=null,nap=null,hang=Promise.resolve(),nghe=null;export let duPhong=false;
const theScript=src=>new Promise((r,x)=>{const s=document.createElement('script');s.src=src;s.onload=r;s.onerror=()=>x(Error(src));document.head.append(s)});
export const khoiDong=()=>nap??=(async()=>{
 const [ma]=await Promise.all([fetch('lib/stockfish.js').then(r=>{if(!r.ok)throw Error(r.status);return r.text()}),theScript('lib/stockfish-wasm.js')]);
 const b64=self.STOCKFISH_19_LITE_SINGLE_WASM.base64;
 // worker không tải được tệp ngoài, nên đưa sẵn mã wasm vào trong và cho fetch trả về nó
 const dau=`{const b=atob("${b64}"),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);self.fetch=async()=>new Response(u,{headers:{'Content-Type':'application/wasm'}})}\n`;
 const url=URL.createObjectURL(new Blob([dau,ma],{type:'text/javascript'}));
 await new Promise((ok,x)=>{w=new Worker(url);const t=setTimeout(()=>x(Error('quá lâu')),25000);w.onerror=e=>{clearTimeout(t);x(Error(e.message))};w.onmessage=e=>{const d=String(e.data);if(d==='uciok'){clearTimeout(t);ok()}nghe?.(d)};w.postMessage('uci')});
 w.postMessage('setoption name Hash value 32')})().catch(e=>{console.warn('Stockfish không chạy, dùng máy dự phòng:',e.message);duPhong=true;w=null});
/** Tính thế cờ. Trả {uci, dong:[{cp,mat,pv:[uci]}]}, điểm nhìn từ bên đang đi. */
export function tinh(fen,{sau=14,ms=1200,dong=1,elo=null}={}){const viec=async()=>{await khoiDong();if(!w)return yeu(fen);
  return new Promise(ok=>{const D=[];w.postMessage('setoption name UCI_LimitStrength value '+(elo?'true':'false'));if(elo)w.postMessage('setoption name UCI_Elo value '+elo);w.postMessage('setoption name MultiPV value '+dong);
   nghe=d=>{const m=d.match(/ multipv (\d+) .*?score (cp|mate) (-?\d+) (?!upper|lower).*?\bpv (.+)/);if(m)D[m[1]-1]={cp:m[2]==='cp'?+m[3]:(+m[3]>0?1e4-m[3]*10:-1e4-m[3]*10),mat:m[2]==='mate'?+m[3]:null,pv:m[4].split(' ')};
    if(d.startsWith('bestmove')){nghe=null;ok({uci:d.split(' ')[1],dong:D.filter(Boolean)})}};
   w.postMessage('position fen '+fen);w.postMessage(`go depth ${sau} movetime ${ms}`)})};
 const p=hang.then(viec,viec);hang=p.catch(()=>{});return p}
/** Nước đi của máy theo cấp. Dưới 1320 Stockfish không có mức riêng, nên chọn ngẫu nhiên có trọng số trong các nước khá. */
export async function nuocMay(fen,elo){if(elo>=1320)return(await tinh(fen,{sau:16,ms:700,elo:elo>=3000?null:elo})).uci;
 const r=await tinh(fen,{sau:7,ms:400,dong:10});if(!r.dong.length)return r.uci;const T=elo<=600?260:elo<=800?170:elo<=1000?105:60,b=r.dong[0].cp;
 const ng=r.dong.map(d=>Math.exp(Math.max(-900,d.cp-b)/T));let x=Math.random()*ng.reduce((a,c)=>a+c,0);for(let i=0;i<ng.length;i++)if((x-=ng[i])<=0)return r.dong[i].pv[0];return r.uci}
// ---- dự phòng: tìm kiếm 2 lớp theo giá trị quân
const G={p:100,n:310,b:325,r:500,q:900,k:0};
function diem(c){let s=0;for(const r of c.board())for(const p of r)if(p){const f=p.square.charCodeAt(0)-97,h=+p.square[1]-1,g=6-Math.abs(f-3.5)-Math.abs(h-3.5);s+=(p.color===c.turn()?1:-1)*(G[p.type]+(p.type==='k'?0:g*4))}return s}
function do_(c,d,a,b){if(c.isCheckmate())return-1e4;if(c.isDraw())return 0;if(!d)return diem(c);for(const m of c.moves()){c.move(m);const v=-do_(c,d-1,-b,-a);c.undo();if(v>=b)return b;if(v>a)a=v}return a}
function yeu(fen){const c=new Chess(fen),r=c.moves({verbose:true}).map(m=>{c.move(m);const v=-do_(c,1,-1e5,1e5);c.undo();return{cp:v,mat:null,pv:[m.lan]}}).sort((a,b)=>b.cp-a.cp);return{uci:r[0]?.pv[0],dong:r.slice(0,10)}}
