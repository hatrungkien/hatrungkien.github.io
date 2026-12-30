// Bàn cờ: chạm hai lần hoặc kéo thả, bàn phím (mũi tên + Enter), mũi tên gợi ý, chọn quân phong cấp.
import {Chess} from './lib/chess.js';
const TEN={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'},VN={p:'Tốt',n:'Mã',b:'Tượng',r:'Xe',q:'Hậu',k:'Vua'};
export class BanCo{
 constructor(el,{khiDi}={}){this.el=el;this.khiDi=khiDi;this.khiCham=null;this.c=new Chess();this.xoay=false;this.mo=null;this.chon=null;this.tro='e4';this.mt=[];this.dau=[];this.an=true;
  el.classList.add('ban');el.tabIndex=0;el.setAttribute('role','application');
  el.innerHTML='<div class="o"></div><div class="q cg-wrap"></div><svg viewBox="0 0 8 8" aria-hidden="true"></svg><div class="phong" hidden></div>';
  [this.o,this.q,this.svg,this.ph]=el.children;
  el.addEventListener('pointerdown',e=>this.xuong(e));el.addEventListener('pointermove',e=>this.keo(e));
  el.addEventListener('pointerup',e=>this.tha(e));el.addEventListener('pointercancel',()=>{this.dk=null;this.ve()});
  el.addEventListener('keydown',e=>this.phim(e));this.ve()}
 // ben: 'w' | 'b' | 'wb' | null = bên được phép đi
 dat(fen,{xoay=this.xoay,ben=null,cuoi=null}={}){this.c=new Chess(fen);this.xoay=xoay;this.mo=ben;this.cuoi=cuoi;this.chon=null;this.mt=[];this.dau=[];this.ph.hidden=true;this.ve()}
 muiTen(ds){this.mt=ds;this.ve()}
 danhDau(ds){this.dau=ds;this.ve()}
 xy(s){const f=s.charCodeAt(0)-97,r=+s[1]-1;return this.xoay?[7-f,r]:[f,7-r]}
 oTai(e){const b=this.el.getBoundingClientRect(),x=Math.floor((e.clientX-b.left)/b.width*8),y=Math.floor((e.clientY-b.top)/b.height*8);if(x<0||y<0||x>7||y>7)return null;return this.xoay?'abcdefgh'[7-x]+(y+1):'abcdefgh'[x]+(8-y)}
 duoc(s){const p=this.c.get(s);return this.mo&&p&&p.color===this.c.turn()&&this.mo.includes(p.color)}
 nuoc(s){return this.c.moves({square:s,verbose:true})}
 xuong(e){if(!this.ph.hidden||e.target.closest('.phong'))return;const s=this.oTai(e);if(!s)return;this.an=true;if(this.khiCham)return this.khiCham(s);
  if(this.chon&&this.chon!==s&&this.nuoc(this.chon).some(m=>m.to===s)){this.thu(this.chon,s);return}
  if(this.duoc(s)){this.bo=this.chon===s;this.chon=s;this.dk={s,x:e.clientX,y:e.clientY,di:false};try{this.el.setPointerCapture(e.pointerId)}catch{}}else this.chon=null;this.ve()}
 keo(e){const d=this.dk;if(!d)return;if(!d.di&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;d.di=true;const b=this.el.getBoundingClientRect(),q=this.q.querySelector(`[data-s=${d.s}]`);if(!q)return;q.classList.add('nhac');
  q.style.transform=`translate(${(e.clientX-b.left)/b.width*800-50}%,${(e.clientY-b.top)/b.height*800-(e.pointerType==='touch'?95:50)}%) scale(${e.pointerType==='touch'?1.35:1.1})`}
 tha(e){const d=this.dk;this.dk=null;if(!d)return;if(!d.di){if(this.bo)this.chon=null;this.ve();return}const s=this.oTai(e);if(s&&s!==d.s&&this.nuoc(d.s).some(m=>m.to===s))this.thu(d.s,s,true);else this.ve()}
 thu(from,to,keo){const ds=this.nuoc(from).filter(m=>m.to===to);this.chon=null;if(ds[0].promotion){this.chonPhong(from,to);return}this.xong({from,to},keo)}
 chonPhong(from,to){const m=this.c.turn();this.ph.hidden=false;this.ph.innerHTML='<b>Phong thành</b><div class="cg-wrap">'+['q','r','b','n'].map(p=>`<button data-p="${p}" aria-label="${VN[p]}"><piece class="${TEN[p]} ${m==='w'?'white':'black'}"></piece></button>`).join('')+'</div>';
  this.ph.querySelectorAll('button').forEach(b=>b.onclick=()=>{this.ph.hidden=true;this.xong({from,to,promotion:b.dataset.p})});this.ph.querySelector('button').focus()}
 xong(m,keo){const c=new Chess(this.c.fen());const r=c.move(m);this.khongMuot=keo;this.khiDi?.(r,c)}
 phim(e){const D={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!this.mo)return;if(D){e.preventDefault();this.an=false;const k=this.xoay?-1:1,f=Math.min(7,Math.max(0,this.tro.charCodeAt(0)-97+D[0]*k)),r=Math.min(8,Math.max(1,+this.tro[1]+D[1]*k));this.tro='abcdefgh'[f]+r;this.ve()}
  else if(e.key==='Enter'||e.key===' '){if(e.target!==this.el)return;e.preventDefault();const s=this.tro;if(this.chon&&this.nuoc(this.chon).some(m=>m.to===s))this.thu(this.chon,s);else{this.chon=this.duoc(s)?s:null;this.ve()}}}
 ve(){const c=this.c,dich=this.chon?new Set(this.nuoc(this.chon).map(m=>m.to)):new Set(),chieu=c.inCheck();let h='';
  for(let i=0;i<64;i++){const x=i%8,y=i>>3,s=this.xoay?'abcdefgh'[7-x]+(y+1):'abcdefgh'[x]+(8-y),p=c.get(s),l=[(x+y)%2?'t':'s'];
   if(this.cuoi&&(this.cuoi.from===s||this.cuoi.to===s))l.push('cuoi');if(this.chon===s)l.push('chon');if(dich.has(s))l.push(p?'an':'den');if(chieu&&p?.type==='k'&&p.color===c.turn())l.push('chieu');
   const d=this.dau.find(d=>d.s===s);if(d)l.push(d.k);if(!this.an&&this.tro===s)l.push('tro');
   h+=`<i class="${l.join(' ')}">${x===0?`<u>${s[1]}</u>`:''}${y===7?`<s>${s[0]}</s>`:''}</i>`}
  this.o.innerHTML=h;
  // giữ lại phần tử quân cũ để nước đi chuyển động mượt
  const cu=new Map([...this.q.children].map(e=>[e.dataset.s,e])),moi=new Map();for(const r of c.board())for(const p of r)if(p)moi.set(p.square,TEN[p.type]+' '+(p.color==='w'?'white':'black'));
  const thua=[];for(const[s,e]of cu)if(moi.get(s)!==e.dataset.k)thua.push(e);
  for(const[s,k]of moi){let e=cu.get(s);if(!e||e.dataset.k!==k){const i=thua.findIndex(t=>t.dataset.k===k);e=i>=0?thua.splice(i,1)[0]:document.createElement('piece');if(!e.isConnected){e.className=k;e.dataset.k=k;this.q.append(e)}}
   e.dataset.s=s;e.classList.remove('nhac');e.classList.toggle('lien',!!this.khongMuot);const[x,y]=this.xy(s);e.style.transform=`translate(${x*100}%,${y*100}%)`}
  thua.forEach(e=>e.remove());this.khongMuot=false;
  this.svg.innerHTML=this.mt.map(([a,b,k])=>{const[x1,y1]=this.xy(a),[x2,y2]=this.xy(b),L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L,ex=x2+.5-ux*.42,ey=y2+.5-uy*.42;return`<path class="${k||''}" d="M${x1+.5} ${y1+.5}L${ex} ${ey}"/><polygon class="${k||''}" points="${x2+.5-ux*.08},${y2+.5-uy*.08} ${ex-uy*.22},${ey+ux*.22} ${ex+uy*.22},${ey-ux*.22}"/>`}).join('');
  this.el.setAttribute('aria-label',`Bàn cờ, lượt ${c.turn()==='w'?'Trắng':'Đen'}${this.mo?', dùng phím mũi tên và Enter để đi quân':''}`)}
}
