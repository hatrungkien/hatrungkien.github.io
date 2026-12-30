// Giao diện sân tập. Trang chính gọi moTap(H, id); H là bộ hàm dùng chung do index.html đưa sang.
{
const $=i=>document.getElementById(i),kKey='hocgame.tap';
const doc=()=>{try{return JSON.parse(localStorage.getItem(kKey))||{}}catch{return {}}};
let H,M=doc(),bai=null,khung=null,ban=false,henLuu=0,henTre=0,kq={},db=null,sua=new Set;
const ghi=()=>{try{localStorage.setItem(kKey,JSON.stringify(M))}catch{}if(db){clearTimeout(henLuu);henLuu=setTimeout(()=>db.set(JSON.parse(JSON.stringify({ma:M}))).catch(()=>{}),1500)}};
self.noiKhoTap=d=>{db=d;let lan=0;d.onSnapshot(s=>{const c=s.exists?s.data():null;let moi=false;for(const id in c?.ma||{}){const x=c.ma[id];if(typeof x?.c==='string'&&(x.tg||0)>(M[id]?.tg||0)&&!sua.has(id)){M[id]={c:x.c,tg:x.tg};moi=true;if(bai?.id===id&&$('ma'))dat(x.c)}}
 if(moi)try{localStorage.setItem(kKey,JSON.stringify(M))}catch{}if(!lan++&&!s.metadata?.fromCache&&Object.keys(M).length&&!c)ghi()},()=>{})};

// Lỗi tiếng Anh của Godot -> lời giải thích. Câu gốc vẫn hiện bên dưới để quen dần.
const DICH=[
[/Expected indented block/,'Sau dấu hai chấm phải có ít nhất một dòng thụt vào bằng phím Tab.'],
[/Mixed use of tabs and spaces|Used (space|tab) character/,'Thụt dòng lẫn lộn Tab và dấu cách. Xóa khoảng trống đầu dòng rồi bấm Tab.'],
[/Unindent doesn't match|Unexpected "?(Indent|Dedent)/,'Dòng này thụt vào không khớp với các dòng quanh nó, hoặc dòng ngay trên thiếu dấu hai chấm.'],
[/Identifier "(.+?)" not declared/,'Chưa có biến hay hàm nào tên “$1”. Gõ sai chính tả, hoặc quên khai báo bằng var?'],
[/Function "(.+?)\(?\)?" not found/,'Không có hàm tên “$1”. Kiểm tra chính tả, kể cả chữ hoa chữ thường.'],
[/Expected ":"/,'Thiếu dấu hai chấm ở cuối dòng.'],
[/Expected closing "(.+?)"/,'Mở ngoặc mà chưa đóng, thiếu “$1”.'],
[/Expected end of statement/,'Có chữ thừa ở cuối câu lệnh, hoặc thiếu dấu giữa hai phần. Mỗi lệnh một dòng.'],
[/Expected (expression|.*name)/,'Câu lệnh còn thiếu một phần, ví dụ thiếu giá trị sau dấu bằng.'],
[/Unterminated string/,'Thiếu dấu ngoặc kép đóng chữ.'],
[/Not all code paths return a value/,'Hàm hứa trả về giá trị nhưng có đường đi không gặp return. Thêm return ở cuối.'],
[/Cannot (?:assign|return|pass).*type "?(\w+)"?.*(?:as|to|of type|is) "?(\w+)"?/,'Sai kiểu dữ liệu: đưa $1 vào chỗ cần $2.'],
[/There is already a (?:variable|function).*"(.+?)"|"(.+?)" (?:has|is) already/,'Tên này đã dùng rồi, đặt tên khác.'],
[/Assignment is not allowed inside an expression/,'So sánh thì dùng hai dấu bằng ==, gán thì dùng một.'],
[/(?:on|in) (?:a )?(?:base )?(?:object of type )?'?(?:Nil|null)/i,'Đang dùng một thứ chưa có giá trị (null).'],
[/Nonexistent function '(.+?)'/,'Vật này không có hàm “$1”.'],
[/Invalid (?:access|get index|set index|assignment).*'(.+?)'/,'Không có thuộc tính hay khóa tên “$1” ở đây.'],
[/Out of bounds/i,'Lấy phần tử nằm ngoài mảng. Mảng 3 phần tử chỉ có số 0, 1, 2.'],
[/Division by zero/i,'Chia cho 0.'],
[/Stack overflow/i,'Hàm tự gọi chính nó mãi không dừng.'],
[/Invalid operands/,'Hai vế khác kiểu nên không tính được, ví dụ cộng chữ với số. Dùng str() để đổi số thành chữ.'],
[/Too (few|many) arguments/,'Số giá trị đưa vào hàm không khớp với lúc khai báo.']];
const dich=t=>{for(const [r,v] of DICH){const x=t.match(r);if(x)return v.replace(/\$(\d)/g,(_,i)=>x[i]||'')}return ''};

const to=()=>{const s=$('ma').value;$('mau').innerHTML=H.to(s,1)+'\n';$('so').textContent=s.split('\n').map((_,i)=>i+1).join('\n')};
const dat=s=>{$('ma').value=s;to()};
const chen=(s,lui=0)=>{const t=$('ma');t.focus();if(!document.execCommand('insertText',false,s)){t.setRangeText(s,t.selectionStart,t.selectionEnd,'end');t.dispatchEvent(new Event('input',{bubbles:true}))}if(lui)t.selectionStart=t.selectionEnd=t.selectionStart-lui};
const toiDong=n=>{const t=$('ma'),L=t.value.split('\n');let a=0;for(let i=0;i<n-1;i++)a+=L[i].length+1;t.focus();t.setSelectionRange(a,a+(L[n-1]||'').length);$('soan').scrollTop=Math.max(0,(n-4)*22)};
const daDat=id=>H.da('tap',id),soDat=()=>TAP.filter(b=>daDat(b.id)).length;

function veKQ(){const e=$('kq');if(!e)return;let h='';
 if(kq.tai)h='<p class="nho">Đang tải Godot, chạy ngay khi xong. Lần sau sẽ nhanh.</p>';
 if(kq.hong)h='<p class="sai">Trình duyệt này chưa chạy được Godot. Bạn vẫn đọc bài và chép code sang Godot trên máy tính được.</p>';
 if(kq.sap)h=`<p class="sai">${kq.sap==='sau'?'Hàm tự gọi chính nó mãi không dừng, nên Godot phải dừng. Kiểm tra điều kiện dừng của hàm.':'Đoạn code này làm Godot dừng đột ngột. Thử bỏ bớt phần vừa thêm.'}</p>`;
 for(const l of kq.loi||[]){const d=dich(l.t);h+=`<div class="sai">${l.d>0?`<button type="button" data-dong="${+l.d}">Dòng ${+l.d}</button> `:''}${H.E(d||l.t)}${d?`<small>${H.E(l.t)}</small>`:''}</div>`}
 if(kq.cham){const ok=kq.cham.length&&kq.cham.every(x=>x.ok);
  h+=`<ul class="muc-cham">${kq.cham.map(x=>`<li class="${x.ok?'ok':'chua'}">${H.E(x.t)}${x.g?`<small>${H.E(x.g)}</small>`:''}</li>`).join('')}</ul>`;
  if(ok){const i=TAP.indexOf(bai),n=TAP[i+1];h=`<div class="thu"><b>Đạt!</b>${n?`<a href="#san-tap-${n.id}">Bài tiếp: ${H.E(n.t)}</a>`:''}</div>`+h}else if(kq.hongMa)h+='<p>Chưa chấm được vì code còn lỗi.</p>'}
 if(kq.chu?.length)h+=`<pre class="ra">${H.E(kq.chu.join('\n'))}</pre>`;
 e.innerHTML=h||'<p class="nho">Bấm Chạy để xem, Chấm bài để kiểm tra. Phím tắt: Ctrl+Enter chạy, Ctrl+Shift+Enter chấm.</p>'}
function gui(cham){if(!bai)return;M[bai.id]={c:$('ma').value,tg:Date.now()};ghi();kq={tai:!ban};veKQ();
 if(!khung){khung=document.createElement('iframe');khung.src='tap/index.html';khung.title='Màn hình chạy code';khung.allow='autoplay';$('hinh').replaceChildren(khung)}
 clearTimeout(henTre);const d={ma:$('ma').value,kiem:cham?bai.kiem||'':'',phim:bai.phim||0,luoi:bai.id!=='tu-do'};
 khung.contentWindow&&ban?khung.contentWindow.postMessage({tapVao:d},'*'):khung.cho=d;
 if(matchMedia('(max-width:900px)').matches)$('hinh').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
addEventListener('message',e=>{if(!khung||e.source!==khung.contentWindow||!e.data?.tap)return;const d=e.data.tap;
 if(d.san){ban=true;kq.tai=false;if(khung.cho){khung.contentWindow.postMessage({tapVao:khung.cho},'*');khung.cho=null}}
 else if(d.sap){khung.remove();khung=null;ban=false;$('hinh').innerHTML='<p>Godot vừa phải dừng. Sửa code rồi bấm Chạy để mở lại.</p>';kq={sap:d.sap}}
 else if(d.cham){kq.cham=d.cham;kq.hongMa=d.hong;if(d.cham.length&&d.cham.every(x=>x.ok)&&!daDat(bai.id)){H.dat('tap',bai.id);veDS()}}
 else if(d.hong)kq={hong:1};
 else{kq.chu=d.chu;kq.loi=d.loi}
 veKQ()});

function veDS(){let nh='';$('ds').innerHTML=TAP.map((b,i)=>(b.nh!==nh?`<b>${nh=b.nh}</b>`:'')+`<a href="#san-tap-${b.id}" ${b===bai?'aria-current="true"':''} class="${daDat(b.id)?'x':''}">${b.id==='tu-do'?'':i+1+'. '}${H.E(b.t)}</a>`).join('');$('dem').textContent=`${soDat()}/${TAP.length-1} bài đạt`;
 const c=$('ds').querySelector('[aria-current]');if(c&&$('ds').scrollWidth>$('ds').clientWidth)$('ds').scrollLeft=c.offsetLeft-16}
function mo(id){bai=TAP.find(b=>b.id===id)||TAP.find(b=>!daDat(b.id))||TAP[0];kq={};
 $('tde').textContent=bai.t;$('de').innerHTML=bai.de;dat(M[bai.id]?.c??bai.ma);$('cham').hidden=!bai.kiem;
 $('giup').innerHTML=bai.goi?`<details><summary>Gợi ý</summary><p>${bai.goi}</p></details><details><summary>Lời giải</summary><div class="tep"><pre><code>${H.to(bai.giai.trimEnd(),1)}</code></pre></div><p>Đọc hiểu rồi tự gõ lại sẽ nhớ lâu hơn chép.</p></details>`:'';
 if(khung&&ban)khung.contentWindow.postMessage({tapVao:{dung:1}},'*');
 veDS();veKQ();document.title=bai.t+' · Sân tập'}

self.moTap=(h,id)=>{H=h;if($('ma')){mo(id);return}khung=null;ban=false;
 H.m.innerHTML=`<header class="dau hep"><div class="w"><h1>Sân tập</h1><p>Gõ GDScript, bấm Chạy, Godot thật chạy ngay trên trang. Không cần cài gì. <b id="dem"></b></p></div></header>
 <div class="w tap"><div class="ds2" id="ds"></div><div class="lam"><h2 id="tde"></h2><div id="de"></div>
 <div class="ban"><div><div class="hang"><button class="nut v" type="button" id="chay">Chạy</button><button class="nut" type="button" id="cham">Chấm bài</button><button class="tron" type="button" id="lai">Làm lại từ đầu</button></div><div class="soan" id="soan"><pre id="so" aria-hidden="true"></pre><div class="chong"><pre id="mau" aria-hidden="true"></pre><textarea id="ma" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Code của bạn. Bấm Esc rồi Tab để ra khỏi khung."></textarea></div></div>
 <div class="phim2">${['Tab','(',')',':','"','=','_','.','[',']'].map(k=>`<button type="button" data-c="${k==='"'?'&quot;':k}">${k}</button>`).join('')}</div>
 </div>
 <div><div class="hinh" id="hinh"><p>Màn hình game hiện ở đây sau khi bấm Chạy. Lần đầu tải khoảng 32 MB.</p></div><div id="kq" aria-live="polite"></div></div></div>
 <div id="giup"></div></div></div>`;
 const t=$('ma');let thoat=false,xoa=0;
 t.addEventListener('input',()=>{to();sua.add(bai.id);M[bai.id]={c:t.value,tg:Date.now()};ghi()});
 t.addEventListener('blur',()=>thoat=false);
 t.addEventListener('keydown',e=>{if(e.isComposing)return;if(e.key==='Escape'){thoat=true;return}
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();gui(e.shiftKey);return}
  if(e.key==='Tab'&&!thoat){e.preventDefault();const s=t.value,a=s.lastIndexOf('\n',t.selectionStart-1)+1;
   if(e.shiftKey){if(s[a]==='\t'){const c=t.selectionStart;t.setSelectionRange(a,a+1);document.execCommand('delete')||t.setRangeText('',a,a+1);t.setSelectionRange(Math.max(a,c-1),Math.max(a,c-1));t.dispatchEvent(new Event('input',{bubbles:true}))}}
   else if(t.selectionEnd>t.selectionStart&&s.slice(t.selectionStart,t.selectionEnd).includes('\n')){let b=t.selectionEnd;t.setSelectionRange(a,b);const x=s.slice(a,b).replace(/^(?=.)/gm,'\t');chen(x);t.setSelectionRange(a,a+x.length)}else chen('\t')}
  else if(e.key==='Enter'){const s=t.value.slice(0,t.selectionStart),d=s.slice(s.lastIndexOf('\n')+1),i=d.match(/^\t*/)[0];e.preventDefault();chen('\n'+i+(/:\s*(#.*)?$/.test(d)?'\t':''))}
  if(e.key!=='Tab')thoat=false});
 H.m.querySelector('.phim2').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-c]');if(b){e.preventDefault();chen(b.dataset.c==='Tab'?'\t':b.dataset.c)}});
 $('chay').onclick=()=>gui(false);$('cham').onclick=()=>gui(true);
 $('lai').onclick=()=>{const b=$('lai');if(!xoa){b.textContent='Bấm lần nữa để xóa code đã gõ';xoa=setTimeout(()=>{xoa=0;if($('lai'))b.textContent='Làm lại từ đầu'},3000);return}clearTimeout(xoa);xoa=0;b.textContent='Làm lại từ đầu';dat(bai.ma);M[bai.id]={c:bai.ma,tg:Date.now()};ghi()};
 $('kq').addEventListener('click',e=>{const b=e.target.closest('[data-dong]');if(b)toiDong(+b.dataset.dong)});
 mo(id)};
}
