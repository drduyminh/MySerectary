/* My Serectary: khung sảnh văn phòng, danh sách nhân viên và cách mở bàn. Mỗi bàn = một Tab của app.
   Cảnh 3D nằm trong office3d.js. Chạy sau app.js, dùng lại hàm go() của app. */
(function(){
'use strict';
const VIEWS=['today','cal','assist','nckh','sup','sop','tools','office','docs'];
/* trang không gắn với nhân viên (không có trong Danh sách nhân viên): sân bóng mở tab Thể thao */
const PAGES={sport:{n:'Thể thao',r:'Sân bóng đá · Lịch thi đấu',c:'#e0673a',room:'tt'}};
const isView=v=>VIEWS.includes(v)||!!PAGES[v];

/* ba phòng */
const ROOMS={
  cm:{n:'Phòng chuyên môn',d:'Lịch trực · nghiên cứu · công cụ lâm sàng · trợ lý AI',c:'#2f7de0'},
  co:{n:'Phòng mổ',d:'Lịch mổ · quy trình kỹ thuật',c:'#1f9a86'},
  cn:{n:'Phòng chức năng',d:'Điều phối · hành chính · vật tư · tài liệu',c:'#2fb36b'}
};
/* nhân viên mỗi bàn: hx = tâm khuôn mặt theo chiều ngang của ảnh chân dung */
const STAFF={
  nckh:{room:'cm',n:'BS Đỉnh',r:'Nghiên cứu khoa học',c:'#4a6fd1',hx:0.52},
  sop:{room:'co',n:'BS Sang',r:'Quy trình kỹ thuật',c:'#2f9aa0',hx:0.444},
  tools:{room:'cm',n:'BS Cường',r:'Công cụ tính lâm sàng',c:'#7a5cc4',hx:0.512},
  cal:{room:'cm',n:'Chị Phượng',r:'Lịch · lịch trực · lịch mổ',c:'#e0705a',hx:0.422},
  assist:{room:'cm',n:'Cp Phàm',r:'Trợ lý AI · lên kế hoạch',c:'#c96442',hx:0.412},
  docs:{room:'cn',n:'ĐD Thông',r:'Thư viện tài liệu',c:'#b8862b',hx:0.42},
  office:{room:'cn',n:'Chị Mỹ',r:'Văn thư · hành chính',c:'#b5527e',hx:0.485},
  sup:{room:'cn',n:'Chị Hạnh An',r:'Vật tư thiết bị',c:'#5f8f3a',hx:0.496},
  today:{room:'cn',n:'Thư ký Vy',r:'Điều phối chung · Home',c:'#2a8286',hx:0.44}
};
for(const k in STAFF)STAFF[k].k=k;
const IMG=s=>'staff/'+s.k+'.webp';

function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const m=x=>Math.max(0,Math.min(255,Math.round(f<0?x*(1+f):x+(255-x)*f)));return '#'+[m(r),m(g),m(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}

/* ---------- ảnh chân dung tròn của nhân viên cho thanh trên cùng ---------- */
function figImg(s,cls){const i=document.createElement('img');i.src=IMG(s);i.alt='';i.className=cls;i.decoding='async';i.style.setProperty('--hx',s.hx);return i}
const bust=s=>figImg(s,'bimg'),portrait=s=>figImg(s,'pimg');

/* ---------- dựng trang ---------- */
function buildList(){
  // danh sách nhân viên, chia theo phòng
  const gr=document.getElementById('isoGrid');
  gr.innerHTML=Object.keys(ROOMS).map(rk=>`<h3 class="isoGh" style="--rc:${ROOMS[rk].c}">${ROOMS[rk].n}</h3>`+VIEWS.filter(k=>STAFF[k].room===rk).map(k=>{const s=STAFF[k];return `<button type="button" class="isoCard" data-iso="${k}"><span class="av" style="--cc:${s.c};--ccl:${shade(s.c,.45)}"></span><span class="tx"><b>${s.n}</b><small>${s.r}</small></span><em data-isoem="${k}"></em></button>`}).join('')).join('');
  for(const c of gr.querySelectorAll('.isoCard'))c.querySelector('.av').appendChild(bust(STAFF[c.dataset.iso]));
  // tương tác
  const hv=(k,on)=>{const t=document.querySelector(`.isoTag[data-iso="${k}"]`);if(t)t.classList.toggle('hv',on)};
  document.getElementById('isoOffice').addEventListener('click',e=>{const t=e.target.closest('[data-iso]');if(t)openDesk(t.dataset.iso)});
  for(const n of gr.querySelectorAll('.isoCard')){n.addEventListener('mouseenter',()=>hv(n.dataset.iso,true));n.addEventListener('mouseleave',()=>hv(n.dataset.iso,false))}
}


let cur='lobby',lastDesk='today',busy=false;
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fade=()=>document.getElementById('isoFade');
const tools=()=>document.getElementById('isoTools');
function placeTools(lobby){const t=tools();if(!t)return;const dest=lobby?document.querySelector('.isoHead'):document.querySelector('#isoBar .in');if(dest&&t.parentElement!==dest)dest.appendChild(t)}
/* ---------- số liệu trực tiếp trên bảng tên ---------- */
/* đọc số liệu thẳng từ kho dữ liệu của trang (cùng kho app.js dùng) */
const D={};
const ymdL=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
(async()=>{const db=window.claude&&window.claude.use?await window.claude.use('db').catch(()=>null):null;if(!db)return;
  for(const c of ['tasks','events','research','supplies','sops','notes','docs'])db.collection(c).onSnapshot(x=>{D[c]=x.docs.map(d=>d.data());lastSig='';refresh()},()=>{})})();
function stats(){
  if(!D.tasks)return {assist:'Sẵn sàng',tools:'Tính lâm sàng'};
  const T=ymdL(new Date()),open=D.tasks.filter(t=>t.status!=='done'),late=open.filter(t=>t.due&&t.due<T).length;
  const ev=(D.events||[]).filter(e=>e.date===T).length;
  const n=(a,w)=>a&&a.length?a.length+' '+w:'';
  return {
    today:open.length?open.length+' việc'+(late?' · '+late+' trễ':''):'Đã xong hết',
    cal:ev?ev+' lịch hôm nay':'Hôm nay trống',
    assist:'Sẵn sàng',tools:'Tính lâm sàng',
    nckh:n(D.research,'đề tài'),sup:n(D.supplies,'vật tư'),sop:n(D.sops,'quy trình'),
    office:n(D.notes,'ghi chú'),docs:n(D.docs,'tài liệu'),
    _open:open.length,_late:late,_ev:ev,_tot:D.tasks.length,_rs:(D.research||[]).length
  };
}
let lastSig='';
function refresh(){
  const st=stats(),sig=JSON.stringify(st);
  if(sig!==lastSig){lastSig=sig;
    for(const k of VIEWS){const v=st[k]||'';for(const e of document.querySelectorAll(`[data-isobb="${k}"],[data-isoem="${k}"]`))e.textContent=v}
    const ch=document.getElementById('isoChips');
    if(ch&&st._open!==undefined){
      const ic={t:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',c:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',w:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5M12 16h.01"/>'};
      const pill=(cls,icon,num,lab,pct)=>`<span class="isoStat ${cls}"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${icon}</svg></i><span><b>${num}</b><small>${lab}</small>${pct===null?'':`<u><s style="width:${pct}%"></s></u>`}</span></span>`;
      const done=st._tot?Math.round((st._tot-st._open)/st._tot*100):100;
      ch.innerHTML=pill('g',ic.t,st._open,'việc đang mở',done)+pill('b',ic.c,st._ev,'lịch hôm nay',null)+(st._late?pill('r',ic.w,st._late,'việc quá hạn',null):'');
    }
  }
}
function greet(){
  const d=new Date(),h=d.getHours();
  const g=h<11?'Chào buổi sáng':h<14?'Chào buổi trưa':h<18?'Chào buổi chiều':'Chào buổi tối';
  const DW=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
  document.getElementById('isoSub').textContent=`${g}, bác sĩ · ${DW[d.getDay()]}, ${d.getDate()}/${d.getMonth()+1}`;const bd=document.getElementById('isoDay');if(bd&&!bd.classList.contains('av'))bd.innerHTML=`<b>${d.getDate()}</b><small>Th${d.getMonth()+1}</small>`;
}

function setLobby(push){
  cur='lobby';document.body.classList.add('iso-on');delete document.body.dataset.desk;placeTools(true);
  if(location.hash!=='#sanh')history[push?'pushState':'replaceState'](null,'','#sanh');
  refresh();window.scrollTo(0,0);
}
function showDesk(v){
  if(!isView(v))v='today';
  const was=document.body.classList.contains('iso-on');
  cur=v;lastDesk=v;document.body.classList.remove('iso-on');document.body.dataset.desk=v;placeTools(false);
  const s=STAFF[v]||PAGES[v];
  const B=document.body.style;B.setProperty('--dc',s.c);B.setProperty('--dcl',shade(s.c,.25));B.setProperty('--dcd',shade(s.c,-.28));
  const w=document.getElementById('isoWho');w.innerHTML=`<span class="av" style="background:${shade(s.c,.55)}"></span><span><b>${s.n}</b><small>${s.r}</small></span>`;if(STAFF[v])w.firstChild.appendChild(portrait(s));else{w.firstChild.classList.add('pg');w.firstChild.innerHTML=window.__sportIcon||''}
  if(was)window.scrollTo(0,0);
}
/* office3d.js bay máy quay vào bàn; ở đây chỉ ẩn phần chữ trong lúc bay */
const zooming=on=>document.body.classList.toggle('iso-zoom',on);
const can3d=()=>!RM.matches&&document.body.classList.contains('iso-3d');
async function openDesk(v){
  if(!isView(v)||busy)return;
  const anim=!RM.matches&&document.body.classList.contains('iso-on');
  busy=true;
  try{
    if(anim){if(can3d()){zooming(true);await wait(620)}fade().classList.add('on');await wait(330)}
    history.pushState(null,'','#'+v);
    window.go(v);showDesk(v);window.scrollTo(0,0);
    if(anim){zooming(false);await wait(40);fade().classList.remove('on')}
  }finally{busy=false}
}
async function showOffice(push){
  if(busy)return;
  const anim=!RM.matches&&!document.body.classList.contains('iso-on');
  if(!anim){setLobby(push);return}
  busy=true;
  try{
    fade().classList.add('on');await wait(330);
    setLobby(push);if(can3d())zooming(true);
    await wait(30);fade().classList.remove('on');
    if(can3d())await wait(840);zooming(false);
  }finally{busy=false}
}
/* app.js không bị sửa: theo dõi nút Tab đang chọn để biết app đang ở bàn nào */
const navNow=()=>{const b=document.querySelector('#nav button[aria-current="true"]');return b?b.dataset.v:'today'};
new MutationObserver(()=>{if(!busy||!document.body.classList.contains('iso-on'))showDesk(navNow())}).observe(document.getElementById('nav'),{subtree:true,attributes:true,attributeFilter:['aria-current']});
window.__isoShowOffice=()=>showOffice();
document.getElementById('isoBack').addEventListener('click',()=>{showOffice(true)});

/* màn mờ phía sau tấm Tìm kiếm / Thông báo / Cài đặt; bấm ra ngoài để đóng */
{const stt=document.getElementById('stats'),tp=document.querySelector('.isoTop');if(stt&&tp){tp.appendChild(stt);stt.hidden=false}
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#stats [data-jump]');if(!b||!document.body.classList.contains('iso-on'))return;
  const v=b.dataset.jump==='c'?'cal':'today';history.pushState(null,'','#'+v);window.go(v);showDesk(v);window.scrollTo(0,0)},true);
 const dy=document.getElementById('isoDay');
 if(dy&&window.claude&&window.claude.use)window.claude.use('user').then(u=>u&&u.me()).then(me=>{const src=me&&me.avatarUrl;if(!src||!/^https:\/\//.test(src))return;
  const im=new Image();im.alt='';im.referrerPolicy='no-referrer';im.onload=()=>{dy.classList.add('av');dy.textContent='';dy.appendChild(im);if(me.name)dy.title=me.name};im.src=src}).catch(()=>{});
 if(dy){dy.setAttribute('role','button');dy.setAttribute('tabindex','0');dy.setAttribute('aria-label','Mở tìm kiếm, thông báo, cài đặt');dy.removeAttribute('aria-hidden');dy.setAttribute('aria-expanded','false');
  const setM=on=>{document.body.classList.toggle('iso-menu',on);dy.setAttribute('aria-expanded',on?'true':'false')};
  dy.addEventListener('click',e=>{e.stopPropagation();setM(!document.body.classList.contains('iso-menu'))});
  dy.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();dy.click()}});
  document.addEventListener('click',e=>{if(!document.body.classList.contains('iso-menu')||e.target.closest('#isoTools')||e.target.closest('#ntfPop')||e.target.closest('#setPop'))return;
   const t=document.getElementById('isoTools'),n=document.getElementById('ntfPop'),st=document.getElementById('setPop');
   if((t&&t.classList.contains('srch'))||(n&&!n.hidden)||(st&&!st.hidden))return;setM(false)});
  window.addEventListener('hashchange',()=>setM(false));}
 const sc=document.createElement('div');sc.id='isoScrim';document.getElementById('isoTools').appendChild(sc);
 const open=()=>{const n=document.getElementById('ntfPop'),st=document.getElementById('setPop'),t=document.getElementById('isoTools');return {n:n&&!n.hidden,st:st&&!st.hidden,s:t&&t.classList.contains('srch')}};
 const sync=()=>{const o=open();document.body.classList.toggle('iso-sheet',o.n||o.st||o.s)};
 sc.addEventListener('click',e=>{e.stopPropagation();const o=open();if(o.n)document.getElementById('hbBell').click();if(o.st)document.getElementById('hbSet').click();if(o.s)document.getElementById('hbSearch').click();setTimeout(sync,0)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('iso-sheet'))sc.click()});
 window.__isoSync=sync;
 requestAnimationFrame(()=>{for(const id of ['ntfPop','setPop','isoTools']){const n=document.getElementById(id);if(n)new MutationObserver(sync).observe(n,{attributes:true,attributeFilter:['hidden','class']})}});}
/* chuyển nút tìm kiếm, thông báo, cài đặt từ đầu trang cũ sang thanh dụng cụ */
{const t=tools(),hd=document.querySelector('.hd');
 for(const sel of ['.gs','.hbtns','#ntfPop','#setPop']){const n=hd&&hd.querySelector(sel);if(n)t.appendChild(n)}
 if(hd)new MutationObserver(()=>t.classList.toggle('srch',hd.classList.contains('searching'))).observe(hd,{attributes:true,attributeFilter:['class']});}

buildList();greet();
const h0=(window.__isoH0||'').slice(1);
if(isView(h0))showDesk(h0);else setLobby();
setInterval(refresh,1500);setInterval(greet,60000);
})();
