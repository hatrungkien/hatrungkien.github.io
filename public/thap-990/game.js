{
const $=s=>document.querySelector(s), app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const day=(d=new Date())=>Math.floor((d-d.getTimezoneOffset()*6e4)/864e5);
const fmtDay=n=>{const d=new Date(n*864e5);return d.getUTCDate()+'/'+(d.getUTCMonth()+1)};
const POS={n:'danh từ',v:'động từ',a:'tính từ',d:'trạng từ',p:'cụm từ nối',x:'từ của bạn'};
const W=FLOORS.flatMap((f,fi)=>f.words.trim().split('\n').map(l=>{const[id,pos,vi,syn,ex]=l.split('|');return{id,pos,vi,syn,ex,f:fi}}));
const BY={};W.forEach(w=>BY[w.id]=w);
const P5=PART5.trim().split('\n').map(l=>l.split('|')),P2=PART2.trim().split('\n').map(l=>l.split('|'));
const GAP=[0,1,3,7,16,35,90]; // số ngày chờ ôn theo cấp nhớ

/* ---------- tiến độ ---------- */
const KEY='thap990';
const blank=()=>({v:1,ep:0,w:{},days:{},fl:0,cus:{},best:{},set:{goal:12,rate:1,voice:'auto',sfx:1,t:0}});
const tidy=s=>{const b=blank();return s&&typeof s=='object'?{...b,...s,set:{...b.set,...s.set}}:b};
// Gộp hai bản lưu (hai thiết bị) mà không mất gì
const merge=(a,b)=>{a=tidy(a);b=tidy(b);if(a.ep!==b.ep)return a.ep>b.ep?a:b;
 const o={...a,w:{...a.w},days:{...a.days},cus:{...a.cus},best:{...a.best}};
 for(const k in b.w)if(!o.w[k]||b.w[k][4]>o.w[k][4])o.w[k]=b.w[k];
 for(const k in b.days)o.days[k]=(o.days[k]||[0,0]).map((v,i)=>Math.max(v,b.days[k][i]||0));
 for(const k in b.cus)if(!o.cus[k]||b.cus[k].t>o.cus[k].t)o.cus[k]=b.cus[k];
 for(const k in b.best)o.best[k]=Math.max(o.best[k]||0,b.best[k]);
 o.fl=Math.max(a.fl,b.fl);if(b.set.t>a.set.t)o.set=b.set;return o};
let st;try{st=tidy(JSON.parse(localStorage.getItem(KEY)))}catch{st=blank()}
let cloud=null,ready=false,timer=0,busy=false,again=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}clearTimeout(timer);timer=setTimeout(push,1500)};
async function push(){if(!cloud||!ready)return;if(busy){again=true;return}busy=true;
 try{await cloud.set(JSON.parse(JSON.stringify(st)))}catch{toast('Chưa đồng bộ được. Tiến độ vẫn được lưu trên trình duyệt này.')}
 busy=false;if(again){again=false;push()}}
addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);push()}});

const today=()=>st.days[day()]||(st.days[day()]=[0,0]);
const customs=()=>Object.values(st.cus).filter(c=>!c.del).map(c=>({id:c.id,pos:'x',vi:c.vi,syn:'',ex:c.ex||'',f:-1}));
const find=id=>BY[id]||customs().find(c=>c.id===id);
const stage=id=>st.w[id]?st.w[id][0]:0;
const due=()=>Object.keys(st.w).filter(id=>st.w[id][1]<=day()&&find(id)).sort((a,b)=>st.w[a][1]-st.w[b][1]);
const inFloor=f=>f<0?customs():W.filter(w=>w.f===f);
const learned=f=>inFloor(f).filter(w=>st.w[w.id]).length;
const height=()=>Math.round(990*W.reduce((s,w)=>s+Math.min(stage(w.id),5)/5,0)/W.length);
const streak=()=>{let d=day(),n=0;if(!(st.days[d]?.[0]>0))d--;while(st.days[d]?.[0]>0){n++;d--}return n};
// Cập nhật cấp nhớ sau khi một từ đã xong mọi câu trong ca
function commit(id,ok){const w=st.w[id]?[...st.w[id]]:null,t=Date.now();
 if(!w){today()[1]++;st.w[id]=[1,day()+1,ok?0:1,ok?1:0,t];return}
 if(ok){w[3]++;if(w[1]<=day()){w[0]=Math.min(6,w[0]+1);w[1]=day()+GAP[w[0]]}}
 else{w[2]++;w[0]=Math.max(1,w[0]-2);w[1]=day()+1}
 w[4]=t;st.w[id]=w}

/* ---------- âm thanh ---------- */
let tts=null,tok=0,ac=null;
const VO=['buttery','glassy'];
const enVoices=()=>('speechSynthesis'in window?speechSynthesis.getVoices():[]).filter(v=>/^en[-_]/i.test(v.lang));
async function say(lines){const my=++tok,rate=+st.set.rate||1;
 if(tts&&!st.set.voice.startsWith('b:')){try{await tts.speak(lines.map((t,i)=>({text:t,voice:VO[i?1:0],rate,language:'en'})));return}
  catch(e){if(my!==tok||e?.code==='viewer_stopped')return;if(e?.code==='not_granted')tts=null}}
 if(!('speechSynthesis'in window))return mute(my);
 speechSynthesis.cancel();const vs=enVoices(),pick=vs.find(v=>'b:'+v.name===st.set.voice);let began=false;
 lines.forEach((t,i)=>{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=rate*.95;const v=pick||(vs.length&&vs[(i?1:0)%vs.length]);if(v){u.voice=v;u.lang=v.lang}
  u.onstart=()=>began=true;u.onerror=e=>{if(!/cancel|interrupt/.test(e.error))mute(my)};speechSynthesis.speak(u)});
 setTimeout(()=>{if(!began)mute(my)},3500)}
function mute(my){if(my!==tok)return;toast('Không phát được âm thanh ở đây, nên câu nghe được hiện bằng chữ.');if(S&&S.q?.[S.i]&&!S.show){S.show=true;draw()}}
const hush=()=>{tok++;try{tts?.stop()}catch{}if('speechSynthesis'in window)speechSynthesis.cancel()};
function beep(ok){if(!st.set.sfx)return;try{ac=ac||new AudioContext();(ok?[660,880]:[220,165]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type=ok?'triangle':'sawtooth';o.frequency.value=f;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.17)})}catch{}}
let tt;const toast=m=>{const e=$('#toast');e.textContent=m;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,4500)};

/* ---------- tạo câu hỏi ---------- */
const bits=s=>s.toLowerCase().split(/[,;()]/).map(x=>x.trim()).filter(Boolean);
const near=(a,b)=>a.id===b.id||a.syn&&(a.syn===b.syn||a.syn===b.id||b.syn===a.id)||bits(a.vi).some(x=>bits(b.vi).includes(x));
function others(w,field,far){let p=W.filter(x=>!near(w,x)&&(w.pos==='x'?x.pos==='n':x.pos===w.pos));if(far){const q=p.filter(x=>x.f!==w.f);if(q.length>=3)p=q}
 const out=[];for(const x of shuf(p)){if(out.every(o=>!near(o,x)))out.push(x);if(out.length===3)break}return out.map(x=>x[field])}
const hasEx=w=>/\*.+?\*/.test(w.ex);
function mk(k,id){const w=find(id);if(k==='syn'&&!w.syn||k==='cloze'&&!hasEx(w))k='rev';
 if(k==='learn'||k==='spell')return{k,id};
 const f={mean:'vi',ear:'vi',rev:'id',cloze:'id',syn:'syn'}[k],o=shuf([w[f],...others(w,f,k==='cloze')]);
 return{k,id,o,a:o.indexOf(w[f])}}
const p5q=i=>{const[t,...r]=P5[i],o=shuf(r.slice(0,4));return{k:'p5',t,o,a:o.indexOf(r[0]),why:r[4]}};
const p2q=i=>{const[t,...r]=P2[i],o=shuf(r.slice(0,3));return{k:'p2',t,o,a:o.indexOf(r[0]),why:r[3]}};
const revKind=s=>['mean','cloze','ear','spell','syn','cloze','syn'][s]||'mean';

/* ---------- ván chơi ---------- */
let S=null,cur=Math.min(st.fl,11),tick=0;
const run=o=>{S={i:0,ok:0,n:0,xp:0,res:{},pick:null,show:false,...o};S.total=S.q?.length;draw();scrollTo(0,0);intro()};
const freshOf=f=>inFloor(f).filter(w=>!st.w[w.id]);
function shift(f){const nw=freshOf(f).slice(0,6).map(w=>w.id),rv=due().filter(id=>!nw.includes(id)).slice(0,nw.length?8:16);let q=rv.map(id=>mk(revKind(stage(id)),id));
 for(let i=0;i<nw.length;i+=3){const g=nw.slice(i,i+3);q.push(...g.map(id=>mk('learn',id)),...shuf(g).map(id=>mk('mean',id)))}
 q.push(...shuf(nw).map(id=>mk('cloze',id)),...shuf(nw).map((id,i)=>mk(i%2?'ear':'spell',id)));
 if(!q.length)q=shuf(inFloor(f)).sort((a,b)=>stage(a.id)-stage(b.id)).slice(0,10).map(w=>mk(revKind(1+Math.random()*4|0),w.id));
 if(q.length)run({mode:'shift',f,q})}
const start={
 boss(){const k=['cloze','syn','ear','cloze','mean'];run({mode:'boss',f:cur,hp:3,q:shuf(inFloor(cur)).slice(0,15).map((w,i)=>mk(k[i%5],w.id))})},
 lift(){run({mode:'lift',f:cur,left:60,q:[liftQ()]});clearInterval(tick);tick=setInterval(()=>{if(S?.mode!=='lift'||S.end)return clearInterval(tick);S.left--;if(S.left<=0)finish();else{const b=$('.time b'),t=$('#sec');if(b)b.style.width=Math.min(100,S.left/.6)+'%';if(t)t.textContent=S.left+' giây'}},1000)},
 p2(){run({mode:'p2',f:2,q:shuf(P2.keys()).slice(0,10).map(p2q)})},
 p5(){run({mode:'p5',f:1,q:shuf(P5.keys()).slice(0,12).map(p5q)})},
 pair(){const known=W.filter(w=>st.w[w.id]),src=shuf(known.length>=12?known:inFloor(cur)),g=[];for(const w of src){if(g.every(x=>!near(x,w)))g.push(w);if(g.length===6)break}
  run({mode:'pair',f:cur,l:shuf(g.map(w=>w.id)),r:shuf(g.map(w=>w.id)),done:[],sel:null,miss:0})}};
function liftQ(){const p=W.filter(w=>w.f<=Math.min(st.fl,11));return mk(Math.random()<.5?'mean':'rev',p[Math.random()*p.length|0].id)}
function heard(q){return q.k==='p2'?[q.t,...q.o.map((o,i)=>'ABC'[i]+'. '+o)]:[q.id]}
function intro(){const q=S?.q?.[S.i];if(q&&!S.end&&(q.k==='learn'||q.k==='ear'||q.k==='p2'))say(heard(q))}
function gain(n){S.xp+=n;today()[0]+=n}
function answer(p,typed){const q=S.q[S.i];if(S.pick!==null||S.end)return;
 const ok=q.k==='spell'?plain(typed)===plain(q.id):p===q.a;
 S.pick=q.k==='spell'?typed:p;S.right=ok;S.n++;beep(ok);
 if(ok){S.ok++;gain(S.hint?5:10)}
 if(S.mode==='shift'){if(q.id){S.res[q.id]=S.res[q.id]!==false&&ok;if(!ok)S.q.push({...mk(q.k,q.id),redo:1});
   if(!S.q.slice(S.i+1).some(x=>x.id===q.id))commit(q.id,S.res[q.id])}}
 else if(!ok&&q.id&&st.w[q.id])commit(q.id,false);
 if(S.mode==='boss'&&!ok)S.hp--;
 save();
 if(S.mode==='lift'){S.left=ok?Math.min(60,S.left+1):Math.max(1,S.left-3);draw();const s=S;setTimeout(()=>{if(S===s&&!S.end)next()},ok?220:1100);return}
 draw();$('#next')?.focus({preventScroll:true});
 if(q.k!=='p2'&&q.id)say([q.id])}
function next(){if(!S)return;if(S.mode==='lift')S.q.push(liftQ());hush();
 if(S.mode==='boss'&&S.hp<=0)return finish();
 S.i++;S.pick=null;S.show=false;S.hint=false;if(S.i>=S.q.length)return finish();draw();$('#typed')?.focus();intro()}
function finish(){clearInterval(tick);S.end=true;
 if(S.mode==='boss'){S.win=S.hp>0;if(S.win){gain(50);if(S.f===st.fl){st.fl=S.f+1;S.up=true;cur=Math.min(st.fl,11)}}}
 if(S.mode==='lift'||S.mode==='pair'){const v=S.mode==='lift'?S.ok:Math.max(0,10-S.miss);S.rec=v>(st.best[S.mode]||0);if(S.rec)st.best[S.mode]=v}
 save();draw();$('#next')?.focus()}
function quit(){clearInterval(tick);hush();S=null;draw()}

/* ---------- vẽ ---------- */
const spk=(t,txt='')=>`<button class="spk ${txt?'':'ic'}" data-say="${esc(t)}" aria-label="Nghe ${txt?'lại':esc(t)}">${SPK}${txt}</button>`;
const gapped=(ex,fill)=>{const m=ex.match(/^(.*?)\*(.+?)\*(.*)$/);if(!m)return esc(ex);
 return fill?esc(m[1])+`<mark>${esc(m[2])}</mark>`+esc(m[3]):esc(m[1].replace(/\b(a)n? $/i,'$1(n) '))+'<span class="gap">&nbsp;</span>'+esc(m[3])};
const ASK={mean:'Từ này nghĩa là gì?',rev:'Từ nào có nghĩa này?',cloze:'Chọn từ điền vào chỗ trống',ear:'Nghe và chọn nghĩa đúng',syn:'Chọn cách nói gần nghĩa nhất với từ được tô',spell:'Viết từ tiếng Anh',p5:'Part 5: chọn đáp án hoàn thành câu',p2:'Part 2: nghe câu hỏi và chọn câu đáp phù hợp',learn:'Từ mới'};
const MODE={shift:'Ca học',boss:'Phỏng vấn thăng chức',lift:'Thang máy tốc độ',p2:'Part 2',p5:'Part 5',pair:'Ghép paraphrase'};
function qView(){const q=S.q[S.i],w=q.id&&find(q.id),done=S.pick!==null;let h=`<p class="soft">${ASK[q.k]}${q.redo?' (làm lại câu sai)':''}</p>`;
 if(q.k==='learn')return h+`<p class="ask big">${esc(w.id)}</p><div class="row">${spk(w.id,'Nghe từ')}${w.ex?spk(w.ex.replace(/\*/g,''),'Nghe câu'):''}</div><p class="ask">${esc(w.vi)} <span class="soft small">${POS[w.pos]}</span></p>${w.ex?`<p>${gapped(w.ex,1)}</p>`:''}${w.syn?`<p>TOEIC hay thay bằng: <b>${esc(w.syn)}</b></p>`:''}<button class="btn go" id="next">Đã nhớ, tiếp</button>`;
 if(q.k==='mean')h+=`<p class="ask big">${esc(w.id)}</p>`;
 if(q.k==='rev')h+=`<p class="ask">${esc(w.vi)}</p>`;
 if(q.k==='cloze')h+=`<p class="ask">${gapped(w.ex,done)}</p>`;
 if(q.k==='syn')h+=`<p class="ask">${gapped(w.ex,1)}</p>`;
 if(q.k==='p5')h+=`<p class="ask">${done?esc(q.t).replace('___',`<mark>${esc(q.o[q.a])}</mark>`):esc(q.t).replace('___','<span class="gap">&nbsp;</span>')}</p>`;
 if(q.k==='ear')h+=done||S.show?`<p class="ask big">${esc(w.id)}</p>`:`<div>${`<button class="spk" id="replay">${SPK}Nghe lại</button>`}</div>`;
 if(q.k==='p2')h+=(done||S.show?`<p class="ask">${esc(q.t)}</p>`:'')+`<div><button class="spk" id="replay">${SPK}Nghe lại</button></div>`;
 if(q.k==='spell')h+=`<p class="ask">${esc(w.vi)}</p>${hasEx(w)?`<p>${gapped(w.ex,done)}</p>`:''}`+(done?'':`<form class="row" id="sp"><input id="typed" aria-label="Từ tiếng Anh" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(w.id[0])}… (${w.id.length} ký tự)"><button class="btn go">Kiểm tra</button></form>`);
 else h+=`<div class="opts">${q.o.map((o,i)=>`<button class="opt ${done?i===q.a?'r':i===S.pick?'x':'':''}" data-o="${i}" ${done?'disabled':''}><kbd>${q.k==='p2'?'ABC'[i]:i+1}</kbd>${q.k==='p2'&&!done&&!S.show?`Câu ${'ABC'[i]}`:esc(o)}</button>`).join('')}</div>`;
 if(!done&&(q.k==='cloze'||q.k==='spell')&&S.mode!=='boss')h+=S.hint?`<p>Gợi ý: <b>${q.k==='cloze'?esc(w.vi):esc([...w.id].map((c,i,a)=>i<2||i===a.length-1||c===' '?c:'·').join(''))}</b></p>`:`<div><button class="btn" id="hint">Gợi ý (còn 5 điểm)</button></div>`;
 if(done&&S.mode!=='lift')h+=`<div class="fb ${S.right?'':'no'}" role="status"><b>${S.right?'Đúng rồi':'Chưa đúng'}${!S.right&&q.k==='spell'?`. Bạn viết “${esc(S.pick||'(trống)')}”`:''}</b>${q.why?`<span>${esc(q.why)}</span>`:`<span><b>${esc(w.id)}</b> (${POS[w.pos]}): ${esc(w.vi)}${w.syn?`. Gần nghĩa: ${esc(w.syn)}`:''}</span>${w.ex&&!['cloze','syn','spell'].includes(q.k)?`<span>${gapped(w.ex,1)}</span>`:''}`}</div><button class="btn go" id="next">Tiếp tục</button>`;
 return h}
function pairView(){return`<p class="soft">Nối mỗi từ với cách nói gần nghĩa. Đây là kỹ năng chính của Part 3, 4 và 7.</p><div class="pairs">${S.l.map((id,i)=>[['l',id],['r',S.r[i]]].map(([s,x])=>{const d=S.done.includes(x);return`<button class="opt ${d?'done':''} ${S.sel&&S.sel[0]===s&&S.sel[1]===x?'sel':''}" data-p="${s}" data-id="${esc(x)}" ${d?'disabled':''}>${esc(s==='l'?x:find(x).syn)}</button>`}).join('')).join('')}</div>${S.msg?`<div class="fb ${S.good?'':'no'}" role="status">${S.msg}</div>`:''}`}
function endView(){const bad=Object.keys(S.res).filter(id=>!S.res[id]);let t,b='';
 if(S.mode==='boss'){t=S.win?(S.up?(st.fl>11?'Bạn đã lên sân thượng 990':`Bạn được lên tầng ${S.f+2}`):'Bạn vượt qua phỏng vấn'):'Lần này chưa đậu';b=S.win?(S.up&&st.fl<=11?`Chào mừng đến ${FLOORS[st.fl].name}. Các từ chưa học ở tầng cũ vẫn chờ bạn.`:''):`Bạn trả lời đúng ${S.ok}/${S.n} câu. Học thêm một ca ở tầng này rồi thử lại.`}
 else if(S.mode==='lift'){t=`Thang lên được ${S.ok} tầng`;b=S.rec?'Kỷ lục mới của bạn.':`Kỷ lục hiện tại: ${st.best.lift||0} tầng.`}
 else if(S.mode==='pair'){t='Đã ghép xong 6 cặp';b=S.miss?`Bạn nối nhầm ${S.miss} lần.`:'Không nhầm lần nào.'}
 else{t=S.mode==='shift'?'Hết ca học':`Đúng ${S.ok}/${S.n} câu`;b=S.mode==='shift'?`Đúng ${S.ok}/${S.n} lượt. ${due().length?`Còn ${due().length} từ đến hạn ôn hôm nay.`:'Hôm nay không còn từ nào đến hạn ôn.'}`:''}
 return`<h1>${t}</h1><p>${b}</p><p><b>+${S.xp} điểm</b> hôm nay</p>${bad.length?`<div><h3>Từ cần nhìn lại</h3>${bad.map(id=>{const w=find(id);return`<p>${esc(w.id)}: ${esc(w.vi)}</p>`}).join('')}</div>`:''}<div class="row"><button class="btn go" id="next">Về tòa tháp</button><button class="btn" id="more">${S.mode==='boss'&&!S.win?'Phỏng vấn lại':'Chơi tiếp'}</button></div>`}
function playView(){const p=S.end?(S.mode==='boss'&&!S.win?40:86):S.mode==='pair'?S.done.length/6*80:S.mode==='lift'?S.ok*8%84:S.i/S.q.length*(S.mode==='boss'?70:84);
 return`<section class="play"><div class="box"><div class="scene">${room(Math.max(0,S.f))}<div class="me" style="left:${3+p}%">${sprite(HERO)}</div>${S.mode==='boss'?`<div class="boss">${sprite(BOSS)}</div>`:''}</div>
 ${S.end?'':`<div class="hud"><span>${MODE[S.mode]}</span>${S.mode==='boss'?`<span class="hp" role="img" aria-label="Còn ${S.hp} mạng">${[0,1,2].map(i=>HEART(i<S.hp)).join('')}</span>`:''}<span class="soft">${S.mode==='lift'?`<span id="sec">${S.left} giây</span>, ${S.ok} tầng`:S.mode==='pair'?S.done.length+'/6':S.i+1+'/'+S.q.length}</span><button class="btn" id="quit">Thoát</button></div>`}
 <div class="q">${S.mode==='lift'&&!S.end?`<div class="time"><b style="width:${S.left/.6}%"></b></div>`:''}${S.end?endView():S.mode==='pair'?pairView():qView()}</div></div></section>`}

function homeView(){const f=FLOORS[cur],lock=cur>st.fl,nw=Math.min(6,freshOf(cur).length),rv=Math.min(nw?8:16,due().length),t=st.days[day()]||[0,0],n=learned(cur);
 return`<section class="home"><div class="sky">${FAR}<div class="scrl" tabindex="-1"><div class="tower">${roof(st.fl>11)}${FLOORS.map((x,i)=>{const k=learned(i);return`<button class="fl ${i>st.fl?'lock':''}" data-f="${i}" aria-pressed="${i===cur}" aria-label="Tầng ${i+1}, ${x.name}, ${i>st.fl?'chưa mở':`đã học ${k}/36 từ`}"><span class="shaft">${i===Math.min(st.fl,11)&&st.fl<12?`<span class="car">${sprite(HERO)}</span>`:''}</span><span><span class="rm">${room(i)}${i>st.fl?PADLOCK:''}</span><span class="lab">${i+1}. ${x.name}<i><b style="width:${k/36*100}%"></b></i>${k}/36</span></span></button>`}).reverse().join('')}${lobby}</div></div></div>
 <div class="side"><div><h1>${f.name}</h1><p class="soft">Tầng ${cur+1}. ${f.topic}. Đã học ${n}/36 từ.</p></div>
 <div class="acts">${lock?`<p>Tầng này còn khóa. Hãy đậu phỏng vấn ở tầng ${st.fl+1} trước.</p><button class="btn go" data-f="${st.fl}">Đến tầng ${st.fl+1}</button>`
 :`<button class="btn go" id="shift">${nw||rv?'Vào ca: '+[nw&&nw+' từ mới',rv&&rv+' từ ôn'].filter(Boolean).join(', '):'Luyện lại từ của tầng này'}</button>
 <button class="btn" id="boss">${cur===st.fl?(cur===11?'Phỏng vấn lên sân thượng 990':`Phỏng vấn lên tầng ${cur+2}`):'Phỏng vấn lại tầng này'}</button><p class="small soft">Phỏng vấn gồm 15 câu, được sai tối đa 2 câu. Đã vững tầng này thì bạn có thể thi luôn.</p>`}</div>
 <div class="today"><div><span class="num">${height()}<small>/990</small></span><span class="small soft">độ cao, theo số từ đã nhớ chắc</span></div><div><span class="num">${t[1]}/${st.set.goal}</span><span class="small soft">từ mới hôm nay</span></div><div><span class="num">${streak()}</span><span class="small soft">ngày học liên tiếp</span></div></div>
 <div><h2 style="margin-bottom:10px">Phòng luyện</h2><div class="drill">${[['p2','Nghe Part 2','10 câu hỏi đáp, đủ bẫy âm'],['p5','Part 5','12 câu ngữ pháp, từ loại'],['pair','Ghép paraphrase','Nối từ với cách nói khác'],['lift','Thang máy tốc độ',`60 giây, kỷ lục ${st.best.lift||0} tầng`]].map(d=>`<button data-m="${d[0]}"><b>${d[1]}</b><span class="small soft">${d[2]}</span></button>`).join('')}</div></div></div></section>`}

let nb={q:'',f:'all',s:'all',lim:40},draft='';
function rows(){const all=[...customs(),...W],q=nb.q.toLowerCase().trim();
 const r=all.filter(w=>(nb.f==='all'||w.f===+nb.f)&&(!q||[w.id,w.vi,w.syn].some(x=>x.toLowerCase().includes(q)))&&(nb.s==='all'||(nb.s==='on'?st.w[w.id]:nb.s==='new'?!st.w[w.id]:nb.s==='due'?st.w[w.id]&&st.w[w.id][1]<=day():(st.w[w.id]?.[2]||0)>1)));
 return`<p class="soft">${r.length} từ</p>${r.slice(0,nb.lim).map(w=>`<div class="w">${spk(w.id)}<div><b>${esc(w.id)}</b> <span class="soft small">${POS[w.pos]}</span><br>${esc(w.vi)}${w.syn?` <span class="soft">(${esc(w.syn)})</span>`:''}${w.ex?`<p class="soft small">${gapped(w.ex,1)}</p>`:''}${w.f<0?`<button class="btn small" data-del="${esc(w.id)}">Xóa từ này</button>`:''}</div><div class="dots" role="img" aria-label="Mức nhớ ${stage(w.id)} trên 6">${[1,2,3,4,5,6].map(i=>`<i class="${stage(w.id)>=i?'on':''}"></i>`).join('')}</div></div>`).join('')}${r.length>nb.lim?'<button class="btn" id="lim">Xem thêm</button>':''}${r.length?'':'<p>Không có từ nào khớp. Thử bỏ bớt bộ lọc.</p>'}`}
const opt=(v,t,c)=>`<option value="${esc(v)}" ${String(v)===String(c)?'selected':''}>${esc(t)}</option>`;
function noteView(){const c=customs();return`<section class="page"><h1>Sổ từ</h1><div class="tools"><input id="nq" type="search" placeholder="Tìm từ, nghĩa hoặc từ gần nghĩa" aria-label="Tìm từ" value="${esc(nb.q)}"><select id="nf" aria-label="Tầng">${opt('all','Mọi tầng',nb.f)}${opt(-1,'Từ của tôi',nb.f)}${FLOORS.map((f,i)=>opt(i,`${i+1}. ${f.name}`,nb.f)).join('')}</select><select id="ns" aria-label="Trạng thái">${[['all','Mọi trạng thái'],['on','Đã học'],['due','Đến hạn ôn'],['bad','Hay sai'],['new','Chưa học']].map(x=>opt(...x,nb.s)).join('')}</select></div>
 <div id="rows">${rows()}</div>
 <div class="acts"><h2>Thêm từ của bạn</h2><p>Gặp từ lạ khi làm đề thì thêm vào đây, mỗi dòng một từ: <b>từ | nghĩa | câu ví dụ</b>. Câu ví dụ có thể bỏ trống.</p><textarea id="add" rows="4" aria-label="Danh sách từ" placeholder="amicable | thân thiện | They reached an amicable agreement.">${esc(draft)}</textarea><div class="row"><button class="btn go" id="addb">Thêm vào sổ</button>${c.length?`<button class="btn" id="mine">Học từ của tôi (${c.length})</button>`:''}</div></div></section>`}
function planView(){const g=+st.set.goal,left=W.filter(w=>!st.w[w.id]).length,days=Math.ceil(left/g),end=day()+days;let acc=0;const tot=Math.max(1,days);
 return`<section class="page"><div class="band"><h1>${left?`Học hết 432 từ vào khoảng ${fmtDay(end)}`:'Bạn đã học hết 432 từ'}</h1><p>${left?`Còn ${left} từ, mỗi ngày ${g} từ mới, tức khoảng ${days} ngày.`:'Giờ chỉ cần ôn đúng hạn và làm đề.'} Sau đó cần thêm khoảng 2 tháng ôn cách quãng để các từ cuối vào trí nhớ dài hạn.</p></div>
 <div><h2 style="margin-bottom:12px">Lịch lên tầng</h2><div class="gantt">${FLOORS.map((f,i)=>{const n=36-learned(i),a=acc/g,l=n/g;acc+=n;return`<div class="${n?'':'ok'}"><span>${i+1}. ${f.name}</span><span><b style="${n?`left:${a/tot*100}%;width:${Math.max(1.5,Math.min(l/tot*100,100-a/tot*100))}%`:'left:0;width:100%'}"></b></span><span>${n?fmtDay(day()+Math.floor(a)):'xong'}</span></div>`}).join('')}</div></div>
 <div class="cols"><div><h2>Mỗi ngày, khoảng 30 phút</h2><ol><li>Ôn hết từ đến hạn trước khi học từ mới.</li><li>Học ${Math.ceil(g/6)} ca, mỗi ca 6 từ mới. Đọc to từ và câu ví dụ.</li><li>Một lượt Part 2 hoặc Part 5, đổi luân phiên.</li><li>Một ván ghép paraphrase để quen cách đề đổi chữ.</li></ol></div>
 <div><h2>Mỗi tuần</h2><ol><li>Phỏng vấn một tầng.</li><li>Làm một đề có bấm giờ: 45 phút nghe, 75 phút đọc.</li><li>Chép từ lạ trong đề vào Sổ từ.</li><li>Nghe lại các câu sai của Part 3 và 4, nói theo từng câu.</li></ol></div>
 <div><h2>Để chạm 990</h2><ol><li>432 từ ở đây là lõi hay gặp, chưa phải toàn bộ vốn từ của đề.</li><li>Khi xong tầng 12, tăng lên 2 đến 3 đề đầy đủ mỗi tuần.</li><li>Độ cao trong game đo số từ bạn nhớ, không phải điểm TOEIC dự đoán. Điểm thật chỉ biết qua đề đầy đủ.</li></ol></div></div>
 <div class="acts"><h2>Cài đặt</h2><div class="cols"><label>Từ mới mỗi ngày<select id="goal">${[6,12,18,24,30].map(n=>opt(n,n+' từ',g)).join('')}</select></label><label>Tốc độ đọc<select id="rate">${[[.8,'Chậm'],[1,'Bình thường'],[1.2,'Nhanh hơn đề thi']].map(x=>opt(...x,st.set.rate)).join('')}</select></label><label>Giọng đọc<select id="voice">${opt('auto','Tự động',st.set.voice)}${enVoices().slice(0,30).map(v=>opt('b:'+v.name,`${v.name} (${v.lang})`,st.set.voice)).join('')}</select></label><label>Âm báo đúng, sai<select id="sfx">${opt(1,'Bật',st.set.sfx)}${opt(0,'Tắt',st.set.sfx)}</select></label></div><div class="row"><button class="btn" id="reset">${asked?'Bấm lần nữa để xóa toàn bộ tiến độ':'Xóa tiến độ, học lại từ đầu'}</button></div></div></section>`}
let asked=false;
const route=()=>({'#so-tu':'note','#ke-hoach':'plan'})[location.hash]||'home';
let lastTop=null;
function draw(){const v=route();if(v==='home'&&$('.scrl'))lastTop=$('.scrl').scrollTop;
 app.innerHTML=S?playView():v==='note'?noteView():v==='plan'?planView():homeView();
 document.querySelectorAll('nav a').forEach(a=>{const on=!S&&a.hash===(v==='note'?'#so-tu':v==='plan'?'#ke-hoach':'#thap');on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 const sc=$('.scrl');if(sc){if(lastTop===null){const e=sc.querySelector(`[data-f="${cur}"]`);sc.scrollTop=e.offsetTop+e.offsetParent.offsetTop-sc.clientHeight/2+e.offsetHeight/2}else sc.scrollTop=lastTop}}

/* ---------- sự kiện ---------- */
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.say)return say([d.say]);
 if(d.o)return answer(+d.o);
 if(d.f){cur=+d.f;draw();app.querySelector(`.fl[data-f="${cur}"]`)?.focus({preventScroll:true});return}
 if(d.m)return start[d.m]();
 if(d.p)return pick(d.p,d.id);
 if(d.del){st.cus[d.del]={...st.cus[d.del],del:1,t:Date.now()};save();return draw()}
 switch(b.id){
 case'next':return S.end?(lastTop=S.up?null:lastTop,quit()):next();
 case'more':{const m=S.mode,f=S.f;S=null;return m==='shift'?(shift(f),S||draw()):(m==='boss'&&(cur=f),start[m]())}
 case'quit':return quit();
 case'shift':return shift(cur);
 case'boss':return start.boss();
 case'mine':return shift(-1);
 case'hint':S.hint=true;{const t=$('#typed')?.value;draw();if($('#typed')){$('#typed').value=t;$('#typed').focus()}}return;
 case'replay':return say(heard(S.q[S.i]));
 case'lim':nb.lim+=60;$('#rows').innerHTML=rows();return;
 case'addb':{let n=0,skip=0;for(const l of $('#add').value.split('\n')){const[a,vi,x='']=l.split('|').map(s=>s.trim());if(!l.trim())continue;if(!a||!vi||a.length>60||BY[a.toLowerCase()]){skip++;continue}
   const id=a.toLowerCase(),i=x.toLowerCase().indexOf(id),ex=i<0?x:x.slice(0,i)+'*'+x.slice(i,i+id.length)+'*'+x.slice(i+id.length);st.cus[id]={id,vi,ex,t:Date.now()};n++}
  if(!n)return toast(skip?'Chưa thêm được: dòng thiếu nghĩa hoặc từ đã có trong tháp.':'Bạn chưa nhập từ nào.');draft='';nb.f='-1';nb.q='';nb.s='all';save();draw();return toast(`Đã thêm ${n} từ${skip?`, bỏ qua ${skip} dòng`:''}.`)}
 case'reset':if(!asked){asked=true;b.textContent='Bấm lần nữa để xóa toàn bộ tiến độ';return}
  {const set=st.set;asked=false;st={...blank(),ep:st.ep+1,set};cur=0;lastTop=null;save();draw();toast('Đã xóa tiến độ. Bạn bắt đầu lại từ tầng 1.')}}});
function pick(s,id){if(!S.sel||S.sel[0]===s){S.sel=[s,id];return draw()}
 const ok=S.sel[1]===id,l=find(s==='l'?id:S.sel[1]);beep(ok);S.sel=null;S.good=ok;
 if(ok){S.done.push(id);S.ok++;gain(5);S.msg=`<b>${esc(l.id)}</b> = ${esc(l.syn)}: ${esc(l.vi)}`}else{S.miss++;S.msg=`<b>${esc(l.id)}</b> nghĩa là ${esc(l.vi)}. Thử lại nhé.`}
 save();S.done.length===6?finish():draw()}
app.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='sp'&&$('#typed').value.trim())answer(null,$('#typed').value)});
app.addEventListener('input',e=>{if(e.target.id==='nq'){nb.q=e.target.value;nb.lim=40;$('#rows').innerHTML=rows()}if(e.target.id==='add')draft=e.target.value});
app.addEventListener('change',e=>{const t=e.target;if(t.id==='nf'||t.id==='ns'){nb[t.id[1]]=t.value;nb.lim=40;$('#rows').innerHTML=rows()}
 if(['goal','rate','voice','sfx'].includes(t.id)){st.set={...st.set,[t.id]:t.id==='voice'?t.value:+t.value,t:Date.now()};save();if(t.id==='goal'){draw();$('#goal').focus()}else if(t.id!=='sfx')say(['Welcome to the ninety-ninth floor.'])}});
document.addEventListener('keydown',e=>{if(!S||S.end||e.target.matches('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;
 const q=S.q?.[S.i];if(!q)return;const n='1234'.indexOf(e.key)>=0?+e.key-1:q.k==='p2'?'abc'.indexOf(e.key.toLowerCase()):-1;
 if(q.o&&n>=0&&n<q.o.length){e.preventDefault();answer(n)}
 else if(e.key==='Enter'&&!e.target.closest('button')&&$('#next')){e.preventDefault();next()}
 else if(e.key===' '&&$('#replay')&&!e.target.closest('button')){e.preventDefault();say(heard(q))}});
addEventListener('hashchange',()=>{if(S){clearInterval(tick);hush();S=null}asked=false;lastTop=null;draw();scrollTo(0,0)});
if('speechSynthesis'in window)speechSynthesis.getVoices();

/* ---------- khởi động ---------- */
const hot=window.claude?.hot;
const boot=d=>{if(d?.draft)draft=d.draft;if(d?.nb)nb=d.nb;if(d?.S&&d.S.mode!=='lift')S=d.S;if(Number.isInteger(d?.cur))cur=d.cur;draw()};
hot?.snapshot(()=>({draft,nb,S,cur}));
hot?.ready?hot.ready(boot):boot(hot?.data??{});
(async()=>{const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):null;
 use('tts')?.then(t=>tts=t);
 const[db,user]=await Promise.all([use('db'),use('user')]);if(!db||!user)return;
 const id=await user.id();if(!id)return;
 const ref=db.doc('data/users/'+id+'/save');
 ref.onSnapshot(s=>{if(s.metadata?.fromCache&&!s.exists)return;
  const was=JSON.stringify(st),old=st.fl;if(s.exists)st=merge(st,JSON.parse(JSON.stringify(s.data())));
  cloud=ref;if(!s.metadata?.fromCache){const first=!ready;ready=true;if(first&&Object.keys(st.days).length)save()}
  if(JSON.stringify(st)!==was){try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}
   if(st.fl!==old&&!S){cur=Math.min(st.fl,11);lastTop=null}
   if(!S&&!app.contains(document.activeElement))draw()}},()=>toast('Không đọc được bản lưu trên tài khoản. Tiến độ tạm lưu trên trình duyệt này.'));
})();
}
