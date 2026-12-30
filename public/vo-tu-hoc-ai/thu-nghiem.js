// Các hình thử nghiệm trong bài. Mỗi hàm nhận (giá trị đã lưu) và trả về {o: các ô điều khiển, ve: hàm vẽ}.
{
const f=(x,n=2)=>x.toLocaleString('vi-VN',{maximumFractionDigits:n,minimumFractionDigits:0});
const thanh=(ten,p,mau='')=>`<div class="th"><span>${ten}</span><i><b class="${mau}" style="width:${Math.max(.5,p*100)}%"></b></i><em>${f(p*100,1)}%</em></div>`;
const W=600,H=230;
const svg=(noi,nhan)=>`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${nhan}">${noi}</svg>`;
const duong=(ds,cls)=>`<path class="${cls}" d="${ds.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('')}"/>`;
// Giải hệ tuyến tính bằng khử Gauss
const giai=(A,b)=>{const n=b.length,M=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;[M[i],M[p]]=[M[p],M[i]];for(let r=0;r<n;r++)if(r!==i){const k=M[r][i]/M[i][i];for(let c=i;c<=n;c++)M[r][c]-=k*M[i][c]}}return M.map((r,i)=>r[n]/r[i])};
const co=(x,d)=>{const t=[1,x];for(let i=2;i<=d;i++)t[i]=2*x*t[i-1]-t[i-2];return t.slice(0,d+1)};
const that=x=>Math.sin(2.6*x);
const HOC=[-1,-.78,-.56,-.33,-.11,.11,.33,.56,.78,1].map((x,i)=>[x,that(x)+[.22,-.28,.2,.26,-.3,.24,-.2,-.24,.3,-.2][i]]);
const MOI=[-.9,-.67,-.45,-.22,0,.22,.45,.67,.9].map((x,i)=>[x,that(x)+[-.12,.1,.14,-.1,.08,-.14,.1,.12,-.1][i]]);
const khop=d=>{const X=HOC.map(p=>co(p[0],d)),n=d+1;const A=[...Array(n)].map((_,i)=>[...Array(n)].map((_,j)=>X.reduce((s,r)=>s+r[i]*r[j],0)));const b=[...Array(n)].map((_,i)=>X.reduce((s,r,k)=>s+r[i]*HOC[k][1],0));const c=giai(A,b);return x=>co(x,d).reduce((s,t,i)=>s+t*c[i],0)};
const sai=(g,D)=>D.reduce((s,p)=>s+(g(p[0])-p[1])**2,0)/D.length;
self.khopDaThuc=d=>{const g=khop(d);return[sai(g,HOC),sai(g,MOI)]};
const TU=['Con mèo','không','qua','đường','vì','nó','mệt'];
// Mỗi từ: Key và Query theo ba nét tự đặt: sinh vật, nơi chốn, trạng thái
const K=[[3,0,.4],[0,0,.6],[.2,1,.2],[0,3,0],[0,0,.8],[1.2,0,.2],[.4,0,3]];
const Q=[[1,.4,1.5],[.5,0,1.5],[1.6,2.2,0],[.8,1.8,0],[0,0,1.8],[2.6,0,1],[2.4,0,.8]];
self.DEMO={
gd:{ten:'Kéo tốc độ học, xem 12 bước đi từ w = 0',o:[['eta','Tốc độ học η',.01,1.05,.01,.1]],ve({eta}){
 const x=w=>(w+3)/12*W,y=v=>H-16-Math.min(v,40)/40*(H-30),g=[];for(let w=-3;w<=9;w+=.1)g.push([x(w),y((w-3)**2)]);
 let w=0;const p=[[0,9]];for(let i=0;i<12;i++){w-=eta*2*(w-3);p.push([w,(w-3)**2])}
 const xem=p.map(q=>[x(Math.max(-3,Math.min(9,q[0]))),y(q[1])]);
 const loi=eta>=1?'Bước quá dài: mỗi lần nhảy lại không gần đáy hơn.':p[12][1]<.01?'Đã tới gần đáy.':'Vẫn còn xa đáy sau 12 bước.';
 return svg(duong(g,'d1')+duong(xem,'d2')+xem.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="5"/>`).join('')+`<text x="${x(3)}" y="${H-1}" text-anchor="middle">đáy, w = 3</text>`,'Đường parabol và các bước đi')+`<p>Sau 12 bước: w = <b>${f(p[12][0])}</b>, mất mát = <b>${f(p[12][1],3)}</b>. ${loi}</p>`}},
fit:{ten:'Kéo bậc đa thức khớp với 10 điểm đã học',o:[['d','Bậc đa thức',1,9,1,3]],ve({d}){
 const g=khop(d),x=a=>(a+1.05)/2.1*W,y=v=>H/2-Math.max(-2,Math.min(2,v))*55,c=[];for(let a=-1;a<=1.001;a+=.01)c.push([x(a),y(g(a))]);const[a,b]=self.khopDaThuc(d);
 return svg(duong(c,'d1')+HOC.map(p=>`<circle cx="${x(p[0])}" cy="${y(p[1])}" r="6"/>`).join('')+MOI.map(p=>`<circle class="moi" cx="${x(p[0])}" cy="${y(p[1])}" r="6"/>`).join(''),'Điểm dữ liệu và đường cong khớp')+`<p>Chấm đặc là điểm đã học, vòng rỗng là điểm mới. Sai số đã học: <b>${f(a,3)}</b>. Sai số trên điểm mới: <b>${f(b,3)}</b>.</p>`}},
att:{ten:'Chọn một từ để xem nó chú ý vào đâu',o:[['i','Từ đang hỏi',TU,5]],ve({i}){
 const s=K.map(k=>k.reduce((t,v,j)=>t+v*Q[i][j],0)/Math.sqrt(3)),e=s.map(Math.exp),t=e.reduce((a,b)=>a+b);
 return TU.map((w,j)=>thanh(w,e[j]/t,j===+i?'do':'')).join('')+'<p>Các vectơ ở đây do mình tự đặt để minh họa, ba chiều, không dùng mặt nạ. Phép tính softmax(Q·K / √3) là thật.</p>'}},
temp:{ten:'“Trời hôm nay rất ___”: chỉnh nhiệt độ',o:[['T','Nhiệt độ',.1,2,.1,1]],ve({T}){
 const w=['đẹp','nóng','lạnh','xanh','buồn','chuối'],z=[3.2,2.9,2.1,1.2,.6,-1.5],e=z.map(v=>Math.exp((v-3.2)/T)),t=e.reduce((a,b)=>a+b);
 return w.map((n,i)=>thanh(n,e[i]/t)).join('')+'<p>Điểm thô là số tự đặt để minh họa.</p>'}},
mem:{ten:'Ước lượng bộ nhớ',o:[['p','Tham số (tỷ)',1,200,1,7],['b','Số bit mỗi tham số',['4','8','16','32'],2],['n','Độ dài hội thoại (nghìn token)',1,128,1,8],['h','Số đầu KV',['32','8','1'],0]],ve({p,b,n,h}){
 const g=p*[4,8,16,32][b]/8,k=2*32*[32,8,1][h]*128*n*1000*2/1e9;
 return `<div class="so"><div><b>${f(g,1)} GB</b>trọng số mô hình</div><div><b>${f(k,1)} GB</b>KV cache cho một hội thoại</div></div><p>KV cache tính cho cấu hình ví dụ trong bài: 32 lớp, 128 chiều mỗi đầu, 16 bit. Mô hình thật khác nhau.</p>`}},
loi:{ten:'Lỗi cộng dồn qua nhiều bước',o:[['p','Tỉ lệ đúng mỗi bước (%)',80,99.5,.5,95],['n','Số bước',1,50,1,20]],ve({p,n}){
 const x=i=>30+i/50*(W-40),y=v=>H-22-v*(H-36),c=[];for(let i=0;i<=50;i++)c.push([x(i),y((p/100)**i)]);const v=(p/100)**n;
 return svg(duong(c,'d1')+`<path class="d2" d="M${x(n)} ${y(0)}V${y(v)}"/><circle cx="${x(n)}" cy="${y(v)}" r="7"/><text x="0" y="16">100%</text><text x="0" y="${H-24}">0%</text><text x="${W}" y="${H-3}" text-anchor="end">50 bước</text>`,'Xác suất trót lọt giảm theo số bước')+`<p>Cơ hội cả ${n} bước đều đúng: <b>${f(v*100,1)}%</b>, nếu các bước độc lập và không có cơ hội sửa.</p>`}},
pass:{ten:'Được một lần hay được mọi lần',o:[['p','Tỉ lệ đạt mỗi lần (%)',5,99,1,70],['k','Số lần chạy k',1,10,1,3]],ve({p,k}){
 const q=p/100;return thanh('pass@k',1-(1-q)**k)+thanh('pass^k',q**k,'do')+'<p>Giả sử các lần chạy độc lập.</p>'}}
};
}
