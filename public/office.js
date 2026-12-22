/* MySerectary: văn phòng isometric 2.5D, hai phòng. Mỗi bàn = một Tab của Trợ lý cá nhân.
   Chạy sau app.js, dùng lại hàm go() của app (app.js không bị sửa). */
(function(){
'use strict';
const NS='http://www.w3.org/2000/svg';
const SC=34, C30=0.866;
const iso=(u,v,z=0)=>[(u-v)*C30*SC,(u+v)*0.5*SC-z*SC];
const pt=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
const NU=12, NV=8;                         // mỗi phòng: 3 x 2 ô, mỗi ô 4 đơn vị
const VB={x:-300,y:-160,w:720,h:590};
const VIEWS=['today','cal','assist','nckh','sup','sop','tools','office','docs'];
/* trang không gắn với nhân viên (không có trong Danh sách nhân viên): sân bóng mở tab Thể thao */
const PAGES={sport:{n:'Thể thao',r:'Sân bóng đá · Lịch thi đấu',c:'#e0673a',room:'tt'}};
const SPORT_ROOM={n:'Thể thao',d:'Sân bóng đá',c:'#e0673a'};
const ROOM_ORDER=['cm','cn','tt'],isRoom=rk=>!!ROOMS[rk]||rk==='tt',isView=v=>VIEWS.includes(v)||!!PAGES[v];

/* hai phòng */
const ROOMS={
  cm:{n:'Phòng chuyên môn',d:'Lịch trực · nghiên cứu · quy trình · công cụ lâm sàng · trợ lý AI',c:'#2f7de0',deco:[[2,1,'lounge']]},
  cn:{n:'Phòng chức năng',d:'Điều phối · hành chính · vật tư · tài liệu',c:'#2fb36b',deco:[[0,1,'cooler'],[2,1,'lounge']]}
};
/* nhân viên mỗi bàn: room, g = [cột u, hàng v] trong phòng */
const STAFF={
  nckh:  {room:'cm',g:[0,0],n:'BS Đỉnh',r:'Nghiên cứu khoa học',c:'#4a6fd1',skin:'#f0c09a',hair:'#1d1d22',hs:'side',top:'coat',under:'#5d8fc9',steth:1,glasses:1,eye:'#6b4a2e',prop:'books',tie:'#c0392b',pose:'cross',hx:0.52,ar:0.323},
  sop:   {room:'cm',g:[1,0],n:'BS Sang',r:'Quy trình kỹ thuật',c:'#2f9aa0',skin:'#f3c9a4',hair:'#2a1a12',hs:'cap',top:'scrub',shirt:'#2f9aa0',mask:1,eye:'#7a5230',prop:'clip',pose:'clip',clip:'#2f9aa0',hx:0.444,ar:0.265},
  tools: {room:'cm',g:[2,0],n:'BS Cường',r:'Công cụ tính lâm sàng',c:'#7a5cc4',skin:'#e8b48a',hair:'#2b2b30',hs:'spiky',top:'coat',under:'#7a5cc4',steth:1,eye:'#5a4632',prop:'calc',pose:'cross',under:'#7a5cc4',hx:0.512,ar:0.445},
  cal:   {room:'cm',g:[0,1],n:'Chị Phượng',r:'Lịch · lịch trực · lịch mổ',c:'#e0705a',skin:'#f4cba6',hair:'#3a2418',hs:'bun',top:'shirt',shirt:'#e0705a',eye:'#8a5a2b',prop:'cal',f:1,pose:'clip',clip:'#e0705a',hx:0.422,ar:0.343},
  assist:{room:'cm',g:[1,1],n:'Cp Phàm',r:'Trợ lý AI · lên kế hoạch',c:'#c96442',skin:'#f3d0b0',hair:'#4a3020',hs:'side',top:'hoodie',shirt:'#c96442',headset:1,eye:'#7a5230',prop:'orb',pose:'tablet',hx:0.412,ar:0.458},
  docs:  {room:'cn',g:[0,0],n:'ĐD Thông',r:'Thư viện tài liệu',c:'#b8862b',skin:'#e3ad84',hair:'#2a1a12',hs:'short',top:'scrub',shirt:'#3f9ad6',glasses:1,eye:'#5e4330',prop:'books2',pose:'books',hx:0.42,ar:0.521},
  office:{room:'cn',g:[1,0],n:'Chị Mỹ',r:'Văn thư · hành chính',c:'#b5527e',skin:'#f6d0ae',hair:'#3b2316',hs:'long',top:'blazer',shirt:'#b5527e',eye:'#8a5a2b',prop:'stamp',f:1,pose:'cross',pin:1,hx:0.485,ar:0.368},
  sup:   {room:'cn',g:[2,0],n:'Chị Hạnh An',r:'Vật tư thiết bị',c:'#5f8f3a',skin:'#eab88f',hair:'#20160f',hs:'pony',top:'shirt',shirt:'#5f8f3a',eye:'#6b4a2e',prop:'boxes',f:1,pose:'box',hx:0.496,ar:0.426},
  today: {room:'cn',g:[1,1],n:'Thư ký Vy',r:'Điều phối chung · Home',c:'#2a8286',skin:'#f4cdaa',hair:'#2a1a12',hs:'long',top:'blazer',shirt:'#2a8286',eye:'#9a6a3a',prop:'mug',f:1,pose:'clip',clip:'#2a8286',hx:0.44,ar:0.479}
};
let roomNow='cm';
for(const k in STAFF)STAFF[k].k=k;
const IMG=s=>'staff/'+s.k+'.webp';

const el=(tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e};
const poly=(g,pts,fill,extra)=>el('polygon',Object.assign({points:pt(pts),fill},extra||{}),g);
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const m=x=>Math.max(0,Math.min(255,Math.round(f<0?x*(1+f):x+(255-x)*f)));return '#'+[m(r),m(g),m(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
/* hộp isometric: các mặt nhìn thấy là mặt trên, mặt +u (phải) và mặt +v (trái) */
function box(g,u,v,du,dv,z,h,col,o){o=o||{};
  const top=o.top||col, R=o.right||shade(col,-.16), L=o.left||shade(col,-.3);
  poly(g,[iso(u,v+dv,z),iso(u+du,v+dv,z),iso(u+du,v+dv,z+h),iso(u,v+dv,z+h)],L);
  poly(g,[iso(u+du,v,z),iso(u+du,v+dv,z),iso(u+du,v+dv,z+h),iso(u+du,v,z+h)],R);
  poly(g,[iso(u,v,z+h),iso(u+du,v,z+h),iso(u+du,v+dv,z+h),iso(u,v+dv,z+h)],top);
}

/* ---------- nhân vật hoạt hình: vẽ trong toạ độ riêng, (0,0) = giữa mặt ghế ---------- */
const P=(d,fill,g,x)=>el('path',Object.assign({d,fill},x||{}),g);
/* ---------- nhân vật kiểu 3D hoạt hình: đổ bóng bằng gradient, đầu to, mắt to long lanh ----------
   Toạ độ: eo ở y=0, đỉnh đầu khoảng y=-230, mặt nhìn thẳng, ánh sáng từ trên bên trái. */
let DEFS=null;const GC={};
function gr(kind,c,c2){
  const key=kind+c+(c2||'');if(GC[key])return GC[key];
  const id='isoG'+Object.keys(GC).length;GC[key]=`url(#${id})`;
  let g;
  if(kind==='sph'){g=el('radialGradient',{id,cx:.38,cy:.32,r:.78},DEFS);
    [[0,shade(c,.32)],[.5,c],[1,shade(c,-.28)]].forEach(([o,k])=>el('stop',{offset:o,'stop-color':k},g))}
  else if(kind==='skin'){g=el('radialGradient',{id,cx:.42,cy:.36,r:.72},DEFS);
    [[0,shade(c,.22)],[.55,c],[1,shade(c,-.2)]].forEach(([o,k])=>el('stop',{offset:o,'stop-color':k},g))}
  else if(kind==='cloth'){g=el('linearGradient',{id,x1:0,y1:0,x2:1,y2:.35},DEFS);
    [[0,shade(c,.22)],[.45,c],[1,shade(c,-.25)]].forEach(([o,k])=>el('stop',{offset:o,'stop-color':k},g))}
  else if(kind==='hair'){g=el('linearGradient',{id,x1:0,y1:0,x2:.6,y2:1},DEFS);
    [[0,shade(c,.3)],[.4,c],[1,shade(c,-.3)]].forEach(([o,k])=>el('stop',{offset:o,'stop-color':k},g))}
  else if(kind==='iris'){g=el('linearGradient',{id,x1:0,y1:0,x2:0,y2:1},DEFS);
    [[0,shade(c,-.45)],[.55,c],[1,shade(c,.5)]].forEach(([o,k])=>el('stop',{offset:o,'stop-color':k},g))}
  else if(kind==='lin'){g=el('linearGradient',{id,x1:0,y1:0,x2:0,y2:1},DEFS);
    el('stop',{offset:0,'stop-color':c},g);el('stop',{offset:1,'stop-color':c2},g)}
  return GC[key];
}
const ln=(d,c,w,g,x)=>P(d,'none',g,Object.assign({stroke:c,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'},x||{}));

function heroHead(g,s){
  const sk=s.skin,hc=s.hair,skD=shade(sk,-.3),edge=shade(sk,-.35),hcD=shade(hc,-.35);
  // tóc phía sau đầu
  if(s.hs==='long')P('M-47 -176 C-56 -126 -54 -92 -44 -76 C-20 -70 20 -70 44 -76 C54 -92 56 -126 47 -176 Z',gr('hair',hc),g,{stroke:hcD,'stroke-width':1.4});
  if(s.hs==='pony')P('M30 -204 C78 -196 76 -128 54 -98 C50 -112 56 -150 38 -176 Z',gr('hair',hc),g,{stroke:hcD,'stroke-width':1.4});
  if(s.hs==='bun'){el('circle',{cx:0,cy:-224,r:21,fill:gr('sph',hc),stroke:hcD,'stroke-width':1.4},g);ln('M-12 -232 Q0 -240 12 -232',shade(hc,.45),2.4,g,{opacity:.6})}
  // cổ
  P('M-13 -126 L-13 -98 Q0 -91 13 -98 L13 -126 Z',shade(sk,-.12),g);
  el('ellipse',{cx:0,cy:-120,rx:15,ry:6,fill:skD,opacity:.45},g);
  // tai
  for(const sx of [-1,1]){el('ellipse',{cx:sx*40,cy:-160,rx:8,ry:12,fill:gr('skin',sk),stroke:edge,'stroke-width':1.2},g);ln(`M${sx*41} -166 Q${sx*44} -160 ${sx*40} -153`,skD,1.6,g)}
  // khuôn mặt
  P('M-40 -170 C-40 -206 -22 -214 0 -214 C22 -214 40 -206 40 -170 C40 -140 25 -117 0 -115 C-25 -117 -40 -140 -40 -170 Z',gr('skin',sk),g,{stroke:edge,'stroke-width':1.4});
  P('M22 -126 C34 -136 39 -152 40 -170 C41 -146 32 -124 8 -116 Z',skD,g,{opacity:.22});
  // má hồng
  for(const sx of [-1,1])el('ellipse',{cx:sx*25,cy:-139,rx:8,ry:4.5,fill:'#ff7f7a',opacity:s.f?.38:.2},g);
  // lông mày
  for(const sx of [-1,1]){const ex=sx*15;P(`M${ex-10*sx} -176 Q${ex} ${s.f?-186:-184} ${ex+11*sx} -179 Q${ex} -181 ${ex-10*sx} -172 Z`,shade(hc,-.15),g)}
  // mắt to long lanh
  for(const sx of [-1,1]){const ex=sx*15,ey=-157;
    el('ellipse',{cx:ex,cy:ey,rx:9.5,ry:11,fill:gr('lin','#ffffff','#e6edf5'),stroke:shade(sk,-.25),'stroke-width':.8},g);
    el('circle',{cx:ex+sx*.5,cy:ey+1.5,r:7.6,fill:gr('iris',s.eye||'#5a3a22')},g);
    el('circle',{cx:ex+sx*.5,cy:ey+1.8,r:3.6,fill:'#120c08'},g);
    el('circle',{cx:ex+3,cy:ey-2.6,r:2.9,fill:'#fff'},g);
    el('circle',{cx:ex-2.6,cy:ey+4.4,r:1.3,fill:'#fff',opacity:.85},g);
    P(`M${ex-10.5} ${ey+1} C${ex-10.5} ${ey-15.5} ${ex+10.5} ${ey-15.5} ${ex+10.5} ${ey+1} C${ex+8} ${ey-11} ${ex-8} ${ey-11} ${ex-10.5} ${ey+1} Z`,'#26180f',g);
    if(s.f){ln(`M${ex+sx*10} ${ey-2.5} l${sx*4.5} -3.5`,'#26180f',2.2,g);ln(`M${ex+sx*7} ${ey-7} l${sx*3.5} -4`,'#26180f',1.8,g)}
    ln(`M${ex-7} ${ey+10.5} Q${ex} ${ey+13} ${ex+7} ${ey+10.5}`,shade(sk,-.18),1.1,g,{opacity:.8});
  }
  // mũi
  el('ellipse',{cx:1.5,cy:-139,rx:5,ry:2.6,fill:skD,opacity:.35},g);
  ln('M-1 -149 Q4 -143 1 -138',shade(sk,-.32),1.7,g);
  el('circle',{cx:-1.5,cy:-143,r:1.6,fill:'#fff',opacity:.45},g);
  // miệng
  if(!s.mask){
    if(s.f){P('M-11 -130 Q0 -118 11 -130 Q0 -125 -11 -130 Z','#a83a3c',g);P('M-8 -129 Q0 -126 8 -129 L7 -127.5 Q0 -125.5 -7 -127.5 Z','#fff',g);P('M-5 -122.5 Q0 -121 5 -122.5','none',g,{stroke:'#e9837a','stroke-width':1.4,'stroke-linecap':'round'})}
    else{ln('M-10 -130 Q0 -121 10 -130',shade(sk,-.5),2.2,g);ln('M-12 -131 l-1.5 -1.5 M12 -131 l1.5 -1.5',shade(sk,-.4),1.4,g);el('ellipse',{cx:0,cy:-122,rx:4,ry:1.4,fill:skD,opacity:.35},g)}
  }else{
    P('M-35 -152 C-20 -158 20 -158 35 -152 L33 -127 C22 -113 -22 -113 -33 -127 Z',gr('cloth','#bfe8ef'),g,{stroke:'#8fcbd8','stroke-width':1.2});
    for(const y of [-145,-137,-129])ln(`M-26 ${y} Q0 ${y-3} 26 ${y}`,'#94d0dc',1.3,g);
    ln('M-35 -150 L-40 -162 M35 -150 L40 -162 M-33 -128 L-40 -150 M33 -128 L40 -150','#e7f6f9',1.6,g);
  }
  // tóc phía trước
  const HF=gr('hair',hc),hs={stroke:hcD,'stroke-width':1.4};
  switch(s.hs){
    case 'cap':{const c=s.shirt;P('M-44 -160 C-48 -214 -22 -232 0 -232 C22 -232 48 -214 44 -160 C30 -172 -30 -172 -44 -160 Z',gr('sph',shade(c,.08)),g,{stroke:shade(c,-.35),'stroke-width':1.4});
      ln('M-44 -161 C-30 -173 30 -173 44 -161',shade(c,-.3),3,g);for(const [x,y] of [[-20,-210],[2,-218],[22,-206],[-8,-196],[14,-190]])el('circle',{cx:x,cy:y,r:2.2,fill:'#fff',opacity:.45},g);break}
    case 'spiky':P('M-43 -160 C-48 -194 -36 -210 -26 -214 L-24 -232 L-12 -218 L-4 -240 L6 -220 L18 -236 L22 -216 C36 -212 48 -196 43 -160 C40 -176 32 -186 22 -188 C10 -178 -10 -182 -22 -190 C-32 -184 -40 -174 -43 -160 Z',HF,g,hs);break;
    case 'short':P('M-43 -162 C-48 -206 -20 -226 2 -225 C28 -225 48 -206 43 -162 C40 -178 34 -188 24 -192 C8 -184 -14 -186 -28 -194 C-36 -186 -40 -176 -43 -162 Z',HF,g,hs);break;
    case 'side':P('M-43 -160 C-49 -206 -20 -228 4 -226 C32 -225 50 -204 43 -160 C41 -180 36 -190 28 -194 C12 -196 -8 -192 -20 -180 C-16 -190 -14 -196 -12 -198 C-26 -194 -36 -182 -43 -160 Z',HF,g,hs);
      ln('M-12 -198 C4 -210 24 -208 34 -198',shade(hc,-.4),1.4,g,{opacity:.6});break;
    case 'bun':case 'long':case 'pony':
      P('M-45 -148 C-52 -206 -20 -228 2 -226 C30 -226 52 -206 45 -150 C42 -176 32 -192 14 -198 C2 -186 -20 -180 -36 -178 C-41 -170 -43 -160 -45 -148 Z',HF,g,hs);
      if(s.hs==='long'){P('M-45 -160 C-48 -130 -46 -106 -38 -92 L-32 -116 C-36 -136 -38 -150 -40 -166 Z',HF,g,hs);P('M45 -160 C48 -130 46 -106 38 -92 L32 -116 C36 -136 38 -150 40 -166 Z',HF,g,hs)}
      break;
    default:P('M-43 -162 C-48 -206 -20 -226 2 -225 C28 -225 48 -206 43 -162 C38 -182 26 -190 8 -190 C-12 -190 -34 -186 -43 -162 Z',HF,g,hs);
  }
  if(s.hs!=='cap')P('M-28 -206 C-14 -218 10 -219 24 -210 C10 -213 -10 -212 -28 -200 Z','#fff',g,{opacity:.28});
  // kính
  if(s.glasses){for(const sx of [-1,1]){const ex=sx*15;el('rect',{x:ex-12.5,y:-170,width:25,height:23,rx:8,fill:'#cfe6ff','fill-opacity':.18,stroke:'#262a33','stroke-width':2.6},g);ln(`M${ex-7} -165 l5 -3`,'#fff',1.6,g,{opacity:.7})}
    ln('M-2.5 -160 Q0 -163 2.5 -160','#262a33',2.4,g);ln('M-27.5 -162 L-39 -165 M27.5 -162 L39 -165','#262a33',2.2,g)}
  // tai nghe
  if(s.headset){ln('M-44 -160 C-48 -226 48 -226 44 -160','#2d3440',6,g);ln('M-44 -160 C-48 -226 48 -226 44 -160','#5a6576',2,g,{opacity:.6});
    for(const sx of [-1,1])el('rect',{x:sx*44-8,y:-172,width:16,height:24,rx:7,fill:gr('sph','#3a4352')},g);
    ln('M-44 -150 C-40 -128 -28 -122 -14 -124','#2d3440',3,g);el('circle',{cx:-12,cy:-124,r:4,fill:'#ff7a45'},g)}
}
function sleeve(s){return s.top==='coat'?'#f4f7fb':s.top==='blazer'?s.shirt:s.top==='scrub'?s.shirt:s.shirt}
function heroBody(g,s){
  const coat=s.top==='coat',main=coat?'#f4f7fb':s.shirt,edge=shade(main,coat?-.18:-.35);
  P('M-56 0 L-57 -68 C-57 -92 -38 -103 -14 -106 L14 -106 C38 -103 57 -92 57 -68 L56 0 Z',gr('cloth',main),g,{stroke:edge,'stroke-width':1.4});
  ln('M-43 -88 C-46 -70 -46 -50 -44 -30 M43 -88 C46 -70 46 -50 44 -30',shade(main,-.22),1.4,g,{opacity:.7});
  if(coat){
    P('M-15 -106 L0 -64 L15 -106 Z',gr('cloth',s.under||'#5d8fc9'),g);
    if(s.tie)P('M-4 -100 L4 -100 L6 -74 L0 -66 L-6 -74 Z',gr('cloth',s.tie),g);
    P('M-15 -106 L0 -64 L-8 -58 L-24 -84 L-22 -104 Z M15 -106 L0 -64 L8 -58 L24 -84 L22 -104 Z',gr('cloth','#e6edf5'),g,{stroke:'#c8d3e0','stroke-width':1});
    ln('M0 -64 L0 0','#cdd7e3',1.4,g);
    el('rect',{x:20,y:-80,width:18,height:14,rx:2,fill:'#e7edf4',stroke:'#c8d3e0'},g);el('rect',{x:24,y:-88,width:3,height:12,rx:1.5,fill:'#2f7de0'},g);el('rect',{x:29,y:-86,width:3,height:10,rx:1.5,fill:'#e0705a'},g);
    el('rect',{x:-40,y:-84,width:15,height:20,rx:2.5,fill:'#fff',stroke:'#9fb3c8'},g);el('rect',{x:-38,y:-82,width:11,height:5,fill:s.c},g);el('circle',{cx:-32.5,cy:-71,r:3,fill:s.skin},g);
  }else if(s.top==='scrub'){
    P('M-15 -106 L0 -80 L15 -106 Z',shade(main,-.35),g);ln('M-16 -106 L0 -78 L16 -106',shade(main,.25),2.4,g);
    el('rect',{x:18,y:-82,width:18,height:16,rx:3,fill:shade(main,-.1),stroke:edge},g);el('rect',{x:22,y:-89,width:3,height:10,rx:1.5,fill:'#fff'},g);
  }else if(s.top==='blazer'){
    P('M-16 -106 L0 -68 L16 -106 Z','#fbfbfd',g);ln('M-6 -104 Q0 -98 6 -104','#d8dde6',1.4,g);
    P('M-16 -106 L0 -68 L-6 -60 L-24 -82 L-24 -104 Z M16 -106 L0 -68 L6 -60 L24 -82 L24 -104 Z',gr('cloth',shade(main,-.15)),g,{stroke:edge,'stroke-width':1});
    for(const y of [-48,-30])el('circle',{cx:0,cy:y,r:2.6,fill:shade(main,-.45)},g);
    if(s.pin)el('circle',{cx:-18,cy:-80,r:3.5,fill:'#ffd23f',stroke:'#c9961a'},g);
  }else if(s.top==='hoodie'){
    P('M-32 -100 C-34 -120 34 -120 32 -100 C22 -92 -22 -92 -32 -100 Z',gr('cloth',shade(main,-.2)),g,{stroke:edge,'stroke-width':1.2});
    ln('M-7 -98 L-9 -74 M7 -98 L9 -74','#fff',2,g);el('circle',{cx:-9,cy:-72,r:2.2,fill:'#fff'},g);el('circle',{cx:9,cy:-72,r:2.2,fill:'#fff'},g);
  }else{
    P('M-14 -106 L-3 -94 L-20 -90 Z M14 -106 L3 -94 L20 -90 Z',gr('cloth','#ffffff'),g,{stroke:'#d0d7e2','stroke-width':1});
    ln('M0 -94 L0 0',shade(main,-.25),1.3,g);for(const y of [-80,-60,-40])el('circle',{cx:0,cy:y,r:2,fill:'#fff'},g);
  }
  if(s.steth){ln('M-16 -106 C-28 -86 -26 -74 -20 -66','#2f3946',3.6,g);ln('M16 -106 C26 -90 25 -80 21 -72','#2f3946',3.6,g);
    el('circle',{cx:-19,cy:-62,r:6.5,fill:gr('sph','#c9d3de'),stroke:'#7f8b99','stroke-width':1.2},g);el('circle',{cx:21,cy:-70,r:3,fill:'#9aa6b4'},g)}
}
function heroArms(g,s){
  const sl=sleeve(s),SL=gr('cloth',sl),st={stroke:shade(sl,-.3),'stroke-width':1.3},SK=gr('skin',s.skin),ske={stroke:shade(s.skin,-.35),'stroke-width':1.2};
  const pose=s.pose||'cross';
  if(pose==='cross'){
    P('M-50 -56 C-24 -66 22 -56 46 -44 C52 -38 48 -28 38 -30 C16 -38 -22 -46 -48 -36 Z',SL,g,st);
    el('ellipse',{cx:44,cy:-48,rx:9,ry:8,fill:SK,...ske},g);
    P('M48 -58 C24 -64 -26 -50 -48 -38 C-54 -30 -48 -20 -38 -24 C-16 -34 22 -44 46 -42 Z',SL,g,st);
    el('ellipse',{cx:-44,cy:-44,rx:8.5,ry:7.5,fill:SK,...ske},g);
  }else if(pose==='clip'){
    const c=s.clip||'#ffd23f';
    const t=el('g',{transform:'rotate(-10 -20 -60)'},g);
    el('rect',{x:-44,y:-92,width:46,height:60,rx:5,fill:gr('cloth','#b07a45'),stroke:'#7a5230','stroke-width':1.2},t);
    el('rect',{x:-40,y:-86,width:38,height:50,rx:2,fill:'#fff'},t);
    for(let i=0;i<4;i++)el('rect',{x:-35,y:-76+i*9,width:i%2?20:28,height:3,rx:1.5,fill:i?'#c3cfdc':c},t);
    el('rect',{x:-28,y:-96,width:14,height:8,rx:2.5,fill:gr('sph','#c9d3de'),stroke:'#7f8b99'},t);
    P('M-56 -64 C-58 -40 -44 -30 -26 -36 L-24 -46 C-38 -46 -46 -52 -46 -66 Z',SL,g,st);
    el('ellipse',{cx:-4,cy:-58,rx:8,ry:10,fill:SK,...ske},g);
    P('M50 -64 C54 -40 46 -26 30 -28 L28 -38 C40 -40 44 -50 44 -66 Z',SL,g,st);el('ellipse',{cx:26,cy:-33,rx:8,ry:7,fill:SK,...ske},g);
  }else if(pose==='tablet'){
    P('M-56 -64 C-58 -38 -46 -28 -32 -30 L-30 -40 C-42 -42 -46 -52 -46 -66 Z',SL,g,st);
    P('M56 -64 C58 -38 46 -28 32 -30 L30 -40 C42 -42 46 -52 46 -66 Z',SL,g,st);
    el('rect',{x:-34,y:-58,width:68,height:44,rx:6,fill:'#262b36',stroke:'#11141a','stroke-width':1.4},g);
    el('rect',{x:-30,y:-54,width:60,height:36,rx:3,fill:gr('lin','#ffd8b8',s.c)},g);
    el('circle',{cx:0,cy:-36,r:9,fill:'url(#isoOrbG)'},g);
    el('ellipse',{cx:-32,cy:-36,rx:7,ry:9,fill:SK,...ske},g);el('ellipse',{cx:32,cy:-36,rx:7,ry:9,fill:SK,...ske},g);
  }else if(pose==='box'||pose==='books'){
    P('M-56 -64 C-58 -38 -46 -26 -34 -28 L-32 -40 C-42 -42 -46 -52 -46 -66 Z',SL,g,st);
    P('M56 -64 C58 -38 46 -26 34 -28 L32 -40 C42 -42 46 -52 46 -66 Z',SL,g,st);
    if(pose==='box'){el('rect',{x:-32,y:-62,width:64,height:46,rx:3,fill:gr('cloth','#d9a46c'),stroke:'#9a6c3c','stroke-width':1.3},g);el('rect',{x:-5,y:-62,width:10,height:46,fill:'#efd3a8',opacity:.85},g);ln('M-32 -52 L32 -52','#b8844e',1.2,g)}
    else['#2f7de0','#ffd23f','#e0705a','#2fb36b'].forEach((c,i)=>el('rect',{x:-32+(i%2)*3,y:-30-i*11,width:62,height:11,rx:2.5,fill:gr('cloth',c),stroke:shade(c,-.35),'stroke-width':1},g));
    el('ellipse',{cx:-33,cy:-36,rx:7,ry:9,fill:SK,...ske},g);el('ellipse',{cx:33,cy:-36,rx:7,ry:9,fill:SK,...ske},g);
  }
}
function hero(g,s){const b=el('g',{transform:'scale(1.17 1)'},g);heroBody(b,s);heroArms(b,s);heroHead(el('g',{class:'head'},el('g',{transform:'translate(0 9)'},g)),s)}
function figure(g,s){
  // tựa ghế
  el('rect',{x:-62,y:-168,width:124,height:178,rx:30,fill:'#2d3a4e'},g);
  el('rect',{x:-54,y:-160,width:108,height:120,rx:26,fill:gr('cloth','#46576f')},g);
  hero(g,s);
}
function person(g,s,u,v){
  const [x,y]=iso(u,v,0),H=126,W=H*s.ar;
  el('ellipse',{cx:x,cy:y+2,rx:W*.42,ry:W*.14,fill:'#000',opacity:.16},g);
  el('image',{href:IMG(s),x:x-s.hx*W,y:y-H+4,width:W,height:H,class:'head',preserveAspectRatio:'xMidYMax meet'},g);
}

/* ---------- đồ vật trên bàn ---------- */
function prop(g,s,u0,v0,top){
  const z=top;
  switch(s.prop){
    case 'mug':{const [x,y]=iso(u0+1.05,v0+2.55,z);el('rect',{x:x-5,y:y-11,width:10,height:11,rx:2,fill:'#fff',stroke:'#cfd6de'},g);el('ellipse',{cx:x,cy:y-11,rx:5,ry:2,fill:'#6b3f22'},g);el('path',{d:`M${x+5} ${y-8} q5 0 5 4 q0 4 -5 3`,fill:'none',stroke:'#cfd6de','stroke-width':1.6},g);
      box(g,u0+1.5,v0+2.2,.7,.55,z,.06,'#ffffff');box(g,u0+1.5,v0+2.2,.7,.55,z+.06,.06,'#f4f1e8');break}
    case 'cal':{box(g,u0+1.0,v0+2.3,.55,.35,z,.42,'#ffffff');poly(g,[iso(u0+1.0,v0+2.65,z+.42),iso(u0+1.55,v0+2.65,z+.42),iso(u0+1.55,v0+2.65,z+.3),iso(u0+1.0,v0+2.65,z+.3)],'#ff4d6d');break}
    case 'orb':{const [x,y]=iso(u0+1.2,v0+2.45,z);el('ellipse',{cx:x,cy:y,rx:9,ry:4,fill:'#55433a'},g);el('circle',{class:'isoOrb',cx:x,cy:y-9,r:8,fill:'url(#isoOrbG)'},g);break}
    case 'books':case 'books2':{const cs=s.prop==='books'?['#2f7de0','#ffd23f','#2fb36b']:['#ff8a3d','#8a5cf6','#ff4d6d'];cs.forEach((c,i)=>box(g,u0+0.95,v0+2.25,.75,.5,z+i*.13,.13,c,{top:shade(c,.25)}));break}
    case 'calc':{box(g,u0+1.0,v0+2.3,.5,.45,z,.08,'#2f3640',{top:'#3d4652'});break}
    case 'clip':{box(g,u0+1.0,v0+2.2,.6,.75,z,.04,'#c89a5b');box(g,u0+1.06,v0+2.28,.48,.6,z+.04,.02,'#ffffff');break}
    case 'stamp':{box(g,u0+0.95,v0+2.3,.85,.6,z,.22,'#9aa3ad',{top:'#c3c9d0'});box(g,u0+1.05,v0+2.3,.65,.12,z+.22,.12,'#eceff2');break}
    case 'boxes':{box(g,u0+2.95,v0+0.5,.55,.55,0,.5,'#e0a85e');box(g,u0+2.95,v0+1.15,.55,.55,0,.5,'#e0a85e');box(g,u0+3.0,v0+0.8,.5,.55,.5,.45,'#f0bd72');break}
  }
}

/* ---------- một bàn trong phòng nhỏ viền màu ---------- */
function desk(root,k){
  const s=STAFF[k],u0=s.g[0]*4,v0=s.g[1]*4;
  const g=el('g',{class:'isoDesk','data-iso':k,tabindex:0,role:'button','aria-label':`Bàn ${s.n}: ${s.r}`},root);
  poly(g,[iso(u0+.2,v0+.2),iso(u0+3.8,v0+.2),iso(u0+3.8,v0+3.8),iso(u0+.2,v0+3.8)],shade(s.c,.78),{class:'rug'});
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)if((i+j)%2)poly(g,[iso(u0+.4+i*1.1,v0+.4+j*1.1),iso(u0+1.4+i*1.1,v0+.4+j*1.1),iso(u0+1.4+i*1.1,v0+1.4+j*1.1),iso(u0+.4+i*1.1,v0+1.4+j*1.1)],shade(s.c,.7),{opacity:.55});
  const rim={top:shade(s.c,.15),right:'#eef4fb',left:'#d5e2f1'};
  box(g,u0+.2,v0+.2,3.6,.18,0,.55,'#fff',rim);box(g,u0+.2,v0+.38,.18,3.42,0,.55,'#fff',rim);
  const L=el('g',{class:'lift'},g);
  if(s.prop==='boxes')prop(L,s,u0,v0,0);
  box(L,u0+1.65,v0+0.95,.7,.7,.0,.12,'#555c6b');
  box(L,u0+1.6,v0+0.9,.8,.8,.55,.12,'#4c566a');
  person(L,s,u0+2.0,v0+1.3);
  const wood='#d9a46c';
  for(const [du,dv] of [[.85,2.0],[3.05,2.0],[.85,2.95],[3.05,2.95]])box(L,u0+du,v0+dv,.12,.12,0,.9,shade(wood,-.2));
  box(L,u0+0.9,v0+2.05,.1,1.0,.1,.8,shade(wood,-.1));
  box(L,u0+0.75,v0+1.9,2.5,1.2,.9,.14,wood,{top:'#f0c48f'});
  box(L,u0+2.45,v0+2.25,.12,.12,1.04,.25,'#8a939e');
  box(L,u0+2.0,v0+2.05,.95,.12,1.2,.75,'#e3e9f0',{left:'#c3ccd7',right:'#a7b1bd',top:'#eef2f6'});
  {const [x,y]=iso(u0+2.48,v0+2.17,1.62);el('circle',{cx:x,cy:y,r:2.5,fill:s.c,class:'scr'},L)}
  box(L,u0+1.55,v0+1.98,.75,.3,1.04,.03,'#f2f5f8');
  if(s.prop!=='boxes')prop(L,s,u0,v0,1.04);
  box(g,u0+.2,v0+3.62,1.0,.18,0,.55,'#fff',rim);box(g,u0+2.8,v0+3.62,1.0,.18,0,.55,'#fff',rim);
  box(g,u0+3.62,v0+.38,.18,.9,0,.55,'#fff',rim);box(g,u0+3.62,v0+2.72,.18,.9,0,.55,'#fff',rim);
  return g;
}
/* góc nghỉ: sofa, bàn trà, cây; góc nước: máy nước, cây, máy in */
function deco(g,ci,cj,kind){
  const u0=ci*4,v0=cj*4;
  poly(g,[iso(u0+.5,v0+.5),iso(u0+3.5,v0+.5),iso(u0+3.5,v0+3.5),iso(u0+.5,v0+3.5)],kind==='lounge'?'#ffe9a8':'#d8f0ff',{opacity:.9});
  if(kind==='lounge'){
    box(g,u0+.8,v0+.8,2.4,.55,0,.9,'#ff8a3d',{top:'#ffa463'});box(g,u0+.8,v0+1.35,2.4,.9,0,.45,'#ff9a52',{top:'#ffb070'});
    box(g,u0+.8,v0+1.35,.4,.9,.45,.25,'#ff8a3d');box(g,u0+2.8,v0+1.35,.4,.9,.45,.25,'#ff8a3d');
    box(g,u0+1.4,v0+2.6,1.2,.7,0,.4,'#ffffff',{top:'#f3f6f9'});
    const [x,y]=iso(u0+2,v0+2.95,.4);el('rect',{x:x-4,y:y-9,width:8,height:9,rx:2,fill:'#fff',stroke:'#cfd6de'},g);
    plant(g,u0+3.0,v0+2.8,.8);
  }else{
    cooler(g,u0+.9,v0+.9);plant(g,u0+2.6,v0+.8,.9);
    box(g,u0+1.0,v0+2.4,1.1,.8,0,.75,'#e8eef5',{top:'#f6f8fb'});box(g,u0+1.15,v0+2.5,.8,.55,.75,.18,'#3b4656');
  }
}

/* ---------- phòng: sàn, tường, cửa sổ, cây ---------- */
function room(svg,rk){
  const RO=ROOMS[rk];
  const R=el('g',{},svg);
  const N=NU,M=NV,WH=3.6,G=3;
  // bãi cỏ + lối đi
  poly(R,[iso(N+G,-G,0),iso(N+G,M+G,0),iso(N+G,M+G,-.6),iso(N+G,-G,-.6)],'#7a5a3a');
  poly(R,[iso(-G,M+G,0),iso(N+G,M+G,0),iso(N+G,M+G,-.6),iso(-G,M+G,-.6)],'#5e4429');
  poly(R,[iso(-G,-G),iso(N+G,-G),iso(N+G,M+G),iso(-G,M+G)],'#86cf5a');
  for(let i=0;i<34;i++){const u=-G+((i*37)%(N+2*G)),v=-G+((i*23)%(M+2*G));if(u>-.5&&u<N+.5&&v>-.5&&v<M+.5)continue;const [x,y]=iso(u+.3,v+.5);P(`M${x-3} ${y} q3 -6 3 -1 q1 -6 3 1`,'none',R,{stroke:'#5fae3c','stroke-width':1.4})}
  for(let v=M+.3;v<M+G;v+=.7)poly(R,[iso(5.1,v),iso(6.9,v),iso(6.9,v+.55),iso(5.1,v+.55)],'#e9e4d8',{stroke:'#cfc7b5','stroke-width':1});
  tree(R,-1.9,2,1.1);tree(R,-2,6.5,1.2);tree(R,3,-2,1.1);tree(R,9,-1.9,1.2);tree(R,-2.2,-2.2,1.3);
  // nền nhà + sàn ca rô
  poly(R,[iso(N,0,0),iso(N,M,0),iso(N,M,-.35),iso(N,0,-.35)],'#3f8fc4');
  poly(R,[iso(0,M,0),iso(N,M,0),iso(N,M,-.35),iso(0,M,-.35)],'#2f78ad');
  poly(R,[iso(0,0),iso(N,0),iso(N,M),iso(0,M)],'#a8e6f2');
  for(let i=0;i<N;i++)for(let j=0;j<M;j++)if((i+j)%2)poly(R,[iso(i,j),iso(i+1,j),iso(i+1,j+1),iso(i,j+1)],'#93d9ea');
  // tường
  poly(R,[iso(0,0,0),iso(0,M,0),iso(0,M,WH),iso(0,0,WH)],'#e6f3ff');
  poly(R,[iso(0,0,0),iso(N,0,0),iso(N,0,WH),iso(0,0,WH)],'#d6eafc');
  poly(R,[iso(0,0,0),iso(0,M,0),iso(0,M,.45),iso(0,0,.45)],shade(RO.c,.35));
  poly(R,[iso(0,0,0),iso(N,0,0),iso(N,0,.45),iso(0,0,.45)],shade(RO.c,.25));
  poly(R,[iso(0,0,WH),iso(0,M,WH),iso(-.45,M,WH),iso(-.45,-.45,WH)],'#ffd23f');
  poly(R,[iso(0,0,WH),iso(N,0,WH),iso(N,-.45,WH),iso(-.45,-.45,WH)],'#ffd23f');
  poly(R,[iso(-.45,M,WH),iso(0,M,WH),iso(0,M,-.35),iso(-.45,M,-.35)],'#e0a91a');
  poly(R,[iso(N,-.45,WH),iso(N,0,WH),iso(N,0,-.35),iso(N,-.45,-.35)],'#f0bb22');
  // cửa sổ tường phải
  const h=new Date().getHours();
  for(const a of [1.6,5.6]){const b=a+3.0,z1=1.3,z2=3.0;
    poly(R,[iso(a-.15,0,z1-.15),iso(b+.15,0,z1-.15),iso(b+.15,0,z2+.15),iso(a-.15,0,z2+.15)],'#ffffff');
    poly(R,[iso(a,0,z1),iso(b,0,z1),iso(b,0,z2),iso(a,0,z2)],'url(#isoSky)');
    const [cx,cy]=iso(a+1.1,0,2.5);
    if(h<5||h>=19){for(let i=0;i<4;i++){const [sx,sy]=iso(a+.4+i*.7,0,2.0+((i*37)%10)/12);el('circle',{cx:sx,cy:sy,r:1.2,fill:'#fff',opacity:.85},R)}}
    else el('ellipse',{cx,cy,rx:12,ry:5,fill:'#fff',opacity:.85,transform:`rotate(30 ${cx} ${cy})`},R);
    const m=(a+b)/2;el('line',{x1:iso(m,0,z1)[0],y1:iso(m,0,z1)[1],x2:iso(m,0,z2)[0],y2:iso(m,0,z2)[1],stroke:'#fff','stroke-width':3},R);
    poly(R,[iso(a-.2,0,z1-.15),iso(b+.2,0,z1-.15),iso(b+.2,.25,z1-.15),iso(a-.2,.25,z1-.15)],'#ffffff');
  }
  // đồng hồ
  {const [x,y]=iso(10.4,0,2.5);const c=el('g',{transform:`matrix(${C30},0.5,0,1,${x},${y})`},R);
   el('circle',{cx:0,cy:0,r:16,fill:'#fff',stroke:RO.c,'stroke-width':3.5},c);
   for(let i=0;i<12;i++){const a=i*Math.PI/6;el('line',{x1:Math.sin(a)*11,y1:-Math.cos(a)*11,x2:Math.sin(a)*13.5,y2:-Math.cos(a)*13.5,stroke:'#2b3a55','stroke-width':1.2},c)}
   el('line',{class:'isoHH',x1:0,y1:0,x2:0,y2:-8,stroke:'#2b3a55','stroke-width':2.4,'stroke-linecap':'round'},c);
   el('line',{class:'isoMM',x1:0,y1:0,x2:0,y2:-12,stroke:'#2b3a55','stroke-width':1.6,'stroke-linecap':'round'},c);
   el('circle',{cx:0,cy:0,r:2,fill:'#ff5a5a'},c)}
  if(rk==='cm'){ // bảng trắng
    poly(R,[iso(0,1.2,.9),iso(0,3.9,.9),iso(0,3.9,2.1),iso(0,1.2,2.1)],'#ffffff',{stroke:RO.c,'stroke-width':3});
    const [x,y]=iso(0,3.65,1.9);const t=el('g',{transform:`matrix(${C30},-0.5,0,1,${x},${y})`},R);
    [['#2fb36b',0,56],['#ff8a3d',9,40],['#2f7de0',18,62]].forEach(([c,yy,w])=>el('rect',{x:4,y:yy,width:w,height:4,rx:2,fill:c},t));
    el('polyline',{points:'6,34 20,27 34,29 48,20 64,23',fill:'none',stroke:'#ff4d6d','stroke-width':2.4},t);
  }else{ // kệ sách
    box(R,0,0.5,.55,2.6,0,2.6,'#ff9f43',{left:'#e07f22',top:'#ffb766',right:'#f08f33'});
    const cols=['#2f7de0','#ffd23f','#2fb36b','#ff4d6d','#8a5cf6','#16b6c4','#ff8a3d'];
    for(let r=0;r<3;r++)for(let i=0;i<8;i++){const v=.65+i*.3,z=.25+r*.8;poly(R,[iso(.55,v,z),iso(.55,v+.23,z),iso(.55,v+.23,z+.5+((i+r)%3)*.06),iso(.55,v,z+.5+((i+r)%3)*.06)],cols[(i+r*3)%7])}
  }
  return R;
}
function signpost(g,rk){const RO=ROOMS[rk],[x,y]=iso(3.0,9.6,0),t=el('g',{transform:`translate(${x} ${y})`},g);
  el('ellipse',{cx:0,cy:2,rx:80,ry:9,fill:'#000',opacity:.12},t);
  for(const px of [-60,54]){el('rect',{x:px,y:-44,width:6,height:46,rx:2,fill:'#a86b3c'},t);el('rect',{x:px,y:-44,width:2,height:46,fill:'#c98a55'},t)}
  el('rect',{x:-82,y:-70,width:164,height:36,rx:12,fill:shade(RO.c,-.35)},t);
  el('rect',{x:-82,y:-74,width:164,height:36,rx:12,fill:RO.c,stroke:'#fff','stroke-width':3},t);
  el('rect',{x:-72,y:-70,width:144,height:7,rx:3.5,fill:'#fff',opacity:.25},t);
  const tx=el('text',{x:0,y:-50,fill:'#fff','font-size':16,'font-weight':800,'text-anchor':'middle','font-family':'"Baloo 2",inherit'},t);tx.textContent=RO.n;}
function tree(g,u,v,sz){
  const [x,y]=iso(u,v);
  el('ellipse',{cx:x,cy:y,rx:20*sz,ry:10*sz,fill:'#3d7a2a',opacity:.35},g);
  el('rect',{x:x-3*sz,y:y-22*sz,width:6*sz,height:22*sz,rx:2,fill:'#8a5a32'},g);
  [[-11,-30,15],[11,-32,15],[0,-46,18]].forEach(([dx,dy,r])=>el('circle',{cx:x+dx*sz,cy:y+dy*sz,r:r*sz,fill:'url(#isoLeaf)'},g));
}
function plant(g,u,v,sz){
  box(g,u,v,.7*sz,.7*sz,0,.7*sz,'#ffffff',{top:'#6b4a2e',right:'#e8eef5',left:'#ff8a3d'});
  const [x,y]=iso(u+.35*sz,v+.35*sz,.7*sz);
  [[-10,-16,11],[8,-20,12],[0,-32,13]].forEach(([dx,dy,r])=>el('circle',{cx:x+dx*sz,cy:y+dy*sz,r:r*sz,fill:'url(#isoLeaf)'},g));
}
function cooler(g,u,v){box(g,u,v,.6,.6,0,1.5,'#ffffff',{right:'#e3edf7',left:'#c9dbee'});const [x,y]=iso(u+.3,v+.3,1.5);el('rect',{x:x-9,y:y-28,width:18,height:20,fill:'#7fd0f5',opacity:.85,rx:5},g);el('ellipse',{cx:x,cy:y-28,rx:9,ry:4,fill:'#bfe9fb'},g)}
/* bác sĩ đi dạo trên lối đi trước phòng */
function walker(g){
  const w=el('g',{class:'walker'},g);
  const [x0,y0]=iso(6,NV+.7),[x1,y1]=iso(6,NV+2.6);
  el('animateTransform',{attributeName:'transform',type:'translate',values:`0 0;${x1-x0} ${y1-y0};0 0`,dur:'9s',repeatCount:'indefinite'},w);
  const f=el('g',{transform:`translate(${x0} ${y0-12}) scale(.62)`},w);
  el('ellipse',{cx:0,cy:20,rx:16,ry:6,fill:'#000',opacity:.18},f);
  el('rect',{x:-11,y:-2,width:9,height:22,rx:4,fill:'#2f5fa0'},f);el('rect',{x:2,y:-2,width:9,height:22,rx:4,fill:'#2f5fa0'},f);
  const s={skin:'#f1c7a2',hair:'#3a2418',hs:'short',top:'coat',under:'#2fb6a0',steth:1,eye:'#4a2e1a',pose:'clip',c:'#2fb6a0'};
  hero(el('g',{transform:'scale(.37)'},f),s);
}

/* ---------- ảnh chân dung tròn của nhân viên cho thanh trên cùng ---------- */
function figImg(s,cls){const i=document.createElement('img');i.src=IMG(s);i.alt='';i.className=cls;i.decoding='async';i.style.setProperty('--hx',s.hx);return i}
const bust=s=>figImg(s,'bimg'),portrait=s=>figImg(s,'pimg');

/* ---------- hai phòng theo thiết kế người dùng gửi (16/12): nội thất y tế + hành chính ---------- */
const WH=3.6;
// mặt phẳng tường: L = tường trái (u=0), R = tường phải (v=0)
const wallL=(g,v0,v1,z0,z1,fill,x)=>poly(g,[iso(0.02,v0,z0),iso(0.02,v1,z0),iso(0.02,v1,z1),iso(0.02,v0,z1)],fill,x);
const wallR=(g,u0,u1,z0,z1,fill,x)=>poly(g,[iso(u0,0.02,z0),iso(u1,0.02,z0),iso(u1,0.02,z1),iso(u0,0.02,z1)],fill,x);
// nhóm vẽ phẳng trên tường: đơn vị 1 = 1 ô; L: trục x đi theo +v, R: theo +u; trục y đi xuống
const onL=(g,v,z)=>{const [x,y]=iso(0.03,v,z);return el('g',{transform:`matrix(${-C30*SC},${.5*SC},0,${SC},${x},${y})`},g)};
const onR=(g,u,z)=>{const [x,y]=iso(u,0.03,z);return el('g',{transform:`matrix(${C30*SC},${.5*SC},0,${SC},${x},${y})`},g)};
const sw=w=>({'stroke-width':w/SC});

function roomShell(svg,rk){
  const R=el('g',{},svg),N=NU,M=NV,G=3,cm=rk==='cm';
  // bãi cỏ, lối đi lát đá, bồn hoa, cây
  poly(R,[iso(N+G,-G,0),iso(N+G,M+G,0),iso(N+G,M+G,-.6),iso(N+G,-G,-.6)],'#7a5a3a');
  poly(R,[iso(-G,M+G,0),iso(N+G,M+G,0),iso(N+G,M+G,-.6),iso(-G,M+G,-.6)],'#5e4429');
  poly(R,[iso(-G,-G),iso(N+G,-G),iso(N+G,M+G),iso(-G,M+G)],'#8fd16a');
  poly(R,[iso(-.6,M+.35),iso(N+.6,M+.35),iso(N+.6,M+1.5),iso(-.6,M+1.5)],'#ece6da',{stroke:'#d6cdbd','stroke-width':1.2});
  poly(R,[iso(N+.35,-.6),iso(N+1.5,-.6),iso(N+1.5,M+.35),iso(N+.35,M+.35)],'#ece6da',{stroke:'#d6cdbd','stroke-width':1.2});
  for(let u=-.4;u<N+.5;u+=1.1)P(`M${iso(u,M+.35)[0]} ${iso(u,M+.35)[1]} L${iso(u,M+1.5)[0]} ${iso(u,M+1.5)[1]}`,'none',R,{stroke:'#d6cdbd','stroke-width':1});
  const dx=cm?1.7:2.4;poly(R,[iso(dx,M+1.5),iso(dx+1.6,M+1.5),iso(dx+1.6,M+G),iso(dx,M+G)],'#ece6da',{stroke:'#d6cdbd','stroke-width':1.2});
  tree(R,-1.9,2,1.1);tree(R,-2,6.5,1.2);tree(R,3,-2,1.1);tree(R,9,-1.9,1.2);tree(R,-2.2,-2.2,1.3);
  // nền + sàn gạch
  const F=cm?['#c4def2','#aecfea','#3f86d6']:['#d3f0ef','#bfe6e5','#3f9ab0'];
  poly(R,[iso(N,0,0),iso(N,M,0),iso(N,M,-.35),iso(N,0,-.35)],shade(F[2],.05));
  poly(R,[iso(0,M,0),iso(N,M,0),iso(N,M,-.35),iso(0,M,-.35)],shade(F[2],-.12));
  poly(R,[iso(0,0),iso(N,0),iso(N,M),iso(0,M)],F[0]);
  for(let i=0;i<N;i++)for(let j=0;j<M;j++)if((i+j)%2)poly(R,[iso(i,j),iso(i+1,j),iso(i+1,j+1),iso(i,j+1)],F[1]);
  for(let i=0;i<=N;i++)P(`M${iso(i,0)[0]} ${iso(i,0)[1]} L${iso(i,M)[0]} ${iso(i,M)[1]}`,'none',R,{stroke:'#fff','stroke-width':.8,opacity:.6});
  for(let j=0;j<=M;j++)P(`M${iso(0,j)[0]} ${iso(0,j)[1]} L${iso(N,j)[0]} ${iso(N,j)[1]}`,'none',R,{stroke:'#fff','stroke-width':.8,opacity:.6});
  // tường hậu
  const WC=cm?['#eef6fc','#dcebf7']:['#fbf2e2','#f4e4c8'];
  poly(R,[iso(0,0,0),iso(0,M,0),iso(0,M,WH),iso(0,0,WH)],WC[0]);
  poly(R,[iso(0,0,0),iso(N,0,0),iso(N,0,WH),iso(0,0,WH)],WC[1]);
  poly(R,[iso(0,0,0),iso(0,M,0),iso(0,M,.4),iso(0,0,.4)],'#9fc4e4');
  poly(R,[iso(0,0,0),iso(N,0,0),iso(N,0,.4),iso(0,0,.4)],'#8fb8dc');
  const TR='#3f7fc8';
  poly(R,[iso(0,0,WH),iso(0,M,WH),iso(-.4,M,WH),iso(-.4,-.4,WH)],'#5a9be0');
  poly(R,[iso(0,0,WH),iso(N,0,WH),iso(N,-.4,WH),iso(-.4,-.4,WH)],'#5a9be0');
  poly(R,[iso(-.4,M,WH),iso(0,M,WH),iso(0,M,-.35),iso(-.4,M,-.35)],TR);
  poly(R,[iso(N,-.4,WH),iso(N,0,WH),iso(N,0,-.35),iso(N,-.4,-.35)],shade(TR,.12));
  return R;
}
// biển tên phòng dựng trên cột, phía trên tường
function roomSign(g,rk){
  const RO=ROOMS[rk],n=Object.values(STAFF).filter(s=>s.room===rk).length,cm=rk==='cm';
  const W=5.4,z0=WH+.55,z1=WH+1.7;
  if(cm){for(const v of [1.6,5.6]){const a=iso(-.2,v,WH),b=iso(-.2,v,z0+.2);el('rect',{x:a[0]-3,y:b[1],width:6,height:a[1]-b[1],fill:'#4b5563'},g)}}
  else{for(const u of [6.2,10.2]){const a=iso(u,-.2,WH),b=iso(u,-.2,z0+.2);el('rect',{x:a[0]-3,y:b[1],width:6,height:a[1]-b[1],fill:'#4b5563'},g)}}
  const [x,y]=cm?iso(-.2,6.3,z1):iso(5.6,-.2,z1);
  const t=el('g',{transform:cm?`matrix(${C30},-0.5,0,1,${x},${y})`:`matrix(${C30},0.5,0,1,${x},${y})`},g);
  const w=W*SC,h=(z1-z0)*SC;
  el('rect',{x:-3,y:-3,width:w+6,height:h+9,rx:12,fill:shade(TRC,-.2)},t);
  el('rect',{x:-3,y:-3,width:w+6,height:h+6,rx:12,fill:TRC},t);
  el('rect',{x:3,y:3,width:w-6,height:h-6,rx:8,fill:'#f4f8fc'},t);
  const a=el('text',{x:w/2,y:h*.5+1,'text-anchor':'middle','dominant-baseline':'central',fill:'#1e3a6e','font-size':18,'font-weight':800,'font-family':'"Baloo 2",sans-serif','letter-spacing':.5},t);a.textContent=RO.n.toUpperCase();
}
const TRC='#3f7fc8';

/* --- trang trí treo tường --- */
function poster(g,v0,v1,z0,z1,kind){
  wallL(g,v0-.06,v1+.06,z0-.06,z1+.06,'#c9d6e3');wallL(g,v0,v1,z0,z1,'#ffffff');
  const t=onL(g,v0,z1),w=v1-v0,h=z1-z0;
  if(kind==='body'){el('circle',{cx:w/2,cy:h*.18,r:h*.09,fill:'#f2c9a8'},t);el('rect',{x:w*.36,y:h*.28,width:w*.28,height:h*.4,rx:.06,fill:'#f2c9a8'},t);
    el('ellipse',{cx:w*.45,cy:h*.42,rx:w*.05,ry:h*.06,fill:'#e0705a'},t);el('ellipse',{cx:w*.55,cy:h*.5,rx:w*.06,ry:h*.05,fill:'#c0392b'},t);
    el('path',{d:`M${w*.42} ${h*.3} L${w*.42} ${h*.62} M${w*.58} ${h*.3} L${w*.58} ${h*.62}`,stroke:'#3f86d6',fill:'none',...sw(1.4)},t);
    el('rect',{x:w*.38,y:h*.68,width:w*.08,height:h*.24,fill:'#f2c9a8'},t);el('rect',{x:w*.54,y:h*.68,width:w*.08,height:h*.24,fill:'#f2c9a8'},t);}
  else if(kind==='heart'){el('path',{d:`M${w/2} ${h*.75} C${w*.1} ${h*.45} ${w*.25} ${h*.15} ${w/2} ${h*.35} C${w*.75} ${h*.15} ${w*.9} ${h*.45} ${w/2} ${h*.75} Z`,fill:'#e0505a'},t);
    el('path',{d:`M${w*.15} ${h*.88} L${w*.35} ${h*.88} L${w*.42} ${h*.8} L${w*.5} ${h*.95} L${w*.58} ${h*.85} L${w*.85} ${h*.85}`,stroke:'#2f7de0',fill:'none',...sw(1.4)},t);}
  else{for(let i=0;i<4;i++)el('rect',{x:w*.15,y:h*(.2+i*.17),width:w*(i%2?.5:.7),height:h*.06,fill:i?'#c3cfdc':'#3f86d6'},t)}
}
function clipboardL(g,v,z){const t=onL(g,v,z);el('rect',{x:0,y:0,width:.55,height:.75,rx:.05,fill:'#b07a45'},t);el('rect',{x:.06,y:.08,width:.43,height:.6,fill:'#fff'},t);
  for(let i=0;i<4;i++)el('rect',{x:.1,y:.18+i*.12,width:.3,height:.04,fill:'#9fb3c8'},t);el('rect',{x:.18,y:-.04,width:.2,height:.1,rx:.03,fill:'#9aa6b4'},t)}
function wallLamp(g,u0,u1,z){const a=iso(u0,0.05,z),b=iso(u1,0.05,z);
  poly(g,[iso(u0,.05,z),iso(u1,.05,z),iso(u1,.35,z-.12),iso(u0,.35,z-.12)],'#f4f7fb',{stroke:'#c9d3de','stroke-width':1});
  const p=iso(u0+.2,.3,z-.14),q=iso(u1-.2,.3,z-.14);P(`M${p[0]} ${p[1]} L${q[0]} ${q[1]}`,'none',g,{stroke:'#fff3a8','stroke-width':3,'stroke-linecap':'round'})}
function windowR(g,a,b,z1,z2){
  wallR(g,a-.15,b+.15,z1-.15,z2+.15,'#ffffff');wallR(g,a,b,z1,z2,'url(#isoSky)');
  const m=(a+b)/2;P(`M${iso(m,0,z1)[0]} ${iso(m,0,z1)[1]} L${iso(m,0,z2)[0]} ${iso(m,0,z2)[1]}`,'none',g,{stroke:'#fff','stroke-width':3});
  const hz=(z1+z2)/2;P(`M${iso(a,0,hz)[0]} ${iso(a,0,hz)[1]} L${iso(b,0,hz)[0]} ${iso(b,0,hz)[1]}`,'none',g,{stroke:'#fff','stroke-width':2.4});
  poly(g,[iso(a-.2,0,z1-.15),iso(b+.2,0,z1-.15),iso(b+.2,.28,z1-.15),iso(a-.2,.28,z1-.15)],'#ffffff');
}
function clockR(g,u,z){const [x,y]=iso(u,0,z);const c=el('g',{transform:`matrix(${C30},0.5,0,1,${x},${y})`},g);
  el('circle',{cx:0,cy:0,r:16,fill:'#fff',stroke:'#3b4656','stroke-width':3.5},c);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;el('line',{x1:Math.sin(a)*11,y1:-Math.cos(a)*11,x2:Math.sin(a)*13.5,y2:-Math.cos(a)*13.5,stroke:'#2b3a55','stroke-width':1.2},c)}
  el('line',{class:'isoHH',x1:0,y1:0,x2:0,y2:-8,stroke:'#2b3a55','stroke-width':2.4,'stroke-linecap':'round'},c);
  el('line',{class:'isoMM',x1:0,y1:0,x2:0,y2:-12,stroke:'#2b3a55','stroke-width':1.6,'stroke-linecap':'round'},c);el('circle',{cx:0,cy:0,r:2,fill:'#ff5a5a'},c)}
function corkR(g,u0,u1,z0,z1){wallR(g,u0-.1,u1+.1,z0-.1,z1+.1,'#9a6c3c');wallR(g,u0,u1,z0,z1,'#d9b07a');
  const t=onR(g,u0,z1),w=u1-u0,h=z1-z0,C=['#ffe26b','#8fd3ff','#ff9eb5','#b6f0a0','#ffffff'];
  [[.1,.15,.5,.4],[.75,.1,.45,.35],[1.35,.2,.5,.4],[.3,.6,.55,.32],[1.1,.62,.4,.3]].forEach(([x,y,a,b],i)=>{if(x+a<w){el('rect',{x,y,width:a,height:b,fill:C[i%5]},t);el('circle',{cx:x+a/2,cy:y+.05,r:.04,fill:'#e0505a'},t)}})}
function posterR(g,u0,u1,z0,z1){wallR(g,u0-.06,u1+.06,z0-.06,z1+.06,'#c9d6e3');wallR(g,u0,u1,z0,z1,'#fff');
  const t=onR(g,u0,z1);for(let i=0;i<4;i++)el('rect',{x:.1,y:.15+i*.16,width:(u1-u0)*(i%2?.5:.75),height:.06,fill:i?'#c3cfdc':'#e0705a'},t)}

/* --- nội thất phòng chuyên môn --- */
function bed(g,u,v){ // đầu giường ở phía u nhỏ, dài theo u
  for(const [du,dv] of [[.2,.15],[3.1,.15],[.2,1.55],[3.1,1.55]]){box(g,u+du,v+dv,.12,.12,0,.5,'#8a96a6');const [x,y]=iso(u+du+.06,v+dv+.06,0);el('circle',{cx:x,cy:y,r:3,fill:'#3b4656'},g)}
  box(g,u,v,3.4,1.8,.5,.22,'#cfd8e3',{top:'#e3e9f0'});
  box(g,u+.15,v+.1,3.1,1.6,.72,.26,'#ffffff',{left:'#e8eef5',right:'#dfe6ee'});
  box(g,u+1.3,v+.08,1.95,1.64,.98,.1,'#4f8fe0',{top:'#6aa6f0',left:'#3f7fc8',right:'#4a88d8'});
  box(g,u+.3,v+.35,.8,1.1,.98,.16,'#ffffff',{top:'#f7fafd'});
  box(g,u-.12,v,.14,1.8,.45,.75,'#9aa8b8',{top:'#b8c4d1',right:'#aab6c4'});
  box(g,u+3.35,v,.12,1.8,.45,.7,'#9aa8b8',{top:'#b8c4d1'});
  box(g,u+.8,v+1.75,2.2,.06,.98,.32,'#c3ccd7',{left:'#b4bfcc'});
}
function vitalMonitor(g,u,v){
  box(g,u,v,.6,.6,0,.08,'#5d6a7a');box(g,u+.25,v+.25,.1,.1,.08,1.5,'#8a96a6');
  box(g,u+.05,v+.05,.5,.55,1.55,.55,'#e8eef5',{left:'#3b4656',top:'#f6f8fb'});
  const p=[[.1,.25],[.2,.25],[.25,.1],[.32,.42],[.38,.25],[.48,.25]].map(([a,b])=>iso(u+.08+a*.9*.5/.5,v+.6,1.55+.55-b*.55*1.6));
  poly(g,[iso(u+.1,v+.61,1.62),iso(u+.5,v+.61,1.62),iso(u+.5,v+.61,2.03),iso(u+.1,v+.61,2.03)],'#132030');
  el('polyline',{points:pt([[.12,1.8],[.2,1.8],[.25,1.95],[.3,1.68],[.35,1.85],[.48,1.82]].map(([a,z])=>iso(u+a,v+.62,z))),fill:'none',stroke:'#3be37a','stroke-width':1.4},g);
}
function ivPole(g,u,v){box(g,u,v,.5,.5,0,.06,'#7f8b99');box(g,u+.22,v+.22,.06,.06,.06,2.9,'#b8c4d1');
  const [x,y]=iso(u+.25,v+.25,2.95);P(`M${x-10} ${y} L${x+10} ${y}`,'none',g,{stroke:'#8a96a6','stroke-width':2});
  el('rect',{x:x-9,y:y+2,width:9,height:14,rx:3,fill:'#dff3ff',stroke:'#9fcfe8'},g);P(`M${x-4.5} ${y+16} Q${x-6} ${y+40} ${x+8} ${y+58}`,'none',g,{stroke:'#bfe3f5','stroke-width':1.2})}
function curtain(g,u,v0,v1){
  box(g,u,v0,.06,v1-v0,2.7,.06,'#9aa8b8');
  for(const v of [v0,v1-.06])box(g,u,v,.06,.06,0,2.7,'#9aa8b8');
  const n=7,dv=(v1-v0-.2)/n;
  for(let i=0;i<n;i++){const a=v0+.1+i*dv,b=a+dv;poly(g,[iso(u+.03,a,.25),iso(u+.03+(i%2?.08:0),b,.25),iso(u+.03+(i%2?.08:0),b,2.6),iso(u+.03,a,2.6)],i%2?'#8fd0ee':'#a9dcf3',{opacity:.92})}
}
function medCabinet(g,u,v,du){
  box(g,u,v,du,.9,0,1.05,'#ffffff',{left:'#e8eef5',right:'#dfe6ee'});
  box(g,u-.05,v-.03,du+.1,1.0,1.05,.08,'#dfe6ee',{top:'#eef2f6'});
  for(let i=0;i<3;i++)poly(g,[iso(u+.12+i*du/3,v+.91,.15),iso(u+i*du/3+du/3-.08,v+.91,.15),iso(u+i*du/3+du/3-.08,v+.91,.95),iso(u+.12+i*du/3,v+.91,.95)],'#f4f7fb',{stroke:'#c9d3de','stroke-width':1});
  box(g,u+.1,v,du-.2,.5,1.7,1.2,'#f4f7fb',{left:'#e3edf6'});
  poly(g,[iso(u+.18,v+.51,1.78),iso(u+du-.18,v+.51,1.78),iso(u+du-.18,v+.51,2.82),iso(u+.18,v+.51,2.82)],'#cfe9f7',{opacity:.9});
  const C=['#e0505a','#3f86d6','#2fb36b','#ffd23f','#8a5cf6'];
  for(let r=0;r<2;r++)for(let i=0;i<6;i++){const a=u+.3+i*(du-.5)/6,z=1.85+r*.5;poly(g,[iso(a,v+.5,z),iso(a+.16,v+.5,z),iso(a+.16,v+.5,z+.3),iso(a,v+.5,z+.3)],C[(i+r*2)%5])}
  P(`M${iso(u+du/2,v+.52,1.8)[0]} ${iso(u+du/2,v+.52,1.8)[1]} L${iso(u+du/2,v+.52,2.8)[0]} ${iso(u+du/2,v+.52,2.8)[1]}`,'none',g,{stroke:'#fff','stroke-width':2});
  const [x,y]=iso(u+du*.35,v+.92,.65);P(`M${x-4} ${y-1} h8 M${x} ${y-5} v8`,'none',g,{stroke:'#e0505a','stroke-width':2.6});
}
function cart(g,u,v){box(g,u,v,.8,.7,0,.08,'#8a96a6');for(const [a,b] of [[.05,.05],[.65,.05],[.05,.55],[.65,.55]])box(g,u+a,v+b,.08,.08,.08,.9,'#b8c4d1');
  box(g,u,v,.8,.7,.55,.06,'#dfe6ee');box(g,u,v,.8,.7,.98,.08,'#eef2f6');box(g,u+.1,v+.15,.55,.45,1.06,.35,'#f4f7fb',{left:'#3b4656'});}

/* --- bàn ghế văn phòng --- */
function chair(g,u,v,col){col=col||'#3b4656';box(g,u+.25,v+.25,.1,.1,0,.4,'#6b7685');box(g,u,v,.7,.7,.4,.14,col,{top:shade(col,.2)});box(g,u-.08,v,.12,.7,.5,.95,col,{top:shade(col,.25)})}
function deskBox(g,u,v,du,dv,wood){
  if(wood){box(g,u,v,du,dv,0,.88,wood,{left:shade(wood,-.18),right:shade(wood,-.08)});box(g,u-.05,v-.05,du+.1,dv+.1,.88,.1,shade(wood,.12),{top:shade(wood,.22)})}
  else{for(const [a,b] of [[0,0],[du-.1,0],[0,dv-.1],[du-.1,dv-.1]])box(g,u+a,v+b,.1,.1,0,.88,'#b8c4d1');
    box(g,u+du-.75,v+.05,.7,dv-.1,0,.85,'#f4f7fb',{left:'#e3e9f0'});
    box(g,u-.05,v-.05,du+.1,dv+.1,.88,.1,'#f8fafc',{top:'#ffffff',left:'#dfe6ee',right:'#e8eef5'})}
}
function pc(g,u,v,z,dv){dv=dv||.75;box(g,u+.2,v+dv/2-.08,.16,.16,z,.25,'#4a5262');box(g,u+.1,v+dv/2-.2,.35,.4,z,.04,'#4a5262');
  box(g,u,v,.08,dv,z+.25,.55,'#2d3440',{left:'#1f242c',right:'#3a4352',top:'#4a5262'});
  poly(g,[iso(u+.09,v+.05,z+.3),iso(u+.09,v+dv-.05,z+.3),iso(u+.09,v+dv-.05,z+.76),iso(u+.09,v+.05,z+.76)],'#4b8fd8',{opacity:0})}
function keyboard(g,u,v,z){box(g,u,v,.3,.6,z,.04,'#e3e9f0',{top:'#f6f8fb'})}
function papers(g,u,v,z){box(g,u,v,.45,.55,z,.08,'#ffffff',{top:'#fbfdff'});const [x,y]=iso(u+.22,v+.27,z+.08);P(`M${x-8} ${y-1} l12 5`,'none',g,{stroke:'#9fb3c8','stroke-width':1})}
function phone(g,u,v,z){box(g,u,v,.35,.45,z,.1,'#2d3440');box(g,u+.03,v+.05,.12,.35,z+.1,.06,'#3b4656')}
function binders(g,u,v,z){['#2f7de0','#ffd23f','#2fb36b','#3b4656'].forEach((c,i)=>box(g,u,v+i*.14,.45,.12,z,.55,c,{top:shade(c,.25)}))}
function pens(g,u,v,z){box(g,u,v,.18,.18,z,.22,'#3f86d6');const [x,y]=iso(u+.09,v+.09,z+.22);['#e0505a','#2fb36b','#ffd23f'].forEach((c,i)=>P(`M${x-2+i*2} ${y} l${-2+i*2} -8`,'none',g,{stroke:c,'stroke-width':1.6}))}

/* --- nội thất phòng chức năng --- */
function fileCab(g,u,v){box(g,u,v,1.0,.85,0,2.3,'#d29a62',{top:'#e8b486',left:'#b87d4b',right:'#c48a55'});
  for(let i=0;i<4;i++){const z=.15+i*.54;poly(g,[iso(u+.1,v+.86,z),iso(u+.9,v+.86,z),iso(u+.9,v+.86,z+.44),iso(u+.1,v+.86,z+.44)],'#c48a55',{stroke:'#9a6c3c','stroke-width':1});
    const [x,y]=iso(u+.5,v+.87,z+.3);el('rect',{x:x-5,y:y-1,width:10,height:3,rx:1.5,fill:'#6b4a2e'},g)}}
function armchair(g,u,v,col){box(g,u,v,.95,.95,0,.45,col,{top:shade(col,.2)});box(g,u-.05,v,.22,.95,.45,.6,shade(col,-.05),{top:shade(col,.25)});
  box(g,u,v-.05,.95,.2,.45,.35,col,{top:shade(col,.25)});box(g,u,v+.8,.95,.2,.45,.35,col,{top:shade(col,.25)});}
function bigCooler(g,u,v){box(g,u,v,.65,.65,0,1.55,'#ffffff',{right:'#e3edf7',left:'#c9dbee'});
  const [x,y]=iso(u+.32,v+.32,1.55);el('rect',{x:x-11,y:y-30,width:22,height:28,rx:9,fill:'#5fb6f0',opacity:.9},g);el('ellipse',{cx:x,cy:y-30,rx:11,ry:4.5,fill:'#a9dcf8'},g);el('rect',{x:x-6,y:y-26,width:4,height:18,rx:2,fill:'#fff',opacity:.5},g);
  const [a,b]=iso(u+.32,v+.66,.95);el('rect',{x:a-3,y:b-2,width:6,height:6,rx:1,fill:'#e0505a'},g);el('rect',{x:a+5,y:b-6,width:6,height:6,rx:1,fill:'#3f86d6'},g)}
function planter(g,u,v,len){box(g,u,v,len,.7,0,.45,'#b0703f',{top:'#6b4a2e',left:'#8f5a30',right:'#a0673a'});
  for(let i=0;i<len*3;i++){const [x,y]=iso(u+.2+i*.33,v+.35,.45);el('circle',{cx:x,cy:y-6,r:7,fill:'url(#isoLeaf)'},g);el('circle',{cx:x+(i%2?3:-3),cy:y-9,r:2.6,fill:['#ff8fb1','#ffd23f','#ff6b6b','#ffffff'][i%4]},g)}}
function glassDoor(g,u0,u1,v){const z1=2.6;
  poly(g,[iso(u0-.12,v,0),iso(u1+.12,v,0),iso(u1+.12,v,z1+.12),iso(u0-.12,v,z1+.12)],'#9aa8b8');
  const m=(u0+u1)/2;for(const [a,b] of [[u0,m-.03],[m+.03,u1]])poly(g,[iso(a,v,0),iso(b,v,0),iso(b,v,z1),iso(a,v,z1)],'#cfeaf8',{opacity:.85,stroke:'#7f8b99','stroke-width':1.2});
  for(const a of [m-.15,m+.15]){const p=iso(a,v,1.0),q=iso(a,v,1.5);P(`M${p[0]} ${p[1]} L${q[0]} ${q[1]}`,'none',g,{stroke:'#5d6a7a','stroke-width':2.4,'stroke-linecap':'round'})}}
function lowWall(g,u0,u1,v0,v1,h){box(g,u0,v0,u1-u0,v1-v0,0,h,'#f8fafc',{top:'#5a9be0',left:'#e8eef5',right:'#dfe6ee'})}

/* ---------- bố cục từng phòng ----------
   Mỗi nhân viên: pos [u,v] là chỗ đứng hoặc chỗ ngồi; sit: ngồi sau bàn; kit: đồ của bàn đó.  */
const LAYOUT={
  cm:{
    wall(R){poster(R,1.0,2.1,1.3,2.7,'body');poster(R,2.5,3.5,1.5,2.6,'heart');clipboardL(R,4.4,2.3);wallLamp(R,3.6,6.2,3.0);posterR(R,7.0,7.9,1.6,2.5)},
    items:[
      {d:4.6,f:g=>ivPole(g,3.6,.7)},
      {d:5.0,f:g=>vitalMonitor(g,4.3,.35)},
      {d:8.6,f:g=>bed(g,4.9,1.25)},
      {d:10.5,f:g=>curtain(g,8.9,.5,3.4)},
      {d:11.2,f:g=>medCabinet(g,9.5,0,2.3)},
      {d:4.2,f:g=>plant(g,.3,3.6,1)},
      {d:10.8,f:g=>cart(g,3.2,6.7)}
    ],
    front(g){lowWall(g,0,NU,NV-.15,NV,.7);lowWall(g,NU-.15,NU,0,NV,.7);planter(g,1.0,NV+1.6,2.2);planter(g,8.2,NV+1.6,2.4)}
  },
  cn:{
    wall(R){poster(R,1.0,2.0,1.5,2.6,'list');windowR(R,4.2,6.8,1.4,2.9);clockR(R,7.7,2.6);corkR(R,8.7,10.7,1.4,2.6);wallL(R,4.6,5.3,2.0,2.8,'#fff',{stroke:'#c9d6e3','stroke-width':2})},
    items:[
      {d:3.2,f:g=>plant(g,.4,2.4,1.05)},
      {d:4.6,f:g=>armchair(g,.25,3.7,'#5cc45c')},
      {d:6.0,f:g=>armchair(g,.25,5.0,'#ff8a3d')},
      {d:12.6,f:g=>bigCooler(g,11.1,2.6)},
      {d:10.9,f:g=>armchair(g,3.0,7.0,'#ff8a3d')},
      {d:11.9,f:g=>plant(g,4.2,7.1,1)},
      {d:12.8,f:g=>armchair(g,4.9,7.0,'#5cc45c')},
      {d:14.1,f:g=>armchair(g,6.2,7.0,'#ff8a3d')}
    ],
    front(g){lowWall(g,0,.5,NV-.15,NV,.7);glassDoor(g,.6,2.2,NV-.05);lowWall(g,2.3,NU,NV-.15,NV,.7);lowWall(g,NU-.15,NU,0,NV,.7);planter(g,3.6,NV+1.6,2.2);planter(g,8.6,NV+1.6,2.4)}
  }
};
// bàn của từng người: vẽ trước (sau lưng) và sau (phía trước) nhân vật
const KIT={
  nckh:  {pos:[4.2,2.9]},
  sop:   {pos:[6.3,.65]},
  tools: {pos:[10.3,2.3]},
  cal:   {pos:[1.8,4.6],sit:1,back:g=>chair(g,1.45,4.25,'#e0705a'),front:g=>{deskBox(g,.7,5.2,2.2,1.2);pc(g,1.3,5.4,.98);keyboard(g,1.9,5.45,.98);papers(g,2.2,5.9,.98)}},
  assist:{pos:[6.1,5.45],sit:1,back:g=>chair(g,5.75,5.1,'#3b4656'),front:g=>{deskBox(g,4.7,6.0,2.9,1.2);pc(g,5.3,6.1,.98,.7);pc(g,6.3,6.2,.98,.7);keyboard(g,6.0,6.3,.98);el('g',{},g)}},
  docs:  {pos:[2.3,1.9],back:g=>fileCab(g,2.4,.05)},
  office:{pos:[5.6,1.75],sit:1,back:g=>chair(g,5.25,1.4,'#9b3b5a'),front:g=>{deskBox(g,4.5,2.4,2.4,1.2,'#c68b59');pc(g,5.2,2.55,.98);keyboard(g,5.8,2.6,.98);papers(g,6.2,3.0,.98);pens(g,4.7,2.6,.98)}},
  sup:   {pos:[9.6,3.0],sit:1,back:g=>chair(g,9.25,2.65,'#3b4656'),front:g=>{deskBox(g,8.6,3.65,2.2,1.2,'#c68b59');pc(g,9.2,3.8,.98);keyboard(g,9.8,3.85,.98);phone(g,10.2,4.2,.98);pens(g,8.8,3.85,.98)}},
  today: {pos:[5.8,5.0],sit:1,back:g=>chair(g,5.45,4.65,'#2d3440'),front:g=>{deskBox(g,4.4,5.65,2.9,1.25,'#c68b59');pc(g,5.3,5.8,.98);keyboard(g,5.9,5.85,.98);binders(g,4.6,5.75,.98);phone(g,6.6,6.2,.98)}}
};
const FIG_H=126;
function station(root,k){
  const s=STAFF[k],K=KIT[k],[u,v]=K.pos;
  const g=el('g',{class:'isoDesk','data-iso':k,tabindex:0,role:'button','aria-label':`${s.n}: ${s.r}`},root);
  const L=el('g',{class:'lift'},g);
  if(K.back)K.back(L);
  const [x,y]=iso(u,v,0),H=FIG_H,W=H*s.ar,dy=K.sit?H*.27:0;
  el('ellipse',{cx:x,cy:y+2,rx:W*.42,ry:W*.14,fill:'#0f172a',opacity:K.sit?0:.16},L);
  const cp=`isoCp_${k}`;const c=el('clipPath',{id:cp},L);el('rect',{x:x-W,y:y-H-10,width:2*W,height:H+(K.sit?10:16)},c);
  const f=el('g',{'clip-path':`url(#${cp})`},L);
  el('image',{href:IMG(s),x:x-s.hx*W,y:y-H+4+dy,width:W,height:H,class:'head',preserveAspectRatio:'xMidYMax meet'},f);
  if(K.front)K.front(L);
  return g;
}
const tagAt=k=>{const K=KIT[k],[x,y]=iso(K.pos[0],K.pos[1],0);return [x,y-FIG_H*(K.sit?.73:1)-2]};
const kitDepth=k=>{const [u,v]=KIT[k].pos;return u+v+(KIT[k].sit?.9:0)};


/* ---------- nền phòng = ảnh người dùng gửi (16/12), toạ độ theo ảnh gốc 2048 x 2048 ---------- */
const BG={"cm":{"x":150,"y":880,"w":1450,"h":1150,"src":"staff/room2_cm.webp"},"cn":{"x":100,"y":880,"w":1460,"h":1150,"src":"staff/room2_cn.webp"}};
const PH=300; // chiều cao nhân vật đứng (đơn vị ảnh gốc)
// đứng: x, y = chân; ngồi: x, seat = hông, clip = mép bàn che phần dưới
// bộ preset theo tư thế (người dùng gửi 16/12): x,y = giữa cạnh dưới hình; w,h = kích thước; ov = đa giác mặt bàn phía trước, lấy từ ảnh nền phủ lên người ngồi
const SPOT={"nckh":{"x":788,"y":1480,"w":79,"h":177,"sh":1},"sop":{"x":1019,"y":1423,"w":89,"h":177,"sh":1},"tools":{"x":1178,"y":1548,"w":86,"h":179,"sh":1},"cal":{"x":606,"y":1610,"w":75,"h":116,"ov":[[[468,1563],[522,1528],[646,1612],[639,1685],[584,1714],[460,1631]]],"sh":0},"assist":{"x":855,"y":1755,"w":86,"h":145,"ov":[[[718,1722],[790,1704],[846,1740],[846,1810],[718,1810]],[[879,1706],[910,1706],[910,1800],[879,1800]]],"sh":0},"docs":{"x":900,"y":1338,"w":85,"h":188,"sh":1},"office":{"x":1058,"y":1383,"w":97,"h":144,"ov":[[[1093,1376],[1107,1383],[1107,1447],[1047,1473],[925,1407],[922,1376]]],"sh":0},"sup":{"x":1240,"y":1490,"w":97,"h":145,"ov":[[[1261,1483],[1288,1497],[1282,1537],[1228,1570],[1105,1517],[1102,1483]]],"sh":0},"today":{"ty":34,"x":926,"y":1554,"w":111,"h":157,"ov":[[[961,1547],[980,1558],[973,1617],[920,1643],[783,1567],[780,1547]]],"sh":0}};
const spotTop=k=>SPOT[k].y-SPOT[k].h;
function station2(root,k,V){
  const s=STAFF[k],p=SPOT[k];
  const g=el('g',{class:'isoDesk','data-iso':k,tabindex:0,role:'button','aria-label':`${s.n}: ${s.r}`},root);
  const L=el('g',p.ov&&!p.sh?{}:{class:'lift'},g);
  if(p.sh)el('ellipse',{cx:p.x,cy:p.y-4,rx:p.w*.36,ry:p.w*.12,fill:'#0f172a',opacity:.2},L);
  el('rect',{x:p.x-p.w*.4,y:p.y-p.h,width:p.w*.8,height:p.h,fill:'transparent'},L);
  el('image',{href:'staff/s_'+k+'.webp',x:p.x-p.w/2,y:p.y-p.h,width:p.w,height:p.h,class:'head'},L);
  if(p.ov){const cp='isoOv_'+k,c=el('clipPath',{id:cp},g);for(const po of p.ov)el('polygon',{points:po.map(q=>q.join(',')).join(' ')},c);
    el('image',{href:V.src,x:V.x,y:V.y,width:V.w,height:V.h,preserveAspectRatio:'none','clip-path':`url(#${cp})`,'pointer-events':'none'},g)}
  return g;
}

/* ---------- dựng trang ---------- */
const navIcon=k=>{const s=document.querySelector(`#nav button[data-v="${k}"] svg`);return s?s.outerHTML:''};
const roomOf=k=>STAFF[k]?STAFF[k].room:PAGES[k].room;
function defsSvg(){
  const sv=el('svg',{width:0,height:0,style:'position:absolute;width:0;height:0','aria-hidden':'true'});
  const defs=el('defs',{},sv);DEFS=defs;
  const sky=el('linearGradient',{id:'isoSky',x1:0,y1:0,x2:0,y2:1},defs);
  const h=new Date().getHours();
  const SK=h<5||h>=19?['#1d2b53','#3a4a7a']:h<8?['#f7b267','#fde2b8']:h>=17?['#f08a5d','#f9c784']:['#7ec8f0','#d6efff'];
  el('stop',{offset:0,'stop-color':SK[0]},sky);el('stop',{offset:1,'stop-color':SK[1]},sky);
  const og=el('radialGradient',{id:'isoOrbG',cx:.35,cy:.35,r:.7},defs);
  el('stop',{offset:0,'stop-color':'#fff6e8'},og);el('stop',{offset:.5,'stop-color':'#f2a37a'},og);el('stop',{offset:1,'stop-color':'#c96442'},og);
  const lg=el('radialGradient',{id:'isoLeaf',cx:.35,cy:.3,r:.75},defs);
  el('stop',{offset:0,'stop-color':'#a6e36b'},lg);el('stop',{offset:.55,'stop-color':'#5cb83a'},lg);el('stop',{offset:1,'stop-color':'#3b8a2a'},lg);
  document.body.appendChild(sv);
}
function setRoom(rk,instant){
  if(!isRoom(rk))return;const prev=roomNow;roomNow=rk;
  for(const r of document.querySelectorAll('.isoRoom')){const on=r.dataset.room===rk;r.classList.toggle('on',on);r.classList.remove('slideL','slideR');if(on&&!instant&&prev!==rk)r.classList.add(ROOM_ORDER.indexOf(rk)>ROOM_ORDER.indexOf(prev)?'slideL':'slideR')}
  for(const b of document.querySelectorAll('[data-room-btn]')){const on=b.dataset.roomBtn===rk;b.setAttribute('aria-selected',String(on));b.classList.toggle('on',on)}
  try{localStorage.setItem('isoRoom',rk)}catch(_){}
}
function swipeRoom(d){const i=ROOM_ORDER.indexOf(roomNow)+d;if(i>=0&&i<ROOM_ORDER.length)setRoom(ROOM_ORDER[i])}
/* khung cảnh sân bóng đá: bấm vào sân hoặc thẻ Thể thao để mở tab Thể thao */
function sportField(sc){
  if(!window.__sportScene)return;
  const wrap=document.createElement('div');wrap.className='isoRoom isoSport';wrap.dataset.room='tt';sc.appendChild(wrap);
  const V={x:0,y:0,w:1450,h:1150},p=PAGES.sport;
  const svg=el('svg',{viewBox:`${V.x} ${V.y} ${V.w} ${V.h}`,role:'group','aria-label':'Sân bóng đá: bấm vào sân để mở tab Thể thao, lịch thi đấu'});wrap.appendChild(svg);
  const g=el('g',{class:'isoDesk','data-iso':'sport',tabindex:0,role:'button','aria-label':`${p.n}: ${p.r}`},svg);
  g.innerHTML=window.__sportScene();
  const tags=document.createElement('div');tags.className='isoTags';wrap.appendChild(tags);
  const [x,y]=window.__sportTagAt||[725,440],b=document.createElement('button');b.type='button';b.className='isoTag';b.style.setProperty('--tc',p.c);b.dataset.iso='sport';b.tabIndex=-1;b.setAttribute('aria-hidden','true');
  b.style.left=(x/V.w*100)+'%';b.style.top=(y/V.h*100)+'%';
  b.innerHTML=`<span class="pl"><i style="background:${p.c}">${window.__sportIcon||''}</i><span>${p.n}<small>Lịch thi đấu</small></span></span><span class="bb" data-isobb="sport"></span>`;tags.appendChild(b);
  let sx=null;wrap.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
  wrap.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>60)swipeRoom(dx<0?1:-1)},{passive:true});
}
function buildScene(){
  defsSvg();
  const sc=document.getElementById('isoScene');
  // nút chuyển phòng
  const sw=document.createElement('div');sw.className='isoRooms';sw.setAttribute('role','tablist');sw.setAttribute('aria-label','Chọn phòng');
  sw.innerHTML=Object.keys(ROOMS).map(rk=>{const R=ROOMS[rk],n=Object.values(STAFF).filter(s=>s.room===rk).length;return `<button type="button" role="tab" data-room-btn="${rk}" style="--rc:${R.c}"><b>${R.n.replace(/^Phòng /,'<span class="rp">Phòng </span>')}</b><small>${n} nhân viên</small></button>`}).join('')
    +`<button type="button" role="tab" data-room-btn="tt" style="--rc:${SPORT_ROOM.c}"><b>${SPORT_ROOM.n}</b><small>${SPORT_ROOM.d}</small></button>`;
  sc.before(sw);
  sw.addEventListener('click',e=>{const b=e.target.closest('[data-room-btn]');if(b)setRoom(b.dataset.roomBtn)});
  for(const rk of Object.keys(ROOMS)){
    const wrap=document.createElement('div');wrap.className='isoRoom';wrap.dataset.room=rk;sc.appendChild(wrap);
    const V=BG[rk];
    const svg=el('svg',{viewBox:`${V.x} ${V.y} ${V.w} ${V.h}`,role:'group','aria-label':ROOMS[rk].n+': bấm vào nhân viên để mở việc của người đó'});
    wrap.appendChild(svg);
    el('image',{href:V.src,x:V.x,y:V.y,width:V.w,height:V.h,preserveAspectRatio:'none'},svg);
    const D=el('g',{},svg);
    Object.keys(STAFF).filter(k=>STAFF[k].room===rk).sort((a,b)=>SPOT[a].y-SPOT[b].y).forEach(k=>station2(D,k,V));
    const tags=document.createElement('div');tags.className='isoTags';wrap.appendChild(tags);
    for(const k of Object.keys(STAFF).filter(k=>STAFF[k].room===rk)){const s=STAFF[k],x=SPOT[k].x+(SPOT[k].tx||0),y=spotTop(k)-6+(SPOT[k].ty||0),VB=BG[rk];
      const b=document.createElement('button');b.type='button';b.className='isoTag';b.style.setProperty('--tc',s.c);b.dataset.iso=k;b.tabIndex=-1;b.setAttribute('aria-hidden','true');
      b.style.left=((x-VB.x)/VB.w*100)+'%';b.style.top=((y-VB.y)/VB.h*100)+'%';
      b.innerHTML=`<span class="pl"><i style="background:${s.c}">${navIcon(k)}</i><span>${s.n}<small>${s.r}</small></span></span><span class="bb" data-isobb="${k}"></span>`;
      tags.appendChild(b)}
    // vuốt ngang để đổi phòng
    let sx=null;wrap.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
    wrap.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>60)swipeRoom(dx<0?1:-1)},{passive:true});
  }
  sportField(sc);
  // danh sách nhân viên, chia theo phòng
  const gr=document.getElementById('isoGrid');
  gr.innerHTML=Object.keys(ROOMS).map(rk=>`<h3 class="isoGh" style="--rc:${ROOMS[rk].c}">${ROOMS[rk].n}</h3>`+VIEWS.filter(k=>STAFF[k].room===rk).map(k=>{const s=STAFF[k];return `<button type="button" class="isoCard" data-iso="${k}"><span class="av" style="--cc:${s.c};--ccl:${shade(s.c,.45)}"></span><span class="tx"><b>${s.n}</b><small>${s.r}</small></span><em data-isoem="${k}"></em></button>`}).join('')).join('');
  for(const c of gr.querySelectorAll('.isoCard'))c.querySelector('.av').appendChild(bust(STAFF[c.dataset.iso]));
  // tương tác
  const hv=(k,on)=>{const t=document.querySelector(`.isoTag[data-iso="${k}"]`);if(t)t.classList.toggle('hv',on);const d=document.querySelector(`.isoDesk[data-iso="${k}"] .lift`);if(d)d.style.transform=on?'translateY(-8px)':''};
  document.getElementById('isoOffice').addEventListener('click',e=>{const t=e.target.closest('[data-iso]');if(t)openDesk(t.dataset.iso)});
  sc.addEventListener('keydown',e=>{const t=e.target.closest&&e.target.closest('.isoDesk');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openDesk(t.dataset.iso)}});
  for(const n of document.querySelectorAll('.isoDesk')){n.addEventListener('focus',()=>hv(n.dataset.iso,true));n.addEventListener('blur',()=>hv(n.dataset.iso,false))}
  for(const n of [...document.querySelectorAll('.isoTag,.isoDesk'),...gr.querySelectorAll('.isoCard')]){n.addEventListener('mouseenter',()=>hv(n.dataset.iso,true));n.addEventListener('mouseleave',()=>hv(n.dataset.iso,false))}
  let r0='cm';try{const v=localStorage.getItem('isoRoom');if(isRoom(v))r0=v}catch(_){}
  setRoom(r0,true);
}


let cur='lobby',lastDesk='today',busy=false;
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fade=()=>document.getElementById('isoFade');
const tools=()=>document.getElementById('isoTools');
function placeTools(lobby){const t=tools();if(!t)return;const dest=lobby?document.querySelector('.isoHead'):document.querySelector('#isoBar .in');if(dest&&t.parentElement!==dest)dest.appendChild(t)}
const curRoom=()=>roomNow;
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
  const d=new Date(),h=d.getHours(),m=d.getMinutes();
  for(const H of document.querySelectorAll('.isoHH'))H.setAttribute('transform',`rotate(${(h%12)*30+m*.5})`);for(const M of document.querySelectorAll('.isoMM'))M.setAttribute('transform',`rotate(${m*6})`);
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
/* phóng camera vào giữa bàn k */
function zoomTo(k,on,instant){
  const g=document.querySelector(`.isoDesk[data-iso="${k}"]`),svg=g&&g.ownerSVGElement;if(!svg||!g)return;
  for(const x of svg.querySelectorAll('.isoDesk.zt'))x.classList.remove('zt');
  if(instant)svg.style.transition='none';
  if(on){const r=svg.getBoundingClientRect(),b=g.getBoundingClientRect();
    const cx=b.left+b.width/2-r.left,cy=b.top+b.height*.55-r.top;
    const sc=Math.min(4.2,Math.max(2.6,r.width/b.width*.55));
    svg.style.transformOrigin=cx+'px '+cy+'px';svg.style.transform=`scale(${sc})`;g.classList.add('zt');document.body.classList.add('iso-zoom')}
  else{svg.style.transform='';if(instant)document.body.classList.remove('iso-zoom')}
  if(instant){svg.getBoundingClientRect();svg.style.transition=''}
}
async function openDesk(v){
  if(!isView(v)||busy)return;
  const anim=!RM.matches&&document.body.classList.contains('iso-on');
  busy=true;
  try{
    if(anim&&curRoom()!==roomOf(v)){setRoom(roomOf(v),true);await wait(60)}
    if(anim){zoomTo(v,true);await wait(620);fade().classList.add('on');await wait(330)}
    history.pushState(null,'','#'+v);
    window.go(v);showDesk(v);window.scrollTo(0,0);
    if(anim){zoomTo(v,false,true);await wait(40);fade().classList.remove('on')}
  }finally{busy=false}
}
async function showOffice(push){
  if(busy)return;
  const anim=!RM.matches&&!document.body.classList.contains('iso-on');
  if(!anim){setLobby(push);return}
  busy=true;
  try{
    fade().classList.add('on');await wait(330);
    setLobby(push);setRoom(roomOf(lastDesk),true);zoomTo(lastDesk,true,true);
    await wait(30);fade().classList.remove('on');await wait(120);
    zoomTo(lastDesk,false);
    await wait(720);document.body.classList.remove('iso-zoom');
    const t=document.querySelector(`.isoDesk[data-iso="${lastDesk}"]`);if(t&&push)try{t.focus({preventScroll:true})}catch(_){}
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

buildScene();greet();
const h0=(window.__isoH0||'').slice(1);
if(isView(h0))showDesk(h0);else setLobby();
setInterval(refresh,1500);setInterval(greet,60000);
})();
