// Phân loại lỗi trong ván đã xem lại và cộng dồn. Lưu ở S.loi, khóa là chuỗi nước đi nên xem lại cùng một ván không bị đếm hai lần.
import {Chess} from './lib/chess.js';
import {S} from './luu-tru.js';
export const LOAI={bichieu:'Không thấy mình sắp bị chiếu hết',lochieu:'Bỏ lỡ chiếu hết',bieu:'Đưa quân vào ô bị ăn',mat:'Không thấy đối thủ dọa ăn quân',bolo:'Bỏ lỡ đòn được quân',the:'Thế trận xấu đi, không mất quân'};
const LUC={khai:'Khai cuộc (12 nước đầu)',trung:'Trung cuộc',tan:'Tàn cuộc'};
// [lời khuyên, liên kết, nhãn, liên kết, nhãn]
export const GIAI={
 bichieu:['Trước mỗi nước, nhìn mọi nước chiếu của đối thủ. Nếu họ chiếu thì Vua mình chạy đâu?','bt-thu','Làm bài phòng thủ','hoc-9','Học: chiếu hết hàng cuối'],
 lochieu:['Khi Vua đối thủ hở, tính hết các nước chiếu trước khi nghĩ tới nước khác.','bt-mat2','Làm bài chiếu hết 2 nước','hoc-9','Học: mẫu chiếu hết'],
 bieu:['Trước khi buông quân, đếm xem ô đó có ai nhòm và ai đỡ.','bt-treo','Làm bài quân treo','hoc-2','Học: đếm quân'],
 mat:['Sau mỗi nước của đối thủ, hỏi: nước này vừa dọa gì? Đó là câu đầu trong ba câu hỏi.','bt-thu','Làm bài phòng thủ','hoc-3','Học: ba câu hỏi trước mỗi nước'],
 bolo:['Khi quân đối thủ vừa di chuyển, xem quân nào hoặc ô nào mất người đỡ.','bt-chet','Làm bài chĩa đôi','phat-loi','Luyện phạt lỗi'],
 the:['Lỗi này không mất quân ngay. Khi không có đòn, tìm quân kém nhất của mình và cho nó chỗ tốt hơn.','hoc-16','Học: đọc cấu trúc tốt','hoc-11','Học: kế hoạch sau nước 10']};
const G={p:1,n:3,b:3,r:5,q:9,k:0},luc=(c,ben)=>c.board().flat().reduce((s,p)=>s+(p?(p.color===ben?1:-1)*G[p.type]:0),0);
// chênh lệch quân của ben sau tối đa n nước đi theo pv, dừng ở chỗ không còn ăn qua ăn lại
function doi(fen,pv,ben,n){const c=new Chess(fen),d=luc(c,ben);let r=0;for(const u of pv.slice(0,n)){let m;try{m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{break}if(!m)break;r=luc(c,ben)-d}return r}
/** H nước, F thế, E điểm từng thế, cua lỗi của người chơi. Trả danh sách {i,k,p} và ghi vào S.loi. */
export function ghiVan(H,F,E,cua,ben,tb){const ds=cua.map(l=>{const i=l.i,s=ben==='w'?1:-1,tr=s*E[i].w,sau=s*E[i+1].w,m=H[i],an=m.captured?G[m.captured]:0;let k='the';
  if(tr>9000&&sau<9000)k='lochieu';else if(sau<-9000&&tr>-9000)k='bichieu';
  else{const pv=E[i+1].pv||[],mat=Math.min(0,doi(F[i+1],pv,ben,4))+an;if(mat<=-2)k=pv[0]?.slice(2,4)===m.to?'bieu':'mat';else if(doi(F[i],E[i].pv||[],ben,6)-Math.max(0,an)>=2)k='bolo'}
  const quan=new Chess(F[i]).board().flat().filter(p=>p&&!'pk'.includes(p.type)).length;return{i,k,p:quan<=6?'tan':i<24?'khai':'trung'}});
 let h=5381;for(const x of ben+H.map(m=>m.san).join(' '))h=(h*33^x.charCodeAt(0))>>>0;S.loi['v'+h.toString(36)]={t:Date.now(),ben,n:H.filter(m=>m.color===ben).length,tb:Math.round(tb*10)/10,ds:ds.map(({k,p})=>({k,p}))};
 const cu=Object.entries(S.loi).sort((a,b)=>b[1].t-a[1].t);for(const[k]of cu.slice(80))delete S.loi[k];return ds}
export function tongKet(){const V=Object.values(S.loi).sort((a,b)=>b.t-a.t),D=V.flatMap(v=>v.ds),dem=(o,f)=>Object.entries(o).map(([k,t])=>[t,D.filter(d=>d[f]===k).length,k]).sort((a,b)=>b[1]-a[1]),k=dem(LOAI,'k'),p=dem(LUC,'p');
 // lời khuyên nhắm vào loại hay gặp nhất, ưu tiên lỗi cụ thể hơn là "thế trận"
 const cu=k.filter(x=>x[2]!=='the'&&x[1]),nhat=cu[0]&&cu[0][1]>=2?cu[0][2]:k[0][1]?k[0][2]:null;
 const doan=!D.length?'':{khai:'Phần lớn lỗi nằm trong 12 nước đầu. <a href="#khai-cuoc">Ôn khai cuộc</a> sẽ đỡ nhanh nhất.',trung:'Phần lớn lỗi nằm ở trung cuộc, lúc đã hết bài thuộc. <a href="#bai-tap">Bài chiến thuật</a> mỗi ngày là thuốc chính.',tan:'Phần lớn lỗi nằm ở tàn cuộc. Đánh các <a href="#the-co">thế tàn cuộc với máy</a>.'}[p[0][2]];
 return{van:V.length,loi:D.length,k,p,nhat,doan,gan:V.slice(0,8)}}
