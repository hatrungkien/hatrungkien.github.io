// Tiến độ: lưu trong trình duyệt và đồng bộ giữa các thiết bị qua db của trang (chỉ chủ trang đọc được).
const K='co-vua-v1';
const RONG=()=>({hoc:{},kc:{},bt:{r:900,n:0,ok:0,seen:{}},sai:{},tc:{},van:[],ngay:{},pl:{},loi:{},nh:{},t:0});
export let S=RONG();try{S={...S,...JSON.parse(localStorage.getItem(K)||'{}')}}catch{}
let ref=null,hen=0,ban=false,can=false;const nghe=[];export const khiDoi=f=>nghe.push(f);
export const homNay=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const NGAY=864e5;
export function dem(loai){const h=S.ngay[homNay()]??={};h[loai]=(h[loai]||0)+1}
/** Kỷ lục luyện nhanh: chỉ tăng. Trả true nếu vừa phá kỷ lục. */
export const kyLuc=(k,n)=>n>(S.nh[k]||0)&&(S.nh[k]=n,true);
export const demNay=l=>S.ngay[homNay()]?.[l]||0;
const lon=(x={},y={})=>{const r={...x};for(const k in y)r[k]=Math.max(r[k]||0,y[k]);return r};
// gộp hai bản: không thiết bị nào làm mất tiến độ của thiết bị kia
function gop(a,b){const moi=(a.t||0)>=(b.t||0)?a:b,cu=moi===a?b:a,g=(x={},y={})=>{const r={...x};for(const k in y)if(!r[k]||(y[k].t||0)>(r[k].t||0))r[k]=y[k];return r};
 const ng={};for(const d of new Set([...Object.keys(a.ngay||{}),...Object.keys(b.ngay||{})])){ng[d]={};for(const o of[a.ngay?.[d],b.ngay?.[d]])for(const k in o||{})ng[d][k]=Math.max(ng[d][k]||0,o[k])}
 const van=[...new Map([...(cu.van||[]),...(moi.van||[])].map(v=>[v.t,v])).values()].sort((x,y)=>y.t-x.t).slice(0,20);
 return{...RONG(),...moi,hoc:{...cu.hoc,...moi.hoc},tc:{...cu.tc,...moi.tc},kc:g(moi.kc,cu.kc),sai:g(moi.sai,cu.sai),pl:g(moi.pl,cu.pl),loi:g(moi.loi,cu.loi),nh:lon(a.nh,b.nh),bt:{...moi.bt,n:Math.max(a.bt.n,b.bt.n),ok:Math.max(a.bt.ok,b.bt.ok),seen:{...cu.bt?.seen,...moi.bt?.seen}},ngay:ng,van}}
const giu=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch{}};
const bao=t=>{const e=document.getElementById('luu');if(e)e.textContent=t};
async function day(){if(!ref)return;if(ban){can=true;return}ban=true;try{await ref.set({du:JSON.stringify(S)});bao('Tiến độ đã đồng bộ.')}catch{bao('Tiến độ mới lưu trên máy này.')}ban=false;if(can){can=false;day()}}
export function luu(){S.t=Date.now();giu();clearTimeout(hen);hen=setTimeout(day,1500)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&hen){clearTimeout(hen);hen=0;day()}});
(async()=>{const db=await window.claude?.use?.('db'),u=await window.claude?.use?.('user');if(!db||!u){bao('Tiến độ lưu trên máy này.');return}
 const id=await u.id();if(!id)return;const r=db.doc('data/users/'+id+'/covua');
 r.onSnapshot(s=>{if(s.metadata?.fromCache)return;let b=null;if(s.exists)try{b=JSON.parse(s.data().du)}catch{}
  const truoc=JSON.stringify(S);if(b)S=gop(S,b);const lan1=!ref;ref=r;giu();if(JSON.stringify(S)!==truoc)nghe.forEach(f=>f());
  if(lan1&&S.t&&JSON.stringify(S)!==JSON.stringify(b))day();bao('Tiến độ đã đồng bộ.')},()=>bao('Tiến độ mới lưu trên máy này.'))})().catch(()=>bao('Tiến độ lưu trên máy này.'));
