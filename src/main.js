import './style.css';
import { categories, cards } from './cards.js';
import { icons } from './icons.js';

const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const C=categories.map(c=>[c.name]),D=cards,byId=id=>D.find(d=>d.id===+id);
// รูปจากโฟลเดอร์ src/images จับคู่ด้วยเลขหน้าชื่อโฟลเดอร์
const files=import.meta.glob('./images/**/*.{jpg,jpeg,png,webp,gif,avif,JPG,JPEG,PNG,WEBP,GIF,AVIF}',{eager:true,query:'?url',import:'default'});
const own=new Map();
for(const [path,url] of Object.entries(files)){const id=parseInt(path.split('/').at(-2),10);if(id&&!own.has(id))own.set(id,url)}
// ph คือรูปที่เลือกในหน้าเกม ถ้ามีจะใช้แทนรูปจากโฟลเดอร์
const ph=new Map(),src=d=>ph.get(d.id)??own.get(d.id),pic=d=>src(d)?`<img alt="" src="${src(d)}">`:`<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[d.i]}</svg>`;
let S={p:[1,2,3,4,5].map(i=>({n:'ผู้เล่น '+i,s:0})),cat:C.map(()=>1),mins:5,hint:false,off:[],used:[],ph:'home',r:null};
const KEY='whoami1',save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let db=null;const tx=(m,f)=>new Promise((ok,no)=>{if(!db)return no();const t=db.transaction('p',m),q=f(t.objectStore('p'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=no});
const openDb=new Promise(ok=>{try{const q=indexedDB.open('whoami',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>{db=q.result;ok()};q.onerror=()=>ok()}catch(e){ok()}});
const pool=()=>D.filter(d=>S.cat[d.c]&&!S.off.includes(d.id));
let ac,rang=0,armed=0,cur=null;
const beep=()=>{try{navigator.vibrate?.([300,100,300]);[0,.3,.6].forEach(t=>{const o=ac.createOscillator();o.connect(ac.destination);o.frequency.value=740;o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.18)})}catch(e){}};
const home=()=>{
 $('players').innerHTML=S.p.map((p,i)=>`<div class="row"><input id="pn${i}" data-i="${i}" maxlength="20" aria-label="ชื่อผู้เล่นคนที่ ${i+1}" value="${esc(p.n)}"><button data-x="${i}" aria-label="เอา ${esc(p.n)} ออก" ${S.p.length<5?'disabled style="opacity:.35"':''}>ลบ</button></div>`).join('');
 $('add').hidden=S.p.length>7;$('mins').value=S.mins;$('hint').checked=S.hint;
 $('cats').innerHTML=`<button data-c="all">ทั้งหมด</button>`+C.map((c,i)=>`<button data-c="${i}">${c[0]}</button>`).join('');marks();deck()};
const marks=()=>$('cats').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==='all'?S.cat.every(Boolean):!!S.cat[b.dataset.c]));
const deck=()=>{const q=$('q').value.trim().toLowerCase(),np=$('nopic').checked;
 $('count').textContent=`ใช้เล่น ${pool().length} ใบ จาก ${D.length} ใบ ใส่รูปแล้ว ${D.filter(src).length} ใบ แตะการ์ดเพื่อใส่รูปหรือเอาออกจากเกม`;
 $('deck').innerHTML=D.filter(d=>(!q||d.n.toLowerCase().includes(q))&&!(np&&src(d))).map(d=>`<button data-d="${d.id}" class="${S.off.includes(d.id)||!S.cat[d.c]?'off':''}"><div class="pic">${pic(d)}</div><span>${esc(d.n)}</span></button>`).join('')||'<p>ไม่พบการ์ด</p>'};
const show=d=>{cur=d;$('dp').innerHTML=pic(d);$('dn').textContent=d.n;$('dc').textContent=C[d.c][0];$('ds').href='https://www.google.com/search?tbm=isch&q='+encodeURIComponent(d.n);$('dr').hidden=!ph.has(d.id);$('dt').textContent=S.off.includes(d.id)?'นำกลับเข้าเกม':'เอาออกจากเกม';$('dm').textContent='';if(!$('dlg').open)$('dlg').showModal()};
const left=()=>{const r=S.r;return Math.max(0,Math.ceil((r.pause??(r.end-Date.now()))/1000))},fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const btn=(a,t,c='')=>`<button data-a="${a}" class="${c}">${t}</button>`;
const draw=()=>{save();const g=S.ph!=='home';$('home').hidden=g;$('game').hidden=!g;if(!g)return home();
 const r=S.r,d=byId(r.card),N=i=>esc(S.p[i].n),face=`<div class="pic">${pic(d)}</div><div class="big">${esc(d.n)}</div>`;let h='';
 if(S.ph==='pass'){const w=r.i;h=!r.open?`<p>ส่งมือถือให้</p><div class="big">${N(w)}</div><p>คนอื่นห้ามแอบดู</p>${btn('open','ฉันคือ '+N(w)+' เปิดดู','go')}`:
  (w===r.host?`<h2>คุณคือผู้คุมเกม</h2>${face}<p>บอกทุกคนได้ว่าคุณเป็นผู้คุมเกม ตอบแค่ ใช่ ไม่ใช่ หรือไม่รู้</p>`:w===r.ins?`<h2>คุณคือ Insider</h2>${face}<p>ช่วยถามนำให้ทายถูก แต่อย่าให้ใครจับได้</p>`:`<h2>คุณคือคนทั่วไป</h2><div class="pic"><div class="big" style="font-size:130px">?</div></div><div class="big">คนนี้คือใคร</div><p>ถามผู้คุมเกมให้รู้คำตอบ และคอยจับตาดู Insider</p>`)+btn('next','จำได้แล้ว ซ่อน','go')}
 else if(S.ph==='play')h=`<p>ผู้คุมเกมคือ <b>${N(r.host)}</b>${S.hint?'<br>หมวด '+C[d.c][0]:''}</p><div class="clock" id="clock">${fmt(left())}</div>${r.peek?face:'<p>ถามได้เลย ตอบได้แค่ ใช่ ไม่ใช่ หรือไม่รู้</p>'}${btn('hit','ทายถูกแล้ว','go')}<div class="two">${btn('pause',r.pause!=null?'เล่นต่อ':'หยุดเวลา')}${btn('peek',r.peek?'ซ่อนคำตอบ':'ผู้คุมเกมดูคำตอบ')}</div>`;
 else if(S.ph==='talk')h=`<p>คำตอบคือ <b>${esc(d.n)}</b></p><h2>ใครคือ Insider</h2><div class="clock" id="clock">${fmt(left())}</div><p>คุยกันว่าใครถามนำแปลก ๆ</p>${btn('vote','พร้อมชี้ตัว','go')}`;
 else if(S.ph==='vote')h=`<h2>นับ 1 2 3 แล้วชี้พร้อมกัน</h2><p>แตะชื่อคนที่ถูกชี้มากที่สุด</p>${S.p.map((p,i)=>i===r.host?'':`<button data-v="${i}">${N(i)}</button>`).join('')}`;
 else h=`<div class="big">${r.win==='none'?'หมดเวลา แพ้ทุกคน':r.win==='all'?'จับ Insider ได้แล้ว':'Insider ชนะ'}</div>${face}<p>Insider คือ <b>${N(r.ins)}</b>${r.acc!=null&&r.win==='ins'?' แต่ทุกคนชี้ '+N(r.acc):''}</p><div>${S.p.map((p,i)=>[p,i]).sort((a,b)=>b[0].s-a[0].s).map(([p])=>`<div class="sc"><span>${esc(p.n)}</span><b>${p.s} คะแนน</b></div>`).join('')}</div>${btn('again','เล่นรอบต่อไป','go')}`;
 armed=0;$('game').innerHTML=h+btn('quit',S.ph==='end'?'กลับหน้าแรก':'เลิกรอบนี้','quit')};
const go=p=>{S.ph=p;draw();scrollTo(0,0)};
const deal=()=>{let a=pool();if(!a.length||S.p.length<4){S.ph='home';draw();$('msg').textContent='เลือกหมวดการ์ดอย่างน้อย 1 หมวด';return}
 let f=a.filter(d=>!S.used.includes(d.id));if(!f.length){S.used=[];f=a}
 const R=n=>Math.floor(Math.random()*n),c=f[R(f.length)],host=R(S.p.length),ins=(host+1+R(S.p.length-1))%S.p.length;S.used.push(c.id);$('msg').textContent='';S.r={card:c.id,host,ins,i:0,open:false};try{ac??=new AudioContext();ac.resume()}catch(e){}go('pass')};
const A={open(){S.r.open=true;draw();scrollTo(0,0)},next(){S.r.open=false;if(++S.r.i<S.p.length)return draw();S.r.end=Date.now()+S.mins*6e4;go('play')},
 pause(){const r=S.r;if(r.pause!=null){r.end=Date.now()+r.pause;r.pause=null}else r.pause=Math.max(0,r.end-Date.now());draw()},peek(){S.r.peek=!S.r.peek;draw()},
 hit(){const r=S.r,t=Math.max(30,S.mins*60-left());r.pause=null;r.end=Date.now()+t*1000;rang=0;go('talk')},vote(){go('vote')},again:deal,
 quit(e){if(S.ph==='end'||armed){S.r=null;return go('home')}armed=1;e.textContent='แตะอีกครั้งเพื่อเลิกรอบนี้'}};
$('game').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v){const r=S.r;r.acc=+b.dataset.v;r.win=r.acc===r.ins?'all':'ins';S.p.forEach((p,i)=>{if((i===r.ins)===(r.win==='ins'))p.s++});go('end')}else A[b.dataset.a]?.(b)};
setInterval(()=>{if(!S.r||!['play','talk'].includes(S.ph))return;const s=left();if($('clock'))$('clock').textContent=fmt(s);if(s===0&&S.r.pause==null){if(S.ph==='play'){S.r.win='none';beep();go('end')}else if(!rang){rang=1;beep()}}},250);
$('start').onclick=deal;
$('add').onclick=()=>{S.p.push({n:'ผู้เล่น '+(S.p.length+1),s:0});draw();$('pn'+(S.p.length-1)).select()};
$('players').oninput=e=>{S.p[e.target.dataset.i].n=e.target.value.trim()||'ผู้เล่น '+(+e.target.dataset.i+1);save()};
$('players').onclick=e=>{const x=e.target.dataset.x;if(x!=null&&S.p.length>4){S.p.splice(x,1);draw()}};
$('cats').onclick=e=>{const c=e.target.dataset.c;if(c!=null){if(c==='all'){const v=S.cat.every(Boolean)?0:1;S.cat=C.map(()=>v)}else S.cat[c]=S.cat[c]?0:1;save();marks();$('msg').textContent='';deck()}};
$('mins').onchange=e=>{S.mins=+e.target.value;save()};$('hint').onchange=e=>{S.hint=e.target.checked;save()};
$('q').oninput=deck;$('nopic').onchange=deck;
$('deck').onclick=e=>{const b=e.target.closest('[data-d]');if(b)show(byId(b.dataset.d))};
$('dx').onclick=()=>$('dlg').close();
$('dt').onclick=()=>{const i=S.off.indexOf(cur.id);i<0?S.off.push(cur.id):S.off.splice(i,1);save();deck();show(cur)};
$('dr').onclick=async()=>{const d=cur;ph.delete(d.id);deck();show(d);try{await tx('readwrite',s=>s.delete(d.id))}catch(e){}};
$('file').onchange=async e=>{const f=e.target.files[0],d=cur;e.target.value='';if(!f)return;const u=URL.createObjectURL(f);let data;
 try{const m=new Image();m.src=u;await m.decode();const k=Math.min(1,640/Math.max(m.width,m.height)),c=document.createElement('canvas');c.width=m.width*k;c.height=m.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(m,0,0,c.width,c.height);data=c.toDataURL('image/jpeg',.82)}catch(_){$('dm').textContent='เปิดรูปนี้ไม่ได้ ลองเลือกไฟล์ JPG หรือ PNG';return}finally{URL.revokeObjectURL(u)}
 ph.set(d.id,data);deck();if(cur===d)show(d);let ok=true;try{await tx('readwrite',s=>s.put(data,d.id))}catch(_){ok=false}
 if(cur===d)$('dm').textContent=ok?'บันทึกรูปแล้ว':'ใช้รูปได้ตอนนี้ แต่เครื่องนี้ไม่ยอมให้เก็บไว้ครั้งหน้า'};
const boot=async()=>{try{const o=JSON.parse(localStorage.getItem(KEY));if(o?.p)S={...S,...o}}catch(e){}
 if(S.cat.length!==C.length)S.cat=C.map(()=>1);if(S.r&&!byId(S.r.card)){S.r=null;S.ph='home'}
 draw();await openDb;try{const k=await tx('readonly',s=>s.getAllKeys()),v=await tx('readonly',s=>s.getAll());k.forEach((x,i)=>ph.set(x,v[i]));draw()}catch(e){}};
boot();
