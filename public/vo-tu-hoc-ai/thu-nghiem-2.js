// Các hình thử nghiệm đợt hai. Cùng kiểu với thu-nghiem.js: {ten, o: ô điều khiển, ve(giá trị) → HTML}.
{
const f=(x,n=2)=>x.toLocaleString('vi-VN',{maximumFractionDigits:n});
const W=600,H=230;
const svg=(noi,nhan,h=H)=>`<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${nhan}">${noi}</svg>`;
const duong=(ds,cls)=>`<path class="${cls}" d="${ds.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('')}"/>`;
const thanh=(ten,p,so,mau='')=>`<div class="th"><span>${ten}</span><i><b class="${mau}" style="width:${Math.min(100,Math.max(.5,p*100))}%"></b></i><em>${so}</em></div>`;
const so=ds=>`<div class="so">${ds.map(d=>`<div><b>${d[0]}</b>${d[1]}</div>`).join('')}</div>`;
const chu=(x,y,s,neo='middle')=>`<text x="${x}" y="${y}" text-anchor="${neo}">${s}</text>`;
const cham=(x,y,r,mau,vien)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" style="fill:${mau}${vien?`;stroke:${vien};stroke-width:2`:''}"/>`;
const TIM='var(--tim)',DO='var(--do)',MO='var(--mo)',NEN='var(--nen)';
const softmax=z=>{const m=Math.max(...z),e=z.map(v=>Math.exp(v-m)),t=e.reduce((a,b)=>a+b);return e.map(v=>v/t)};
// Số ngẫu nhiên có hạt giống, để hình lần nào mở cũng giống nhau
const ngau=hat=>()=>{hat=(hat*1664525+1013904223)%4294967296;return hat/4294967296};
const chuan=r=>Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(2*Math.PI*r());

const mui=(goc,dai,mau,ten)=>{const x0=W/2,y0=H-60,a=goc*Math.PI/180,x=x0+Math.cos(a)*dai,y=y0-Math.sin(a)*dai;
 const c=[[-12,-6],[-12,6]].map(([u,v])=>[x+u*Math.cos(a)+v*Math.sin(a),y-u*Math.sin(a)+v*Math.cos(a)]);
 return `<path d="M${x0} ${y0}L${x} ${y}M${c[0]}L${x} ${y}L${c[1]}" style="stroke:${mau}"/>`+chu(x+Math.cos(a)*18,y-Math.sin(a)*18+5,ten)};

// k-means: 27 điểm, ba cụm
const KM=(()=>{const r=ngau(7),d=[];for(const[x,y]of[[150,60],[300,165],[460,70]])for(let i=0;i<9;i++)d.push([x+chuan(r)*34,y+chuan(r)*22]);return d})();
const DAU=[[[90,190],[330,30],[560,190]],[[430,40],[470,75],[510,110]]];
const kmeans=(c,n)=>{let g=[],J=0;const gan=()=>{J=0;g=KM.map(p=>{const d=c.map(q=>(p[0]-q[0])**2+(p[1]-q[1])**2),m=Math.min(...d);J+=m;return d.indexOf(m)})};gan();
 for(let i=0;i<n;i++){if(i%2===0)c=c.map((q,k)=>{const t=KM.filter((_,j)=>g[j]===k);return t.length?[t.reduce((s,p)=>s+p[0],0)/t.length,t.reduce((s,p)=>s+p[1],0)/t.length]:q});else gan();}
 J=KM.reduce((s,p,j)=>s+(p[0]-c[g[j]][0])**2+(p[1]-c[g[j]][1])**2,0);return{c,g,J:J/KM.length}};

const ANH=['0000000000','0000110000','0001111000','0011111100','0111111110','0011111100','0011001100','0011001100','0011001100','0000000000'].map(r=>[...r].map(Number));
const LOC=[['Cạnh dọc',[[-1,0,1],[-1,0,1],[-1,0,1]]],['Cạnh ngang',[[-1,-1,-1],[0,0,0],[1,1,1]]],['Làm mờ',[[1,1,1],[1,1,1],[1,1,1]].map(r=>r.map(v=>v/9))],['Giữ nguyên',[[0,0,0],[0,1,0],[0,0,0]]]];

const VB='học sinh học sinh học, học hóa học, sinh viên học hóa sinh';
const bpe=n=>{let t=[...VB.replace(/ /g,'·')],lich=[];for(let i=0;i<n;i++){const d={};for(let j=0;j+1<t.length;j++){const k=t[j]+'|'+t[j+1];d[k]=(d[k]||0)+1}const m=Object.entries(d).sort((a,b)=>b[1]-a[1])[0];if(!m||m[1]<2)break;const[a,b]=m[0].split('|');lich.push([a+b,m[1]]);const u=[];for(let j=0;j<t.length;j++)if(t[j]===a&&t[j+1]===b){u.push(a+b);j++}else u.push(t[j]);t=u}return{t,lich}};

const TIMHINH=(()=>{const r=ngau(3),d=[];for(let i=0;i<170;i++){const a=i/170*2*Math.PI;d.push([300+16*Math.sin(a)**3*6.2,105-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*6.2,300+chuan(r)*95,115+chuan(r)*48])}return d})();

const EMD=(()=>{const r=ngau(11),d=[];for(let i=0;i<22;i++)d.push(-1.7+chuan(r)*.75);for(let i=0;i<14;i++)d.push(1.9+chuan(r)*.55);return d.map(x=>Math.max(-4,Math.min(4,x)))})();
const pg=(x,m,s)=>Math.exp(-((x-m)**2)/(2*s*s))/(s*Math.sqrt(2*Math.PI));
const em=n=>{let p=.5,m=[-.4,.4],s=[1.5,1.5],w=[];const E=()=>w=EMD.map(x=>{const a=p*pg(x,m[0],s[0]),b=(1-p)*pg(x,m[1],s[1]);return a/(a+b)});E();
 for(let i=0;i<n;i++){[0,1].forEach(k=>{const v=w.map(q=>k?1-q:q),t=v.reduce((a,b)=>a+b);m[k]=v.reduce((a,q,i)=>a+q*EMD[i],0)/t;s[k]=Math.max(.2,Math.sqrt(v.reduce((a,q,i)=>a+q*(EMD[i]-m[k])**2,0)/t));if(!k)p=t/EMD.length});E()}return{p,m,s,w}};

// Lưới 6×4: đích +1, hố −1, một bức tường. Mỗi bước mất 0,04.
const O={dich:'5,0',ho:'5,1',tuong:'2,1'},HUONG=[[1,0,'→'],[0,-1,'↑'],[-1,0,'←'],[0,1,'↓']];
const luoi=(n,g)=>{let V={};const cuoi=k=>k===O.dich?1:k===O.ho?-1:null,di=(x,y,h)=>{const a=x+h[0],b=y+h[1],k=a+','+b;return a<0||b<0||a>5||b>3||k===O.tuong?x+','+y:k};
 const q=(x,y,h)=>-.04+g*(V[di(x,y,h)]||0);for(let i=0;i<n;i++){const U={};for(let y=0;y<4;y++)for(let x=0;x<6;x++){const k=x+','+y;if(k===O.tuong)continue;U[k]=cuoi(k)??Math.max(...HUONG.map(h=>q(x,y,h)))}V=U}
 const mt={};for(let y=0;y<4;y++)for(let x=0;x<6;x++){const k=x+','+y;if(k===O.tuong||cuoi(k)!==null)continue;const v=HUONG.map(h=>q(x,y,h)),m=Math.max(...v);mt[k]=n&&m-Math.min(...v)>1e-9?HUONG[v.indexOf(m)][2]:''}return{V,mt}};

const CAU=['Trời','mưa','to','nên','bé','mang','ô','đi','học'],THUTU=[1,8,0,4,3,6,2,7,5];
const KHUNG=['h h ∅ ọ ọ c c','∅ b b ∅ a a a','x x o o ∅ o n n','c ô ô ∅ ∅ ∅ ∅'];

Object.assign(DEMO,{
vec:{ten:'Xoay hai mũi tên, xem tích vô hướng đổi dấu',o:[['a','Góc của a (độ)',0,180,5,25],['b','Góc của b (độ)',0,180,5,80],['d','Độ dài của b',.5,2,.1,1.5]],ve({a,b,d}){
 const c=Math.cos((a-b)*Math.PI/180);return svg(mui(a,130,TIM,'a')+mui(b,75*d,DO,'b'),'Hai vectơ')+so([[f(2*d*c),'a · b, với |a| = 2'],[f(c),'cosine của góc giữa hai vectơ']])+`<p>${Math.abs(c)<.01?'Vuông góc: không liên quan về hướng.':c>0?'Cùng phía: tích vô hướng dương.':'Ngược phía: tích vô hướng âm.'} Đổi độ dài của b thì tích đổi, cosine không đổi.</p>`}},
bayes:{ten:'1.000 người đi xét nghiệm',o:[['p','Tỉ lệ mắc bệnh (%)',1,50,1,1],['s','Phát hiện đúng người bệnh (%)',50,100,1,90],['n','Báo nhầm người khỏe (%)',0,30,1,9]],ve({p,s,n}){
 const benh=p*10,dd=Math.round(benh*s/100),nham=Math.round((1000-benh)*n/100);let o='';for(let i=0;i<1000;i++){const m=i<dd?DO:i<benh?MO:i<benh+nham?TIM:NEN;o+=`<rect x="${(i%50)*12}" y="${(i/50|0)*11}" width="10" height="9" style="fill:${m}"/>`}
 return svg(o,'Mỗi ô là một người',222)+`<p><b style="color:${DO}">Đỏ</b>: bệnh, dương tính (${dd}). <b style="color:${TIM}">Tím</b>: khỏe, báo nhầm (${nham}). <b style="color:${MO}">Xám</b>: bệnh, bị bỏ sót (${benh-dd}).</p><p>Trong ${dd+nham} người dương tính, chỉ <b>${f(dd/(dd+nham||1)*100,1)}%</b> thật sự bệnh.</p>`}},
sm:{ten:'Chỉnh điểm thô, xem softmax và gradient',o:[['a','Điểm của “mèo” (đáp án đúng)',-5,5,.1,2],['b','Điểm của “chó”',-5,5,.1,1],['c','Điểm của “gà”',-5,5,.1,.1]],ve({a,b,c}){
 const p=softmax([a,b,c]);return['mèo','chó','gà'].map((t,i)=>thanh(t,p[i],f(p[i]*100,1)+'%',i?'':'do')).join('')+`<p>Mất mát −ln p(mèo) = <b>${f(-Math.log(p[0]))}</b>. Gradient p − y = [${f(p[0]-1)}; ${f(p[1])}; ${f(p[2])}]. Số âm nghĩa là nên tăng điểm đó.</p>`}},
km:{ten:'Chạy k-means từng nửa bước',o:[['n','Số nửa bước đã chạy',0,12,1,0],['k','Tâm ban đầu',['Rải đều','Dồn một góc'],0]],ve({n,k}){
 const r=kmeans(DAU[k],n),m=[TIM,DO,MO];return svg(KM.map((p,i)=>cham(p[0],p[1],7,m[r.g[i]])).join('')+r.c.map((q,i)=>`<path d="M${q[0]-12} ${q[1]-12}l24 24m0 -24l-24 24" style="stroke:var(--ink);stroke-width:7"/><path d="M${q[0]-12} ${q[1]-12}l24 24m0 -24l-24 24" style="stroke:${m[i]};stroke-width:3"/>`).join(''),'Điểm và ba tâm cụm')+`<p>${n?n%2?'Vừa dời tâm về trung bình của nhóm.':'Vừa gán lại mỗi điểm vào tâm gần nhất.':'Mới gán lần đầu.'} Khoảng cách bình phương trung bình: <b>${f(r.J,0)}</b>. Số này không bao giờ tăng.</p>`}},
bp:{ten:'Một nơ-ron: đi xuôi rồi đi ngược',o:[['x','Đầu vào x',-3,3,.5,2],['w','Trọng số w',-4,4,.5,3],['b','Độ lệch b',-4,4,.5,1],['y','Đáp án',0,12,1,10]],ve({x,w,b,y}){
 const z=w*x+b,a=Math.max(0,z),L=(a-y)**2,da=2*(a-y),dz=z>0?da:0;return`<div class="scroll"><table><thead><tr><th>Đi xuôi</th><th>Đi ngược</th></tr></thead><tbody><tr><td>z = w·x + b = ${f(z)}</td><td>dL/dw = dL/dz · x = <b>${f(dz*x)}</b><br>dL/db = <b>${f(dz)}</b></td></tr><tr><td>a = ReLU(z) = ${f(a)}</td><td>dL/dz = ${z>0?'dL/da':'0'} = ${f(dz)}</td></tr><tr><td>L = (a − ${y})² = ${f(L)}</td><td>dL/da = 2(a − ${y}) = ${f(da)}</td></tr></tbody></table></div><p>${z<=0?'z không dương nên ReLU đóng. Lỗi vẫn còn mà gradient bằng 0: nơ-ron này không học được từ mẫu này.':'Đọc cột phải từ dưới lên. Mỗi dòng chỉ cần kết quả của dòng ngay dưới nó.'}</p>`}},
opt:{ten:'40 bước xuống một thung lũng hẹp',o:[['k','Thuật toán',['SGD','SGD có momentum 0,9','Adam'],0],['e','Tốc độ học',.01,.6,.01,.09]],ve({k,e}){
 let x=-9,y=1.6,v=[0,0],m=[0,0],s=[0,0];const p=[[x,y]];for(let t=1;t<=40;t++){const g=[x,20*y];let d;if(+k===0)d=g.map(a=>e*a);else if(+k===1){v=v.map((a,i)=>.9*a+g[i]);d=v.map(a=>e*a)}else{m=m.map((a,i)=>.9*a+.1*g[i]);s=s.map((a,i)=>.999*a+.001*g[i]**2);d=m.map((a,i)=>e*(a/(1-.9**t))/(Math.sqrt(s[i]/(1-.999**t))+1e-8))}x-=d[0];y-=d[1];p.push([x,y])}
 const X=a=>300+Math.max(-11,Math.min(11,a))*27,Y=a=>115-Math.max(-2.4,Math.min(2.4,a))*45,L=(x*x+20*y*y)/2;
 return svg([9.5,7,4.5,2].map(r=>`<ellipse cx="300" cy="115" rx="${r*27}" ry="${r/Math.sqrt(20)*45}" style="fill:none;stroke:var(--ke);stroke-width:2"/>`).join('')+duong(p.map(q=>[X(q[0]),Y(q[1])]),'d2')+p.map(q=>cham(X(q[0]),Y(q[1]),3,DO)).join('')+cham(300,115,6,TIM),'Đường đi của thuật toán tối ưu')+`<p>Mất mát sau 40 bước: <b>${L>1e4?'nổ tung':f(L,4)}</b> (lúc đầu 66,1). Chiều dọc dốc gấp 20 lần chiều ngang, nên SGD phải chọn bước theo chiều dốc nhất và đi rất chậm theo chiều kia.</p>`}},
cnn:{ten:'Trượt bộ lọc 3 × 3 trên ảnh 10 × 10',o:[['k','Bộ lọc',LOC.map(l=>l[0]),0]],ve({k}){
 const B=LOC[k][1],R=[];for(let y=0;y<8;y++){R[y]=[];for(let x=0;x<8;x++)R[y][x]=B.reduce((s,r,i)=>s+r.reduce((t,v,j)=>t+v*ANH[y+i][x+j],0),0)}
 const lon=Math.max(...R.flat().map(Math.abs))||1,o=(v,x,y,c,m)=>`<rect x="${x}" y="${y}" width="${c-1}" height="${c-1}" style="fill:${v<0?DO:TIM};fill-opacity:${Math.max(.06,Math.abs(v)/m)}"/>`;
 return svg(ANH.map((r,y)=>r.map((v,x)=>o(v,20+x*20,6+y*20,20,1)).join('')).join('')+B.map((r,y)=>r.map((v,x)=>chu(264+x*36,86+y*30,f(v,1))).join('')).join('')+R.map((r,y)=>r.map((v,x)=>o(v,410+x*20,26+y*20,20,lon)).join('')).join('')+chu(120,226,'ảnh 10 × 10')+chu(300,226,'bộ lọc')+chu(490,226,'kết quả 8 × 8'),'Ảnh, bộ lọc và bản đồ kích hoạt')+'<p>Tím là số dương, đỏ là số âm, đậm là lớn. Cạnh bên trái và bên phải của ngôi nhà cho dấu ngược nhau. (10 − 3)/1 + 1 = 8.</p>'}},
bpe:{ten:'Gộp dần cặp hay đi cùng nhau nhất',o:[['n','Số lần gộp',0,14,1,0]],ve({n}){
 const r=bpe(n);return`<p class="tk">${r.t.map(t=>`<span>${t}</span>`).join('')}</p><p>Còn <b>${r.t.length}</b> token.${r.lich.length?' Các mẩu mới, theo thứ tự: '+r.lich.map(l=>`“${l[0]}” (${l[1]} lần)`).join(', ')+'.':''} Dấu · là khoảng trắng.</p>`}},
sca:{ten:'Ước lượng một lần tiền huấn luyện',o:[['p','Tham số (tỷ)',1,400,1,70],['r','Token cho mỗi tham số',2,220,1,20],['g','Số GPU (nghìn)',1,30,1,4],['u','Hiệu suất dùng GPU (%)',10,60,5,35]],ve({p,r,g,u}){
 const F=6*p*1e9*p*r*1e9,d=F/(g*1e3*1e15*u/100)/86400,mu=Math.floor(Math.log10(F));return so([[f(p*r/1000,1)+' nghìn tỷ','token phải đọc'],[f(F/10**mu,1)+' × 10<sup>'+mu+'</sup>','phép tính'],[f(d,1)+' ngày','thời gian chạy']])+'<p>Lấy tròn 10¹⁵ phép tính mỗi giây cho một GPU lớp H100 ở 16 bit. Con số thật còn tùy cách chạy và các lần phải khởi động lại.</p>'}},
lora:{ten:'LoRA phải học bao nhiêu tham số',o:[['d','Cạnh ma trận W',['1.024','4.096','8.192'],1],['r','Hạng r',1,128,1,8]],ve({d,r}){
 const n=[1024,4096,8192][d],a=n*n,b=2*n*r;return thanh('Học cả W',1,f(a/1e6,1)+' tr')+thanh('LoRA',b/a,f(b/1e6,2)+' tr','do')+`<p>LoRA học <b>${f(b/a*100,2)}%</b> số tham số của ma trận này (tr = triệu).</p>`}},
grpo:{ten:'Một nhóm 8 lời giải cho cùng một đề',o:[['k','Số lời giải đúng',0,8,1,3]],ve({k}){
 const p=k/8,s=Math.sqrt(p*(1-p)),A=v=>s?(v-p)/s:0;return Array.from({length:8},(_,i)=>{const v=i<k?1:0,a=A(v);return thanh((v?'đúng':'sai')+' '+(i+1),Math.abs(a)/2.7,(a>0?'+':'')+f(a),v?'':'do')}).join('')+`<p>${s?`Trung bình ${f(p,3)}, độ lệch chuẩn ${f(s,3)}. Lời giải hiếm được chú ý hơn: đúng khi cả nhóm sai thì lợi thế rất lớn.`:'Mọi lời giải giống nhau nên lợi thế bằng 0. Đề này không dạy được gì, dù đã tốn 8 lần chạy.'}</p>`}},
lt:{ten:'Ghi một đường cong bằng ít bit',o:[['b','Số bit',1,8,1,3]],ve({b}){
 const n=2**b-1,c=[],q=[];let sai=0;for(let i=0;i<=150;i++){const x=i/150,v=Math.sin(x*6.28)*.7+Math.sin(x*17)*.3,r=Math.round((v+1)/2*n)/n*2-1;sai=Math.max(sai,Math.abs(v-r));c.push([x*W,H/2-v*95]);if(i)q.push([x*W,q.at(-1)[1]]);q.push([x*W,H/2-r*95])}
 return svg(duong(c,'d1')+duong(q,'d2'),'Đường gốc và đường đã lượng tử hóa')+`<p>${b} bit cho <b>${n+1}</b> mức. Sai lệch lớn nhất <b>${f(sai,3)}</b>. Mỗi bit thêm vào làm sai lệch giảm khoảng một nửa.</p>`}},
kt:{ten:'Trộn hình trái tim với nhiễu',o:[['t','Thời điểm t',0,1,.02,.35]],ve({t}){
 return svg(TIMHINH.map(p=>cham((1-t)*p[0]+t*p[2],(1-t)*p[1]+t*p[3],4,t>.75?MO:DO)).join(''),'Các điểm dữ liệu trộn với nhiễu')+`<p>Mỗi điểm đi theo một đường thẳng: xₜ = ${f(1-t)}·x + ${f(t)}·z. Lúc huấn luyện ta biết cả hai đầu. Lúc tạo ảnh ta chỉ có nhiễu và phải tin vào hướng mà mạng đoán.</p>`}},
rrf:{ten:'Gộp hai bảng xếp hạng',o:[['a','Đoạn A: hạng theo từ khóa',1,30,1,1],['b','Đoạn A: hạng theo nghĩa',1,30,1,30],['c','Đoạn B: hạng theo từ khóa',1,30,1,3],['d','Đoạn B: hạng theo nghĩa',1,30,1,2]],ve({a,b,c,d}){
 const A=1/(60+a)+1/(60+b),B=1/(60+c)+1/(60+d);return thanh('Đoạn A',A/.0328,f(A,4),A>B?'do':'')+thanh('Đoạn B',B/.0328,f(B,4),B>A?'do':'')+`<p>${A===B?'Hòa.':(A>B?'Đoạn A':'Đoạn B')+' đứng trước.'} Hằng số 60 làm hạng 1 không áp đảo quá mức: hạng 1 và hạng 3 chỉ chênh vài phần trăm.</p>`}},
cp:{ten:'Vì sao agent chạy dài thì đắt',o:[['n','Số bước',1,60,1,20],['s','Token thêm mỗi bước',200,5000,100,1000],['p','Phần đầu cố định (token)',0,20000,500,4000],['c','Giá đọc cache so với giá thường (%)',5,100,5,10]],ve({n,s,p,c}){
 let a=0,b=0;for(let k=1;k<=n;k++){a+=p+k*s;b+=k===1?p+s:c/100*(p+(k-1)*s)+s}const m=Math.max(a,1);return thanh('Gửi lại hết',a/m,f(a/1e3,0)+'k','do')+thanh('Có cache',b/m,f(b/1e3,0)+'k')+`<p>Tính theo token đầu vào quy về giá thường. Cache đỡ được <b>${f((1-b/a)*100,0)}%</b> với điều kiện phần đầu không đổi giữa các bước. Giá ghi vào cache và giá mỗi hãng khác nhau, hãy xem bảng giá hiện hành.</p>`}},
kap:{ten:'Hai người chấm đồng ý bao nhiêu là do may?',o:[['o','Tỉ lệ đồng ý thấy được (%)',50,100,1,90],['r','Tỉ lệ cả hai hay chấm “đạt” (%)',50,98,1,90]],ve({o,r}){
 const p=r/100,e=p*p+(1-p)**2,k=(o/100-e)/(1-e),duoc=o/100>=Math.abs(2*p-1)-1e-9;return thanh('Thấy được',o/100,o+'%')+thanh('Do may',e,f(e*100,0)+'%','do')+(duoc?`<p>Kappa = (${f(o/100)} − ${f(e)}) / (1 − ${f(e)}) = <b>${f(k)}</b>. ${k<.4?'Thấp: phần lớn sự đồng ý là do cả hai hay chấm giống nhau.':k<.7?'Tạm được, nên làm rõ tiêu chí.':'Cao: hai người thật sự nhìn giống nhau.'}</p>`:'<p>Hai con số này không thể xảy ra cùng lúc. Hãy tăng tỉ lệ đồng ý.</p>')}},
svm:{ten:'Tách nhóm trong khỏi nhóm ngoài',o:[['k','Cách nhìn',['Trên một đường thẳng','Thêm chiều x²'],0],['c','Vị trí nhát cắt',-3,9,.1,1]],ve({k,c}){
 const D=[-2.8,-2.4,-2,-1.7,-.9,-.5,-.1,.3,.8,1.1,1.8,2.1,2.5,2.9].map(x=>[x,Math.abs(x)<1.3]),X=x=>300+x*95,Y=v=>205-v*21;let e=0;D.forEach(d=>{const trong=+k?d[0]**2<c:d[0]<c;if(trong!==d[1])e++});if(!+k)e=Math.min(e,14-e);
 return svg((+k?duong(Array.from({length:61},(_,i)=>{const x=-3+i*.1;return[X(x),Y(x*x)]}),'d3'):`<path d="M10 115H590" style="stroke:var(--ke)"/>`)+D.map(d=>cham(X(d[0]),+k?Y(d[0]**2):115,8,d[1]?DO:TIM)).join('')+(+k?`<path d="M10 ${Y(c)}H590" style="stroke:var(--ink);stroke-dasharray:8 6"/>`:`<path d="M${X(Math.max(-3,Math.min(3,c)))} 40V190" style="stroke:var(--ink);stroke-dasharray:8 6"/>`),'Hai nhóm điểm và nhát cắt')+`<p>Số điểm nằm sai phía: <b>${e}</b>. ${+k?'Đường cắt vẫn thẳng, nhưng nhìn từ trục x gốc nó thành hai nhát cắt.':'Không nhát cắt nào trên đường thẳng tách được hết.'}</p>`}},
em:{ten:'EM trên 36 điểm, hai quả chuông',o:[['n','Số vòng EM',0,20,1,0]],ve({n}){
 const r=em(n),X=x=>300+x*70,Y=v=>190-v*330,c=k=>Array.from({length:121},(_,i)=>{const x=-4.2+i*.07;return[X(x),Y((k?1-r.p:r.p)*pg(x,r.m[k],r.s[k]))]});
 return svg(duong(c(0),'d1')+duong(c(1),'d2')+EMD.map((x,i)=>`<circle cx="${X(x)}" cy="208" r="6" style="fill:${TIM};fill-opacity:${r.w[i].toFixed(2)};stroke:${r.w[i]>.5?TIM:DO};stroke-width:2"/>`).join(''),'Hai phân phối chuẩn và các điểm')+`<p>Tâm: <b>${f(r.m[0])}</b> và <b>${f(r.m[1])}</b>. Tỉ trọng nhóm tím: <b>${f(r.p*100,0)}%</b>. Độ đậm của mỗi chấm là xác suất nó thuộc nhóm tím.</p>`}},
vi:{ten:'Giá trị lan ra từ đích',o:[['n','Số vòng lặp giá trị',0,20,1,3],['g','Hệ số chiết khấu γ',.5,1,.05,.9]],ve({n,g}){
 const r=luoi(n,g);let o='';for(let y=0;y<4;y++)for(let x=0;x<6;x++){const k=x+','+y,v=r.V[k]||0,t=k===O.tuong;o+=`<rect x="${x*100+2}" y="${y*56+2}" width="96" height="52" style="fill:${t?MO:v<0?DO:TIM};fill-opacity:${t?1:Math.min(.45,Math.abs(v)*.45)};stroke:var(--ke)"/>`+(t?'':chu(x*100+50,y*56+34,k===O.dich?'đích +1':k===O.ho?'hố −1':(r.mt[k]?r.mt[k]+' ':'')+f(v)))}
 return svg(o,'Lưới ô với giá trị và hướng đi',226)+`<p>${n===0?'Chưa biết gì, mọi ô bằng 0.':'Mỗi vòng, tin tốt lan thêm một ô.'} γ nhỏ thì phần thưởng ở xa mờ đi nhanh. Mỗi bước mất 0,04.</p>`}},
sup:{ten:'Nhét nhiều khái niệm vào hai chiều',o:[['n','Số khái niệm',2,9,1,3]],ve({n}){
 const g=360/n,c=Math.cos(g*Math.PI/180);let o='';for(let i=0;i<n;i++){const a=(90-i*g)*Math.PI/180;o+=`<path d="M300 115L${300+Math.cos(a)*88} ${115-Math.sin(a)*88}" style="stroke:${i?TIM:DO}"/>`+chu(300+Math.cos(a)*104,120-Math.sin(a)*104,i+1)}
 return svg(o,'Các hướng khái niệm')+`<p>Bật khái niệm 1 với độ mạnh 1, khái niệm 2 bị đọc nhầm thành <b>${f(c)}</b>. ${c<=0?'Số âm bị ReLU cắt về 0 nên không gây hại.':'Nhiễu này chịu được nếu các khái niệm hiếm khi xuất hiện cùng lúc.'}</p>`}},
iou:{ten:'Kéo khung đoán ra khỏi khung đúng',o:[['x','Lệch ngang',0,180,5,40],['y','Lệch dọc',0,110,5,20]],ve({x,y}){
 const w=180,h=110,g=Math.max(0,w-x)*Math.max(0,h-y),i=g/(2*w*h-g);return svg(`<rect x="110" y="8" width="${w}" height="${h}" style="fill:${TIM};fill-opacity:.35;stroke:${TIM};stroke-width:3"/><rect x="${110+x}" y="${8+y}" width="${w}" height="${h}" style="fill:${DO};fill-opacity:.35;stroke:${DO};stroke-width:3"/>`,'Hai khung chữ nhật chồng nhau')+`<p>IoU = phần chung / phần gộp = <b>${f(i)}</b>. ${i>=.5?'Đạt ngưỡng 0,5 hay dùng.':'Dưới 0,5, thường bị tính là đoán trượt.'}</p>`}},
ctc:{ten:'Từ nhãn từng khung đến chữ',o:[['k','Chuỗi khung hình',KHUNG,0]],ve({k}){
 const a=KHUNG[k].split(' '),b=a.filter((c,i)=>c!==a[i-1]),c=b.filter(x=>x!=='∅'),t=d=>`<p class="tk">${d.map(x=>`<span>${x}</span>`).join('')}</p>`;return'Mạng đoán mỗi khung một ký tự, ∅ là khung trống:'+t(a)+'Bước 1, gộp các ký tự giống nhau đứng liền:'+t(b)+'Bước 2, bỏ khung trống:'+t(c)}},
kd:{ten:'Thầy nói gì ngoài đáp án',o:[['T','Nhiệt độ T',1,10,.5,1]],ve({T}){
 const p=softmax([9,6,3,-1].map(v=>v/T));return['chó','sói','mèo','xe tải'].map((t,i)=>thanh(t,p[i],f(p[i]*100,1)+'%',i?'':'do')).join('')+'<p>Ở T = 1 gần như chỉ thấy đáp án. Tăng T thì lộ ra điều thầy biết thêm: ảnh này giống sói hơn mèo, và chẳng giống xe tải. Điểm thô là số tự đặt.</p>'}},
mdm:{ten:'Hai cách viết cùng một câu',o:[['k','Kiểu sinh',['Khuếch tán, 3 từ mỗi bước','Từ trái sang phải, 1 từ mỗi bước'],0],['n','Bước',0,9,1,1]],ve({k,n}){
 const m=+k?n:n*3,co=new Set((+k?CAU.map((_,i)=>i):THUTU).slice(0,m));return`<p class="tk">${CAU.map((c,i)=>co.has(i)?`<span>${c}</span>`:'<span class="ma">che</span>').join('')}</p><p>${m>=9?'Đã xong sau '+(+k?9:3)+' bước.':`Còn ${9-m} chỗ che.`} Thứ tự mở ô ở đây đặt sẵn để minh họa; mô hình thật chọn chỗ nó chắc nhất.</p>`}}
});
}
