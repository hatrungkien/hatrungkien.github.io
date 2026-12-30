// Phần điều khiển trang: định tuyến theo dấu #, vẽ từng trang, lưu và đồng bộ dữ liệu của người học.
{
const m=document.getElementById('m'),e=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),$=i=>document.getElementById(i);
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const kd=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const B=i=>BAI.find(b=>b.id===i),chu=h=>h.replace(/<[^>]+>/g,' '),tron=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const NGAY=864e5,dauNgay=(n=0)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+n);return d.getTime()};
const ngayVN=t=>new Date(t).toLocaleDateString('vi-VN',{day:'numeric',month:'numeric',year:'numeric'});

// ---- Dữ liệu của người học. Giữ nguyên tên khóa khi sửa trang, nếu không người học mất tiến độ. ----
// tiendo: {b:{bài:{v:đã xong,t}},gan,tg}. ontap: {c:{thẻ:{n:nấc,h:hạn,t}},k:{chặng:{d:điểm cao nhất,t}},l:{ngày:{n:số việc,t}}}.
// ghichu: {g:{bài:{s:chữ,t}}}. luyenma: {m:{bài tập:{s:mã,x:đã qua,t}}}. t là lúc sửa, mục mới hơn thắng khi gộp hai máy.
const KHO={tiendo:{k:'hocai.tiendo',nhom:['b'],v:{b:{},gan:0,tg:0}},ontap:{k:'hocai.on',nhom:['c','k','l'],v:{c:{},k:{},l:{}}},ghichu:{k:'hocai.ghi',nhom:['g'],v:{g:{}}},luyenma:{k:'hocai.ma',nhom:['m'],v:{m:{}}}};
for(const x of Object.values(KHO)){x.v={...x.v,...LS.get(x.k,{})}}
const P=KHO.tiendo.v,O=KHO.ontap.v,N=KHO.ghichu.v,M=KHO.luyenma.v;
let G={},tim='',S={};// G: giá trị các thanh kéo, S: bài trắc nghiệm và lượt ôn đang dở
const bao=s=>$('db').textContent=s,OK='Tiến độ được đồng bộ giữa các máy bạn đăng nhập.',LOI='Chưa đồng bộ được, tiến độ đang lưu trên máy này.';
let dang=false;
const day=async()=>{if(dang)return;dang=true;try{let x;while(x=Object.values(KHO).find(x=>x.ref&&x.san&&x.can)){x.can=false;try{await x.ref.set(JSON.parse(JSON.stringify(x.v)));bao(OK)}catch{bao(LOI)}}}finally{dang=false}};
const luu=t=>{const x=KHO[t];LS.set(x.k,x.v);x.can=true;day()};
const gop=(x,moi)=>{let doi=false;for(const n of x.nhom)for(const[k,v]of Object.entries(moi?.[n]||{}))if(v&&(!x.v[n][k]||(+v.t||0)>(+x.v[n][k].t||0))){x.v[n][k]={...v,t:+v.t||0};doi=true}
if((moi?.tg||0)>(x.v.tg||0)){x.v.gan=+moi.gan||0;x.v.tg=moi.tg;doi=true}return doi};
const noi=async()=>{const db=await window.claude?.use?.('db'),u=await window.claude?.use?.('user');if(!db||!u)return;const id=await u.id();if(!id)return;
for(const[t,x]of Object.entries(KHO)){x.ref=db.doc('data/users/'+id+'/'+t);x.ref.onSnapshot(s=>{if(s.metadata?.fromCache)return;const o=s.exists?s.data():null,doi=gop(x,o),dau=!x.san;x.san=true;LS.set(x.k,x.v);bao(OK);
if(dau&&x.nhom.some(n=>JSON.stringify(x.v[n])!==JSON.stringify(o?.[n]||{}))){x.can=true}day();huy();
if(doi&&m.querySelector('.bac')&&!['tim','nhip'].includes(document.activeElement?.id))di(false)},()=>bao(LOI))}};

// ---- Tiến độ và lối đi ----
const xong=i=>!!P.b[i]?.v,dem=()=>BAI.filter(b=>xong(b.id)).length;
const NHANH=new Set([1,5,7,8,13,14,15,21,22,23,24,25,26,27,28,29]),duong=()=>LS.get('hocai.duong',0);
const trongDuong=b=>!duong()||NHANH.has(b.id);
const tiep=()=>(P.gan&&!xong(P.gan)?P.gan:0)||BAI.find(b=>trongDuong(b)&&!xong(b.id))?.id||BAI.find(b=>!xong(b.id))?.id||29;
const khoaNgay=(n=0)=>new Date(dauNgay(n)+432e5).toISOString().slice(0,10);
const ghiSo=()=>{const k=khoaNgay();O.l[k]={n:(O.l[k]?.n||0)+1,t:Date.now()};luu('ontap')};
const danhDau=(i,v)=>{P.b[i]={v,t:Date.now()};luu('tiendo');if(v)ghiSo();huy()};

// ---- Ôn tập giãn cách ----
const NAC=[1,3,7,16,35,90],MOI=12;// số ngày chờ sau mỗi lần nhớ được; số thẻ mới tối đa một lượt
const theBai=b=>b.q.map((q,i)=>({k:b.id+'-'+i,b:b.id,h:q[0],d:q[1]}));
const theTu=b=>TN.filter(t=>t[3]===b.id).map(t=>({k:'t-'+kd(t[0]).replace(/[^a-z0-9]+/g,'-'),b:b.id,h:`<b>${t[0]}</b> nghĩa là gì?`,d:(t[0]===t[1]?'':'<b>'+t[1]+'</b>. ')+t[2]}));
const bo=()=>BAI.filter(b=>xong(b.id)).flatMap(b=>[...theBai(b),...(LS.get('hocai.tu',0)?theTu(b):[])]);
const denHan=()=>bo().filter(c=>O.c[c.k]&&O.c[c.k].h<=Date.now()),moi=()=>bo().filter(c=>!O.c[c.k]);
const huy=()=>{const n=denHan().length;$('sl').textContent=n?n:'';$('sl').hidden=!n};
const lap=()=>{S.on={ds:tron([...denHan(),...tron(moi()).slice(0,MOI)]).map(c=>c.k),mo:false,q:{},xong:0}};
const cham=nho=>{const s=S.on,k=s.ds.shift(),c=O.c[k]||{n:0},quen=s.q[k];
if(nho){const n=quen?1:Math.min(NAC.length,c.n+1);O.c[k]={n,h:dauNgay(NAC[n-1]),t:Date.now()};s.xong++;ghiSo()}else{s.q[k]=1;O.c[k]={n:0,h:dauNgay(),t:Date.now()};s.ds.splice(Math.min(3,s.ds.length),0,k);luu('ontap')}
s.mo=false;huy();ontap();$('lat')?.focus()};
const ontap=()=>{const tat=bo(),mp=new Map(tat.map(c=>[c.k,c]));if(S.on)S.on.ds=S.on.ds.filter(k=>mp.has(k));const s=S.on,c=s&&mp.get(s.ds[0]);
const dh=denHan().length,mm=moi().length,ke=Object.entries(O.c).filter(([k])=>mp.has(k)).map(x=>x[1].h).filter(h=>h>Date.now()).sort((a,b)=>a-b)[0];
const nac=[0,...NAC].map((_,i)=>tat.filter(c=>O.c[c.k]?.n===i).length);
m.innerHTML=`<div class="w tr hep"><h1>Ôn tập</h1>${c?`<p>Còn ${s.ds.length} thẻ trong lượt này.</p><div class="the"><small>Bài ${c.b}: ${B(c.b).t}</small><p class="th-h">${c.h}</p>${s.mo?`<div class="th-d">${c.d}</div><div class="cu"><button class="nut p" id="quen">Quên, hỏi lại</button><button class="nut" id="nho2">Nhớ được</button></div>`:`<p class="nhat">Nói câu trả lời ra thành lời trước khi lật.</p><button class="nut" id="lat">Lật thẻ</button>`}</div><p class="nhat">Dùng bàn phím: phím cách để lật, 1 là quên, 2 là nhớ được. <a href="#bai-${c.b}">Mở lại bài ${c.b}</a></p>`
:!tat.length?`<p>Thẻ ôn lấy từ câu hỏi tự kiểm tra của những bài bạn đã đánh dấu xong. Bạn chưa xong bài nào, nên chưa có thẻ.</p><a class="nut" href="#bai-${tiep()}">Học bài ${tiep()}</a>`
:`${s?`<p><b>Xong lượt này.</b> Bạn đã nhớ được ${s.xong} thẻ.</p>`:''}<div class="so"><div><b>${dh}</b>thẻ đến hạn</div><div><b>${mm}</b>thẻ mới</div><div><b>${tat.length}</b>thẻ tất cả</div></div>
<p style="margin-top:20px">${dh||mm?`<button class="nut" id="bd">Ôn ${dh+Math.min(MOI,mm)} thẻ</button>`:`Hôm nay không còn thẻ nào. Lượt kế tiếp vào ngày ${ngayVN(ke)}.`}</p>
<label class="chon"><input type="checkbox" id="tu"${LS.get('hocai.tu',0)?' checked':''}> Ôn cả thuật ngữ của các bài đã xong</label>
<h2 style="margin-top:36px">Thẻ đang ở nấc nào</h2><div class="dm">${nac.map((n,i)=>`<div class="th"><span>${i?NAC[i-1]+' ngày':'Vừa quên'}</span><i><b class="${i?'':'do'}" style="width:${n/Math.max(1,...nac)*100}%"></b></i><em>${n}</em></div>`).join('')}</div>
<p>Nhớ được một lần thì thẻ lên một nấc và chờ lâu hơn. Quên thì về đầu, và được hỏi lại ngay trong lượt cho tới khi nhớ. Cách này dựa trên nghiên cứu về <a href="https://link.springer.com/article/10.1186/s41235-017-0087-y" target="_blank" rel="noopener">tự gợi nhớ và học giãn cách</a>: tự nói ra câu trả lời, cách vài ngày một lần, giữ kiến thức lâu hơn đọc lại nhiều lần liền.</p>`}</div>`;
if($('lat'))$('lat').onclick=()=>{s.mo=true;ontap();$('nho2').focus()};if($('quen'))$('quen').onclick=()=>cham(0);if($('nho2'))$('nho2').onclick=()=>cham(1);
if($('bd'))$('bd').onclick=()=>{lap();ontap();$('lat')?.focus()};if($('tu'))$('tu').onchange=x=>{LS.set('hocai.tu',x.target.checked?1:0);huy();ontap()}};
addEventListener('keydown',x=>{if(location.hash!=='#on-tap'||x.ctrlKey||x.metaKey||x.altKey)return;if(x.key===' '&&$('lat')&&!x.target.closest('button,a,input')){x.preventDefault();$('lat').click()}else if(x.key==='1')$('quen')?.click();else if(x.key==='2')$('nho2')?.click()});

// ---- Trắc nghiệm cuối chặng ----
const kiemtra=n=>{const T=TQ[n],C=CHANG[n-1],s=(S.tn??={})[n]??={th:tron(T.map((_,i)=>i)),l:T.map(q=>tron(q.l.map((_,i)=>i))),c:{},nop:false};
const dung=T.filter((q,i)=>s.c[i]===0).length,dat=dung/T.length>=.8,con=BAI.filter(b=>b.c===n&&!xong(b.id)),cao=O.k[n]?.d;
m.innerHTML=`<div class="w tr hep"><h1>Kiểm tra chặng ${n}: ${C.t}</h1>${s.nop?`<p class="kq2" role="status">Bạn đúng <b>${dung} trên ${T.length}</b> câu. ${dat?'Bạn đã nắm chặng này.':'Xem lời giải bên dưới, rồi đọc lại bài được dẫn.'}</p>${dat&&con.length?`<button class="nut p" id="ca">Đánh dấu xong ${con.length} bài còn lại của chặng</button>`:''}`:`<p>${T.length} câu, chọn một đáp án. Đúng từ 80% trở lên là đạt. Nếu bạn đã biết phần này, hãy làm trước để quyết định có cần học hay không.${cao!=null?` Điểm cao nhất của bạn: ${cao} trên ${T.length}.`:''}</p>`}
<form id="tn">${s.th.map((i,k)=>{const q=T[i];return`<fieldset><legend>${k+1}. ${q.h}</legend>${s.l[i].map(j=>`<label class="${s.nop?(j===0?'dg':s.c[i]===j?'sg':''):''}"><input type="radio" name="c${i}" value="${j}"${s.c[i]===j?' checked':''}${s.nop?' disabled':''}><span>${q.l[j]}${s.nop&&j===0?' <em>(đúng)</em>':s.nop&&s.c[i]===j?' <em>(bạn chọn)</em>':''}</span></label>`).join('')}${s.nop?`<p class="gt">${q.g} <a href="#bai-${q.b}">Bài ${q.b}</a></p>`:''}</fieldset>`}).join('')}
<p id="thieu" role="alert"></p><button class="nut">${s.nop?'Làm lại, đảo thứ tự':'Nộp bài'}</button></form></div>`;
$('tn').onchange=x=>{s.c[+x.target.name.slice(1)]=+x.target.value;$('thieu').textContent=''};
$('tn').onsubmit=x=>{x.preventDefault();if(s.nop){delete S.tn[n]}else{const t=s.th.findIndex(i=>s.c[i]==null);if(t>=0){$('thieu').textContent='Còn câu '+(t+1)+' chưa trả lời.';m.querySelectorAll('fieldset')[t].scrollIntoView({block:'center'});return}s.nop=true;const d=T.filter((q,i)=>s.c[i]===0).length;if(!(O.k[n]?.d>=d)){O.k[n]={d,t:Date.now()}}ghiSo()}kiemtra(n);scrollTo(0,0)};
if($('ca'))$('ca').onclick=()=>{con.forEach(b=>P.b[b.id]={v:true,t:Date.now()});luu('tiendo');huy();kiemtra(n)}};

// ---- Luyện code: chạy Python ngay trong trình duyệt bằng Skulpt ----
let skulpt=null;
const tai=()=>skulpt??=['skulpt.min.js','skulpt-stdlib.js'].reduce((p,f)=>p.then(()=>new Promise((ok,hong)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/'+f;s.onload=ok;s.onerror=()=>hong(Error('tai'));document.head.append(s)})),Promise.resolve()).catch(x=>{skulpt=null;throw x});
const chay=async ma=>{await tai();let ra='';Sk.configure({output:t=>{if(ra.length<2e4)ra+=t},read:f=>{if(Sk.builtinFiles?.files[f]===undefined)throw Error('Không có thư viện '+f);return Sk.builtinFiles.files[f]},__future__:Sk.python3,execLimit:4000,inputfun:()=>'',inputfunTakesPrompt:true});
try{await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('bai',false,ma,true));return{ra}}catch(x){return{ra,loi:String(x)}}};
const DO=`
def _gan(a, b):
    if isinstance(b, (list, tuple)):
        return isinstance(a, (list, tuple)) and len(a) == len(b) and all([_gan(x, y) for x, y in zip(a, b)])
    if isinstance(b, bool) or isinstance(b, str) or b is None:
        return a == b
    if isinstance(b, dict):
        return a == b
    try:
        return abs(a - b) < 0.0005
    except Exception:
        return False
def _thu(i, f, b):
    try:
        a = f()
        print("@@" + str(i) + "|" + ("1" if _gan(a, b) else "0") + "|" + repr(a))
    except Exception as x:
        print("@@" + str(i) + "|0|" + "lỗi: " + type(x).__name__ + ", " + str(x))
`;
const chamMa=async(x,ma)=>{const r=await chay(ma+'\n'+DO+x.kt.map((t,i)=>`_thu(${i}, lambda: ${t[0]}, ${t[1]})`).join('\n')+'\n');const kq=x.kt.map(()=>null),in_=[];for(const d of r.ra.split('\n')){const g=d.match(/^@@(\d+)\|(\d)\|(.*)$/);g?kq[+g[1]]={dat:g[2]==='1',ra:g[3]}:in_.push(d)}return{kq,in_:in_.join('\n').trim(),loi:r.loi}};
const loiViet=(s,dong)=>{const n=s.match(/on line (\d+)/)?.[1],o=n&&+n<=dong?' ở dòng '+n:'';return /TimeLimit|exceeded run time/i.test(s)?'Mã chạy quá 4 giây. Có thể vòng lặp không dừng.':/^(SyntaxError|ParseError|IndentationError|TokenError)/.test(s)?'Python chưa đọc được mã'+o+'. Hãy xem dấu hai chấm, dấu ngoặc và khoảng thụt đầu dòng. ('+s+')':'Mã dừng vì lỗi'+o+': '+s};
const luyen=()=>{const d=LC.filter(x=>M.m[x.id]?.x).length;m.innerHTML=`<div class="w tr"><h1>Luyện code</h1><p>${LC.length} bài nhỏ, viết bằng Python thuần và chấm ngay trên trang. Không cần cài gì. Tự viết ra một thuật toán là cách chắc nhất để biết mình hiểu nó. Bạn đã qua ${d} bài.</p><ul class="ds">${LC.map((x,i)=>`<li><a href="#ma-${x.id}"><b>${i+1}</b><span>${x.t}<small>Bài ${x.b}: ${B(x.b).t}</small></span>${tick(M.m[x.id]?.x)}</a></li>`).join('')}</ul></div>`};
const mabai=id=>{const i=LC.findIndex(x=>x.id===id),x=LC[i];if(!x)return luyen();const cu=M.m[id]?.s,n=LC[i+1];
m.innerHTML=`<div class="w tr hep"><p class="nhat"><a href="#luyen-code">Luyện code</a>, bài ${i+1} trên ${LC.length}. Thuộc <a href="#bai-${x.b}">bài ${x.b}: ${B(x.b).t}</a></p><h1>${x.t}</h1><div>${x.de}</div>
<label for="ma"><b>Mã của bạn</b></label><textarea id="ma" class="ma0" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" rows="${Math.max(9,x.mau.split('\n').length+4)}">${e(cu??x.mau)}</textarea>
<p class="nhat">Phím Tab thụt vào 4 dấu cách. Bấm Esc rồi Tab để ra khỏi khung.</p>
<div class="cu dau"><button class="nut" id="cham">Chạy và chấm</button><button class="nut p" id="lai">Viết lại từ đầu</button></div><div id="kqm" role="status"></div>
<details class="lg"><summary>Gợi ý</summary><p>${x.goi}</p></details><details class="lg"><summary>Xem lời giải</summary><pre>${e(x.giai)}</pre></details>
<div class="cu">${n?`<a class="nut p" href="#ma-${n.id}">Bài tiếp: ${n.t}</a>`:'<a class="nut p" href="#luyen-code">Về danh sách</a>'}</div></div>`;
const o=$('ma');let thoat=false,hen;const ghi=(xg)=>{clearTimeout(hen);M.m[id]={s:o.value.slice(0,6000),x:xg||!!M.m[id]?.x,t:Date.now()};luu('luyenma')};
o.oninput=()=>{clearTimeout(hen);hen=setTimeout(ghi,1200)};
o.onkeydown=k=>{if(k.key==='Escape'){thoat=true;return}if(k.key==='Tab'&&!k.shiftKey&&!thoat){k.preventDefault();o.setRangeText('    ',o.selectionStart,o.selectionEnd,'end');o.oninput()}else if(k.key==='Enter'&&(k.ctrlKey||k.metaKey)){k.preventDefault();$('cham').click()}else if(k.key==='Enter'){const d=o.value.slice(0,o.selectionStart).split('\n').pop();const t=d.match(/^ */)[0]+(/:\s*$/.test(d)?'    ':'');k.preventDefault();o.setRangeText('\n'+t,o.selectionStart,o.selectionEnd,'end');o.oninput()}thoat=false};
$('lai').onclick=()=>{o.value=x.mau;ghi();o.focus();$('kqm').innerHTML=''};
$('cham').onclick=async()=>{const c=$('cham'),K=$('kqm');c.disabled=true;K.innerHTML='<p>Đang chạy…</p>';await new Promise(r=>setTimeout(r,30));
try{const r=await chamMa(x,o.value);if(!K.isConnected)return;const qua=!r.loi&&r.kq.every(k=>k?.dat);ghi(qua);if(qua)ghiSo();
K.innerHTML=`${qua?'<p class="kq2"><b>Qua hết.</b> Hãy so với lời giải để xem có cách viết gọn hơn không.</p>':r.loi?`<div class="nh"><b>Chưa chạy được</b><p>${e(loiViet(r.loi,o.value.split('\n').length))}</p></div>`:'<p><b>Chưa qua hết.</b> Xem dòng nào lệch với kết quả mong đợi.</p>'}${r.loi&&!r.kq.some(Boolean)?'':`<ul class="ng">${x.kt.map((t,j)=>`<li>${r.kq[j]?.dat?'<b class="ok">Đúng</b>':'<b class="ko">Lệch</b>'} <code>${e(t[0])}</code><small>Mong đợi ${e(t[1])}${r.kq[j]?`, nhận được ${e(r.kq[j].ra.slice(0,200))}`:''}</small></li>`).join('')}</ul>`}${r.in_?`<p><b>Mã của bạn in ra</b></p><pre>${e(r.in_.slice(0,3000))}</pre>`:''}`}
catch{K.innerHTML='<div class="nh"><b>Chưa tải được bộ chạy Python</b><p>Kiểm tra mạng rồi bấm lại. Mã của bạn vẫn được giữ.</p></div>'}c.disabled=false}};

// ---- Trang chủ ----
const tick=v=>v?'<svg width="22" height="22" viewBox="0 0 22 22" role="img" aria-label="Đã xong"><path d="M3 12l5 6L19 4" fill="none" stroke="var(--do)" stroke-width="3"/></svg>':'<span></span>';
const muc=b=>`<li${trongDuong(b)?'':' class="phu"'}><a href="#bai-${b.id}"><b>${b.id}</b><span>${b.t}<small>${b.p} phút đọc${/data-demo/.test(b.html)?', có hình tương tác':''}${trongDuong(b)?'':', có thể để sau'}</small></span>${tick(xong(b.id))}</a></li>`;
const loc=()=>{const q=kd(tim.trim());return q?BAI.filter(b=>kd(b.t+' '+b.hoi+' '+chu(b.html)+' '+TN.filter(t=>t[3]===b.id).map(t=>t[0]+' '+t[1]).join(' ')).includes(q)):null};
// Đoạn trích quanh chỗ khớp; bỏ dấu giữ nguyên độ dài vì chữ được chuẩn hóa dạng dựng sẵn trước
const trich=b=>{const t=chu(b.html).normalize('NFC').replace(/\s+/g,' '),q=kd(tim.trim()),k=[...t].map(c=>kd(c)[0]??c).join(''),i=k.indexOf(q);if(i<0)return'';const a=Math.max(0,i-50);return(a?'…':'')+e(t.slice(a,i))+'<mark>'+e(t.slice(i,i+q.length))+'</mark>'+e(t.slice(i+q.length,i+q.length+70))+'…'};
const dsBai=()=>{const k=loc();return k?`<section class="ch"><h2>${k.length?k.length+' bài có “'+e(tim.trim())+'”':'Không có bài nào chứa “'+e(tim.trim())+'”'}</h2><ul class="ds">${k.map(b=>muc(b).replace('</small></span>',`</small><small class="tri">${trich(b)}</small></span>`)).join('')}</ul></section>`:CHANG.map(c=>{const d=O.k[c.n]?.d,T=TQ[c.n];return`<section class="ch" id="chang-${c.n}"><h2>Chặng ${c.n}: ${c.t}</h2><p>${c.m}</p><ul class="ds">${BAI.filter(b=>b.c===c.n).map(muc).join('')}</ul><p style="margin:14px 0 0"><a href="#kiem-tra-${c.n}">Kiểm tra chặng ${c.n}</a>${d!=null?`, điểm cao nhất ${d} trên ${T.length}`:`, ${T.length} câu trắc nghiệm`}</p></section>`}).join('')};
const nhip=()=>{const p=LS.get('hocai.nhip',30),con=BAI.filter(b=>trongDuong(b)&&!xong(b.id)).reduce((a,b)=>a+b.p*2.5,0),n=Math.ceil(con/p);return con?`Còn khoảng ${Math.round(con/60)} giờ học, tính cả làm bài. Học đều mỗi ngày thì xong khoảng ngày ${ngayVN(dauNgay(n))}.`:'Bạn đã xong mọi bài trên lối này.'};
const lich=()=>{const d=[...Array(28)].map((_,i)=>[khoaNgay(i-27),O.l[khoaNgay(i-27)]?.n||0]),n=d.filter(x=>x[1]).length;return n?`<div class="lich"><b>28 ngày qua</b><div role="img" aria-label="Có học ${n} trên 28 ngày">${d.map(([k,v])=>`<i class="${v>9?'n3':v>3?'n2':v?'n1':''}" title="${k.split('-').reverse().join('/')}: ${v} việc"></i>`).join('')}</div><span>Có học ${n} ngày.</span></div>`:''};
const nha=()=>{const t=tiep(),d=dem(),dh=denHan().length;m.innerHTML=`<header class="oly"><div class="w mo"><div><h1>Vở tự học AI</h1><p>${BAI.length-1} bài và một dự án cuối, từ phép cộng vectơ đến agent chạy thật. Mỗi bài giải thích bản chất trước, công thức sau, rồi dẫn tới bài giảng gốc của Stanford, MIT, Berkeley.</p><div class="cu dau"><a class="nut" href="#bai-${t}">${d||P.gan?'Học tiếp bài '+t:'Bắt đầu từ bài 1'}</a>${dh?`<a class="nut p" href="#on-tap">Ôn ${dh} thẻ đến hạn</a>`:''}</div><p style="margin:14px 0 0">Đã xong ${d} trên ${BAI.length} phần.</p></div>
<div class="bac" role="group" aria-label="Sáu chặng, từ dễ đến khó">${CHANG.map(c=>`<div><div class="o">${BAI.filter(b=>b.c===c.n).map(b=>`<i class="${xong(b.id)?'x':b.id===t?'n':''}"></i>`).join('')}</div><a href="#chang-${c.n}" data-ch="${c.n}" style="height:${64+c.n*30}px">${c.t}</a></div>`).join('')}</div></div></header>
<div class="w"><div class="ke"><div><label for="duong"><b>Lối đi</b></label><select id="duong"><option value="0">Học đủ, hiểu từ gốc</option><option value="1"${duong()?' selected':''}>Đi nhanh tới agent (${NHANH.size} phần)</option></select></div><div><label for="nhip"><b>Mỗi ngày học</b></label><select id="nhip">${[15,30,45,60,90].map(x=>`<option value="${x}"${x===LS.get('hocai.nhip',30)?' selected':''}>${x} phút</option>`).join('')}</select></div><p id="nh">${nhip()}</p></div>${lich()}
<p style="margin:24px 0 0"><label for="tim"><b>Tìm trong bài học</b></label><br><input id="tim" type="search" placeholder="ví dụ: attention, học vẹt, KV cache" value="${e(tim)}"></p><div id="ds">${dsBai()}</div></div>`;
const o=$('tim');o.oninput=()=>{tim=o.value;$('ds').innerHTML=dsBai()};
$('duong').onchange=x=>{LS.set('hocai.duong',+x.target.value);nha();$('duong').focus()};$('nhip').onchange=x=>{LS.set('hocai.nhip',+x.target.value);$('nh').textContent=nhip()}};

// ---- Bài học ----
const nguon=s=>`<li><a href="${e(s[2])}" target="_blank" rel="noopener">${s[1]}</a><small>${s[0]}, ${s[3]}${s[4]?', đã đối chiếu nội dung':''}</small></li>`;
const demo=(h,id)=>{const D=DEMO[id],v=G[id]??=Object.fromEntries(D.o.map(o=>[o[0],Array.isArray(o[2])?o[3]:o[5]]));
h.className='dm';h.innerHTML=`<b>${D.ten}</b>`+D.o.map(o=>`<label for="d-${id}-${o[0]}"><span>${o[1]}</span>${Array.isArray(o[2])?`<select id="d-${id}-${o[0]}">${o[2].map((x,i)=>`<option value="${i}"${i===+v[o[0]]?' selected':''}>${x}</option>`).join('')}</select>`:`<output></output><input type="range" id="d-${id}-${o[0]}" min="${o[2]}" max="${o[3]}" step="${o[4]}" value="${v[o[0]]}">`}</label>`).join('')+'<div class="kq"></div>';
const ve=()=>{h.querySelector('.kq').innerHTML=D.ve(v);h.querySelectorAll('input').forEach(i=>i.previousElementSibling.textContent=(+i.value).toLocaleString('vi-VN'))};
h.oninput=x=>{v[x.target.id.split('-')[2]]=+x.target.value;ve()};ve()};
const bai=i=>{const b=B(i),d=DC[i],n=B(i+1),tr=B(i-1),tn=TN.filter(t=>t[3]===i),lc=LC.filter(x=>x.b===i),lb=Object.entries(LAB).filter(x=>x[1].bai===i),cuoi=!BAI.some(x=>x.c===b.c&&x.id>i);if(P.gan!==i){P.gan=i;P.tg=Date.now();luu('tiendo')}
m.innerHTML=`<article class="w"><div class="tt"><span>Chặng ${b.c}: ${CHANG[b.c-1].t}</span><span>${b.p} phút đọc</span><span><button id="nho" aria-label="Chữ nhỏ hơn">A−</button> <button id="to" aria-label="Chữ to hơn">A+</button></span></div><h1>${b.id}. ${b.t}</h1><p class="hoi">${b.hoi}</p>
<div class="mt"><h3>Học xong bạn làm được</h3><ul>${d[1].map(x=>`<li>${x}</li>`).join('')}</ul>${d[0].length?`<p>Nên học trước: ${d[0].map(x=>`<a href="#bai-${x}">bài ${x}</a>`).join(', ')}</p>`:''}</div>
<details class="lg" id="ml"><summary>Mục lục của bài</summary><ul class="ml"></ul></details>
<div id="nd">${b.html}</div><div class="nh"><b>Dễ hiểu nhầm</b><p>${b.nham}</p></div>
<h3>Tự kiểm tra</h3><p>Trả lời trong đầu trước khi bấm mở. Khi đánh dấu xong bài, các câu này sẽ vào phần <a href="#on-tap">Ôn tập</a>.</p>${b.q.map(q=>`<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('')}
<h3>Làm thử</h3><p>${b.lam}</p>${b.giai?`<details class="lg"><summary>Xem lời giải gợi ý</summary><div class="gi">${b.giai}</div></details>`:''}
${lc.length?`<h3>Luyện code</h3><ul class="ng">${lc.map(x=>`<li><a href="#ma-${x.id}">${x.t}</a>${M.m[x.id]?.x?', đã qua':''}</li>`).join('')}</ul>`:''}
${lb.length?`<h3>Phòng thí nghiệm</h3><ul class="ng">${lb.map(([k,x])=>`<li><a href="#lab-${k}">${x.ten}</a><small>${x.mo}</small></li>`).join('')}</ul>`:''}
${tn.length?`<h3>Thuật ngữ của bài</h3><ul class="ng">${tn.map(t=>`<li><b>${t[0]}</b>${t[0]===t[1]?'':', '+t[1]}<small>${t[2]}</small></li>`).join('')}</ul>`:''}
<h3>Bài giảng gốc</h3><ul class="ng">${b.src.map(nguon).join('')}</ul>
<h3><label for="ghi">Ghi chú của bạn</label></h3><textarea id="ghi" rows="4" maxlength="6000" placeholder="Viết lại ý chính bằng lời của bạn">${e(N.g[i]?.s||'')}</textarea><p class="nhat"><span id="gl">Chỉ mình bạn thấy, tự lưu khi gõ.</span> <a href="#ghi-chu">Xem mọi ghi chú</a></p>
<div class="cu"><button class="nut${xong(i)?' p':''}" id="xong">${xong(i)?'Đã xong, bấm để bỏ đánh dấu':'Đánh dấu đã xong'}</button>${cuoi?`<a class="nut p" href="#kiem-tra-${b.c}">Kiểm tra chặng ${b.c}</a>`:''}</div>
<div class="cu">${tr?`<a class="nut p" href="#bai-${i-1}">Bài ${i-1}</a>`:''}${n?`<a class="nut p" href="#bai-${i+1}">Bài ${i+1}: ${n.t.split(':')[0]}</a>`:'<a class="nut p" href="#lo-trinh">Về lộ trình</a>'}</div></article>`;
m.querySelectorAll('[data-demo]').forEach(h=>demo(h,h.dataset.demo));
$('ml').querySelector('ul').append(...[...$('nd').querySelectorAll('h3')].map(h=>{const l=document.createElement('li'),k=document.createElement('button');k.textContent=h.textContent;k.onclick=()=>h.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});l.append(k);return l}));
m.querySelectorAll('pre').forEach(p=>{const k=document.createElement('button');k.className='cp';k.textContent='Chép mã';k.onclick=()=>navigator.clipboard.writeText(p.textContent).then(()=>k.textContent='Đã chép',()=>k.textContent='Không chép được, hãy bôi đen để chép');p.after(k)});
$('xong').onclick=x=>{danhDau(i,!xong(i));x.target.className='nut'+(xong(i)?' p':'');x.target.textContent=xong(i)?'Đã xong, bấm để bỏ đánh dấu':'Đánh dấu đã xong'};
const g=$('ghi');let hen;const ghi=()=>{clearTimeout(hen);hen=0;N.g[i]={s:g.value,t:Date.now()};luu('ghichu');if($('gl'))$('gl').textContent='Đã lưu.'};g.oninput=()=>{clearTimeout(hen);hen=setTimeout(ghi,900)};g.onblur=()=>hen&&ghi();
const co=k=>{const v=Math.min(23,Math.max(15,LS.get('hocai.chu',17)+k));LS.set('hocai.chu',v);document.documentElement.style.setProperty('--fs',v+'px')};$('to').onclick=()=>co(1);$('nho').onclick=()=>co(-1)};
const ghichu=()=>{const d=BAI.filter(b=>N.g[b.id]?.s?.trim());m.innerHTML=`<div class="w tr hep"><h1>Ghi chú của bạn</h1>${d.length?d.map(b=>`<h2 style="margin-top:30px"><a href="#bai-${b.id}">${b.id}. ${b.t}</a></h2><p class="gc">${e(N.g[b.id].s)}</p>`).join(''):`<p>Chưa có ghi chú nào. Cuối mỗi bài có một ô để bạn viết lại ý chính bằng lời của mình.</p><a class="nut" href="#bai-${tiep()}">Mở bài ${tiep()}</a>`}</div>`};

// ---- Đề cương, thuật ngữ, nguồn ----
const muccon=b=>[...b.html.matchAll(/<h3>(.*?)<\/h3>/g)].map(x=>`<li>${x[1]}</li>`).join('');
const decuong=()=>m.innerHTML=`<div class="w tr"><h1>Đề cương chi tiết</h1><p>Mỗi bài có mục tiêu, đề mục con và những bài nên học trước. Không bài nào đòi hỏi kiến thức nằm ở bài phía sau.</p>${CHANG.map(c=>`<h2 style="margin-top:36px">Chặng ${c.n}: ${c.t}</h2><p>${c.m}</p>${BAI.filter(b=>b.c===c.n).map(b=>`<div class="dc"><div><h3><a href="#bai-${b.id}">${b.id}. ${b.t}</a></h3><small>${DC[b.id][0].length?'Học trước: bài '+DC[b.id][0].join(', '):'Không cần học trước'}</small></div><div><small>Mục tiêu</small><ul>${DC[b.id][1].map(x=>`<li>${x}</li>`).join('')}</ul></div><div><small>Đề mục</small><ul>${muccon(b)}</ul></div></div>`).join('')}`).join('')}</div>`;
const thuatngu=()=>{m.innerHTML=`<div class="w tr"><h1>Thuật ngữ Anh và Việt</h1><p>${TN.length} từ hay gặp khi đọc bài giảng gốc.</p><p><label for="tu2"><b>Lọc thuật ngữ</b></label><br><input id="tu2" type="search" placeholder="gõ tiếng Anh hoặc tiếng Việt"></p><ul class="ng" id="tnl"></ul></div>`;
const o=$('tu2');(o.oninput=()=>{const q=kd(o.value.trim()),k=TN.filter(t=>kd(t[0]+' '+t[1]+' '+t[2]).includes(q));$('tnl').innerHTML=k.map(t=>`<li><b>${t[0]}</b>${t[0]===t[1]?'':', '+t[1]}<br>${t[2]} <a href="#bai-${t[3]}">Bài ${t[3]}</a></li>`).join('')||'<li>Không có thuật ngữ nào khớp.</li>'})()};
const PHU=[['Stanford CS229, học máy','Bài 6 đến 9, 30 đến 32, 42','Phân tích nhân tố, ICA'],['Stanford CS231n, thị giác (2026)','Bài 7, 8, 10 đến 12, 14, 20, 34, 39, 44','Hiểu video'],['Stanford CS224N, ngôn ngữ (2026)','Bài 13 đến 18, 21, 33','Đa ngôn ngữ'],['Stanford CS336, LLM từ đầu (2026)','Bài 15 đến 19','Kernel GPU, chi tiết cài đặt song song'],['Stanford CME 295, Transformer và LLM (2026)','Bài 14 đến 19, 22 đến 24, 37','Không có mảng lớn nào'],['MIT 6.S191, học sâu (2025)','Bài 1, 10 đến 14, 18, 20','AI cho sinh học'],['MIT 6.5940, AI hiệu quả (2026)','Bài 19, 20, 36','Tìm kiến trúc tự động, vi điều khiển'],['Stanford CS224S, tiếng nói (2025)','Bài 35','Tổng hợp giọng nói, hội thoại bằng giọng'],['Stanford CS224R, học tăng cường sâu (2026)','Bài 18, 32, 39','Học ngoại tuyến, học nhiều việc'],['Stanford CS246 và CS124, dữ liệu lớn (2025, 2026)','Bài 22, 40, 41','Tìm tập phổ biến, luồng dữ liệu'],['Stanford CS329Z, agent (2026)','Bài 21 đến 28, 38','Agent chủ động'],['Berkeley LLM Agents và Agentic AI (2024, 2025)','Bài 24 đến 28','Khám phá khoa học']];
const nguontr=()=>{const n=BAI.flatMap(b=>b.src),d=new Map(n.map(s=>[s[2],s]));m.innerHTML=`<div class="w tr"><h1>Nguồn và rà soát</h1><p>Trang dẫn ${d.size} nguồn khác nhau. ${[...d.values()].filter(s=>s[4]).length} nguồn đã được mở và đối chiếu nội dung khi soạn, có ghi chú cạnh link. Hầu hết các nguồn còn lại là video hoặc trang khóa học, lấy từ lịch học chính thức; phần giải thích ở đó dựa trên kiến thức nền phổ biến, nên khi cần chắc chắn hãy mở bài gốc.</p>
<h2 style="margin-top:30px">Độ phủ so với khóa học gốc</h2><p>Cột cuối là phần cố ý để ngoài, để lộ trình không quá dài.</p><div class="scroll"><table><thead><tr><th>Khóa học</th><th>Có trong</th><th>Chưa có</th></tr></thead><tbody>${PHU.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<h2 style="margin-top:36px">Đã sửa gì khi rà soát</h2><ul><li>Thêm Python, vectơ, đạo hàm và xác suất ở đầu, vì các khóa gốc đều coi là đã biết.</li><li>Dạy học tăng cường trước khi nói về mô hình suy luận.</li><li>Tách đánh giá và an toàn thành hai bài riêng.</li><li>Thêm dự án cuối để buộc phải dùng lại kiến thức.</li><li>Ngày 28 tháng 12 năm 2026: thêm chặng 6 với 16 bài cho các mảng còn trống, lời giải cho mọi bài làm thử, và thay hai link ghi chú CS229 đã hỏng.</li></ul>
<h2 style="margin-top:36px">Link theo bài</h2>${BAI.map(b=>`<h3><a href="#bai-${b.id}">${b.id}. ${b.t}</a></h3><ul class="ng">${b.src.map(nguon).join('')}</ul>`).join('')}</div>`};

// ---- Tra cứu, bài báo, công thức, phòng thí nghiệm ----
const tracuu=()=>{const n=BAI.filter(b=>N.g[b.id]?.s?.trim()).length;m.innerHTML=`<div class="w tr"><h1>Tra cứu</h1><ul class="ds">${[['cong-thuc','Công thức',CT.length+' công thức kèm cách đọc thành lời, có chế độ che để tự nhớ'],['thuat-ngu','Thuật ngữ',TN.length+' từ Anh và Việt, lọc được'],['bai-bao','Bài báo nền tảng',BB.length+' bài gốc, nên đọc phần nào và mang theo câu hỏi gì'],['de-cuong','Đề cương','Mục tiêu và đề mục của từng bài'],['ghi-chu','Ghi chú của bạn',n?n+' bài có ghi chú':'Chưa có ghi chú'],['nguon','Nguồn và rà soát','Mọi link bài giảng và độ phủ so với khóa gốc']].map(x=>`<li><a href="#${x[0]}"><b></b><span>${x[1]}<small>${x[2]}</small></span><span></span></a></li>`).join('')}</ul></div>`};
const baibao=()=>{m.innerHTML=`<div class="w tr hep"><h1>Bài báo nền tảng</h1><p>${BB.length} bài gốc đứng sau các bài học ở đây, xếp theo năm. Chưa quen đọc bài báo thì xem <a href="#bai-45">bài 45</a> trước.</p><ul class="ng">${BB.map(x=>`<li><b>${x[0]}</b>. <a href="${e(x[2])}" target="_blank" rel="noopener">${x[1]}</a><br>${x[4]}<small>Đọc trước: ${x[5]}</small><small>Câu hỏi mang theo: ${x[6]}</small><small><a href="#bai-${x[3]}">Bài ${x[3]}: ${B(x[3]).t}</a></small></li>`).join('')}</ul></div>`};
const congthuc=()=>{const nh=[...new Set(CT.map(x=>x[0]))],ch=S.che;m.innerHTML=`<div class="w tr"><h1>Công thức</h1><p>${CT.length} công thức hay gặp, mỗi cái kèm một câu nói bằng lời thường.</p><label class="chon"><input type="checkbox" id="che"${ch?' checked':''}> Che công thức để tự nhớ lại, bấm vào từng ô để mở</label>${nh.map(g=>`<h2 style="margin-top:32px">${g}</h2><ul class="cong">${CT.filter(x=>x[0]===g).map(x=>`<li><a href="#bai-${x[4]}">${x[1]}</a><p>${x[3]}</p>${ch?`<button class="ct an">Bấm để xem</button><div class="ct" hidden>${e(x[2])}</div>`:`<div class="ct">${e(x[2])}</div>`}</li>`).join('')}</ul>`).join('')}</div>`;
$('che').onchange=x=>{S.che=x.target.checked;congthuc();$('che').focus()};m.querySelectorAll('.an').forEach(k=>k.onclick=()=>{k.nextElementSibling.hidden=false;k.remove()})};
let don=null;
const phonglab=()=>{m.innerHTML=`<div class="w tr"><h1>Phòng thí nghiệm</h1><p>Ba thứ để nghịch lâu hơn các hình trong bài. Mọi thứ chạy ngay trên máy bạn.</p><ul class="ds">${Object.entries(LAB).map(([k,x],i)=>`<li><a href="#lab-${k}"><b>${i+1}</b><span>${x.ten}<small>${x.mo}</small></span><span></span></a></li>`).join('')}</ul></div>`};
const lab=k=>{const x=LAB[k];m.innerHTML=`<div class="w tr"><p class="nhat"><a href="#phong-lab">Phòng thí nghiệm</a>. Đi cùng <a href="#bai-${x.bai}">bài ${x.bai}: ${B(x.bai).t}</a></p><h1>${x.ten}</h1><p>${x.mo}</p><div id="lab"></div></div>`;don=x.dung($('lab'))||null};

// ---- Định tuyến ----
const TRANG={'de-cuong':decuong,'thuat-ngu':thuatngu,'nguon':nguontr,'on-tap':ontap,'luyen-code':luyen,'ghi-chu':ghichu,'tra-cuu':tracuu,'bai-bao':baibao,'cong-thuc':congthuc,'phong-lab':phonglab};
const NHA_CUA={'de-cuong':'tra-cuu','thuat-ngu':'tra-cuu','nguon':'tra-cuu','ghi-chu':'tra-cuu','bai-bao':'tra-cuu','cong-thuc':'tra-cuu'};
const di=(cuon=true)=>{const h=location.hash.slice(1),i=+(h.match(/^bai-(\d+)$/)?.[1]||0),c=h.match(/^chang-([1-6])$/),k=+(h.match(/^kiem-tra-([1-6])$/)?.[1]||0),x=h.match(/^ma-([a-z0-9-]+)$/)?.[1],lb=h.match(/^lab-([a-z]+)$/)?.[1];don?.();don=null;
if(i&&B(i))bai(i);else if(k)kiemtra(k);else if(x)mabai(x);else if(lb&&Object.hasOwn(LAB,lb))lab(lb);else if(Object.hasOwn(TRANG,h))TRANG[h]();else{if(c)tim='';nha()}
const r=x?'luyen-code':lb?'phong-lab':Object.hasOwn(TRANG,h)?NHA_CUA[h]||h:'lo-trinh';document.querySelectorAll('nav a').forEach(a=>{a.hash==='#'+r?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
document.querySelector('nav [aria-current]')?.scrollIntoView({block:'nearest',inline:'nearest'});huy();
if(cuon){if(c)$(h).scrollIntoView();else scrollTo(0,0)}};
const start=d=>{if(d?.G){G=d.G;tim=d.tim||'';S=d.S||{}}document.documentElement.style.setProperty('--fs',LS.get('hocai.chu',17)+'px');di();addEventListener('hashchange',()=>di());m.addEventListener('click',x=>{const a=x.target.closest('[data-ch]');if(a&&a.hash===location.hash)$('chang-'+a.dataset.ch)?.scrollIntoView()});noi().catch(()=>{})};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({G,tim,S}));hot?.ready?hot.ready(start):start(hot?.data);
}
