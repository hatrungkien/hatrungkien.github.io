import {Chess} from './lib/chess.js';
import {BanCo} from './ban-co.js';
import {tinh,nuocMay,khoiDong,duPhong} from './may-co.js';
import {S,luu,dem,demNay,kyLuc,NGAY,khiDoi,homNay} from './luu-tru.js';
import {KHAI_CUOC,tach,dongCua} from './khai-cuoc.js';
import {BAI_HOC,CHANG} from './bai-hoc.js';
import {THE_CO} from './the-co.js';
import {PHAT_LOI} from './phat-loi.js';
import {viSao} from './vi-sao.js';
import {LOAI,GIAI,ghiVan,tongKet} from './thong-ke.js';
import {tieng,amThanh} from './am-thanh.js';

const $=i=>document.getElementById(i),phai=$('phai'),trang=$('trang'),tren=$('tren'),duoi=$('duoi');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const HINH={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘'},hinh=s=>s.replace(/(^|[^A-Za-zÀ-ỹ])([KQRBN])(?=[a-h1-8]?x?[a-h][1-8])/g,(_,a,b)=>a+HINH[b]+'\uFE0E').replace(/=([QRBN])/g,(_,b)=>'='+HINH[b]+'\uFE0E');
const cho=ms=>new Promise(r=>setTimeout(r,ms)),tron=a=>a[Math.random()*a.length|0];
const THE={mat1:'Chiếu hết 1 nước',mat2:'Chiếu hết 2 nước',mat3:'Chiếu hết 3 nước',hang:'Hàng cuối',ngat:'Chiếu ngạt',treo:'Quân treo',chet:'Chĩa đôi',ghim:'Ghim',xien:'Xiên',mo:'Đòn mở',doi:'Chiếu đôi',lech:'Kéo lệch',hut:'Dụ quân',pha:'Ăn quân bảo vệ',bay:'Bẫy quân',giua:'Nước xen giữa',thu:'Phòng thủ',vua:'Tấn công Vua',f7:'Đánh vào f7, f2',phong:'Phong cấp',yen:'Nước yên tĩnh',tctot:'Tàn cuộc tốt',tcxe:'Tàn cuộc Xe'};
const MUC=[['hom-nay','Hôm nay'],['hoc','Bài học'],['khai-cuoc','Khai cuộc'],['bai-tap','Bài tập'],['choi','Đấu máy']];
const NHOM={'bai-tap':'bai-tap','the-co':'bai-tap','sai':'bai-tap','nhanh':'bai-tap','toa-do':'bai-tap','vi-sao':'khai-cuoc','phat-loi':'khai-cuoc','xem-lai':'choi','thong-ke':'choi'};

const ban=new BanCo($('ban'),{khiDi:(m,c)=>xuLy?.(m,c)});let xuLy=null,phien=0;
const datBan=(fen,o={})=>{ban.khiCham=null;ban.dat(fen,o);tieng(o.cuoi,ban.c);$('ban').classList.toggle('di',!!o.ben)};
const danhGia=cp=>{const d=$('danh-gia');d.hidden=cp==null;if(cp!=null){const p=thang(cp);d.firstChild.style.height=(ban.xoay?100-p:p)+'%';d.style.transform=ban.xoay?'scaleY(-1)':'';if(ban.xoay)d.firstChild.style.height=p+'%'}};
const thang=cp=>50+50*(2/(1+Math.exp(-.00368208*Math.max(-1500,Math.min(1500,cp))))-1);
const manBan=(html)=>{$('main').hidden=false;trang.hidden=true;phai.innerHTML=html};
const manChu=(html)=>{$('main').hidden=true;trang.hidden=false;trang.innerHTML=html};
const uci=(c,u)=>c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const loi=(k,t)=>{const e=phai.querySelector('#loi');if(e){e.className='loi '+k;e.innerHTML=t;e.hidden=!t}};
const luot=c=>c.turn()==='w'?'Trắng':'Đen';
const tabs=(ds,h)=>`<div class="tab">${ds.map(([a,t])=>`<a href="#${a}" ${a===h?'aria-current="page"':''}>${t}</a>`).join('')}</div>`;
const LAP=[1,3,7,16,40];

// ---------- Bài tập chiến thuật ----------
let KHO=null;const kho=()=>KHO??=fetch('bai-tap.json').then(r=>r.json()).then(a=>a.map(([id,fen,di,r,the])=>({id,fen,di:di.split(' '),r,the:the.split(' ')})));
const saiDenHan=()=>Object.entries(S.sai).filter(([,v])=>!v.xong&&v.due<=Date.now());
async function chonBai({the,muc,on}={}){const K=await kho();
 if(on){const d=saiDenHan().filter(([,v])=>!v.fen);const[id]=d[0]||[];return id&&K.find(p=>p.id===id)}
 const m=muc?+muc:S.bt.r;let ds=K.filter(p=>!(p.id in S.bt.seen)&&(!the||p.the.includes(the)));if(!ds.length)ds=K.filter(p=>!the||p.the.includes(the));
 ds=ds.map(p=>[Math.abs(p.r-m)+Math.random()*70,p]).sort((a,b)=>a[0]-b[0]);return tron(ds.slice(0,6))?.[1]}
/** Cho giải một bài trên bàn cờ. khung = html phần dưới lời nhắc; xong(ok) gọi khi giải hết. */
/** nhanh: sai một nước là xong bài, không tính vào trình, không cho gợi ý. */
function giaiBai(p,{xong,tinhDiem=true,nhanh=false}={}){const ph=phien;let c=new Chess(p.fen),i=0,hong=false,ket=false;const ben=c.turn()==='w'?'b':'w',xoay=ben==='b';
 datBan(p.fen,{xoay});danhGia(null);duoi.innerHTML='';tren.textContent=`${ben==='w'?'Trắng':'Đen'} đi. Độ khó ${p.r}`;
 const cham=ok=>{if(ket)return;ket=true;const E=1/(1+10**((p.r-S.bt.r)/400)),K=S.bt.n<30?40:20;if(tinhDiem){S.bt.r=Math.round(Math.max(400,Math.min(2800,S.bt.r+K*((ok?1:0)-E))));S.bt.n++;if(ok)S.bt.ok++;S.bt.seen[p.id]=ok?1:0;dem('bt')}
  const s=S.sai[p.id];if(!ok)S.sai[p.id]={due:Date.now()+NGAY,b:0,t:Date.now()};else if(s){s.b++;s.t=Date.now();if(s.b>=4)s.xong=1;else s.due=Date.now()+LAP[s.b]*NGAY}luu()};
 const may=async()=>{await cho(nhanh?180:i?350:600);if(ph!==phien)return;const m=uci(c,p.di[i++]);datBan(c.fen(),{ben,cuoi:m});loi('',`Tìm nước hay nhất cho ${ben==='w'?'Trắng':'Đen'}.`)};
 const het=ok=>{ban.mo=null;$('ban').classList.remove('di');loi(ok?'dung':'',`${ok?'Đúng rồi.':'Đây là lời giải.'} Kiểu đòn: ${p.the.map(t=>THE[t]).join(', ')}.`);xong?.(ok)};
 xuLy=(m,moi)=>{const dung=m.lan===p.di[i]||moi.isCheckmate();if(dung){c=moi;i++;datBan(c.fen(),{ben:null,cuoi:m});ban.danhDau([{s:m.to,k:'ok'}]);if(i>=p.di.length||moi.isCheckmate()){cham(!hong);nhanh?(ban.mo=null,xong(true)):het(!hong)}else may()}
  else{hong=true;cham(false);tieng('sai');if(nhanh){ban.mo=null;ban.danhDau([{s:m.to,k:'hong'}]);return xong(false,()=>{const d=new Chess(p.fen);for(const u of p.di.slice(0,i))uci(d,u);return uci(d,p.di[i]).san})}datBan(c.fen(),{ben});ban.danhDau([{s:m.to,k:'hong'}]);loi('sai',`${hinh(m.san)} chưa đúng. Thử lại: xem các nước chiếu, ăn quân và đe dọa.`)}};
 may();
 return{goiY(){hong=true;cham(false);if(i<p.di.length){ban.danhDau([{s:p.di[i].slice(0,2),k:'goi'}]);loi('',`Quân cần đi đang ở ô ${p.di[i].slice(0,2)}.`)}},
  async loiGiai(){hong=true;cham(false);xuLy=null;while(i<p.di.length&&ph===phien){const m=uci(c,p.di[i++]);datBan(c.fen(),{cuoi:m});await cho(850)}if(ph===phien)het(false)}}}
const nutBai=`<div id="loi" class="loi">Đang lấy bài…</div><div class="hang" id="nb"><button data-a="goi">Gợi ý</button><button data-a="giai">Xem lời giải</button><button class="chinh" data-a="tiep" disabled>Bài tiếp</button></div>`;
async function chayBai(loc,sauMoi){const ph=++phien;let p;try{p=await chonBai(loc)}catch{loi('sai','Không tải được kho bài tập. Kiểm tra mạng rồi mở lại trang.');return}if(ph!==phien)return;const nb=phai.querySelector('#nb');if(!p){loi('dung','Hết bài đến hạn ôn.');nb.hidden=true;datBan(new Chess().fen());return}
 const T=nb.querySelector('[data-a=tiep]');T.disabled=true;nb.querySelectorAll('button:not(.chinh)').forEach(b=>b.disabled=false);
 const g=giaiBai(p,{xong(){T.disabled=false;nb.querySelectorAll('button:not(.chinh)').forEach(b=>b.disabled=true);sauMoi?.()}});
 nb.onclick=e=>{const a=e.target.dataset?.a;if(a==='goi')g.goiY();if(a==='giai')g.loiGiai();if(a==='tiep')chayBai(loc,sauMoi)}}
const TAB_BT=[['bai-tap','Chiến thuật'],['nhanh','Luyện nhanh'],['the-co','Đánh tiếp thế cờ'],['sai','Ôn lỗi của mình'],['toa-do','Tọa độ']];
const trinh=()=>`<div class="hai"><div><span class="so" id="tr">${S.bt.r}</span><small>trình bài tập, thang Lichess</small></div><div><span class="so" id="tl">${S.bt.n?Math.round(S.bt.ok/S.bt.n*100):0}%</span><small id="tn">đúng ngay lần đầu, ${S.bt.n} bài</small></div></div>`;
const capTrinh=()=>{const a=$('tr');if(a){a.textContent=S.bt.r;$('tl').textContent=(S.bt.n?Math.round(S.bt.ok/S.bt.n*100):0)+'%';$('tn').textContent=`đúng ngay lần đầu, ${S.bt.n} bài`}};
let locThe='',locMuc='';
function trangBaiTap(the){if(the)locThe=the;manBan(tabs(TAB_BT,'bai-tap')+`<h1>Bài tập chiến thuật</h1>${nutBai}<div class="hang"><label>Kiểu đòn<select id="ft"><option value="">Trộn mọi kiểu</option>${Object.entries(THE).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><label>Độ khó<select id="fm"><option value="">Theo trình của mình</option>${[600,900,1200,1500,1800,2100,2400].map(m=>`<option value="${m}">Quanh ${m}</option>`).join('')}</select></label></div>${trinh()}<p>Đừng đoán. Tính hết biến trong đầu rồi mới đi nước đầu tiên. Bài sai sẽ tự quay lại sau 1, 3 và 7 ngày.</p>`);
 $('ft').value=locThe;$('fm').value=locMuc;const di=()=>chayBai({the:locThe,muc:locMuc},capTrinh);$('ft').onchange=e=>{locThe=e.target.value;di()};$('fm').onchange=e=>{locMuc=e.target.value;di()};di()}
function trangSai(){const h=saiDenHan(),bai=h.filter(([,v])=>!v.fen),van=h.filter(([,v])=>v.fen),tong=Object.values(S.sai).filter(v=>!v.xong).length;
 manBan(tabs(TAB_BT,'sai')+`<h1>Ôn lỗi của mình</h1><p>${tong?`Đang giữ ${tong} thế bạn từng đi sai, ${h.length} thế đến hạn hôm nay.`:'Chưa có lỗi nào. Khi bạn giải sai bài hoặc xem lại ván có lỗi nặng, thế cờ đó sẽ nằm ở đây.'}</p>${h.length?nutBai:'<div class="hang"><a class="nut chinh" href="#bai-tap">Làm bài mới</a></div>'}`);
 if(!h.length){datBan(new Chess().fen());tren.textContent=duoi.textContent='';return}if(van.length)chayLoiVan(van);else chayBai({on:1})}
// ôn thế cờ lấy từ ván của mình: chấp nhận nước máy chọn hoặc nước kém không đáng kể
function chayLoiVan(ds){const ph=++phien,[id,v]=ds[0],c=new Chess(v.fen),ben=c.turn();const nb=phai.querySelector('#nb');let sai=false;danhGia(null);duoi.textContent='';
 datBan(v.fen,{xoay:ben==='b',ben});tren.textContent=`Từ ván của bạn. ${luot(c)} đi.`;loi('',`Trong ván bạn đã đi ${hinh(v.di)}. Tìm nước tốt hơn.`);
 const T=nb.querySelector('.chinh');T.disabled=true;const ket=ok=>{v.t=Date.now();if(ok){v.b++;if(v.b>=3)v.xong=1;else v.due=Date.now()+LAP[v.b]*NGAY}else{v.b=0;v.due=Date.now()+NGAY}luu();T.disabled=false;ban.mo=null};
 const hay=()=>{const d=new Chess(v.fen);return uci(d,v.dap)};
 xuLy=async(m,moi)=>{ban.mo=null;let ok=m.lan===v.dap;if(!ok){loi('','Đang kiểm tra nước này…');const a=(await tinh(v.fen,{sau:13,ms:900})).dong[0]?.cp??0;const b=moi.isGameOver()?(moi.isCheckmate()?1e4:0):-((await tinh(moi.fen(),{sau:13,ms:900})).dong[0]?.cp??0);if(ph!==phien)return;ok=thang(a)-thang(b)<4}
  if(ok){datBan(moi.fen(),{xoay:ben==='b',cuoi:m});ban.danhDau([{s:m.to,k:'ok'}]);loi('dung',`Đúng. ${hinh(m.san)} tốt hơn hẳn ${hinh(v.di)}.`);ket(!sai)}else{sai=true;datBan(v.fen,{xoay:ben==='b',ben});ban.danhDau([{s:m.to,k:'hong'}]);loi('sai',`${hinh(m.san)} vẫn chưa ổn. Thử lại.`)}};
 nb.onclick=e=>{const a=e.target.dataset?.a;if(a==='goi'){sai=true;ban.danhDau([{s:v.dap.slice(0,2),k:'goi'}])}if(a==='giai'){xuLy=null;const m=hay();ban.muiTen([[m.from,m.to]]);loi('',`Máy chọn ${hinh(m.san)}.`);ket(false)}if(a==='tiep')trangSai()}}

// ---------- Hôm nay ----------
const kcTT=id=>S.kc[id]||{b:0,n:0,due:0};
const kcHan=()=>KHAI_CUOC.filter(k=>S.kc[k.id]&&S.kc[k.id].due<=Date.now()),kcMoi=()=>KHAI_CUOC.filter(k=>!S.kc[k.id]).sort((a,b)=>a.uu-b.uu||THU.indexOf(a.id)-THU.indexOf(b.id));
const THU=['T1','C1','S3','T2','C2','S4','T5','C4','S1','T4','C7','C8','T6'];
const kcTiep=()=>kcHan()[0]||kcMoi()[0]||[...KHAI_CUOC].sort((a,b)=>kcTT(a.id).due-kcTT(b.id).due)[0];
const hocTiep=()=>BAI_HOC.find(b=>!S.hoc[b.id]);
function chuoi(){let n=0,d=Date.now();if(!S.ngay[homNay()])d-=NGAY;while(S.ngay[homNay(new Date(d))]){n++;d-=NGAY}return n}
function viecNay(){const b=hocTiep(),k=kcTiep(),ch=S.van[0],V=(h,t,m,x,c)=>`<li><a href="#${h}"><b>${t}</b><small>${m}</small><span class="st ${x>=c?'xong':''}">${x>=c?'Xong':x+'/'+c}</span></a></li>`;
 return`<ul class="viec">${V('bai-tap','Giải 10 bài chiến thuật','Khoảng 8 phút. Có thể làm ngay trên bàn cờ này.',demNay('bt'),10)}${V('kc-'+k.id,'Luyện 3 dòng khai cuộc',`Tiếp theo: ${hinh(k.ten)}`,demNay('kc'),3)}${b?V('hoc-'+b.id,'Học 1 bài',`Tiếp theo: ${b.ten}`,demNay('hoc'),1):V('the-co','Đánh 1 thế cờ với máy','Tàn cuộc và trung cuộc',demNay('tc'),1)}${V(ch&&!ch.xem?'xem-lai':'choi','Chơi 1 ván và xem lại',ch&&!ch.xem?'Ván gần nhất chưa xem lại':'Với máy, hoặc dán ván từ Lichess, Chess.com',demNay('xl'),1)}</ul>`}
function trangHomNay(){const n=chuoi();manBan(`<h1>${n>1?`Ngày luyện thứ ${n} liên tiếp`:'Bài đầu tiên đang chờ trên bàn cờ'}</h1>${nutBai}<h2>Việc hôm nay</h2><div id="viec">${viecNay()}</div>${trinh()}<p>Bộ khai cuộc của bạn: <b>London</b> khi cầm Trắng, <b>Caro-Kann</b> và <b>Slav</b> khi cầm Đen. <a href="#vi-sao">Vì sao chọn ba cái này</a></p>`);
 chayBai({},()=>{capTrinh();const v=$('viec');if(v)v.innerHTML=viecNay()})}

// ---------- Bài học ----------
function trangHoc(){datBan(new Chess().fen());const x=BAI_HOC.filter(b=>S.hoc[b.id]).length;
 manChu(`<h1>${BAI_HOC.length} bài, năm chặng</h1><p>Đã học ${x} trên ${BAI_HOC.length} bài. Mốc hạng là ước lượng theo thang Lichess. Nếu bạn đã vững một chặng thì cứ nhảy qua.</p><div class="vach"><i style="width:${x/BAI_HOC.length*100}%"></i></div><div class="cot">${CHANG.map((c,i)=>`<div><h2>${c.ten}</h2><p><b>${c.moc}.</b> ${c.y}</p><ul class="viec">${BAI_HOC.filter(b=>b.chang===i).map(b=>`<li><a href="#hoc-${b.id}"><b>${b.ten}</b><small>${b.phut} phút</small><span class="st ${S.hoc[b.id]?'xong':''}">${S.hoc[b.id]?'Đã học':''}</span></a></li>`).join('')}</ul></div>`).join('')}</div>`)}
/** Trình xem từng nước. Trả {toi(n)}. */
function xemNuoc(goc,ds,{xoay,noi,het}){const c=new Chess(goc),F=[[goc,null]];for(const d of ds){const m=c.move(d.san);F.push([c.fen(),m])}const dau=new Chess(goc),so0=dau.moveNumber(),den=dau.turn()==='b';let n=0;
 noi.innerHTML=`<div class="nuoc">${ds.map((d,i)=>{const k=i+(den?1:0);return`${k%2===0?`<span>${so0+(k>>1)}.</span>`:i===0?`<span>${so0}...</span>`:''}<button data-n="${i+1}">${hinh(d.san)}</button>`}).join('')}</div><div class="hang"><button data-n="d" aria-label="Về đầu">⏮&#xFE0E;</button><button data-n="-" aria-label="Lùi một nước">◀&#xFE0E; Lùi</button><button class="chinh" data-n="+" aria-label="Tới một nước">Đi tiếp ▶&#xFE0E;</button></div><div class="loi" id="loi"></div>`;
 const toi=k=>{n=Math.max(0,Math.min(ds.length,k));const[f,m]=F[n];datBan(f,{xoay,cuoi:m});noi.querySelectorAll('.nuoc button').forEach(b=>{const o=+b.dataset.n===n;o?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current');if(o)b.scrollIntoView({block:'nearest'})});noi.querySelector('[data-n="+"]').disabled=n===ds.length;noi.querySelector('[data-n="-"]').disabled=!n;loi('',n?`<b>${hinh(ds[n-1].san)}</b> ${hinh(ds[n-1].loi)||''}`:'Bấm "Đi tiếp" để xem từng nước.');if(n===ds.length)het?.()};
 noi.onclick=e=>{const k=e.target.closest('[data-n]')?.dataset.n;if(!k)return;toi(k==='+'?n+1:k==='-'?n-1:k==='d'?0:+k)};phimNuoc=d=>toi(n+d);toi(0);return{toi}}
let phimNuoc=null;addEventListener('keydown',e=>{if(!phimNuoc||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||ban.mo)return;if(e.key==='ArrowRight')phimNuoc(1);if(e.key==='ArrowLeft')phimNuoc(-1)});
function trangBaiHoc(id){const b=BAI_HOC.find(b=>b.id===id);if(!b)return trangHoc();const buoc=[];let t=[];for(const d of b.doc){if(typeof d==='string')t.push(d);else{buoc.push({t,demo:d});t=[]}}if(t.length)buoc.push({t});b.hoi.forEach(h=>buoc.push({t:[],hoi:h}));let k=0;danhGia(null);
 const ve=()=>{const p=buoc[k],ph=++phien;xuLy=null;phimNuoc=null;const so=`Bài ${BAI_HOC.indexOf(b)+1}. Phần ${k+1} trên ${buoc.length}`,hep=innerWidth<821,dau=`<h1>${b.ten}</h1>${p.t.map(x=>`<p>${hinh(x)}</p>`).join('')}${p.hoi?`<h3>Đến lượt bạn</h3><p>${hinh(p.hoi.cau)}</p>`:''}`;tren.classList.toggle('doc',hep);tren.innerHTML=hep?`<small><a href="#hoc">Bài học</a>. ${so}</small>${dau}`:so;duoi.textContent='';const cuoi=k===buoc.length-1;
  manBan(`${hep?'':`<p><a href="#hoc">Tất cả bài học</a></p>${dau}`}${p.hoi?`<div id="loi" class="loi">Đi quân ngay trên bàn cờ.</div>`:''}<div id="xem"></div><div class="hang">${k?'<button id="lui">Phần trước</button>':''}<button id="toi" class="${p.demo?'':'chinh'}">${cuoi?'Học xong bài này':'Phần tiếp'}</button>${p.hoi?'<button id="dap">Xem đáp án</button>':''}</div>`);
  if(p.demo)xemNuoc(p.demo.the,tach(p.demo.di),{xoay:!!p.demo.xoay,noi:$('xem'),het:()=>$('toi').classList.add('chinh')});
  else if(p.hoi){const h=p.hoi,ben=new Chess(h.the).turn(),mo=()=>datBan(h.the,{xoay:!!h.xoay,ben});mo();xuLy=(m,moi)=>{if(h.dap.includes(m.san)){datBan(moi.fen(),{xoay:!!h.xoay,cuoi:m});ban.danhDau([{s:m.to,k:'ok'}]);loi('dung',`Đúng: ${hinh(m.san)}. ${hinh(h.giai)}`)}else{mo();ban.danhDau([{s:m.to,k:'hong'}]);loi('sai',`${hinh(m.san)} chưa phải nước cần tìm. Thử lại.`)}};
   $('dap').onclick=()=>{const m=new Chess(h.the).move(h.dap[0]);mo();ban.muiTen([[m.from,m.to]]);loi('',`${hinh(m.san)}. ${hinh(h.giai)}`)}}
  else datBan(new Chess().fen());
  if($('lui'))$('lui').onclick=()=>{k--;ve()};$('toi').onclick=()=>{if(!cuoi){k++;ve();scrollTo(0,0);return}if(!S.hoc[b.id])dem('hoc');S.hoc[b.id]=Date.now();luu();const s=BAI_HOC[BAI_HOC.indexOf(b)+1];
   tren.classList.remove('doc');tren.textContent='';manBan(`<h1>Xong bài "${b.ten}"</h1><p>Luyện ngay khi còn nhớ thì hiệu quả nhất.</p><div class="hang"><a class="nut chinh" href="#bt-${b.luyen}">Làm bài: ${THE[b.luyen]}</a>${b.den?`<a class="nut" href="#${b.den[0]}">${b.den[1]}</a>`:''}${s?`<a class="nut" href="#hoc-${s.id}">Bài kế: ${s.ten}</a>`:''}</div>`)}};ve()}

// ---------- Khai cuộc ----------
const TAB_KC=[['khai-cuoc','Luyện khai cuộc'],['phat-loi','Phạt lỗi'],['vi-sao','Vì sao chọn bộ này']];
const nhan=k=>{const s=S.kc[k.id];if(!s)return k.uu===1?'Học trước':'Học thêm';return s.due<=Date.now()?'Đến hạn ôn':s.b>=3?'Đã thuộc':'Đang nhớ'};
function trangKhaiCuoc(){const G=[['London','Cầm Trắng: London','Dựng cùng một khung d4, Tượng f4, e3, c3 gần như mọi ván.'],['Caro-Kann','Cầm Đen gặp 1.e4: Caro-Kann','c6 rồi d5, đưa Tượng ra ngoài, rồi e6.'],['Slav','Cầm Đen gặp 1.d4 và nước khác: Slav','Vẫn c6 và d5, cùng một cách nghĩ.']],h=kcHan().length,m=kcTiep();
 manChu(tabs(TAB_KC,'khai-cuoc')+`<h1>Ba khai cuộc, một nếp nghĩ</h1><p>${KHAI_CUOC.length} dòng, trong đó ${KHAI_CUOC.filter(k=>k.uu===1).length} dòng "Học trước" là đủ dùng cho phần lớn các ván. ${h?`Có ${h} dòng đến hạn ôn.`:''}</p><div class="hang"><a class="nut chinh" href="#kc-${m.id}">${h?'Ôn':'Học'}: ${hinh(m.ten)}</a></div><div class="cot">${G.map(([g,t,y])=>`<div><h2>${t}</h2><p>${y}</p><ul class="viec">${KHAI_CUOC.filter(k=>k.nhom===g).sort((a,b)=>a.uu-b.uu).map(k=>`<li><a href="#kc-${k.id}"><b>${hinh(k.ten)}</b><small>${hinh(k.gioi)}</small><span class="st ${nhan(k)==='Đã thuộc'?'xong':''}">${nhan(k)}</span></a></li>`).join('')}</ul></div>`).join('')}</div>`)}
function trangDong(id,che){const k=KHAI_CUOC.find(k=>k.id===id);if(!k)return trangKhaiCuoc();const ds=dongCua(k),xoay=k.phe==='d',ben=xoay?'b':'w',goc=new Chess().fen();che??=S.kc[id]?'luyen':'xem';scrollTo(0,0);const ph=++phien;xuLy=null;phimNuoc=null;danhGia(null);
 tren.textContent=`${k.nhom}. Bạn cầm ${xoay?'Đen':'Trắng'}`;duoi.textContent='';
 manBan(`<p><a href="#khai-cuoc">Tất cả khai cuộc</a></p><h1>${hinh(k.ten)}</h1><p>${hinh(k.gioi)}</p><div class="hang"><button id="xem1" ${che==='xem'?'class="chinh"':''}>Xem và hiểu</button><button id="luyen1" ${che==='luyen'?'class="chinh"':''}>Tự đi từ trí nhớ</button></div><div id="xem" class="truoc"></div><div id="sau"></div>`);
 $('xem1').onclick=()=>trangDong(id,'xem');$('luyen1').onclick=()=>trangDong(id,'luyen');
 const kh=`<h3>Rồi làm gì tiếp?</h3><p>${hinh(k.kh)}</p>`;
 if(che==='xem'){xemNuoc(goc,ds,{xoay,noi:$('xem'),het:()=>{$('sau').innerHTML=kh+'<div class="hang"><button class="chinh" id="thu">Giờ tự đi thử</button></div>';$('thu').onclick=()=>trangDong(id,'luyen')}});return}
 $('xem').innerHTML=`<div id="loi" class="loi"></div><div class="hang"><button id="goi">Gợi ý</button></div>`;let c=new Chess(),i=0,sai=0,lan=0,cu=null;
 const nhac=()=>{loi('',`${cu?hinh(cu.loi?`<b>${cu.san}</b> ${cu.loi} `:''):''}Đến lượt bạn.`)};
 const may=async()=>{while(i<ds.length&&c.turn()!==ben){await cho(i?450:300);if(ph!==phien)return;cu=ds[i];const m=c.move(ds[i++].san);datBan(c.fen(),{xoay,cuoi:m})}if(i>=ds.length)return het();datBan(c.fen(),{xoay,ben,cuoi:c.history({verbose:true}).at(-1)});lan=0;nhac()};
 const het=()=>{ban.mo=null;const o=S.kc[id]||{b:0,n:0};o.n++;o.t=Date.now();if(!sai){o.b=Math.min(o.b+1,LAP.length);o.due=Date.now()+LAP[o.b-1]*NGAY}else{o.b=Math.max(0,o.b-1);o.due=Date.now()+(sai>2?0:NGAY*.5)}S.kc[id]=o;dem('kc');luu();const t=kcTiep();$('goi').hidden=true;
  loi(sai?'':'dung',sai?`Hết dòng, bạn cần nhắc ${sai} lần. Đi lại một lượt nữa là nhớ.`:`Thuộc cả dòng. Trang sẽ nhắc ôn sau ${LAP[o.b-1]} ngày.`);
  $('sau').innerHTML=kh+`<div class="hang">${sai?'<button class="chinh" id="lai">Đi lại dòng này</button>':''}<a class="nut" href="#choi-${id}">Đánh tiếp với máy từ đây</a>${(x=>x?`<a class="nut" href="#pl-${x.id}">Nếu họ đi sai thì sao?</a>`:'')(PHAT_LOI.find(x=>x.dong===id&&!S.pl[x.id])||PHAT_LOI.find(x=>x.dong===id))}${t.id!==id?`<a class="nut ${sai?'':'chinh'}" href="#kc-${t.id}">Dòng kế: ${hinh(t.ten)}</a>`:''}</div>`;if($('lai'))$('lai').onclick=()=>trangDong(id,'luyen')};
 const goi=()=>{const m=new Chess(c.fen()).move(ds[i].san);if(!lan)sai++;lan++;if(lan<2){ban.danhDau([{s:m.from,k:'goi'}]);return`Quân cần đi ở ô ${m.from}.`}ban.muiTen([[m.from,m.to]]);return`Nước của bộ này là <b>${hinh(m.san)}</b>. ${hinh(ds[i].loi)}`};
 $('goi').onclick=()=>{if(i<ds.length&&ban.mo)loi('',goi())};
 xuLy=(m,moi)=>{if(m.san===ds[i].san){const d=ds[i];c.move(m.san);i++;cu=null;datBan(c.fen(),{xoay,cuoi:m});loi('dung',`<b>${hinh(d.san)}</b> ${hinh(d.loi)||'Đúng.'}`);setTimeout(()=>ph===phien&&may(),d.loi?900:150)}
  else{datBan(c.fen(),{xoay,ben,cuoi:c.history({verbose:true}).at(-1)});const g=goi();ban.danhDau([...ban.dau,{s:m.to,k:'hong'}]);loi('sai',`${hinh(m.san)} không nằm trong bộ này. ${g}`)}};
 may()}

// ---------- Phạt lỗi trong khai cuộc ----------
const plHan=()=>PHAT_LOI.filter(p=>S.pl[p.id]&&S.pl[p.id].due<=Date.now()),plTiep=tru=>[...plHan(),...PHAT_LOI.filter(p=>!S.pl[p.id])].find(p=>p.id!==tru)||[...PHAT_LOI].filter(p=>p.id!==tru).sort((a,b)=>S.pl[a.id].due-S.pl[b.id].due)[0];
const soNuoc=(i,s)=>`${(i>>1)+1}${i%2?'...':'.'}${hinh(s)}`,dongKC=id=>KHAI_CUOC.find(k=>k.id===id);
function trangPhatLoi(){const h=plHan().length,x=plTiep(),st=p=>{const s=S.pl[p.id];return!s?'Chưa thử':s.due<=Date.now()?'Đến hạn ôn':s.b>=3?'Đã thuộc':'Đang nhớ'};
 manChu(tabs(TAB_KC,'phat-loi')+`<h1>Họ đi sai, bạn phạt thế nào?</h1><p>${PHAT_LOI.length} lỗi trông có vẻ hợp lý mà đối thủ dễ mắc ngay trong ba khai cuộc của bạn. Mỗi thế chỉ có một nước phạt đúng. ${h?`Có ${h} thế đến hạn ôn.`:''}</p><div class="hang"><a class="nut chinh" href="#pl-${x.id}">${h?'Ôn tiếp':'Bắt đầu'}</a></div><div class="cot">${['London','Caro-Kann','Slav'].map(g=>`<div><h2>${g}</h2><ul class="viec">${PHAT_LOI.filter(p=>dongKC(p.dong).nhom===g).map(p=>{const d=p.di.split(' ');return`<li><a href="#pl-${p.id}"><b>Đối thủ đi ${soNuoc(d.length-1,d.at(-1))}</b><small>${hinh(dongKC(p.dong).ten)}</small><span class="st ${st(p)==='Đã thuộc'?'xong':''}">${st(p)}</span></a></li>`}).join('')}</ul></div>`).join('')}</div>`)}
async function trangPhat(id){const p=PHAT_LOI.find(p=>p.id===id);if(!p)return trangPhatLoi();const k=dongKC(p.dong),xoay=k.phe==='d',ben=xoay?'b':'w',ds=p.di.split(' '),c=new Chess(),ph=++phien;xuLy=null;phimNuoc=null;danhGia(null);tren.textContent=`Bạn cầm ${xoay?'Đen':'Trắng'}`;duoi.textContent='';
 manBan(`<p><a href="#phat-loi">Tất cả lỗi</a></p><h1>Đối thủ đi ${soNuoc(ds.length-1,ds.at(-1))}</h1><p>${hinh(k.ten)}. Nước này trông hợp lý nhưng là lỗi.</p><div id="loi" class="loi">Xem lại vài nước cuối.</div><div class="hang" id="np"><button data-a="goi">Gợi ý</button><button data-a="giai">Xem đáp án</button></div><div id="sau"></div><div class="nuoc">${ds.map((s,i)=>`${i%2?'':`<span>${(i>>1)+1}.</span>`}<button tabindex="-1">${hinh(s)}</button>`).join('')}</div>`);
 let sai=0,xong=false;const nghi=ds.length-Math.min(4,ds.length);ds.slice(0,nghi).forEach(s=>c.move(s));datBan(c.fen(),{xoay});for(const s of ds.slice(nghi)){await cho(550);if(ph!==phien)return;const m=c.move(s);datBan(c.fen(),{xoay,cuoi:m})}
 const cuoi=c.history({verbose:true}).at(-1),mo=()=>datBan(c.fen(),{xoay,ben,cuoi}),goc=c.fen();mo();loi('',`Nước ${hinh(ds.at(-1))} vừa bỏ mất điều gì? Tìm nước phạt.`);
 const ket=async ok=>{if(xong)return;xong=true;xuLy=null;ban.mo=null;const o=S.pl[id]||{b:0};o.t=Date.now();if(ok){o.b=Math.min(o.b+1,LAP.length);o.due=Date.now()+LAP[o.b-1]*NGAY}else{o.b=0;o.due=Date.now()+NGAY}S.pl[id]=o;dem('pl');luu();
  const m=c.move(p.dap);datBan(c.fen(),{xoay,cuoi:m});ban.danhDau([{s:m.to,k:'ok'}]);loi(ok?'dung':'',`<b>${hinh(p.dap)}</b> ${hinh(p.giai)}`);const n=plTiep(id);$('np').hidden=true;
  $('sau').innerHTML=`<p>Thường tiếp theo: ${hinh(p.tiep)}.</p><div class="hang"><button id="xemt">Xem trên bàn cờ</button><a class="nut chinh" href="#pl-${n.id}">Lỗi kế tiếp</a></div>`;
  $('xemt').onclick=async e=>{e.target.disabled=true;const d=new Chess(goc);d.move(p.dap);datBan(d.fen(),{xoay});for(const s of p.tiep.split(' ')){await cho(900);if(ph!==phien)return;const m=d.move(s);datBan(d.fen(),{xoay,cuoi:m})}e.target.disabled=false}};
 xuLy=m=>{if(m.san===p.dap)return ket(!sai);sai++;tieng('sai');mo();ban.danhDau([{s:m.to,k:'hong'}]);loi('sai',`${hinh(m.san)} chưa phạt được. Quân nào hoặc ô nào vừa mất người đỡ?`)};
 $('np').onclick=e=>{const a=e.target.dataset?.a;if(xong||!a)return;sai++;if(a==='goi'){const m=new Chess(goc).move(p.dap);ban.danhDau([{s:m.from,k:'goi'}]);loi('',`Quân cần đi ở ô ${m.from}.`)}else ket(false)}}

// ---------- Luyện nhanh và tọa độ ----------
let nhip=0;const phut=ms=>{const s=Math.ceil(ms/1000);return`${s/60|0}:${String(s%60).padStart(2,'0')}`};
const KIEU_NHANH={g3:['3 phút','Giải càng nhiều càng tốt trong 3 phút. Sai thì mất 10 giây.'],ss:['Ba mạng','Không giới hạn giờ, bài khó dần. Sai ba lần là dừng.']};
function trangNhanh(){datBan(new Chess().fen());tren.textContent=duoi.textContent='';manBan(tabs(TAB_BT,'nhanh')+`<h1>Luyện nhanh</h1><p>Bài bắt đầu dễ rồi khó dần, để mắt quen nhận mẫu đòn. Không tính vào trình bài tập, nhưng bài sai vẫn vào phần ôn lỗi.</p>${Object.entries(KIEU_NHANH).map(([k,[t,m]])=>`<h2>${t}</h2><p>${m} ${S.nh[k]?`Kỷ lục: <b>${S.nh[k]} bài</b>.`:''}</p><div class="hang"><button class="chinh" data-k="${k}">Bắt đầu ${t.toLowerCase()}</button></div>`).join('')}`);
 phai.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>chayNhanh(b.dataset.k))}
async function chayNhanh(kieu){const ph=++phien,K=await kho().catch(()=>null);if(ph!==phien)return;scrollTo(0,0);if(!K){manBan(tabs(TAB_BT,'nhanh')+'<div class="loi sai">Không tải được kho bài tập. Kiểm tra mạng rồi mở lại trang.</div>');return}
 let dung=0,sai=0,ket=false,con=18e4,moc=Date.now();const dung_=new Set(),hong=[];
 manBan(tabs(TAB_BT,'nhanh')+`<div class="hai"><div><span class="so" id="nd">0</span><small>bài đúng</small></div><div><span class="so" id="nc2"></span><small>${kieu==='g3'?'còn lại':'mạng còn lại'}</small></div></div><div id="loi" class="loi"></div><div class="hang"><button id="dungl">Dừng</button></div>`);
 const ve=()=>{const a=$('nc2');if(a){a.textContent=kieu==='g3'?phut(con):3-sai;$('nd').textContent=dung;duoi.innerHTML=`${dung} bài đúng <b class="gio">${kieu==='g3'?phut(con):`${3-sai} mạng`}</b>`}};ve();
 const xongHet=()=>{if(ket||ph!==moPhien)return;ket=true;clearInterval(nhip);duoi.textContent=tren.textContent='';phien++;xuLy=null;ban.mo=null;const moi=kyLuc(kieu,dung);if(dung+sai)dem('nh');luu();
  manBan(tabs(TAB_BT,'nhanh')+`<h1>${dung} bài đúng</h1><p>${moi?'Kỷ lục mới của bạn.':`Kỷ lục: ${S.nh[kieu]||0} bài.`} ${hong.length?`${hong.length} bài sai đã vào phần Ôn lỗi, mai sẽ nhắc lại.`:''}</p>${hong.length?`<ul class="viec">${hong.map(h=>`<li><a href="#sai"><b>${hinh(h.san)}</b><small>${h.p.the.map(t=>THE[t]).join(', ')}, độ khó ${h.p.r}</small><span class="st">Nước đúng</span></a></li>`).join('')}</ul>`:''}<div class="hang"><button class="chinh" id="nl">Làm lượt nữa</button><button id="nk">Chọn kiểu khác</button></div>`);$('nl').onclick=()=>chayNhanh(kieu);$('nk').onclick=trangNhanh};
 const moPhien=ph;clearInterval(nhip);if(kieu==='g3')nhip=setInterval(()=>{if(ph!==phien)return clearInterval(nhip);const g=Date.now();con-=g-moc;moc=g;if(con<=0){con=0;xongHet()}else ve()},200);$('dungl').onclick=xongHet;
 const bai=()=>{const muc=Math.min(2400,650+(dung+sai)*38);const d=K.filter(p=>!dung_.has(p.id)).map(p=>[Math.abs(p.r-muc)+Math.random()*90,p]).sort((a,b)=>a[0]-b[0]);const p=tron(d.slice(0,8))[1];dung_.add(p.id);
  giaiBai(p,{tinhDiem:false,nhanh:true,async xong(ok,dap){if(ph!==phien||ket)return;if(ok)dung++;else{sai++;const san=dap();hong.push({p,san});if(kieu==='g3')con-=1e4;loi('sai',`Chưa đúng. Nước cần tìm là ${hinh(san)}.`)}ve();if(kieu==='ss'&&sai>=3){await cho(1200);return ph===phien&&xongHet()}await cho(ok?220:1100);if(ph===phien&&!ket)bai()}});ve()};bai()}
function trangToaDo(){const ph=++phien;let xoay=false;clearInterval(nhip);const nen=()=>{datBan(new Chess().fen(),{xoay})};nen();tren.textContent=duoi.textContent='';
 manBan(tabs(TAB_BT,'toa-do')+`<h1>Tìm ô cho nhanh</h1><p>Đọc được e5, Nd7 ngay thì xem lại ván và học khai cuộc nhẹ đầu hơn nhiều. Bấm đúng ô được gọi tên, 30 giây một lượt. ${S.nh.td?`Kỷ lục: <b>${S.nh.td} ô</b>.`:''}</p><div class="hai"><div><span class="so" id="tdo">–</span><small>ô cần tìm</small></div><div><span class="so" id="tdd">0</span><small>ô đúng</small></div><div><span class="so" id="tdg">0:30</span><small>còn lại</small></div></div><div id="loi" class="loi" hidden></div><div class="hang"><button class="chinh" id="tdb">Bắt đầu</button><button id="tdx">Nhìn từ phía Đen</button></div>`);
 $('tdx').onclick=()=>{xoay=!xoay;$('tdx').textContent=xoay?'Nhìn từ phía Trắng':'Nhìn từ phía Đen';nen()};
 $('tdb').onclick=()=>{let o='',n=0;const het=Date.now()+3e4;$('tdb').disabled=$('tdx').disabled=true;loi('','');$('ban').classList.add('giau');if(innerWidth<821)$('trai').scrollIntoView();const moi=()=>{let k;do k=tron([...'abcdefgh'])+(1+(Math.random()*8|0));while(k===o);o=k;$('tdo').textContent=tren.textContent=o;tren.innerHTML=`<b class="gio">${o}</b>`};moi();$('tdd').textContent=0;
  ban.khiCham=s=>{if(s===o){n++;$('tdd').textContent=n;ban.danhDau([{s,k:'ok'}]);moi()}else{ban.danhDau([{s,k:'hong'}]);tieng('sai')}};
  clearInterval(nhip);nhip=setInterval(()=>{if(ph!==phien){$('ban').classList.remove('giau');return clearInterval(nhip)}const c=het-Date.now();$('tdg').textContent=phut(Math.max(0,c));duoi.innerHTML=`${n} ô đúng <b class="gio">${phut(Math.max(0,c))}</b>`;if(c<=0){clearInterval(nhip);$('ban').classList.remove('giau');nen();tren.textContent=duoi.textContent='';const m=kyLuc('td',n);dem('td');luu();loi('dung',`${n} ô trong 30 giây.${m?' Kỷ lục mới.':''}`);$('tdo').textContent='–';$('tdb').disabled=$('tdx').disabled=false;$('tdb').textContent='Lượt nữa'}},100)}}

// ---------- Lỗi lặp lại ----------
function trangThongKe(){const T=tongKet();if(!T.van)return manChu(tabs(TAB_C,'thong-ke')+`<h1>Lỗi nào bạn hay lặp lại?</h1><p>Chưa có số liệu. Xem lại một ván trong mục Xem lại ván, trang sẽ phân loại từng lỗi và cộng dồn ở đây. Ván bạn đã xem lại trước khi có mục này thì cần bấm xem lại một lần nữa.</p><div class="hang"><a class="nut chinh" href="#${S.van.length?'xl-0':'xem-lai'}">${S.van.length?'Xem lại ván gần nhất':'Dán ván để xem lại'}</a></div>`);
 const thanhB=(ds,tong)=>`<div class="dem">${ds.map(([t,n])=>`<div><span>${t}</span><i style="width:${n/Math.max(1,ds[0][1],...ds.map(d=>d[1]))*100}%"></i><b>${n}</b></div>`).join('')}</div>`,g=T.nhat&&GIAI[T.nhat];
 manChu(tabs(TAB_C,'thong-ke')+`<h1>${T.nhat?`Hay gặp nhất: ${LOAI[T.nhat].toLowerCase()}`:'Chưa thấy lỗi nào đáng kể'}</h1><p>Tính từ ${T.van} ván đã xem lại, ${T.loi} lỗi.${T.van<5?' Còn ít ván nên mới chỉ là gợi ý, từ khoảng 5 ván trở lên thì đáng tin hơn.':''}</p>${g?`<div class="loi">${g[0]}</div><div class="hang"><a class="nut chinh" href="#${g[1]}">${g[2]}</a><a class="nut" href="#${g[3]}">${g[4]}</a></div>`:''}<div class="cot"><div><h2>Loại lỗi</h2>${thanhB(T.k)}</div><div><h2>Sai ở lúc nào</h2>${thanhB(T.p)}<p>${T.doan}</p></div><div><h2>Độ chính xác gần đây</h2><ul class="viec">${T.gan.map(v=>`<li><div class="muc"><b>${Math.round(v.tb)}%</b><small>Cầm ${v.ben==='w'?'Trắng':'Đen'}, ${new Date(v.t).toLocaleDateString('vi-VN')}</small><span class="st">${v.ds.length} lỗi</span></div></li>`).join('')}</ul></div></div>`)}

// ---------- Đánh tiếp thế cờ ----------
const KIEU={mat:'Chiếu hết',thang:'Thắng',hoa:'Giữ hòa',giu:'Giữ thế'},fenThe=t=>{if(t.fen)return t.fen;const c=new Chess();tach(KHAI_CUOC.find(k=>k.id===t.dong).line).forEach(d=>c.move(d.san));return c.fen()},benThe=t=>t.dong?(KHAI_CUOC.find(k=>k.id===t.dong).phe==='t'?'w':'b'):t.fen.split(' ')[1];
function trangTheCo(){const G=[...new Set(THE_CO.map(t=>t.nhom))];manChu(tabs(TAB_BT,'the-co')+`<h1>Đánh tiếp thế cờ với máy</h1><p>Máy chống trả ở sức mạnh cao nhất. Thắng được nó ở đây nghĩa là bạn thật sự biết cách.</p><div class="cot">${G.map(g=>`<div><h2>${g}</h2><ul class="viec">${THE_CO.filter(t=>t.nhom===g).map(t=>`<li><a href="#tc-${t.id}"><b>${t.ten}</b><small>${KIEU[t.kieu]}${t.n?` trong ${t.n} nước`:''}. ${['','Dễ','Vừa','Khó'][t.muc]}</small><span class="st xong">${S.tc[t.id]?'Đã làm được':''}</span></a></li>`).join('')}</ul></div>`).join('')}</div>`)}
function trangThe(id){const t=THE_CO.find(t=>t.id===id);if(!t)return trangTheCo();const ph=++phien,ben=benThe(t),xoay=ben==='b';let c=new Chess(fenThe(t)),n=0,goc=null,xong=false;phimNuoc=null;danhGia(null);duoi.textContent='';tren.textContent=`Bạn cầm ${ben==='w'?'Trắng':'Đen'}`;
 manBan(`<p><a href="#the-co">Tất cả thế cờ</a></p><h1>${t.ten}</h1><p><b>${KIEU[t.kieu]}${t.n?` trong ${t.n} nước`:''}.</b> ${hinh(t.goi)}</p><div id="loi" class="loi">Đang gọi máy cờ…</div><div class="hang"><button id="undo">Đi lại</button><button id="hint">Gợi ý</button><button id="lai">Làm lại từ đầu</button></div>`);
 const ket=(ok,s)=>{xong=true;ban.mo=null;if(ok){S.tc[id]=Date.now();dem('tc');luu()}loi(ok?'dung':'sai',s)};
 const cuoi=()=>c.history({verbose:true}).at(-1);
 // chênh lệch quân; thắng chắc nghĩa là máy thấy thắng và bạn đã hơn ít nhất một Xe
 const hon=()=>c.board().flat().reduce((s,p)=>s+(p?(p.color===ben?1:-1)*{p:1,n:3,b:3,r:5,q:9,k:0}[p.type]:0),0);
 // trả true nếu ván đã ngã ngũ
 const soat=cp=>{const minh=c.turn()===ben;if(c.isCheckmate())return ket(!minh,minh?'Bạn bị chiếu hết.':'Chiếu hết. Làm được rồi.'),true;if(c.isDraw())return ket(t.kieu==='hoa',t.kieu==='hoa'?'Hòa. Giữ được rồi.':c.isStalemate()?'Hết nước đi nên hòa. Lần sau nhớ chừa cho Vua họ một ô.':'Hòa, chưa đạt mục tiêu.'),true;if(cp==null)return false;
  if(t.kieu==='thang'&&cp>=1000&&hon()>=5)return ket(true,'Bạn hơn hẳn quân và thế đã thắng chắc. Làm được rồi.'),true;if((t.kieu==='thang'||t.kieu==='mat')&&cp<60&&n>1)return ket(false,'Thế thắng đã tuột mất. Bấm "Đi lại" để sửa hoặc làm lại từ đầu.'),true;
  if(t.kieu==='hoa'&&cp<-350)return ket(false,'Thế này không giữ hòa được nữa. Bấm "Đi lại" để thử hướng khác.'),true;if(t.kieu==='hoa'&&n>=20)return ket(true,'20 nước mà vẫn hòa. Giữ được rồi.'),true;
  if(t.kieu==='giu'){if(cp<goc-150)return ket(false,'Thế đã xấu đi rõ rệt. Bấm "Đi lại" để tìm nước vừa sai.'),true;if(n>=t.n)return ket(true,`${t.n} nước mà thế vẫn vững. Làm được rồi.`),true}return false};
 const tiep=async()=>{if(soat())return;if(c.turn()!==ben){loi('','Máy đang nghĩ…');const r=await tinh(c.fen(),{sau:14,ms:700});if(ph!==phien||c.turn()===ben)return;const cp=-(r.dong[0]?.cp??0);if(goc==null)goc=cp;if(soat(cp)){return}const m=uci(c,r.uci);datBan(c.fen(),{xoay,cuoi:m});if(soat())return}
  else if(goc==null){const r=await tinh(c.fen(),{sau:12,ms:600});if(ph!==phien)return;goc=r.dong[0]?.cp??0}
  datBan(c.fen(),{xoay,ben,cuoi:cuoi()});loi('',`Đến lượt bạn.${t.n?` Đã đi ${n} trên ${t.n} nước.`:''}`)};
 xuLy=m=>{n++;c.move(m.san);datBan(c.fen(),{xoay,cuoi:m});tiep()};
 $('undo').onclick=()=>{if(!n||(!xong&&c.turn()!==ben))return;xong=false;if(c.turn()===ben&&c.history().length>1)c.undo();c.undo();if(c.turn()!==ben&&c.history().length)c.undo();n--;datBan(c.fen(),{xoay,ben,cuoi:cuoi()});loi('','Đã lùi lại một nước.')};
 $('hint').onclick=async()=>{if(xong||c.turn()!==ben)return;const f=c.fen(),r=await tinh(f,{sau:16,ms:1200});if(ph===phien&&c.fen()===f&&r.uci){const m=uci(new Chess(f),r.uci);ban.muiTen([[m.from,m.to]]);loi('',`Máy gợi ý ${hinh(m.san)}.`)}};$('lai').onclick=()=>trangThe(id);
 datBan(c.fen(),{xoay});tiep()}

// ---------- Đấu máy ----------
const TAB_C=[['choi','Đấu máy'],['xem-lai','Xem lại ván'],['thong-ke','Lỗi lặp lại']],CAP=[600,800,1000,1200,1400,1600,1800,2000,2200,2500,3000];
// các nước của đối thủ có trong bộ khai cuộc, để máy đi đúng những gì bạn đang học
const SACH=(()=>{const o={w:{},b:{}};for(const k of KHAI_CUOC){const me=k.phe==='t'?'w':'b',c=new Chess();for(const d of tach(k.line)){const f=c.fen().split(' ').slice(0,4).join(' ');((o[me][f]??={sl:{}}).sl[d.san]??=0);o[me][f].sl[d.san]+=k.uu===1?3:1;c.move(d.san)}}return o})();
const sach=(ben,fen)=>SACH[ben][fen.split(' ').slice(0,4).join(' ')]?.sl;
let vanDo=null;try{vanDo=JSON.parse(localStorage.getItem('co-vua-van')||'null')}catch{}
const giuVan=v=>{vanDo=v;try{v?localStorage.setItem('co-vua-van',JSON.stringify(v)):localStorage.removeItem('co-vua-van')}catch{}};
function trangChoi(dong){phien++;xuLy=null;phimNuoc=null;danhGia(null);if(dong){const k=KHAI_CUOC.find(k=>k.id===dong);if(k)return van({elo:capGoi(),ben:k.phe==='t'?'w':'b',nuoc:tach(k.line).map(d=>d.san),sach:true})}
 if(vanDo)return van(vanDo);datBan(new Chess().fen());tren.textContent=duoi.textContent='';
 manBan(tabs(TAB_C,'choi')+`<h1>Đấu máy</h1><p>Chọn sức mạnh hơn bạn một chút: khoảng ba ván thua thì một ván thắng là vừa.</p><div class="hang"><label>Sức máy (ước lượng)<select id="elo">${CAP.map(e=>`<option value="${e}">${e===3000?'Mạnh nhất':e}</option>`).join('')}</select></label><label>Bạn cầm<select id="mau"><option value="w">Trắng (luyện London)</option><option value="b">Đen (luyện Caro-Kann, Slav)</option><option value="r">Ngẫu nhiên</option></select></label><label>Đồng hồ của bạn<select id="gio"><option value="">Không tính giờ</option><option value="5+3">5 phút, cộng 3 giây</option><option value="10+5">10 phút, cộng 5 giây</option><option value="15+10">15 phút, cộng 10 giây</option></select></label></div><label style="display:flex;align-items:center;gap:10px;font-size:16px;color:inherit;min-height:44px"><input type="checkbox" id="sach" checked style="width:20px;height:20px"> Máy đi vào các khai cuộc mình đang học</label><div class="hang"><button class="chinh" id="bat">Bắt đầu ván</button></div>${S.van.length?`<h2>Ván gần đây</h2><ul class="viec">${S.van.slice(0,8).map((v,i)=>`<li><a href="#xl-${i}"><b>${esc(v.kq)}</b><small>Cầm ${v.ben==='w'?'Trắng':'Đen'}, máy ${esc(v.elo)}, ${Math.ceil(v.n/2)} nước, ${new Date(v.t).toLocaleDateString('vi-VN')}</small><span class="st">${v.xem?'Đã xem lại':'Xem lại'}</span></a></li>`).join('')}</ul>`:''}`);
 $('elo').value=capGoi();$('gio').value=S.gio||'';$('bat').onclick=()=>{const m=$('mau').value;van({elo:+$('elo').value,ben:m==='r'?tron(['w','b']):m,nuoc:[],sach:$('sach').checked,...gio()})};const gio=()=>{const g=$('gio').value;if((S.gio||'')!==g){S.gio=g;luu()}const[p,c]=g.split('+');return g?{con:p*6e4,cong:c*1e3}:{}}}
const capGoi=()=>S.capMay||CAP.reduce((a,b)=>Math.abs(b-(S.bt.r-200))<Math.abs(a-(S.bt.r-200))?b:a);
function van(v){scrollTo(0,0);const ph=++phien,xoay=v.ben==='b';let c=new Chess(),xong=false,ra=0;v.nuoc.forEach(s=>c.move(s));if(S.capMay!==v.elo){S.capMay=v.elo;luu()}danhGia(null);tren.textContent=`Máy ${v.elo===3000?'mạnh nhất':v.elo}`;const dau=()=>duoi.innerHTML=`Bạn cầm ${xoay?'Đen':'Trắng'}${v.con!=null?` <b class="gio ${v.con<3e4?'gap':''}">${phut(v.con)}</b>`:''}`;dau();clearInterval(nhip);let moc=0;
 if(v.con!=null)nhip=setInterval(()=>{if(ph!==phien)return clearInterval(nhip);if(xong||!moc||document.hidden){moc&&=Date.now();return}const g=Date.now();v.con=Math.max(0,v.con-(g-moc));moc=g;dau();if(!v.con){clearInterval(nhip);ket('Thua','Hết giờ.')}},200);
 manBan(tabs(TAB_C,'choi')+`<h1>Ván đang chơi</h1><div id="loi" class="loi">Đang gọi máy cờ…</div><div id="nuoc" class="nuoc"></div><div class="hang" id="nc"><button data-a="undo">Đi lại</button><button data-a="hint">Gợi ý</button><button data-a="thua">Xin thua</button></div><p>Trước mỗi nước: họ vừa dọa gì, mình có chiếu, ăn hay dọa gì, và họ sẽ đáp lại thế nào?</p>`);
 const cuoi=()=>c.history({verbose:true}).at(-1),ghi=()=>{v.nuoc=c.history();if(!xong)giuVan(v);const N=$('nuoc');N.innerHTML=v.nuoc.map((s,i)=>`${i%2?'':`<span>${i/2+1}.</span>`}<button tabindex="-1">${hinh(s)}</button>`).join('');N.scrollTop=1e6};
 const ket=(kq,vi='')=>{xong=true;moc=0;ban.mo=null;giuVan(null);if(c.history().length>7){S.van.unshift({t:Date.now(),kq,ben:v.ben,elo:v.elo,n:c.history().length,pgn:c.history().join(' ')});S.van.length=Math.min(20,S.van.length);dem('van');luu()}loi(kq==='Thắng'?'dung':kq==='Thua'?'sai':'',`${vi?vi+' ':''}${kq}. ${kq==='Thua'?'Ván thua dạy nhiều nhất, xem lại ngay nhé.':'Xem lại để biết chỗ nào còn hay hơn.'}`);$('nc').innerHTML=`<a class="nut chinh" href="#xl-0">Xem lại ván này</a><button id="moi">Ván mới</button>`;$('moi').onclick=()=>trangChoi()};
 const soat=()=>{if(c.isCheckmate())ket(c.turn()===v.ben?'Thua':'Thắng');else if(c.isDraw())ket('Hòa');else return false;return true};
 const tiep=async()=>{ghi();if(soat())return;if(c.turn()!==v.ben){loi('','Máy đang nghĩ…');const f=c.fen();let m,b=v.sach&&sach(v.ben,f);if(b){const k=Object.entries(b);let x=Math.random()*k.reduce((a,e)=>a+e[1],0);m=k.find(e=>(x-=e[1])<=0)?.[0]||k[0][0];await cho(450);if(ph!==phien||xong)return;m=c.move(m)}else{const[u]=await Promise.all([nuocMay(f,v.elo),cho(500)]);if(ph!==phien||xong||c.fen()!==f)return;m=uci(c,u)}ghi();if(soat()){datBan(c.fen(),{xoay,cuoi:m});return}}
  datBan(c.fen(),{xoay,ben:v.ben,cuoi:cuoi()});moc=Date.now();loi('',(ra?`${ra} `:'')+'Đến lượt bạn.'+(duPhong?' Trình duyệt này không chạy được Stockfish nên đang dùng máy dự phòng, yếu hơn mức bạn chọn.':''));ra=0};
 xuLy=m=>{if(xong)return;if(v.con!=null&&moc){v.con+=v.cong-(Date.now()-moc);moc=0;dau()}const b=v.sach&&sach(v.ben,c.fen());if(b&&!(m.san in b))ra=`${hinh(m.san)} lệch khỏi bộ khai cuộc, trong bộ là ${hinh(Object.keys(b)[0])}.`;c.move(m.san);datBan(c.fen(),{xoay,cuoi:m});tiep()};
 $('nc').onclick=async e=>{const a=e.target.dataset?.a;if(!a||xong)return;if(a==='thua'){if(e.target.dataset.chac)ket('Thua');else{e.target.dataset.chac=1;e.target.textContent='Bấm lần nữa để xin thua'}}
  if(c.turn()!==v.ben)return;if(a==='undo'&&c.history().length>1){c.undo();c.undo();ghi();datBan(c.fen(),{xoay,ben:v.ben,cuoi:cuoi()});loi('','Đã lùi lại một nước.')}
  if(a==='hint'){const f=c.fen(),b=v.sach&&sach(v.ben,f);if(b){const m=new Chess(f).move(Object.keys(b)[0]);ban.muiTen([[m.from,m.to]]);return loi('',`Trong bộ khai cuộc là ${hinh(m.san)}.`)}const r=await tinh(f,{sau:14,ms:1000});if(ph===phien&&c.fen()===f&&r.uci){const m=uci(new Chess(f),r.uci);ban.muiTen([[m.from,m.to]]);loi('',`Máy gợi ý ${hinh(m.san)}.${duPhong?' (máy dự phòng)':''}`)}}};
 datBan(c.fen(),{xoay,cuoi:cuoi()});khoiDong();tiep()}

// ---------- Xem lại ván ----------
function trangXemLai(i){phien++;xuLy=null;phimNuoc=null;danhGia(null);tren.textContent=duoi.textContent='';const v=i!=null?S.van[i]:null;if(v){const c=new Chess();for(const s of v.pgn.split(' '))c.move(s);return phanTich(c,v.ben,v)}
 datBan(new Chess().fen());let nh='';try{nh=localStorage.getItem('co-vua-pgn')||''}catch{}
 manBan(tabs(TAB_C,'xem-lai')+`<h1>Xem lại ván của bạn</h1><p>Dán ván (PGN) từ Lichess hoặc Chess.com. Ở Lichess: mở ván, mục FEN và PGN dưới bàn cờ. Ở Chess.com: nút Chia sẻ, thẻ PGN.</p><label>Ván cờ<textarea id="pgn" spellcheck="false" placeholder="1. d4 d5 2. Bf4 Nf6 ..."></textarea></label><div class="hang"><label>Bạn cầm<select id="phe"><option value="w">Trắng</option><option value="b">Đen</option></select></label><button class="chinh" id="pt" style="align-self:end">Tìm lỗi</button></div><div id="loi" class="loi" hidden></div>${S.van.length?`<div class="hang"><a class="nut" href="#xl-0">Xem ván vừa đấu với máy</a></div>`:''}`);
 $('pgn').value=nh;$('pgn').oninput=e=>{try{localStorage.setItem('co-vua-pgn',e.target.value)}catch{}};
 $('pt').onclick=()=>{const c=new Chess();try{c.loadPgn($('pgn').value.trim());if(!c.history().length)throw 0}catch{return loi('sai','Chưa đọc được ván này. Hãy dán cả đoạn PGN, bắt đầu từ các dòng trong ngoặc vuông hoặc từ "1."')}if(c.getHeaders?.().FEN)return loi('sai','Ván này bắt đầu từ một thế đặc biệt, phần này chỉ đọc ván từ thế ban đầu.');phanTich(c,$('phe').value,null)}}
async function phanTich(goc,ben,v){const ph=++phien,H=goc.history({verbose:true}),xoay=ben==='b',c=new Chess(),F=[c.fen()];H.forEach(m=>{c.move(m.san);F.push(c.fen())});
 manBan(tabs(TAB_C,'xem-lai')+`<h1>Đang tìm lỗi</h1><p id="td">Máy đang xem nước 1 trên ${H.length}.</p><div class="vach"><i id="tb" style="width:0"></i></div><p>Trong lúc chờ, thử tự nhớ lại: bạn thấy mình sai ở nước nào?</p>`);datBan(F[0],{xoay});
 const E=[];for(let i=0;i<F.length;i++){const g=new Chess(F[i]);let e;if(g.isCheckmate())e={cp:-1e4};else if(g.isDraw())e={cp:0};else{const r=await tinh(F[i],{sau:13,ms:350});e={cp:r.dong[0]?.cp??0,uci:r.uci,pv:r.dong[0]?.pv||[]}}if(ph!==phien)return;e.w=(i%2?-1:1)*e.cp;E.push(e);if(i<F.length-1)datBan(F[i+1],{xoay,cuoi:H[i]});$('td').textContent=`Máy đang xem nước ${Math.min(i+1,H.length)} trên ${H.length}.`;$('tb').style.width=(i+1)/F.length*100+'%'}
 const L=H.map((m,i)=>{const s=m.color==='w'?1:-1,mat=thang(s*E[i].w)-thang(s*E[i+1].w);return{i,m,mat:m.lan===E[i].uci?0:mat}}),cua=L.filter(l=>l.m.color===ben&&l.mat>=8).sort((a,b)=>b.mat-a.mat),nang=cua.filter(l=>l.mat>=14).slice(0,5);
 let them=0;for(const l of nang){const k='v:'+F[l.i].split(' ').slice(0,4).join(' ');if(!S.sai[k]){S.sai[k]={fen:F[l.i],di:l.m.san,dap:E[l.i].uci,b:0,due:Date.now(),t:Date.now()};them++}}if(v)v.xem=1;dem('xl');
 // chỗ rời khỏi bộ khai cuộc
 let roi='';for(let i=0;i<H.length;i++){const b=sach(ben,F[i]);if(!b)break;if(!(H[i].san in b)){if(H[i].color===ben)roi=`Bạn rời bộ khai cuộc ở nước ${(i>>1)+1}: đi ${hinh(H[i].san)}, trong bộ là ${hinh(Object.keys(b)[0])}.`;break}}
 const cx=L.filter(l=>l.m.color===ben),tb=cx.length?cx.reduce((a,l)=>a+Math.max(0,Math.min(100,103.17*Math.exp(-.04354*Math.max(0,l.mat))-3.17)),0)/cx.length:0;const LV=ghiVan(H,F,E,cua,ben,tb);luu();const san=(i,u)=>uci(new Chess(F[i]),u).san,ten=l=>l.mat>=20?'Sai nặng':l.mat>=14?'Sai':'Chưa chính xác';
 manBan(tabs(TAB_C,'xem-lai')+`<h1>${cua.length?`${cua.length} chỗ đáng xem lại`:'Ván này bạn chơi rất chắc'}</h1><div class="hai"><div><span class="so">${Math.round(tb)}%</span><small>độ chính xác, theo cách tính của Lichess</small></div></div><svg class="do-thi" id="dt" role="img" aria-label="Biểu đồ thế trận, trên là Trắng hơn"></svg><div id="loi" class="loi">Chọn một lỗi bên dưới, hoặc bấm vào biểu đồ.</div><div class="hang"><button id="l">◀&#xFE0E; Lùi</button><button id="t">Tới ▶&#xFE0E;</button></div>${roi?`<p>${roi}</p>`:''}<ul class="viec">${[...cua].slice(0,8).sort((a,b)=>a.i-b.i).map(l=>`<li><a href="#" data-i="${l.i}"><b>${(l.i>>1)+1}${l.i%2?'...':'.'} ${hinh(l.m.san)}</b><small>${ten(l)}. ${LOAI[LV.find(x=>x.i===l.i).k]}. Nên đi ${hinh(san(l.i,E[l.i].uci))}</small><span class="st">Xem</span></a></li>`).join('')}</ul>${nang.length?`<div class="hang"><a class="nut chinh" href="#sai">Đi lại ${nang.length} lỗi nặng nhất</a></div><p>Các thế này đã vào phần Ôn lỗi của mình. <a href="#thong-ke">Xem lỗi nào hay lặp lại</a></p>`:''}`);
 let n=0;const toi=(k,loiO)=>{n=Math.max(0,Math.min(H.length,k));datBan(F[n],{xoay,cuoi:H[n-1]});danhGia(E[n].w);if(loiO&&E[n].uci){const b=uci(new Chess(F[n]),E[n].uci),m=H[n];ban.muiTen([[m.from,m.to,'do'],[b.from,b.to]]);const pv=new Chess(F[n]);const d=E[n].pv.slice(0,5).map(u=>{try{return uci(pv,u).san}catch{return''}}).filter(Boolean).join(' ');loi('',`Bạn đi ${hinh(m.san)} (đỏ). Máy chọn ${hinh(b.san)} (xanh), rồi: ${hinh(d)}.`)}else loi('',n?`Sau nước ${((n-1)>>1)+1}${n%2?'.':'...'} ${hinh(H[n-1].san)}. ${diemChu(E[n].w)}`:'Thế ban đầu.');veDT()};
 const diemChu=w=>w>9000||w<-9000?(w>0?'Trắng chiếu hết được.':'Đen chiếu hết được.'):Math.abs(w)<50?'Cân bằng.':`${w>0?'Trắng':'Đen'} hơn khoảng ${(Math.abs(w)/100).toFixed(1).replace('.',',')} tốt.`;
 const dt=$('dt');const veDT=()=>{const W=dt.clientWidth||400,h=110,x=i=>i/(E.length-1||1)*W,y=e=>h-thang(e.w)/100*h;dt.setAttribute('viewBox',`0 0 ${W} ${h}`);dt.innerHTML=`<rect width="${W}" height="${h}" fill="#3a2028"/><path d="M0 ${h}${E.map((e,i)=>`L${x(i)} ${y(e)}`).join('')}L${W} ${h}Z" fill="#efd9b0"/><path d="M0 ${h/2}H${W}" stroke="#a9683c" stroke-dasharray="4 4"/>${cua.map(l=>`<circle cx="${x(l.i+1)}" cy="${y(E[l.i+1])}" r="5" fill="#d03025" stroke="#fff"/>`).join('')}<path d="M${x(n)} 0V${h}" stroke="#2c6fbb" stroke-width="2"/>`};
 const quan=new ResizeObserver(veDT);quan.observe(dt);dt.onclick=e=>{const b=dt.getBoundingClientRect();toi(Math.round((e.clientX-b.left)/b.width*(E.length-1)))};
 $('l').onclick=()=>toi(n-1);$('t').onclick=()=>toi(n+1);phimNuoc=d=>toi(n+d);phai.querySelectorAll('[data-i]').forEach(a=>a.onclick=e=>{e.preventDefault();toi(+a.dataset.i,true);if(innerWidth<821)$('trai').scrollIntoView()});toi(0)}

// ---------- Điều hướng ----------
function mo(){$('ban').classList.remove('giau');const h=location.hash.slice(1)||'hom-nay',[,a,b]=h.match(/^(hoc|kc|pl|bt|tc|choi|xl)-(.+)$/)||[];phien++;clearInterval(nhip);xuLy=null;phimNuoc=null;danhGia(null);tren.classList.remove('doc');tren.textContent=duoi.textContent='';
 const nhom=a?{hoc:'hoc',kc:'khai-cuoc',pl:'khai-cuoc',bt:'bai-tap',tc:'bai-tap',choi:'choi',xl:'choi'}[a]:NHOM[h]||h;$('nav').innerHTML=MUC.map(([k,t])=>`<a href="#${k}" ${k===nhom?'aria-current="page"':''}>${t}</a>`).join('');
 if(a)({hoc:trangBaiHoc,kc:trangDong,pl:trangPhat,bt:trangBaiTap,tc:trangThe,choi:trangChoi,xl:i=>trangXemLai(+i)})[a](b);
 else({'hom-nay':trangHomNay,hoc:trangHoc,'khai-cuoc':trangKhaiCuoc,'bai-tap':()=>trangBaiTap(),'phat-loi':trangPhatLoi,nhanh:trangNhanh,'toa-do':trangToaDo,'thong-ke':trangThongKe,'the-co':trangTheCo,sai:trangSai,'vi-sao':()=>manChu(tabs(TAB_KC,'vi-sao')+hinh(viSao)),choi:()=>trangChoi(),'xem-lai':()=>trangXemLai()}[h]||trangHomNay)();
 scrollTo(0,0)}
addEventListener('hashchange',mo);
// bấm lại đúng mục đang mở thì mở lại từ đầu
addEventListener('click',e=>{const h=e.target.closest?.('a[href^="#"]')?.getAttribute('href');if(h&&h.length>1&&h===location.hash)mo()});
// tiến độ từ thiết bị khác về: chỉ vẽ lại các trang danh sách và số liệu, không đụng tới bài đang làm
khiDoi(()=>{capTrinh();const v=$('viec');if(v)v.innerHTML=viecNay();if(!trang.hidden&&location.hash!=='#vi-sao')mo()});
const nutAm=$('am');const veAm=()=>nutAm.textContent=`Âm thanh: ${amThanh()?'bật':'tắt'}`;nutAm.onclick=()=>{amThanh(!amThanh());veAm()};veAm();
mo();
