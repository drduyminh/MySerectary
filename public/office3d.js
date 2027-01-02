/* MySerectary: sảnh văn phòng 3D, xoay 360 độ và zoom. Chạy sau office.js, không sửa app.js/office.js.
   Mở bàn bằng đúng cơ chế cũ: bấm vào phần tử có data-iso trong #isoOffice. Máy không mở được 3D thì vẫn dùng danh sách nhân viên ngay bên dưới. */
(function(){
'use strict';
const OFF=document.getElementById('isoOffice'),STG=document.querySelector('.isoStage'),TOP=document.querySelector('.isoTop'),BODY=document.body;
if(!OFF||!STG||!TOP)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)'),LS={get:k=>{try{return localStorage.getItem(k)}catch(_){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}}};
const $=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const ic=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

/* ---------- nhân viên: chỗ đứng trong cảnh và trang phục theo bộ hình staff/*.webp ----------
   Tên, vai trò, màu lấy từ danh sách nhân viên của office.js nên đổi một nơi là đủ. */
const PEOPLE={
  nckh:  {room:'lab',at:[5.7,2.9,.3],skin:'#f3c6a0',hair:'#23202a',hs:'swoop',top:'coat',under:'#6aa5e6',tie:'#2d3a6b',legs:'#33406b',shoe:'#6e4128',glass:['#1d2436','sq'],steth:1,pose:'clip',clip:'#8a5a38'},
  sop:   {room:'co',at:[4.2,.92,-.12],skin:'#f1c19a',hair:'#231c1a',hs:'cap',top:'scrub',c:'#14877f',trim:'#0f6c66',legs:'#14877f',shoe:'#eef2f5',mask:1,glove:'#aee3ee',pose:'operate'},
  minh:  {room:'lab',at:[3.75,2.9,.5],skin:'#f2c096',hair:'#100f14',hs:'wave',fat:.42,jowl:1,top:'coat',under:'#2f66bf',shirt:1,legs:'#262833',shoe:'#1f2026',pose:'folder',clip:'#39414f'},
  tools: {room:'cm',at:[5.35,1.65,3.0],skin:'#f0bf98',hair:'#3a2823',hs:'curly',top:'coat',under:'#2f72e8',vneck:1,legs:'#2f72e8',shoe:'#f1f4f7',steth:1,pose:'folder',clip:'#2b5fc4'},
  cal:   {room:'cm',at:[1.85,6.6,0],sit:1,f:1,skin:'#f6cdae',hair:'#241f29',hs:'bun',top:'tunic',c:'#7b3580',trim:'#f0a6d8',legs:'#7b3580',shoe:'#f1f1f4',ear:'#f2bd34',pose:'type'},
  assist:{room:'cm',at:[5.2,6.6,0],sit:1,fat:1,skin:'#f4cba8',hair:'#231f22',hs:'short',top:'coat',under:'#8fb8ea',tie:'#c5283d',legs:'#333d66',shoe:'#6e4128',glass:['#8a4a24','round'],steth:1,pose:'type'},
  docs:  {room:'lab',at:[8.75,1.6,.5],skin:'#efb68c',hair:'#1f1b20',hs:'short',top:'scrub',c:'#2a78e6',trim:'#22397d',legs:'#2a78e6',shoe:'#f1f4f7',pose:'clip',clip:'#2f62ad'},
  office:{room:'cn',at:[2.95,.95,0],sit:1,f:1,skin:'#f8cfb0',hair:'#8a5238',hs:'bob',top:'tunic',c:'#ea6f86',trim:'#ffc2d2',legs:'#f4f2f6',shoe:'#f6a9bd',ear:'#f2bd34',pose:'type'},
  sup:   {room:'cn',at:[5.65,.95,0],sit:1,f:1,skin:'#f3c5a0',hair:'#3a2a2e',hs:'braid',top:'tunic',c:'#8fdcb6',trim:'#1f8f74',legs:'#1f8f74',shoe:'#f4f4f6',ear:'#f2bd34',headset:1,pose:'type'},
  today: {room:'cn',at:[4.1,4.2,0],sit:1,f:1,fat:.55,skin:'#f6cbaa',hair:'#2a2535',hs:'pony',top:'blazer',c:'#f3b42c',trim:'#d9931a',legs:'#2c3260',skirt:1,shoe:'#2c3260',bow:'#f07a2a',glass:['#22243a','round'],ear:'#f2bd34',pose:'type'}
};
const KEYS=Object.keys(PEOPLE).filter(k=>OFF.querySelector(`.isoCard[data-iso="${k}"]`));
const info=k=>{const c=OFF.querySelector(`.isoCard[data-iso="${k}"]`),sv=document.querySelector(`#nav button[data-v="${k}"] svg`),av=c.querySelector('.av');return {n:c.querySelector('b').textContent,r:c.querySelector('small').textContent,c:av?av.style.getPropertyValue('--cc')||'#2f7de0':'#2f7de0',ic:sv?sv.outerHTML:''}};

/* ---------- khung giao diện ---------- */
/* nút ngày, hoàng hôn, đêm: mặt trời kính trượt trên dãy núi (phỏng theo Marble Switch của Fragma UI, giấy phép MIT).
   Vị trí và màu đi theo data-tod của #iso3d. Kính là bản sao dãy núi phóng to, không dùng backdrop-filter để cảnh 3D vẫn nhẹ. */
const TOD={day:'Ngày',dusk:'Hoàng hôn',night:'Đêm'},TODK=Object.keys(TOD);
const todLand='<span class="sk d"></span><span class="sk h"></span><span class="sk n"></span><span class="mt a"></span><span class="mt b"></span>';
const todIc=c=>`<span class="ic ${c}">${ic('<path class="cl" d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path class="st" d="M11 4l1.9 5.1L18 11l-5.1 1.9L11 18l-1.9-5.1L4 11l5.1-1.9ZM19 2.5v4M21 4.5h-4"/>')}</span>`;
const todSw=`<div class="i3tod" role="group" aria-label="Ánh sáng cảnh 3D"><button type="button" class="sky" id="i3sun" title="Đổi ánh sáng">${todLand}${todIc('l')}${todIc('r')}<span class="sun"><span class="zm"><span class="ld">${todLand}</span></span><span class="gl"></span></span></button><div class="tx">${TODK.map(k=>`<button type="button" data-i3t="${k}" aria-pressed="false">${TOD[k]}</button>`).join('')}</div></div>`;
const box=$(`<div id="iso3d" hidden><div class="i3sky"></div><canvas id="iso3dCv" tabindex="0" role="application" aria-label="Văn phòng 3D. Kéo để xoay, chụm hoặc lăn chuột để phóng to, phím mũi tên để xoay, phím cộng trừ để zoom."></canvas><div class="i3tags" id="i3tags"></div>
 <div class="i3rooms" role="group" aria-label="Chọn góc nhìn"><button type="button" data-i3v="all" style="--rc:#e0873a" aria-label="Toàn cảnh"><span class="lg">Toàn cảnh</span>${ic('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>')}</button><button type="button" data-i3v="cm" style="--rc:#2f7de0" aria-label="Phòng khám"><span class="lx">Phòng </span><span class="lm">khám</span></button><button type="button" data-i3v="lab" style="--rc:#7d5fd0" aria-label="Phòng Lab"><span class="lx">Phòng </span>Lab</button><button type="button" data-i3v="cn" style="--rc:#2fa36b">Hành chánh</button><button type="button" data-i3v="mo" style="--rc:#1f9a86" aria-label="Phòng mổ"><span class="lx">Phòng </span><span class="lm">mổ</span></button><button type="button" data-i3v="tt" style="--rc:#e0673a">Thể thao</button></div>
 <div class="i3ctl" role="group" aria-label="Điều khiển máy quay"><button type="button" id="i3in" aria-label="Phóng to" title="Phóng to">${ic('<path d="M12 5v14M5 12h14"/>')}</button><button type="button" id="i3out" aria-label="Thu nhỏ" title="Thu nhỏ">${ic('<path d="M5 12h14"/>')}</button><button type="button" id="i3spin" aria-label="Tự xoay 360 độ" title="Tự xoay 360°" aria-pressed="false">${ic('<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3v4.5h-4.5"/>')}</button><button type="button" id="i3home" aria-label="Về góc nhìn ban đầu" title="Về góc ban đầu">${ic('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>')}</button>${todSw}</div></div>`);
/* vòng 12 nan mờ dần, quay từng nấc trong lúc chờ cảnh 3D (phỏng theo Tick Wheel của Fragma UI) */
const wheel=Array.from({length:12},(_,k)=>`<i style="opacity:${((k+1)/12).toFixed(3)};transform:rotate(${30*k}deg) translateY(-3em)"></i>`).join('');
const msg=$(`<div class="i3msg" role="status"><p></p><div class="i3wheel" aria-hidden="true">${wheel}</div><button type="button" class="btn" hidden>Mở lại cảnh 3D</button></div>`);
/* rớt mạng thì tải tiếp phần còn thiếu, lỗi khác thì nạp lại cả trang */
let netErr=false;msg.querySelector('button').onclick=()=>netErr?open3d():location.reload();
addEventListener('online',()=>{if(netErr)open3d()});
const say=(t,retry)=>{msg.hidden=!t;msg.firstElementChild.textContent=t||'';msg.querySelector('button').hidden=!retry;msg.classList.toggle('ld',!!t&&!retry)};
OFF.insertBefore(box,OFF.firstChild);STG.appendChild(msg);
const cv=box.querySelector('canvas'),tagBox=box.querySelector('#i3tags'),byId=i=>document.getElementById(i);

let W3=null,loading=null,lost=false;
/* kiểu cảnh chọn trong Cài đặt, nhớ riêng từng máy */
const dimGet=()=>LS.get('isoDim')==='2d'?'2d':'3d';
window.__isoDim=n=>{if(n){LS.set('isoDim',n);if(W3)W3.setDim(n)}return dimGet()};
function fail(t){BODY.classList.remove('iso-3d');box.hidden=true;say(t,true)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const script1=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(Object.assign(new Error(src),{why:'net'}))};document.head.appendChild(s)});
/* mạng di động chập chờn: thử lại 2 lần, giãn dần, rồi mới báo lỗi */
const script=async src=>{for(let i=0;;i++)try{return await script1(src)}catch(e){if(i>1)throw e;await wait(800*(i+1))}};
/* xin máy cấp đồ hoạ trước khi dựng cảnh. Máy vừa mở lại hoặc đang thiếu bộ nhớ có thể từ chối lần đầu; three.js sẽ dùng lại đúng ngữ cảnh này.
   Cảnh cần WebGL 2 (shader có sampler3D), nên không lùi về WebGL 1 */
async function gpu(){for(let i=0;i<4;i++){if(i)await wait(700*i);const g=cv.getContext('webgl2',{alpha:true,depth:true,stencil:true,antialias:i<2,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:i<2?'high-performance':'default',failIfMajorPerformanceCaveat:false});if(g&&!g.isContextLost())return g;if(g)break}
  throw Object.assign(new Error('WebGL 2'),{why:'gpu'})}
let opening=false;
async function open3d(){
  if(W3||opening)return;opening=true;netErr=false;say('Đang mở cảnh 3D…');let g=null;
  try{loading=loading||(async()=>{if(!window.THREE)await script('three-0.160.0.min.js');if(!window.__i3Shade)await script('office3d-hq.js');if(!window.__i3Mdl)await script('office3d-models.js').catch(()=>{});await window.__i3Unzip();if(!window.__i3World)await script('office3d-world.js');if(document.fonts&&document.fonts.load)await Promise.race([Promise.all([document.fonts.load('800 40px "Baloo 2"','Phòng khám Hành chánh'),document.fonts.load('700 40px "Baloo 2"','nhân viên')]).catch(()=>{}),new Promise(r=>setTimeout(r,1800))])})();
    await loading;await new Promise(r=>setTimeout(r,30));
    g=await gpu();box.hidden=false;BODY.classList.add('iso-3d');W3=build(window.THREE);W3.resume();say('')}
  catch(e){console.error('3D:',e);loading=null;W3=null;const why=e.why||(g&&g.isContextLost()?'gpu':'');netErr=why==='net';
    fail(netErr?'Mạng yếu nên chưa tải xong cảnh 3D. Bác bấm mở lại, hoặc chọn nhân viên bên dưới.':why==='gpu'?'Trình duyệt chưa cấp được đồ hoạ 3D. Bác đóng bớt tab rồi mở lại, hoặc chọn nhân viên bên dưới.':'Cảnh 3D gặp lỗi khi dựng. Bác bấm mở lại, hoặc chọn nhân viên bên dưới.')}
  finally{opening=false}
}

/* ====================================================================== */
function build(T){
const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NoToneMapping;R.info.autoReset=false;R.shadowMap.autoUpdate=false;R.setClearColor(0,0);
const K=window.__i3World(T),{U,MAT,Batch,bx,raw,ball,limb,rbox,cyl,cap,tor,lathe,mix,dark,light}=K;
const scene=new T.Scene();scene.add(K.scene);
const hemi=new T.HemisphereLight('#fff','#fff',1),sun=new T.DirectionalLight('#fff',2);scene.add(hemi,sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.radius=3;
Object.assign(sun.shadow.camera,{left:-30,right:30,top:26,bottom:-24,near:1,far:105});
const cam3=new T.PerspectiveCamera(20,1,6,300),cam2=new T.OrthographicCamera(-1,1,1,-1,.5,400);let cam=cam3,flat=false;const PP=window.__i3Render(T,R,scene,cam,K);

/* ---------- dựng người ---------- */
const V=(x,y,z)=>new T.Vector3(x,y,z),HR=.46;
const face=(x,y)=>HR*.95*Math.sqrt(Math.max(0,1-(x/HR)*(x/HR)-(y/(HR*.96))*(y/(HR*.96))));
function person(k,extra){
  const p=extra||PEOPLE[k],HS=new Set([light(p.hair,.05),dark(p.hair,.1),dark(p.hair,.2),p.hair]),g=new T.Group(),sk=[p.skin,mix(p.skin,'#d98a6a',.28)],SK=new Set([...sk,mix(p.skin,sk[1],.7),mix(sk[0],'#ff7f76',p.f?.5:.3),mix(sk[0],sk[1],.75)]),PL=new Set(['#2f3647','#5a6172','#8a93a6','#3b4150',p.shoe,p.glass&&p.glass[0],p.clip]),part=(f,def,nm)=>{const md=nm&&K.model(k+'.'+nm);if(md){const m=new T.Mesh(md,MAT.skin);m.castShadow=m.receiveShadow=true;return m}const b=new Batch();b.mk=c=>{const x=Array.isArray(c)?c[0]:c;return def!==undefined?def:SK.has(x)?6:HS.has(x)?7:x==='#c8d2dd'||x==='#f2bd34'?1:PL.has(x)?0:4};f(b);const m=b.mesh(MAT.skin,true,true);return m};
  const coat=p.top==='coat',fat=p.fat===true||p.fat===1?1:p.fat||0,bw=1+fat*.42,c=coat?'#f6f5fb':p.c,c0=coat?'#cfcde0':dark(p.c,.28),sy=p.sit?.06:0,hip=.56+sy;
  const body=part(b=>{
    // chân
    for(const s of [-1,1]){const x=s*.145*(1+fat*.25),r=.125*(1+fat*.18);
      if(p.sit){limb(b,[x,hip,.02],[x,hip-.02,.4],r,p.skirt?p.legs:[p.legs,dark(p.legs,.2)]);limb(b,[x,hip-.04,.42],[x,.16,.44],r*.82,p.skirt?sk:[p.legs,dark(p.legs,.2)]);b.add(K.sph(10,8),p.shoe,x,.1,.52,{s:[.115,.09,.19]})}
      else{limb(b,[x,hip,0],[x,.16,0],r,[p.legs,dark(p.legs,.25)]);b.add(K.sph(10,8),p.shoe,x,.1,.07,{s:[.125,.1,.2]})}}
    // thân
    const hem=coat?(p.sit?.42:.3):p.skirt?.48:.46,pr=coat||p.top==='tunic'||p.top==='blazer';
    b.add(lathe([[.0,hem],[.3*bw,hem],[(pr?.325:.3)*bw,hem+.03],[.29*bw+fat*.05,.78],[.275*bw,.95],[.23,1.08],[.11,1.16],[0,1.17]],36),[c,c0],0,sy,0,{s:[1,1,.78]});
    if(p.skirt)b.add(lathe([[0,.3],[.27*bw,.3],[.3*bw,.5],[.3*bw,.62],[0,.63]],16),p.legs,0,sy,p.sit?.04:0,{s:[1,1,.8]});
    const z=(y,x)=>{const r=y>.95?.275*bw-(y-.95)*.36:.285*bw+fat*.04;return Math.sqrt(Math.max(.0,r*r-x*x))*.78};
    const patch=(w,h,co,x,y,dz,rz)=>b.add(rbox(w,h,.03,.012),co,x,y+sy,z(y,x)+(dz||0),{r:[-.16,x*1.4,rz||0],k:.95});
    if(coat){patch(.2,.3,p.under,0,.98,-.002);if(p.vneck){b.add(cyl(0,.1,.16,3),sk[0],0,1.06+sy,z(1.02,0)-.005,{r:[2.95,0,0],s:[1,1,.3]})}if(p.shirt){for(const s of [-1,1])b.add(rbox(.1,.06,.03,.012),light(p.under,.12),s*.05,1.105+sy,z(1.05,.05)+.02,{r:[-.2,s*.5,s*-.75]});for(const y of [1.0,.91,.82])ball(b,.013,light(p.under,.45),0,y+sy,z(y,0)+.012)}if(p.tie){patch(.075,.3,p.tie,0,.95,.02);patch(.09,.07,dark(p.tie,.15),0,1.08,.012)}
      for(const s of [-1,1]){b.add(rbox(.085,.32,.035,.015),'#ffffff',s*.115,.98+sy,z(.98,.1)+.006,{r:[-.16,s*.35,s*.3]});patch(.13,.12,'#e6e4f1',s*.16*bw,.56+(p.sit?.06:0),.02)}
      raw(b,.012,.4,.012,'#c3c0d8',0,hem+.02+sy,z(.6,0)+.012);for(const y of [.62,.74])ball(b,.018,'#b9b5cf',.035,y+sy,z(y,.03)+.012)}
    if(p.top==='scrub'){b.add(cyl(0,.13,.2,3),sk[0],0,1.05+sy,z(1.0,0)-.02,{r:[2.95,0,0],s:[1,1,.3]});for(const s of [-1,1])limb(b,[s*.125,1.14+sy,.13],[0,.95+sy,z(.95,0)+.01],.022,p.trim);patch(.13,.12,p.trim,.14,.62,.008);patch(.13,.12,p.trim,-.14,.62,.008)}
    if(p.top==='tunic'){b.add(tor(.125,.032,0,6,18),p.trim,0,1.145+sy,0,{r:[1.571,0,0]});limb(b,[.03,1.1+sy,z(1.08,0)+.02],[.13,.93+sy,z(.93,.12)+.012],.018,p.trim);limb(b,[.13,.93+sy,z(.93,.12)+.012],[.1,.5+sy,z(.6,.1)+.03],.016,p.trim);for(const y of [1.0,.9])limb(b,[.02,y+sy,z(y,0)+.016],[.13,y+sy+.015,z(y,.1)+.016],.016,p.trim);b.add(tor(.325*bw,.02,0,5,24),p.trim,0,hem+.03+sy,0,{r:[1.571,0,0],s:[1,.78,1]})}
    if(p.top==='blazer'){patch(.17,.3,'#fffdf8',0,.99,0);for(const s of [-1,1]){b.add(rbox(.08,.3,.035,.015),light(p.c,.15),s*.125,.97+sy,z(.97,.1)+.008,{r:[-.16,s*.35,s*.32]});b.add(K.sph(8,6),p.bow,s*.07,1.07+sy,z(1.05,0)+.045,{s:[.07,.045,.035],r:[0,0,s*.35]});limb(b,[0,1.05+sy,z(1.02,0)+.04],[s*.05,.92+sy,z(.92,0)+.035],.022,p.bow)}ball(b,.032,dark(p.bow,.1),0,1.07+sy,z(1.05,0)+.06);ball(b,.022,p.trim,0,.76+sy,z(.76,0)+.012)}
    if(p.steth){const t='#2f3647';for(const s of [-1,1])limb(b,[s*.13,1.17+sy,.02],[s*.15,.93+sy,z(.93,.15)+.03],.02,t);b.add(tor(.13,.02,3.1416,6,14),t,0,1.17+sy,.02,{r:[-1.571,0,0]});ball(b,.05,'#c8d2dd',.16,.86+sy,z(.86,.16)+.04)}
    b.add(cyl(.09,.1,.12,10),sk[1],0,1.17+sy,0);
  },undefined,'body');
  // tay: xoay quanh vai
  const slv=coat?['#f6f5fb','#d5d3e4']:[p.c,c0],sho=[.275*bw-.02,1.03+sy,0],short=p.top==='scrub'||p.top==='tunic'&&k!=='cal',hand=p.glove||sk[0];
  const arm=(s,e,h,extra)=>{const m=part(b=>{const E=V(e[0]*s-s*sho[0],e[1]+sy-sho[1],e[2]),H=V(h[0]*s-s*sho[0],h[1]+sy-sho[1],h[2]);
      ball(b,.1,slv[0],0,-.01,0);limb(b,[0,0,0],[E.x,E.y,E.z],.088,slv);limb(b,[E.x,E.y,E.z],[H.x,H.y,H.z],short?.062:.078,short?sk:slv);
      if(short)b.add(cyl(.1,.1,.05,12),p.trim||slv[1],E.x*.92,E.y*.92,E.z*.92,{q:new T.Quaternion().setFromUnitVectors(V(0,1,0),E.clone().normalize())});
      ball(b,.082,hand,H.x,H.y,H.z+.03,{s:[.075,.07,.095]});if(extra)extra(b,H)},undefined,s<0?'aL':'aR');m.position.set(s*sho[0],sho[1],sho[2]);return m};
  let aL,aR;                       // aR ở phía +x (tay trái của nhân vật)
  if(p.pose==='type'){aL=arm(-1,[.36*bw,.82,.12],[.17,.88,.5]);aR=arm(1,[.36*bw,.82,.12],[.17,.88,.5])}
  else if(p.pose==='operate'){aL=arm(-1,[.38,.84,.2],[.13,.86,.56]);aR=arm(1,[.38,.84,.2],[.13,.86,.56])}
  else if(p.pose==='clip'){aL=arm(-1,[.385,.775,.1],[.08,.87,.38],(b,H)=>limb(b,[H.x+.065,H.y-.05,H.z+.1],[H.x+.02,H.y+.13,H.z],.013,'#2f72e8'));aR=arm(1,[.385,.71,.08],[.23,.76,.37],(b,H)=>{const x=H.x-.185,y=H.y+.04,z=H.z+.105,r=[-.14,0,0];b.add(rbox(.37,.03,.475,.013),p.clip,x,y,z,{r});b.add(rbox(.317,.018,.405,.008),'#ffffff',x,y+.014,z,{r,k:1});bx(b,.123,.035,.044,'#c8d2dd',x,y+.033,z+.205,{r})})}
  else if(p.pose==='folder'){aL=arm(-1,[.46,.86,.14],[.42,1.12,.36],(b,H)=>limb(b,[H.x,H.y+.02,H.z+.03],[H.x,H.y+.15,H.z+.02],.032,hand));aR=arm(1,[.4,.74,.06],[.2,.74,.34],(b,H)=>b.add(rbox(.34,.46,.06,.02),[p.clip,dark(p.clip,.2)],H.x-.02,H.y+.06,H.z-.02,{r:[-.1,.3,.2]}))}
  else if(p.pose==='point'){aL=arm(-1,[.44,.84,.16],[.46,.9,.5]);aR=arm(1,[.38,.78,.02],[.38,.56,.1])}
  else if(p.pose==='bag'){aL=arm(-1,[.46,.8,-.04],[.27,.64,.14]);aR=arm(1,[.38,.78,0],[.42,.52,.06],(b,H)=>{bx(b,.44,.34,.2,['#e23b3b','#a82430'],H.x,H.y-.46,H.z,{b:.05});b.add(tor(.09,.022,3.1416,6,12),'#33363f',H.x,H.y-.12,H.z);for(const z of [.105,-.105]){raw(b,.05,.18,.012,'#ffffff',H.x,H.y-.38,H.z+z);raw(b,.18,.05,.012,'#ffffff',H.x,H.y-.315,H.z+z)}})}
  // đầu
  const head=new T.Group();head.position.set(0,1.2+sy,0);const cy=.4,hc=[light(p.hair,.05),dark(p.hair,.1)];
  const H=part(b=>{const at=(x,y,o)=>[x,cy+y,face(x,y)+(o||0)];
    b.add(K.sph(44,32),[sk[0],mix(sk[0],sk[1],.7)],0,cy,0,{s:[HR,HR*.96,HR*.95]});
    for(const s of [-1,1]){b.add(K.sph(8,7),sk[0],s*HR*.98,cy-.04,-.01,{s:[.06,.1,.075]});if(p.ear)ball(b,.036,p.ear,s*HR*1.0,cy-.17,.03);
      const q=at(s*.27,-.14,-.012);b.add(K.sph(10,7),mix(sk[0],'#ff7f76',p.f?.5:.3),q[0],q[1],q[2],{s:[.07,.045,.02],r:[.2,s*.75,0],k:1});
      const w=at(s*.165,.175,.004);b.add(cap(.018,.1,6),p.hs==='cap'?'#3a2a25':dark(p.hair,.1),w[0],w[1],w[2],{r:[0,s*.4,1.571+s*(p.f?-.1:.03)]})}
    if(!p.mask){ball(b,.032,mix(sk[0],sk[1],.75),0,cy-.085,face(0,-.085)+.012);const q=at(0,-.15,.004);b.add(tor(.088,.017,2.3,6,14),'#a03a3a',q[0],q[1]+.02,q[2]-.004,{r:[.3,0,3.1416+.42],k:1})}
    else{b.add(new T.SphereGeometry(1,16,10,.35,2.44,1.62,.82),['#d3f1f5','#9cd6de'],0,cy,.012,{s:[HR*1.03,HR*1.0,HR*1.03]});for(const s of [-1,1])limb(b,[s*.38,cy-.03,.22],[s*.46,cy+.03,.02],.011,'#eef9fb')}
    if(p.glass){const [gc,sh]=p.glass;for(const s of [-1,1]){const x=s*.165,z=face(x,0)+.055;if(sh==='round')b.add(tor(.125,.018,0,6,20),gc,x,cy-.005,z,{r:[0,s*.28,0]});else{for(const y of [-.105,.105])b.add(cap(.019,.2,6),gc,x,cy+y-.005,z,{r:[0,s*.28,1.571]});for(const e of [-.125,.125])b.add(cap(.019,.19,6),gc,x+e,cy-.005,z-s*e*.28,{})}limb(b,[s*.29,cy+.03,face(.29,0)+.04],[s*.455,cy+.03,.02],.014,gc)}limb(b,[-.045,cy+.02,face(0,0)+.06],[.045,cy+.02,face(0,0)+.06],.014,gc)}
    // tóc
    const shell=(r,y,z)=>b.add(K.sph(36,26),hc,0,cy+y,z,{s:[r,r*.98,r]}),lock=(x,y,z,a,q)=>b.add(K.sph(22,16),hc,x,cy+y,z,{s:a,r:q||[0,0,0]});
    if(p.hs==='cap'){b.add(new T.SphereGeometry(1,20,10,0,6.2832,0,1.45),[light(p.c,.15),p.c],0,cy+.12,-.03,{s:[HR*1.1,HR*.98,HR*1.1]});b.add(tor(HR*1.055,.045,0,8,26),p.trim,0,cy+.15,-.03,{r:[1.571-.12,0,0]});lock(0,-.02,-.2,[.42,.3,.3])}
    else if(p.hs==='curly'||p.hs==='short'){const cur=p.hs==='curly';shell(HR*(cur?1.05:1.04),.1,-.1);const n=cur?30:34;for(let i=0;i<n;i++){const t=i/n,th=.15+Math.sqrt(t)*1.25,ph=i*2.4;const x=Math.sin(th)*Math.cos(ph),y=Math.cos(th),z=Math.sin(th)*Math.sin(ph);if(z>.35&&y<.42)continue;const r=cur?.135:.125,q=cur?1:.9;b.add(K.sph(8,6),hc,x*HR*q,cy+.1+y*HR*q,-.07+z*HR*q,{s:[r*1.15,r,r*1.15]})}if(cur){lock(-.1,.4,.26,[.2,.13,.14],[.4,0,.3]);lock(.14,.42,.24,[.2,.14,.14],[.4,0,-.4]);lock(.0,.5,.1,[.22,.13,.2])}else for(const s of [-1,1])lock(s*.4,.08,.05,[.06,.13,.1])}
    else if(p.hs==='swoop'){shell(HR*1.06,.1,-.1);lock(-.1,.38,.22,[.3,.15,.2],[.35,.2,.28]);lock(.2,.36,.2,[.22,.14,.18],[.3,-.2,-.4]);lock(.02,.49,.06,[.34,.13,.3],[0,0,.12]);for(const s of [-1,1])lock(s*.42,.1,.06,[.07,.17,.12])}
    else if(p.hs==='wave'){shell(HR*1.035,.17,-.155);lock(-.04,.49,.17,[.27,.11,.17],[.1,0,.14]);lock(.17,.455,.17,[.19,.12,.16],[.2,-.2,-.35]);lock(-.21,.43,.13,[.16,.11,.17],[.3,.3,.55]);lock(0,.55,-.02,[.3,.1,.27]);for(const s of [-1,1]){lock(s*.43,.13,-.03,[.05,.17,.12]);lock(s*.35,.34,.04,[.1,.12,.14],[0,0,s*-.5])}
      for(const [x,y,z,r] of [[-.13,.40,.30,.5],[-.165,.355,.335,.8],[-.20,.33,.345,1.2]])lock(x,y,z,[.027,.042,.026],[0,0,r])}
    else{shell(HR*1.09,.07,-.09);
      if(p.hs==='bun'){for(const s of [-1,1])lock(s*.2,.33,.24,[.27,.12,.16],[.45,s*.35,s*-.5]);lock(0,.62,-.14,[.23,.2,.23]);b.add(tor(.17,.04,0,6,18),dark(p.hair,.2),0,cy+.47,-.12,{r:[1.4,0,0]});lock(.1,.68,-.1,[.12,.09,.14])}
      if(p.hs==='bob'){lock(-.12,.36,.2,[.36,.16,.22],[.4,.2,.3]);lock(.27,.28,.2,[.2,.2,.18],[.3,-.3,-.7]);for(const s of [-1,1]){lock(s*.42,-.04,-.0,[.15,.34,.25],[0,0,s*.1]);lock(s*.4,-.26,.06,[.13,.15,.17],[0,0,s*-.5])}lock(0,-.2,-.28,[.4,.28,.22])}
      if(p.hs==='braid'){lock(-.14,.36,.22,[.33,.14,.18],[.4,.2,.34]);lock(.24,.31,.22,[.22,.15,.16],[.35,-.3,-.6]);for(const s of [-1,1])lock(s*.43,.02,.02,[.09,.24,.16]);for(let i=0;i<7;i++){const t=i/6;lock(-.38-.02*Math.sin(t*3),-.22-t*.56,.1+.2*Math.sin(t*2.2),[.115-.035*t,.085,.105-.03*t],[0,0,i%2?.35:-.35])}for(const s of [-1,1])b.add(K.sph(8,6),p.c,-.36+s*.075,cy-.64,.36,{s:[.085,.055,.04],r:[0,0,s*.4]});lock(-.36,-.83,.26,[.06,.1,.06])}
      if(p.hs==='pony'){lock(-.16,.36,.22,[.32,.14,.19],[.42,.25,.35]);lock(.24,.31,.22,[.22,.15,.16],[.35,-.3,-.6]);for(const s of [-1,1])lock(s*.43,.0,.04,[.08,.22,.13]);b.add(tor(.1,.045,0,6,14),'#c99a94',0,cy+.5,-.3,{r:[.75,0,0]});lock(0,.6,-.42,[.2,.18,.22],[.5,0,0]);lock(.04,.36,-.62,[.2,.3,.18],[-.3,0,.1]);lock(.07,.02,-.66,[.18,.27,.16],[.1,0,.15]);lock(.03,-.26,-.58,[.12,.2,.12],[.5,0,-.2])}}
    if(p.headset){b.add(tor(HR*1.14,.035,3.1416,7,24),'#5a6172',0,cy+.06,-.04,{r:[-.1,0,0]});for(const s of [-1,1]){b.add(cyl(.13,.13,.09,16),'#5a6172',s*HR*1.1,cy-.02,0,{r:[0,0,1.571]});b.add(cyl(.09,.09,.1,16),'#8a93a6',s*HR*1.11,cy-.02,0,{r:[0,0,1.571]})}limb(b,[HR*1.08,cy-.1,.04],[.2,cy-.27,.42],.016,'#5a6172');ball(b,.04,'#3b4150',.18,cy-.27,.43)}
  },undefined,'head');
  const eyes=part(b=>{b.mk=()=>8;for(const s of [-1,1]){const x=s*.165,z=face(x,0);b.add(K.sph(14,10),'#ffffff',x,0,z-.012,{s:[.088,.108,.032],r:[0,s*.36,0],k:.96});b.add(K.sph(12,9),['#4a2c1c','#8a5a36'],x*.97,-.008,z+.006,{s:[.066,.084,.026],r:[0,s*.3,0]});b.add(K.sph(10,8),'#120c10',x*.97,-.006,z+.02,{s:[.036,.048,.016],r:[0,s*.3,0]});ball(b,.021,'#ffffff',x*.97+.024,.034,z+.034,{k:1});
    b.add(tor(.09,.015,2.6,5,12),'#2a1a18',x,-.008,z+.012,{r:[.0,s*.36,.27],s:[1,1.16,1],k:1});if(p.f)limb(b,[x+s*.075,.05,z+.0],[x+s*.118,.092,z-.035],.012,'#2a1a18')}});
  eyes.position.y=cy;eyes.castShadow=false;head.add(H,eyes);g.add(body,aL,aR,head);
  if(extra){head.scale.setScalar(.72);g.scale.setScalar(1.15);return {p,g,body,aL,aR,head,eyes}}
  const ring=new T.Mesh(new T.RingGeometry(.46,.62,32),new T.MeshBasicMaterial({color:info(k).c,transparent:true,opacity:.75,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.035;if(p.sit)ring.visible=false;g.add(ring);
  {const RM3={cm:K.CM,cn:K.CN,co:K.CO,lab:K.LAB}[p.room];g.position.set(RM3.X+p.at[0],K.FY,RM3.Z+p.at[1])};g.rotation.y=p.at[2];const sc=p.sit?1.1:1.2;head.scale.setScalar(.72);g.position.y-=p.sit?.07:0;g.scale.setScalar(sc);scene.add(g);
  const px=new T.Mesh(new T.BoxGeometry(1.7,2.3,p.sit?2.1:1.4));px.position.set(0,1.1,p.sit?.5:.1);px.visible=false;px.userData.k=k;g.add(px);
  return {k,p,g,body,aL,aR,head,eyes,ring,px,hv:0,hvT:0,ph:KEYS.indexOf(k)*1.7,blink:2+KEYS.indexOf(k)*.6,top:V(0,2.02+sy+(p.hs==='bun'||p.hs==='pony'?.13:0),0),sc};
}
const MEN=KEYS.map(k=>person(k)),MAN=Object.fromEntries(MEN.map(m=>[m.k,m]));

/* ---------- thẻ tên nổi ---------- */
for(const m of MEN){const i=info(m.k),b=document.createElement('button');b.type='button';b.className='isoTag i3tag';b.dataset.iso=m.k;b.style.setProperty('--tc',i.c);
  b.setAttribute('aria-label',i.n+': '+i.r);const pl=$(`<span class="pl"><i></i><span></span></span>`);pl.querySelector('i').style.background=i.c;pl.querySelector('i').innerHTML=i.ic;pl.lastElementChild.textContent=i.n;
  const bb=document.createElement('span');bb.className='bb';bb.dataset.isobb=m.k;const old=OFF.querySelector(`[data-isoem="${m.k}"]`);bb.textContent=old?old.textContent:'';b.append(pl,bb);tagBox.appendChild(b);m.tag=b;m.tx=m.ty=null;
  b.addEventListener('mouseenter',()=>hover(m.k));b.addEventListener('mouseleave',()=>hover(null));b.addEventListener('focus',()=>hover(m.k));b.addEventListener('blur',()=>hover(null))}
/* sân bóng đá: thẻ Thể thao nổi trên sân và vùng bấm phủ cả sân, mở tab Thể thao */
const FD=K.FLD,FL=(()=>{const g=new T.Group();g.position.set(FD.X,0,FD.Z);scene.add(g);
  const px=new T.Mesh(new T.BoxGeometry(FD.HX*2,1.2,FD.HZ*2));px.position.y=.6;px.visible=false;px.userData.k='sport';g.add(px);
  const b=document.createElement('button');b.type='button';b.className='isoTag i3tag';b.dataset.iso='sport';b.style.setProperty('--tc','#e0673a');b.setAttribute('aria-label','Thể thao: sân bóng đá, lịch thi đấu');
  const pl=$(`<span class="pl"><i></i><span></span></span>`);pl.querySelector('i').style.background='#e0673a';pl.querySelector('i').innerHTML=window.__sportIcon||'';pl.lastElementChild.textContent='Thể thao';
  const bb=document.createElement('span');bb.className='bb';bb.dataset.isobb='sport';b.append(pl,bb);tagBox.appendChild(b);
  b.addEventListener('mouseenter',()=>hover('sport'));b.addEventListener('mouseleave',()=>hover(null));b.addEventListener('focus',()=>hover('sport'));b.addEventListener('blur',()=>hover(null));
  const SP=K.SPORT||{},more=[];                           // bảng tỉ số và khán đài cũng mở tab Thể thao
  if(SP.SB){const m=new T.Mesh(new T.BoxGeometry(4.4,6,1));m.position.set(SP.SB.x-FD.X,3,SP.SB.z-FD.Z);m.visible=false;m.userData.k='sport';g.add(m);more.push(m)}
  if(SP.ST){const m=new T.Mesh(new T.BoxGeometry(SP.ST.l+.6,4.4,3.5));m.position.set(SP.ST.x-FD.X,2.2,SP.ST.z-.2-FD.Z);m.visible=false;m.userData.k='sport';g.add(m);more.push(m)}
  return {k:'sport',g,px,more,tag:b,top:V(0,3.2,0),hvT:0,tx:null,ty:null}})();
/* ---------- Phòng mổ: đọc số ca mổ hôm nay từ app, bấm vào thì mở Lịch mổ ---------- */
let orGo=false,orDat={mine:0,total:0,duty:false},orKey='';
const TEAM=[{skin:'#f3c6a0',hair:'#23202a',hs:'cap',at:[-.12,-.95,0],glass:['#1d2436','sq']},{skin:'#f6cdae',hair:'#241f29',hs:'cap',f:1,at:[1.3,.92,Math.PI-.25]}].map((o,i)=>{
  const m=person('or'+i,Object.assign({room:'co',top:'scrub',c:'#2f9c8c',trim:'#1f7468',legs:'#2f9c8c',shoe:'#eef2f5',mask:1,glove:'#d9f0ff',pose:'operate'},o));m.g.position.set(o.at[0],-.02,o.at[1]);m.g.rotation.y=o.at[2];m.i=i;m.at=o.at;K.OR.g.add(m.g);return m});
const OP=(()=>{const C=K.CO,g=new T.Group();g.position.set(C.X+C.LX/2,K.FY,C.Z+C.LZ/2);scene.add(g);const px=new T.Mesh(new T.BoxGeometry(C.LX,2.1,C.LZ));px.position.y=1.05;px.visible=false;px.userData.k='or';g.add(px);
  const b=document.createElement('button');b.type='button';b.className='isoTag i3tag';b.style.setProperty('--tc','#1f9a86');b.setAttribute('aria-label','Phòng mổ: mở lịch mổ');
  const pl=$(`<span class="pl"><i style="background:#1f9a86">${ic('<path d="M14 4l6 6-9.5 9.5a2 2 0 0 1-2.8 0L4.5 16.3a2 2 0 0 1 0-2.8z"/><path d="M4 20l3-3"/>')}</i><span>Phòng mổ</span></span>`),bb=document.createElement('span');bb.className='bb';b.append(pl,bb);tagBox.appendChild(b);
  b.addEventListener('mouseenter',()=>hover('or'));b.addEventListener('mouseleave',()=>hover(null));b.addEventListener('focus',()=>hover('or'));b.addEventListener('blur',()=>hover(null));
  b.addEventListener('click',()=>{if(orGo||!BODY.classList.contains('iso-on'))return;const e=document.querySelector('#stats [data-jump="e"]');if(!e)return;orGo=true;desk='or';setSpin(false);before={...to,v:view};used();start(close('or'),700);setTimeout(()=>{e.click();if(BODY.classList.contains('iso-on'))orGo=false},RM.matches?0:680)});
  return {k:'or',g,px,tag:b,bb,top:V(-.3,4.1,-1.7),hvT:0,tx:null,ty:null}})();
function orLight(){if(flat)return light3(tod);K.lampL[2].intensity=orDat.total?{day:7,dusk:9,night:11}[tod]:{day:0,dusk:3,night:8}[tod];K.lampL[2].color.set(orDat.total?'#eafff8':'#ffe2b0');K.OR.cone(tod==='day'?.1:tod==='dusk'?.16:.24)}
function orSync(){let d=window.__orDemo;if(!d)try{d=window.__opToday?window.__opToday():null}catch(_){}d=d||{mine:0,total:0,duty:false};const k=JSON.stringify(d);if(k===orKey)return;orKey=k;orDat=d;const on=d.total>0;
  K.OR.board(d);K.OR.on(on);orLight();K.OR.duty(!!d.duty);OP.bb.textContent=on?(d.mine?d.mine+' ca của bác':d.total+' ca hôm nay'):'Chưa có ca';OP.tw=0;R.shadowMap.needsUpdate=true;wake()}
function orFrame(t){if(!orDat.total)return;for(const m of TEAM){const i=m.i*2.1;m.aL.rotation.x=Math.sin(t*2.3+i)*.06;m.aR.rotation.x=Math.sin(t*1.9+i+1)*.07;m.aR.rotation.y=Math.sin(t*1.3+i)*.08;m.head.rotation.x=.2+Math.sin(t*.6+i)*.05;m.head.rotation.y=Math.sin(t*.37+i)>.75?(m.i===0?.7:-.7):Math.sin(t*.5+i)*.12;m.eyes.scale.y=(t+i)%3.3<.12?.12:1}}

const TG=[...MEN,FL,OP],TAGK=Object.assign({sport:FL,or:OP},MAN);
let hovK=null;function hover(k){if(hovK===k)return;hovK=k;for(const m of TG){m.hvT=m.k===k?1:0;m.tag.classList.toggle('hv',m.k===k)}cv.style.cursor=k?'pointer':'';wake()}

/* ---------- ánh sáng theo giờ ---------- */
const PAL={
  day:  {sun:['#fff4e2',2.05,[21,16,2.5]],hemi:['#f4faff','#ece9dc',1.74],lamp:'#fff3cf',pl:0},
  dusk: {sun:['#ffbb80',2.35,[23,8.5,-1]],hemi:['#ffe3d6','#c29c8c',1.15],lamp:'#ffdf9a',pl:8},
  night:{sun:['#b8caff',1.25,[16,18,-5]],hemi:['#93a9ea','#65628f',1.15],lamp:'#ffdb8c',pl:26}
};
let tod='day';const todNext=()=>TODK[(TODK.indexOf(tod)+1)%3];
function todMark(){byId('i3sun').setAttribute('aria-label',`Ánh sáng: ${TOD[tod]}. Bấm để chuyển sang ${TOD[todNext()]}`);box.querySelectorAll('[data-i3t]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.i3t===tod)))}
const autoTod=()=>{const h=new Date().getHours();return h<5||h>=19?'night':h<7||h>=17?'dusk':'day'};
/* 2D: bản đồ bóng chỉ phủ vùng đang nhìn nên phóng to mép bóng vẫn mịn; 3D phủ cả khuôn viên như cũ */
const SB={s:30,x:0,z:0};
function shBox(s,x,z){Object.assign(SB,{s,x,z});const c=sun.shadow.camera,k=s/30,p=PAL[tod].sun[2];Object.assign(c,{left:-s,right:s,top:26*k,bottom:-24*k});c.updateProjectionMatrix();sun.target.position.set(x,0,z);sun.position.set(p[0]*1.5+x,p[1]*1.5,p[2]*1.5+z);R.shadowMap.needsUpdate=true}
function shFit(){const h=cur.d*Math.tan(FOV*Math.PI/360),n=Math.max(h*W/H,h*1.75)*1.15,s=n>19?30:n>12?22:n>7.5?14.5:9;if(s===30){if(SB.s!==30)shBox(30,0,0);return}if(s!==SB.s||Math.hypot(cur.x-SB.x,cur.z-SB.z)>s*.14)shBox(s,cur.x,cur.z)}
function light3(n){tod=n;const p=PAL[n];box.dataset.tod=n;todMark();BODY.classList.toggle('i3night',n==='night');sun.color.set(p.sun[0]);sun.intensity=p.sun[1];sun.position.set(p.sun[2][0],p.sun[2][1],p.sun[2][2]).multiplyScalar(1.5);if(SB.s!==30)shBox(SB.s,SB.x,SB.z);hemi.color.set(p.hemi[0]);hemi.groundColor.set(p.hemi[1]);hemi.intensity=p.hemi[2];K.lampL.forEach((l,i)=>l.intensity=p.pl*(i>2?.24:i>1?.4:1));
  if(flat){PP.flatTod(n,sun,hemi);K.OR.cone(.05)}else PP.tod(n,sun,hemi);MAT.lamp.color.set(p.lamp).multiplyScalar(n==='day'?1:4.5);K.night(n==='night'?1:n==='dusk'?.55:0);if(!flat)orLight();if(K.SPORT&&K.SPORT.lights)K.SPORT.lights((n==='night'?1:n==='dusk'?.6:0)*(flat?.3:1));R.shadowMap.needsUpdate=true;wake()}
/* đèn sân theo giờ thật: mỗi phút xem lại giờ, trừ khi anh đã tự bấm đổi ánh sáng */
let todHand=false;setInterval(()=>{if(todHand)return;const a=autoTod();if(a!==tod)light3(a)},60000);
/* bảng tỉ số: lấy kết quả gần nhất và trận kế tiếp từ ô Lịch thi đấu */
let sbKey='';function sbSync(){const S=K.SPORT;if(!S||!S.board)return;let L=[];try{const x=typeof window.__fxList==='function'?window.__fxList():[];L=Array.isArray(x)?x:[]}catch(_){}
  const now=Date.now(),ts=m=>Date.parse(m.t),done=L.filter(m=>Array.isArray(m.sc)&&ts(m)<=now),up=L.filter(m=>!Array.isArray(m.sc)&&ts(m)>now-2*3600e3);
  const d={last:done.length?done[done.length-1]:null,next:up.length?up[0]:null},k=JSON.stringify(d);if(k===sbKey)return;sbKey=k;S.board(d);wake()}
setInterval(sbSync,5000);

/* ---------- máy quay: quỹ đạo quanh một điểm ---------- */
const ISO=Math.PI/4,PIT=.955;            // góc nhìn mặc định: 45 độ, cao 35 độ
const HOME={mo:{t:[K.CO.X+K.CO.LX/2,1.7,K.CO.Z+K.CO.LZ/2],az:ISO,po:PIT,r:[3.5,2.3]},tt:{t:[K.FLD.X,1.0,K.FLD.Z],az:ISO,po:PIT,r:[K.FLD.HX-.6,K.FLD.HZ-.4]},all:{t:[-.6,1.5,-5.0],az:ISO,po:.93,r:[21.5,10.4]},cm:{t:[K.CM.X+K.CM.LX/2,2.05,K.CM.Z+K.CM.LZ/2],az:ISO,po:PIT,r:[3.75,4.85]},lab:{t:[K.LAB.X+K.LAB.LX/2,1.8,K.LAB.Z+K.LAB.LZ/2],az:ISO,po:PIT,r:[5.5,4.5]},cn:{t:[K.CN.X+K.CN.LX/2,2.05,K.CN.Z+K.CN.LZ/2],az:ISO,po:PIT,r:[4.2,5.4]}};
const FOV=20,cur={x:0,y:0,z:0,az:.6,po:.95,d:60},to={x:0,y:0,z:0,az:.6,po:.95,d:60};let view='all',fly=null,vAz=0,W=1,H=1,freeT=0,freeB=0,maxD=90,spin=false,desk=null;
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a},clamp=(x,a,b)=>x<a?a:x>b?b:x;
function fit(v){const h=HOME[v],tan=Math.tan(FOV*Math.PI/360),asp=W/H,fh=Math.max(.35,(H-freeT-freeB)/H);let az=h.az,[hw,hd]=h.r;
  if(v==='all'&&asp<.8&&!flat)az=1.15;                                  // màn dọc: nhìn dọc khuôn viên cho vừa khung
  const w=Math.abs(Math.cos(az))*hw+Math.abs(Math.sin(az))*hd,dep=Math.abs(Math.sin(az))*hw+Math.abs(Math.cos(az))*hd,hh=dep*Math.cos(h.po)+(v==='all'?2.9:3.1);
  return {x:h.t[0],y:h.t[1],z:h.t[2],az,po:flat?PIT:h.po,d:clamp(Math.max(w/(tan*asp),hh/(tan*fh))*(v==='all'?.93:.98)*(flat?(v==='all'?1.1:1.12):1)+(flat?0:dep*.35),flat?11:16,260)}}
function goView(v,fast,ms){view=v;box.querySelectorAll('[data-i3v]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.i3v===v)));const g=fit(v);g.az=cur.az+wrap(g.az-cur.az);start(g,fast?0:ms||1100)}
function start(g,ms){Object.assign(to,g);vAz=0;if(!ms||RM.matches){Object.assign(cur,to);fly=null}else fly={a:{...cur},t:0,ms};wake()}
const free=()=>{fly=null;view='';box.querySelectorAll('[data-i3v]').forEach(b=>b.setAttribute('aria-pressed','false'))};
function zoom(f,px,py){fly=null;const d0=to.d,d1=clamp(d0*f,11,maxD);if(px!==undefined&&d1<d0){const p=ground(px,py);if(p){const k=1-d1/d0;to.x+=(p.x-to.x)*k;to.z+=(p.z-to.z)*k;bound()}}to.d=d1;wake()}
function bound(){to.x=clamp(to.x,-23,18);to.z=clamp(to.z,-13,11.5)}
const ray=new T.Raycaster(),pl=new T.Plane(V(0,1,0),-.3),ndc=new T.Vector2();
const setRay=(x,y)=>{const r=cv.getBoundingClientRect();ndc.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(ndc,cam)};
function ground(x,y){setRay(x,y);const o=V(0,0,0);return ray.ray.intersectPlane(pl,o)&&Math.abs(o.x)<30&&Math.abs(o.z)<24?o:null}
const PICK=[...TG.map(m=>m.px),...(FL.more||[])];
const pC=V(0,0,0),pD=V(0,0,0);function pick(x,y){setRay(x,y);const h=ray.intersectObjects(PICK,false);if(!h.length)return null;const man=i=>MAN[i.object.userData.k];let b=h[0];if(man(b)){let m=9;for(const i of h){if(!man(i)||i.distance-h[0].distance>2.5)continue;i.object.getWorldPosition(pC);pD.copy(pC);pC.y-=.9;pD.y+=.75;const d=ray.ray.distanceSqToSegment(pC,pD);if(d<m){m=d;b=i}}}return b.object.userData.k}
function pan(dx,dy){const k=2*to.d*Math.tan(FOV*Math.PI/360)/H,s=Math.sin(to.az),c=Math.cos(to.az),f=1/Math.max(.35,Math.cos(to.po));to.x+=(-dx*c-dy*s*f)*k;to.z+=(dx*s-dy*c*f)*k;bound()}
function rot(dx,dy){if(flat)return pan(dx,dy);const k=3.4/Math.min(W,H,900);to.az-=dx*k;to.po=clamp(to.po-dy*k*.8,.16,1.36)}

/* ---------- chạm, chuột, phím ---------- */
const P=new Map();let moved=0,downT=0,downK=null,pinch=0,lastM=0;
const used=()=>{if(spin)setSpin(false)};
/* iOS có lúc không báo nhấc ngón (cảnh bị ẩn giữa chừng khi mở trang): ngón "ma" còn trong P làm kẹt xoay, chụm.
   Ngón chính (isPrimary) đặt xuống nghĩa là không còn ngón nào khác, nên xoá sạch rồi mới ghi */
const reset=()=>{P.clear();pinch=0;vAz=0;moved=99;downK=null};
const down=(e,k)=>{if(e.isPrimary)reset();try{cv.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===1){moved=0;downT=performance.now();downK=k||pick(e.clientX,e.clientY);vAz=0;fly=null;Object.assign(to,cur)}else{moved=99;pinch=0}};
cv.addEventListener('pointerdown',e=>down(e));
for(const m of TG)m.tag.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')down(e,m.k)});   // ngón tay đặt lên thẻ tên vẫn xoay, chụm được
addEventListener('pointermove',e=>{const p=P.get(e.pointerId);
  if(!p){if(e.pointerType==='mouse'&&e.target===cv)hover(pick(e.clientX,e.clientY));return}
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(P.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(moved<7)return;if(hovK)hover(null);free();used();if(e.shiftKey||e.buttons===2||e.buttons===4)pan(dx,dy);else{rot(dx,dy);const n=performance.now(),dt=Math.max(8,n-lastM);lastM=n;vAz=flat?0:vAz*.5-dx*3.4/Math.min(W,H,900)/dt*16*.5}}
  else if(P.size===2){const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,an=Math.atan2(b.y-a.y,b.x-a.x);free();used();if(pinch){const q=pinch;to.d=clamp(to.d*q.d/d,11,maxD);pan(cx-q.x,cy-q.y);if(!flat)to.az+=wrap(an-q.an)}pinch={d,x:cx,y:cy,an}}
  wake()});
const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);pinch=0;if(P.size)return;if(performance.now()-lastM>90)vAz=0;if(e.type==='pointerup'&&moved<7&&performance.now()-downT<600&&e.button<1){const k=downK||pick(e.clientX,e.clientY);if(k)TAGK[k].tag.click()}wake()};
addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('blur',reset);
for(const el of [cv,byId('i3tags')])el.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});   // giữ cử chỉ cho cảnh kể cả khi iOS quên touch-action sau lúc ẩn
cv.addEventListener('pointerleave',()=>{if(!P.size)hover(null)});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();free();used();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?16:1),-120,120)*(e.ctrlKey?.008:.0016)),e.clientX,e.clientY)},{passive:false});
cv.addEventListener('dblclick',e=>{if(pick(e.clientX,e.clientY))return;free();zoom(.6,e.clientX,e.clientY)});
cv.addEventListener('keydown',e=>{const k=e.key,ar=flat&&{ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[k];if(ar){free();pan(...ar)}else if(k==='ArrowLeft')to.az-=.3;else if(k==='ArrowRight')to.az+=.3;else if(k==='ArrowUp')to.po=clamp(to.po-.14,.16,1.36);else if(k==='ArrowDown')to.po=clamp(to.po+.14,.16,1.36);else if(k==='+'||k==='=')zoom(.8);else if(k==='-')zoom(1.25);else if(k==='0')goView('all');else return;e.preventDefault();fly=null;used();wake()});
function setSpin(on){spin=on&&!flat;on=spin;byId('i3spin').setAttribute('aria-pressed',String(on));wake()}
byId('i3in').onclick=()=>{free();zoom(.72)};byId('i3out').onclick=()=>{free();zoom(1.38)};byId('i3spin').onclick=()=>{const on=!spin;used();setSpin(on)};
byId('i3home').onclick=()=>{setSpin(false);goView(view||lastRoom)};const pickTod=n=>{todHand=true;if(n!==tod)light3(n)};
byId('i3sun').onclick=()=>pickTod(todNext());box.querySelectorAll('[data-i3t]').forEach(b=>{b.onclick=()=>pickTod(b.dataset.i3t)});
let lastRoom='all';
box.querySelector('.i3rooms').addEventListener('click',e=>{const b=e.target.closest('[data-i3v]');if(!b)return;const v=b.dataset.i3v;lastRoom=v;setSpin(false);goView(v);LS.set('iso3dV',v)});

/* ---------- bay vào bàn khi mở việc, bay ra khi quay lại ---------- */
const close=k=>{const g=close3(k);return flat?{...g,az:ISO,po:PIT}:g};
function close3(k){if(k==='or')return {x:K.CO.X+3.1,y:1.5,z:K.CO.Z+1.9,az:cur.az+wrap(ISO-cur.az),po:1.08,d:12*Math.max(1,.62*H/W)};if(k==='sport')return {x:FD.X,y:1,z:FD.Z,az:cur.az+wrap(ISO-cur.az),po:1.05,d:26*Math.max(1,.62*H/W)};const m=MAN[k],p=m.g.position,yaw=Math.abs(m.p.at[2])>2?0:m.p.at[2],side=yaw+clamp(wrap(cur.az-yaw),-.55,.55);return {x:p.x,y:1.95,z:p.z,az:cur.az+wrap(side-cur.az),po:1.2,d:9.8*Math.max(1,.62*H/W)}}
let before=null,openT=-1e4;
OFF.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-iso]');if(!t||lost||!TAGK[t.dataset.iso]||!BODY.classList.contains('iso-on')||performance.now()-openT<1500)return;openT=performance.now();desk=t.dataset.iso;setSpin(false);before={...to,v:view};used();start(close(desk),780)},true);
let wasOn=BODY.classList.contains('iso-on');
new MutationObserver(()=>{const on=BODY.classList.contains('iso-on');if(!on&&BODY.dataset.desk)desk=orGo?'or':BODY.dataset.desk;if(on)orGo=false;if(on===wasOn)return;wasOn=on;reset();
  if(on){size();if(desk&&TAGK[desk]){Object.assign(cur,close(desk));Object.assign(to,cur);const b=before;setTimeout(()=>{if(!BODY.classList.contains('iso-on')||P.size)return;if(b&&!b.v){const {v,...q}=b;start(q,1000)}else goView(b&&b.v||lastRoom,false,1000)},300)}else goView(lastRoom,true);wake()}}).observe(BODY,{attributes:true,attributeFilter:['class','data-desk']});

/* ---------- kích thước ---------- */
/* 2D là nét vẽ mảnh nên cần độ nét gần bằng màn hình (tới 2.5), máy yếu mới hạ dần, không dưới 2; 3D như cũ */
const dprMax=()=>Math.min(window.devicePixelRatio||1,flat?2.5:2),dprMin=()=>Math.min(dprMax(),flat?2:1.5);let dpr=dprMax();
function size(){if(!BODY.classList.contains('iso-on')||box.hidden)return;W=box.clientWidth;H=box.clientHeight;if(!W||!H)return;
  const ob=OFF.getBoundingClientRect(),tb=TOP.getBoundingClientRect(),rm=box.querySelector('.i3rooms');rm.style.top=Math.round(tb.bottom-ob.top+(W<701?10:8))+'px';
  freeT=rm.offsetTop+rm.offsetHeight*.7;freeB=W<701?46:30;STG.style.setProperty('--i3h',Math.max(220,H-(tb.bottom-ob.top))+'px');
  R.setPixelRatio(dpr);R.setSize(W,H,false);cam3.aspect=W/H;cam3.fov=FOV;const sh=(freeT-freeB)/2;for(const c of [cam3,cam2]){c.setViewOffset(W,H,0,-sh,W,H);c.updateProjectionMatrix()}maxD=Math.max(90,fit('all').d*1.2);wake()}
let rsT=0;new ResizeObserver(()=>{clearTimeout(rsT);rsT=setTimeout(()=>{size();if(view)goView(view,true)},60)}).observe(box);

/* ---------- vòng vẽ: chỉ chạy khi sảnh 3D đang hiện ---------- */
let shN=0,warm=0,raf=0,last=0,time=0,busyT=0,slow=0,wallMove=false;const tmp=V(0,0,0);
const live=()=>!lost&&!document.hidden&&BODY.classList.contains('iso-on')&&!box.hidden;
function wake(){busyT=performance.now();if(!raf&&live())raf=requestAnimationFrame(tick)}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function tick(now){raf=0;if(!live())return;raf=requestAnimationFrame(tick);
  const act=P.size||fly||spin||now-busyT<900;if(!act&&now-last<31)return;           // đứng yên thì 30 hình/giây cho đỡ pin
  const raw=now-last,dt=Math.min(.05,raw/1000);last=now;if(raw>1500||!warm)warm=now+2500;if(raw>0&&raw<1500&&now>warm){slow=slow*.94+(Math.min(raw,200)-(act?0:14))*.06;if(slow>36&&PP.q>1&&!flat){PP.level(PP.q-1);slow=16;warm=now+1500}else if(slow>36&&dpr>dprMin()){dpr=Math.max(dprMin(),dpr-.25);slow=16;warm=now+1500;R.setPixelRatio(dpr);R.setSize(W,H,false)}}
  frame(dt)}
function frame(dt){
  if(!RM.matches)time+=dt;
  if(fly){fly.t+=dt*1000;const k=Math.min(1,fly.t/fly.ms),e=ease(k);for(const q in to)if(q in fly.a)cur[q]=fly.a[q]+(to[q]-fly.a[q])*e;if(k>=1)fly=null}
  else{if(spin)to.az+=dt*.28;if(!P.size&&Math.abs(vAz)>.0004){to.az+=vAz*dt*60;vAz*=Math.pow(.93,dt*60)}const s=1-Math.exp(-dt*13);for(const q in to)cur[q]+=(to[q]-cur[q])*s}
  const sp=Math.sin(cur.po),cp=Math.cos(cur.po);const D=flat?150:cur.d;if(flat){shFit();const h=cur.d*Math.tan(FOV*Math.PI/360);cam2.top=h;cam2.bottom=-h;cam2.right=h*W/H;cam2.left=-cam2.right;cam2.updateProjectionMatrix()}
  cam.position.set(cur.x+D*sp*Math.sin(cur.az),cur.y+D*cp,cur.z+D*sp*Math.cos(cur.az));cam.lookAt(cur.x,cur.y,cur.z);cam.updateMatrixWorld();
  const t=time;U.t.value=t%900;for(const f of K.anim)f(t);
  // tường tự hạ khi máy quay ở phía sau
  let mv=false;for(const w of K.walls){const s=(cam.position.x-w.x)*w.nx+(cam.position.z-w.z)*w.nz,g=s>0?.19:1;if(Math.abs(g-w.k)>.004){w.k+=(g-w.k)*Math.min(1,dt*7);w.g.scale.y=w.k;w.deco.visible=w.k>.6;mv=true}}
  if(mv?++shN%8===0:wallMove)R.shadowMap.needsUpdate=true;const far=cur.d>46;K.REF.leaf.geometry.setDrawRange(far?36:0,far?12:36);K.REF.grass.visible=!flat&&cur.d<62;wallMove=mv;
  for(const m of MEN){const i=m.ph;m.hv+=(m.hvT-m.hv)*Math.min(1,dt*12);const br=Math.sin(t*1.9+i);m.body.scale.set(1+br*.006,1+br*.012,1+br*.01);m.g.scale.setScalar(m.sc*(1+m.hv*.07));m.head.position.y=1.2+(m.p.sit?.06:0)+br*.011+m.hv*.02;
    let a=wrap(cur.az-m.p.at[2]);a=Math.abs(a)>2.1?0:clamp(a,-.85,.85)*(m.p.pose==='clip'&&!m.hvT?.22:m.p.pose==='type'&&!m.hvT?.55+.35*Math.sin(t*.35+i):.9);m.head.rotation.y+=(a-m.head.rotation.y)*Math.min(1,dt*4);
    m.head.rotation.x=(flat?(m.p.pose==='clip'?-.12:-.34):m.p.pose==='type'?.1:m.p.pose==='clip'?.27:.0)*(1-m.hv*!flat)+Math.sin(t*.8+i)*.03;m.head.rotation.z=Math.sin(t*.63+i*2)*.035;
    if(m.p.pose==='type'){const on=Math.sin(t*.7+i)>-.6?1:.15;m.aL.rotation.x=Math.sin(t*13+i)*.05*on;m.aR.rotation.x=Math.sin(t*11.3+i*2+1)*.05*on}
    else if(m.p.pose==='folder'){m.aL.rotation.z=Math.sin(t*2.2+i)*.07;m.aL.rotation.x=Math.sin(t*1.4)*.06}
    else if(m.p.pose==='operate'){m.aL.rotation.x=Math.sin(t*2.1+i)*.06;m.aR.rotation.x=Math.sin(t*1.7+i)*.07}
    else if(m.p.pose==='point'){m.aL.rotation.x=Math.sin(t*1.1+i)*.13}
    else if(m.p.pose==='clip'){const w=Math.min(1,Math.max(0,Math.sin(t*.7+i)*3+1.6));m.aL.rotation.y=(Math.sin(t*1.1+i)*.045+Math.sin(t*9)*.012)*w;m.aL.rotation.x=Math.sin(t*11.5)*.006*w}
    else m.aL.rotation.x=m.aR.rotation.x=Math.sin(t*1.3+i)*.03;
    m.blink-=dt;if(m.blink<0)m.blink=2.4+((i*7+t)%3);m.eyes.scale.y=m.blink<.13?.12:1;m.ring.material.opacity=.45+.2*Math.sin(t*2+i)+m.hv*.3}
  orFrame(t);R.info.reset();PP.focus(cur.d,Math.max(3.2,cur.d*.3));PP.render(t);tags(dt)}
/* thẻ tên: bám theo đầu nhân vật, tự né nhau; nhìn xa thì chỉ còn biểu tượng */
function tags(dt){const far=cur.d*Math.min(1,1),pxu=H/(2*far*Math.tan(FOV*Math.PI/360)),tiny=pxu<(W<701?17.5:16);box.classList.toggle('tiny',tiny);box.classList.toggle('mid',!tiny&&pxu<26);const L=[];
  for(const m of TG){tmp.copy(m.top);m.g.localToWorld(tmp);tmp.project(cam);const x=(tmp.x*.5+.5)*W,y=(-tmp.y*.5+.5)*H-4,off=tmp.z>1||x<-60||x>W+60||y<freeT+26||y>H+40;
    m.tag.style.visibility=off?'hidden':'';if(off){m.tx=null;continue}const tk=(tiny?1:pxu<26?2:3)+(m.hvT?10:0);if(!m.tw||m.tn!==tk){m.tw=m.tag.offsetWidth;m.th=m.tag.offsetHeight;m.tn=tk}L.push({m,x,y,z:tmp.z,w:m.tw,h:m.th})}
  L.sort((a,b)=>a.z-b.z);for(let i=1;i<L.length;i++)for(let r=0;r<4;r++){let hit=false;for(let j=0;j<i;j++){const a=L[i],b=L[j],ox=(a.w+b.w)/2-Math.abs(a.x-b.x),oy=a.y>b.y?b.y-(a.y-a.h):a.y-(b.y-b.h);if(ox>2&&oy>1&&a.y-a.h<b.y&&b.y-b.h<a.y){a.y=b.y-b.h-1;hit=true}}if(!hit)break}
  const s=P.size||fly?.55:.35;L.forEach((l,i)=>{const m=l.m;if(m.tx===null){m.tx=l.x;m.ty=l.y;m.oy=l.y}m.tx=l.x;const dy=l.y-m.ty;m.ty=Math.abs(dy)>60?l.y:m.ty+dy*s;m.tag.style.transform=`translate3d(${m.tx.toFixed(1)}px,${m.ty.toFixed(1)}px,0) translate(-50%,-100%)`;m.tag.style.zIndex=String(m.hvT?99:L.length-i)})}
document.addEventListener('visibilitychange',()=>{reset();wake()});
/* hệ điều hành ngắt 3D (hay gặp khi app chạy nền lâu): ẩn cảnh, chờ trả lại rồi vẽ tiếp */
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;fail('Cảnh 3D bị ngắt. Bác chọn nhân viên trong danh sách bên dưới, hoặc mở lại cảnh.')});
cv.addEventListener('webglcontextrestored',()=>{lost=false;say('');box.hidden=false;BODY.classList.add('iso-3d');size();R.shadowMap.needsUpdate=true;last=performance.now();wake()});

/* đổi 2D, 3D ngay trên cảnh đang mở: cùng mô hình, chỉ đổi máy quay (2D chiếu song song, khoá góc) và cách tô */
function setDim(n,quiet){const f=n==='2d';box.dataset.dim=f?'2d':'3d';cv.setAttribute('aria-label',f?'Văn phòng 2D. Kéo để di chuyển, chụm hoặc lăn chuột để phóng to, phím mũi tên để di chuyển, phím cộng trừ để zoom.':DIM3);if(f===flat)return;flat=f;cam=f?cam2:cam3;setSpin(false);dpr=dprMax();slow=16;PP.flat(f,cam);R.setPixelRatio(dpr);R.setSize(W,H,false);if(!f)PP.level(3);
  const S=new Set();scene.traverse(o=>{for(const m of [].concat(o.material||[]))S.add(m)});for(const m of S)if(m.isMeshStandardMaterial||m.isMeshLambertMaterial){m.defines=m.defines||{};if(f)m.defines.TOON2D='';else delete m.defines.TOON2D;m.needsUpdate=true}
  if(!f&&SB.s!==30)shBox(30,0,0);light3(tod);if(!f)orLight();if(!quiet){size();goView(view||lastRoom,true)}warm=0}
const DIM3=cv.getAttribute('aria-label');setDim(dimGet(),true);
light3(autoTod());sbSync();orSync();setInterval(orSync,4000);size();
{const v=LS.get('iso3dV');lastRoom=HOME[v]?v:'all'}
const g0=fit('all');Object.assign(cur,flat?{...g0,d:g0.d*1.18}:{...g0,az:g0.az+1.5,po:.8,d:g0.d*1.18});Object.assign(to,cur);frame(0);goView(lastRoom,false,1900);
window.__iso3d={PP,setDim,get cam(){return cam},scene,cur,to,frame,light3,goView,size,R,start,close,MAN,stop(){cancelAnimationFrame(raf);raf=1},K};
return {setDim,resume(){orSync();size();last=performance.now();if(!fly&&view)goView(view,true);wake()}};
}

{const go=()=>open3d();if(BODY.classList.contains('iso-on'))go();else{const mo=new MutationObserver(()=>{if(BODY.classList.contains('iso-on')){mo.disconnect();go()}});mo.observe(BODY,{attributes:true,attributeFilter:['class']})}}
})();
