/* MySerectary: sân bóng đá trong khuôn viên (sảnh 2.5D). Bấm sân mở tab Thể thao, nơi hiện ô Lịch thi đấu
   (cùng ô với Thư ký Vy). Chạy sau app.js, trước office.js. Sân bóng không có trong Danh sách nhân viên. */
(function(){
'use strict';
const BALL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5l4 2.9-1.5 4.7h-5L8 10.4z"/><path d="M12 3v4.5M16 10.4l4.3-1.6M14.5 15.1l2.6 3.8M9.5 15.1l-2.6 3.8M8 10.4L3.7 8.8"/></svg>';
window.__sportIcon=BALL;

/* ===================== sân bóng 2.5D (vẽ bằng SVG, cùng góc nhìn với ảnh hai phòng) ===================== */
window.__sportScene=function(){
  let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646},rr=(a,b)=>a+(b-a)*rnd(),pk=a=>a[Math.floor(rnd()*a.length)];
  const S=74,C=.866*S,H=.5*S,OX=597,OY=300,f=n=>(+n).toFixed(1);
  const P=(u,v,z)=>[OX+(u-v)*C,OY+(u+v)*H-(z||0)*S],pt=a=>a.map(p=>f(p[0])+','+f(p[1])).join(' ');
  const GR=`matrix(${f(C)},${f(H)},${f(-C)},${f(H)},${OX},${OY})`;                      // mặt đất (u,v)
  const WU=v0=>`matrix(${f(C)},${f(H)},0,${-S},${f(OX-C*v0)},${f(OY+H*v0)})`;           // mặt đứng v=v0, toạ độ (u,z)
  const WV=u0=>`matrix(${f(-C)},${f(H)},0,${-S},${f(OX+C*u0)},${f(OY+H*u0)})`;          // mặt đứng u=u0, toạ độ (v,z)
  const poly=(a,fill,x)=>`<polygon points="${pt(a)}" fill="${fill}"${x||''}/>`;
  const box=(u,v,z,du,dv,h,c)=>poly([P(u,v,z+h),P(u+du,v,z+h),P(u+du,v+dv,z+h),P(u,v+dv,z+h)],c[0])+poly([P(u,v+dv,z),P(u+du,v+dv,z),P(u+du,v+dv,z+h),P(u,v+dv,z+h)],c[1])+poly([P(u+du,v,z),P(u+du,v+dv,z),P(u+du,v+dv,z+h),P(u+du,v,z+h)],c[2]);
  const tube=(a,b,w,c,c2)=>{const A=P(...a),B=P(...b);return `<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="${c2||'#b9c4d0'}" stroke-width="${w+2.5}" stroke-linecap="round"/><line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`};
  const shadow=(u,v,rx,ry,o)=>`<ellipse cx="${u}" cy="${v}" rx="${rx}" ry="${ry}" fill="#1d3a14" opacity="${o||.22}"/>`;
  const bush=(u,v,r)=>{const [x,y]=P(u,v,r*.55);let s=`<ellipse cx="${f(x)}" cy="${f(y+r*S*.5)}" rx="${f(r*S*1.05)}" ry="${f(r*S*.5)}" fill="#2a5a1c" opacity=".25"/>`;
    for(let i=0;i<7;i++){const a=i/7*6.283+rr(-.3,.3),q=r*S*(i?.48:0);s+=`<circle cx="${f(x+Math.cos(a)*q)}" cy="${f(y+Math.sin(a)*q*.62-(i?0:r*S*.18))}" r="${f(r*S*rr(.5,.62))}" fill="url(#spLeaf)" stroke="#2f7236" stroke-width="1.6"/>`}
    for(let i=0;i<9;i++){const a=rr(0,6.283),q=rr(0,r*S*.8);const cx=x+Math.cos(a)*q,cy=y+Math.sin(a)*q*.6-r*S*.2;s+=`<path d="M${f(cx)} ${f(cy)}m-4 0a4 3 0 1 0 8 0a4 3 0 1 0 -8 0" fill="#c7ec8f" opacity=".85"/>`}
    return s};
  const tree=(u,v,s,yel)=>{const [x,y]=P(u,v,0),h=2.2*s*S;let o=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(1.2*s*S)}" ry="${f(.6*s*S)}" fill="#1d3a14" opacity=".2"/><path d="M${f(x-9*s)} ${f(y)} q${f(5*s)} ${f(-h*.4)} ${f(3*s)} ${f(-h*.75)} l${f(12*s)} 0 q${f(-2*s)} ${f(h*.35)} ${f(3*s)} ${f(h*.75)}z" fill="#8a5a3a" stroke="#5d3a2a" stroke-width="2"/>`;
    for(const [dx,dy,r] of [[-.75,-.15,.62],[.75,-.12,.62],[0,.2,.7],[-.4,-.7,.62],[.45,-.68,.6],[0,-1.05,.58]]){o+=`<circle cx="${f(x+dx*s*S)}" cy="${f(y-h+dy*s*S)}" r="${f(r*s*S)}" fill="url(#${yel?'spLeafY':'spLeaf'})" stroke="#2f6a2c" stroke-width="2"/>`}
    if(yel)for(let i=0;i<22;i++){const a=rr(0,6.283),q=rr(0,1.2*s*S);o+=`<circle cx="${f(x+Math.cos(a)*q)}" cy="${f(y-h-.3*s*S+Math.sin(a)*q*.75)}" r="${f(rr(4,7))}" fill="${pk(['#ffd23f','#ffe36b','#f9c51e'])}" stroke="#d99a12" stroke-width="1"/>`}
    return o};
  const fence=(edge,a0,a1,at,h)=>{const T=edge==='u'?WU(at):WV(at),n=Math.max(1,Math.round((a1-a0)/1.05)),L=(a1-a0)/n,IR='#5f7d63',ID='#46604a';
    let s=`<g transform="${T}">`;for(const y of [.1,h-.12])s+=`<rect x="${a0}" y="${y}" width="${a1-a0}" height=".05" fill="${IR}"/>`;
    for(let i=0;i<n;i++){const m=a0+L*(i+.5);s+=`<ellipse cx="${f2(m)}" cy="${f2(h*.5)}" rx=".26" ry=".2" fill="none" stroke="${ID}" stroke-width=".035"/>`;for(const d of [-.27,.27])s+=`<rect x="${f2(m+d-.012)}" y=".14" width=".024" height="${f2(h-.26)}" fill="${ID}"/>`}
    for(let i=0;i<=n;i++){const m=a0+L*i;s+=`<rect x="${f2(m-.05)}" y="0" width=".1" height="${h}" fill="${IR}"/><circle cx="${f2(m)}" cy="${h+.04}" r=".07" fill="${IR}"/>`}
    return s+'</g>'};
  const f2=n=>(+n).toFixed(3);
  const goal=(gx,bx2,FZ)=>{const W='#fbfdff',gw=1,gh=1.2;let s=poly([P(gx,FZ-gw,gh),P(gx,FZ+gw,gh),P(bx2,FZ+gw,0),P(bx2,FZ-gw,0)],'url(#spNet)',' opacity=".75"');
    for(const z of [-gw,gw])s+=poly([P(gx,FZ+z,0),P(gx,FZ+z,gh),P(bx2,FZ+z,0)],'url(#spNet)',' opacity=".75"');
    for(const z of [-gw,gw])s+=tube([bx2,FZ+z,0],[gx,FZ+z,gh],5,W)+tube([gx,FZ+z,0],[bx2,FZ+z,0],4,W);
    s+=tube([bx2,FZ-gw,0],[bx2,FZ+gw,0],4,W);for(const z of [-gw,gw])s+=tube([gx,FZ+z,0],[gx,FZ+z,gh],6,W);s+=tube([gx,FZ-gw,gh],[gx,FZ+gw,gh],6,W);return s};
  /* bố cục giống bản 3D: hàng rào u 0..10.6, v 0..6.6; sân giữa; cổng ở cạnh trước */
  const HX=5.3,HZ=3.3,X=HX,Z=HZ,LX=3.8,LZ=2.1;
  let o=`<defs><radialGradient id="spLeaf" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b6e872"/><stop offset=".55" stop-color="#5cb83a"/><stop offset="1" stop-color="#3b8a2a"/></radialGradient>
   <radialGradient id="spLeafY" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#d8ef7a"/><stop offset=".55" stop-color="#6cbb3a"/><stop offset="1" stop-color="#3b8a2a"/></radialGradient>
   <pattern id="spNet" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 0L9 0M0 0L0 9" stroke="#ffffff" stroke-width="1.6"/></pattern>
   <radialGradient id="spBall" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d3dae3"/></radialGradient></defs>`;
  // cỏ nền
  o+=`<rect x="0" y="0" width="1450" height="1150" fill="#93cf5a"/>`;
  for(let i=0;i<70;i++)o+=`<circle cx="${f(rr(0,1450))}" cy="${f(rr(0,1150))}" r="${f(rr(40,130))}" fill="${pk(['#b3e070','#7fc048','#a3d965','#86c64f'])}" opacity="${rr(.18,.4).toFixed(2)}"/>`;
  for(let i=0;i<500;i++){const x=rr(0,1450),y=rr(0,1150);o+=`<path d="M${f(x)} ${f(y)}l${f(rr(-3,3))} ${f(-rr(6,11))}" stroke="${pk(['#78b843','#bfea82'])}" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>`}
  // mặt đất: bãi xe, vỉa hè lát đá, lối vào, nền gạch, sân
  o+=`<g transform="${GR}">`;
  o+=`<rect x="-9" y="-9" width="7.6" height="13" rx=".7" fill="#8b93a0" stroke="#eceae2" stroke-width=".16"/>`;for(const v of [-2.6,.4,3.4-0])o+=`<line x1="-6.2" y1="${v}" x2="-2.2" y2="${v}" stroke="#f7f9fb" stroke-width=".09"/>`;
  o+=`<rect x="-12" y="7.05" width="32" height="2.6" fill="#d8c6a3" stroke="#eceae2" stroke-width=".16"/>`;
  for(let i=0;i<200;i++){const u=rr(-10,19),v=rr(7.2,9.5);o+=`<rect x="${f2(u)}" y="${f2(v)}" width="${f2(rr(.35,.6))}" height="${f2(rr(.3,.45))}" rx=".12" fill="${pk(['#e6d6b7','#dac7a3','#efe2c8','#d2bd98','#e1cfae'])}"/>`}
  o+=`<rect x="4.6" y="6.55" width="1.4" height=".55" fill="#c0735a"/>`;
  o+=`<rect x="-.05" y="-.05" width="10.7" height="6.7" fill="#7d4334"/><rect x="0" y="0" width="10.6" height="6.6" fill="#9c5442"/>`;
  for(let j=0;j<26;j++)for(let i=-1;i<22;i++){const u=i*.5+(j&1?.25:0);if(u<-.4||u>10.6)continue;const u0=Math.max(0,u+.02),u1=Math.min(10.6,u+.48);if(u1<=u0)continue;o+=`<rect x="${f2(u0)}" y="${f2(j*.254+.02)}" width="${f2(u1-u0)}" height=".21" fill="${pk(['#c0735a','#b0654f','#c9826a','#b86c55','#a95f4b','#c47a61'])}"/>`}
  o+=`<rect x="${X-LX-.2}" y="${Z-LZ-.2}" width="${2*LX+.4}" height="${2*LZ+.4}" rx=".08" fill="#e9e3d7" stroke="#c9c0b0" stroke-width=".03"/>`;
  o+=`<rect x="${X-LX}" y="${Z-LZ}" width="${2*LX}" height="${2*LZ}" fill="#55ad43"/>`;
  for(let i=0;i<10;i+=2)o+=`<rect x="${f2(X-LX+i*LX*2/10)}" y="${Z-LZ}" width="${f2(LX*2/10)}" height="${2*LZ}" fill="#62bb4f"/>`;   // cỏ xanh, sọc cắt cỏ
  for(let i=0;i<90;i++)o+=`<circle cx="${f2(rr(X-LX+.3,X+LX-.3))}" cy="${f2(rr(Z-LZ+.3,Z+LZ-.3))}" r="${f2(rr(.15,.45))}" fill="${pk(['#8fd46a','#3f8f33','#a6e07a'])}" opacity=".2"/>`;
  {const ix=LX-.16,iz=LZ-.16,L=`stroke="#fbf8f2" stroke-width=".075" fill="none" stroke-linejoin="round"`;
   o+=`<rect x="${f2(X-ix)}" y="${f2(Z-iz)}" width="${f2(2*ix)}" height="${f2(2*iz)}" ${L}/><line x1="${X}" y1="${f2(Z-iz)}" x2="${X}" y2="${f2(Z+iz)}" ${L}/><circle cx="${X}" cy="${Z}" r=".85" ${L}/><circle cx="${X}" cy="${Z}" r=".09" fill="#fbf8f2"/>`;
   for(const s of [-1,1]){const ex=X+s*ix,b0=X+s*(ix-1.25);o+=`<polyline points="${f2(ex)},${f2(Z-1.55)} ${f2(b0)},${f2(Z-1.55)} ${f2(b0)},${f2(Z-1.05)} ${f2(b0)},${f2(Z+1.05)} ${f2(b0)},${f2(Z+1.55)} ${f2(ex)},${f2(Z+1.55)}" ${L}/><circle cx="${f2(X+s*(ix-1.75))}" cy="${Z}" r=".08" fill="#fbf8f2"/>`}}
  // bóng đổ mềm của đồ đạc
  o+=shadow(X-1.3,.7,1.3,.55,.18)+shadow(X+2.6,.6,.85,.32,.16)+shadow(X-2.6,6.05,.85,.32,.16)+shadow(X+.55+.1,Z+.35+.05,.17,.12,.3);
  o+='</g>';
  // bảng tỉ số sau ghế cầu thủ (chữ được cập nhật từ Lịch thi đấu), khán đài nhỏ có cờ
  {const u=X-1.3,v=-.55,t=(x,y,s,c,w,txt,cls)=>`<text${cls?` class="${cls}"`:''} transform="translate(${f2(x)} ${f2(y)}) scale(1 -1)" text-anchor="middle" font-size="${s}" font-weight="${w||800}" font-family="'Baloo 2',sans-serif" fill="${c}">${txt}</text>`;
   o+=tube([u-.9,v,0],[u-.9,v,2.05],8,'#5a6372','#343b47')+tube([u+.9,v,0],[u+.9,v,2.05],8,'#5a6372','#343b47');
   o+=box(u-1.22,v-.11,1.98,2.44,.22,1.34,['#3a4252','#2b3240','#1c212b'])+box(u-1.22,v-.14,3.3,2.44,.28,.09,['#f0625a','#e0483f','#b3352e']);
   o+=`<g class="spSb" transform="${WU(v+.111)}"><rect x="${f2(u-1.13)}" y="2.08" width="2.26" height="1.13" fill="#0d1422"/><rect x="${f2(u-.012)}" y="2.13" width=".024" height=".86" fill="#2c3a55"/>`
    +t(u,3.06,.15,'#ffd23f',800,'BẢNG TỈ SỐ')+t(u-.565,2.86,.1,'#8fd0ff',700,'KẾT QUẢ')+t(u+.565,2.86,.1,'#8fd0ff',700,'TRẬN KẾ')
    +t(u-.565,2.62,.15,'#ffffff',800,'','sbA')+t(u-.565,2.33,.24,'#ffb02e',800,'','sbB')+t(u-.565,2.15,.09,'#b9c6dc',600,'','sbC')
    +t(u+.565,2.62,.15,'#ffffff',800,'','sbD')+t(u+.565,2.36,.19,'#ffb02e',800,'','sbE')+t(u+.565,2.15,.09,'#b9c6dc',600,'','sbF')+`</g>`}
  {const L=3.6,u0=X+2.35-L/2,CON=['#ece8de','#d4d0c6','#bdb7aa'],SC=[['#f0625a','#e0483f','#b3352e'],['#5aa5f0','#2f7de0','#2466b8'],['#ffe26b','#f4c534','#d9a521']];
   o+=tube([u0,-2.0,0],[u0,-2.0,2.18],6,'#d4d9df','#9aa3ad')+tube([u0+L,-2.0,0],[u0+L,-2.0,2.18],6,'#d4d9df','#9aa3ad');
   o+=box(u0-.05,-2.07,0,L+.1,.12,1.05,['#5aa5f0','#3f86d6','#2a66b0']);
   [['#e0483f','#ffffff'],['#2f7de0','#ffd23f'],['#2fa36b','#ffffff'],['#f39a2b','#1d3b66']].forEach(([a,b],i)=>{const u=u0+.45+i*.9;o+=tube([u,-2.08,2.0],[u,-2.08,3.15],3,'#d4d9df','#aab2bc');o+=`<g transform="${WU(-2.08)}"><rect x="${f2(u+.02)}" y="2.76" width=".56" height=".34" fill="${a}"/>${i%2?`<rect x="${f2(u+.02)}" y="2.76" width=".56" height=".17" fill="${b}"/>`:`<path d="M${f2(u+.02)} 2.76 l.26 .17 -.26 .17z" fill="${b}"/>`}</g>`});
   for(let i=2;i>=0;i--){const v=-.78-i*.46+.0,h=.3*(i+1);o+=box(u0,v-.0,0,L,.46,h,CON);
    for(let j=0;j<7;j++){const u=u0+.3+j*(L-.6)/6-.18,c=SC[(i+j)%3];o+=box(u,v+.08,h+.05,.36,.06,.3,c)+box(u,v+.12,h,.36,.3,.09,c)}}
   o+=tube([u0,-.36,0],[u0,-.36,1.8],6,'#d4d9df','#9aa3ad')+tube([u0+L,-.36,0],[u0+L,-.36,1.8],6,'#d4d9df','#9aa3ad');
   o+=poly([P(u0-.18,-2.12,2.2),P(u0+L+.18,-2.12,2.2),P(u0+L+.18,-.22,1.78),P(u0-.18,-.22,1.78)],'#4f9bf0',' stroke="#2f74cf" stroke-width="2"')+poly([P(u0+L+.18,-2.12,2.2),P(u0+L+.18,-.22,1.78),P(u0+L+.18,-.22,1.7),P(u0+L+.18,-2.12,2.12)],'#2f74cf')}
  // hàng rào phía sau
  o+=fence('u',0,10.6,0,.95)+fence('v',0,6.6,0,.85);
  // cây hoa vàng ở góc, bụi cây sau, ghế cầu thủ, giỏ bóng, ghế đá, đèn
  o+=tree(-.95,.35,1.05,1);
  for(const [u,v,r] of [[.55,.55,.5],[.55,1.55,.45],[X+4.1,.52,.46],[X-3.6,.52,.42],[10.05,.55,.5],[10.05,1.5,.45]])o+=bush(u,v,r);
  {const u=X-1.3,v=.62,YF='#f4c534',YD='#d9a521';
   o+=tube([u-1.05,v-.3,0],[u-1.05,v-.3,1.9],7,YF,YD)+tube([u+1.05,v-.3,0],[u+1.05,v-.3,1.9],7,YF,YD);
   o+=`<g transform="${WU(v-.32)}"><rect x="${u-1}" y=".62" width="2" height="1" fill="#fdf6df" stroke="#e7dcc0" stroke-width=".02"/><circle cx="${u-.75}" cy="1.35" r=".24" fill="#4fb3ff"/><circle cx="${u-.05}" cy="1.12" r=".22" fill="#ffd23f"/><circle cx="${u+.55}" cy="1.42" r=".2" fill="#6bd07a"/><circle cx="${u-.4}" cy=".92" r=".16" fill="#ff7a6b"/><text transform="translate(${u-.9} .7) scale(1 -1)" font-size=".2" font-weight="800" font-family="'Baloo 2',sans-serif" fill="#1d3b66">ĐỘI NHÀ</text></g>`;
   o+=box(u-1,v-.24,.44,2,.42,.1,['#ef5a4f','#c83a31','#b3352e'])+box(u-1,v-.32,.5,2,.08,.38,['#ef5a4f','#d9443a','#b3352e']);
   for(const d of [-.8,0,.8])o+=box(u+d-.04,v-.2,0,.08,.3,.44,['#dfe4ea','#c9cfd6','#b4bbc4']);
   o+=tube([u-1.05,v+.28,0],[u-1.05,v+.28,1.62],7,YF,YD)+tube([u+1.05,v+.28,0],[u+1.05,v+.28,1.62],7,YF,YD);
   o+=poly([P(u-1.2,v-.52,2.02),P(u+1.2,v-.52,2.02),P(u+1.2,v+.52,1.72),P(u-1.2,v+.52,1.72)],'#4f9bf0',' stroke="#2f74cf" stroke-width="2"')+poly([P(u-1.2,v+.52,1.72),P(u+1.2,v+.52,1.72),P(u+1.2,v+.52,1.6),P(u-1.2,v+.52,1.6)],YF)+poly([P(u+1.2,v-.52,2.02),P(u+1.2,v+.52,1.72),P(u+1.2,v+.52,1.6),P(u+1.2,v-.52,1.9)],YD)}
  {const u=X+.6,v=.55;o+=box(u-.31,v-.23,0,.62,.46,.46,['#ffe26b','#ffc21f','#e0a91c'])+box(u-.33,v-.25,.44,.66,.5,.06,['#5aa5f0','#3f86d6','#2f74cf']);
   for(const [a,b] of [[-.13,-.08],[.14,.05],[0,.12]]){const [x,y]=P(u+a,v+b,.6);o+=`<circle cx="${f(x)}" cy="${f(y)}" r="10" fill="url(#spBall)" stroke="#8a96a6" stroke-width="1"/><circle cx="${f(x+1)}" cy="${f(y-1)}" r="3.6" fill="#262a33"/>`}}
  o+=box(X+2.6-.75,.55-.25,.33,1.5,.5,.14,['#ece8de','#d4d0c6','#bdb7aa']);for(const s of [-1,1])o+=box(X+2.6+s*.52-.13,.55-.18,0,.26,.36,.34,['#d4d0c6','#bdb7aa','#a9a499']);
  {const [x,y]=P(10.25,.35,0),[x2,y2]=P(10.25,.35,3.0);o+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="14" ry="7" fill="#3f4753"/><rect x="${f(x-3.5)}" y="${f(y2)}" width="7" height="${f(y-y2)}" fill="#4a5360"/><path d="M${f(x2-11)} ${f(y2)} l4 -26 h14 l4 26z" fill="#fff3cf" stroke="#3f4753" stroke-width="3"/><path d="M${f(x2-13)} ${f(y2-26)} l13 -10 l13 10z" fill="#3f4753"/>`}
  // khung thành, bóng
  o+=goal(X-LX+.16,X-LX-.64,Z);
  {const [x,y]=P(X+.55,Z+.35,.15),r=11;o+=`<g class="lift"><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#spBall)" stroke="#6d7887" stroke-width="1.2"/><path d="M${f(x)} ${f(y-4)}l3.8 2.8-1.5 4.4h-4.6l-1.5-4.4z" fill="#262a33"/><path d="M${f(x-9)} ${f(y-5)}l3 1-.5 4-3 1M${f(x+9)} ${f(y-5)}l-3 1 .5 4 3 1M${f(x-3)} ${f(y+10)}l1.5-3h3l1.5 3" fill="#262a33"/></g>`}
  o+=goal(X+LX-.16,X+LX+.64,Z);
  // bụi cây hai bên trước, ghế đá trước, hàng rào trước, cổng có bảng tên
  for(const [u,v,r] of [[.55,6.05,.5],[.55,5.1,.45],[X-3.6,6.1,.42],[10.05,6.05,.5],[10.05,5.1,.45],[X+3.4,6.1,.44],[X+4.4,6.12,.4]])o+=bush(u,v,r);
  o+=box(X-2.6-.75,6.08-.25,.33,1.5,.5,.14,['#ece8de','#d4d0c6','#bdb7aa']);for(const s of [-1,1])o+=box(X-2.6+s*.52-.13,6.08-.18,0,.26,.36,.34,['#d4d0c6','#bdb7aa','#a9a499']);
  o+=fence('v',0,6.6,10.6,.85)+fence('u',0,X-.75,6.6,.85)+fence('u',X+.75,10.6,6.6,.85);
  {const g0=X-.75,g1=X+.75,v=6.6;for(const u of [g0,g1]){o+=box(u-.065,v-.065,0,.13,.13,2.05,['#5aa5f0','#3a86d8','#2a66b0']);const [x,y]=P(u,v,2.13);o+=`<circle cx="${f(x)}" cy="${f(y)}" r="7" fill="#ffd23f" stroke="#d9a521" stroke-width="1.5"/>`}
   o+=box(X-.95,v-.05,1.62,1.9,.1,.46,['#5aa5f0','#2f7de0','#2466b8']);
   o+=`<g transform="${WU(v+.05)}"><rect x="${X-.89}" y="1.66" width="1.78" height=".38" rx=".06" fill="#ffffff"/><text transform="translate(${X} 1.76) scale(1 -1)" text-anchor="middle" font-size=".27" font-weight="800" font-family="'Baloo 2',sans-serif" fill="#1d3b66" textLength="1.5" lengthAdjust="spacingAndGlyphs">SÂN BÓNG ĐÁ</text></g>`}
  // bồn hoa sát vỉa hè, máy bán nước, cây phía trước bên phải
  const planter=(u0,len,cs)=>{let s=box(u0,6.66,0,len,.36,.3,['#6b4a2e','#b0703f','#8f5a30']);const n=Math.round(len/.3);for(let i=0;i<n;i++){const [x,y]=P(u0+.15+i*(len-.3)/(n-1||1),6.84,.38);s+=`<circle cx="${f(x)}" cy="${f(y+3)}" r="9" fill="url(#spLeaf)" stroke="#2f7236" stroke-width="1.2"/><circle cx="${f(x+rr(-3,3))}" cy="${f(y-2)}" r="4.6" fill="${cs[i%cs.length]}" stroke="#ffffff" stroke-width="1.4"/>`}return s};
  o+=planter(.4,3.2,['#f58aa6','#ffffff','#ffcf3a'])+planter(7.1,3.1,['#ffcf3a','#f26d6d','#ffffff']);
  {const u=11.2,v=4.1;o+=box(u,v,0,.7,.6,1.6,['#eef4fb','#cfe0f2','#b9d0ea']);o+=`<g transform="${WU(v+.6)}"><rect x="${u+.08}" y=".72" width=".54" height=".74" rx=".03" fill="#7fb8e8"/>${[0,1,2].map(r=>[0,1,2].map(c=>`<rect x="${f2(u+.12+c*.17)}" y="${f2(.78+r*.22)}" width=".12" height=".16" rx=".02" fill="${['#f26d6d','#ffd23f','#6bd07a','#4fb3ff'][(r*3+c)%4]}"/>`).join('')).join('')}<rect x="${u+.08}" y=".2" width=".54" height=".22" rx=".03" fill="#3f6a9c"/></g>`}
  o+=bush(12.2,2.4,.6)+bush(12.6,3.6,.5)+tree(12.8,.6,1.0);
  return o;
};
/* toạ độ thẻ tên trên ảnh sân (cùng hệ toạ độ viewBox 0 0 1450 1150) */
window.__sportTagAt=[725,440];

/* Tab Thể thao: app.js đưa ô Lịch thi đấu của Thư ký Vy (#fxPanel) lên đầu tab khi mở, dùng chung dữ liệu.
   Bảng tỉ số, cầu thủ, đèn sân và khán đài của sảnh 3D nằm trong office3d-world.js. */
})();
/* bảng tỉ số 2.5D: lấy kết quả gần nhất và trận kế tiếp từ ô Lịch thi đấu */
(function(){const p2=n=>String(n).padStart(2,'0'),dd=t=>{const d=new Date(t);return p2(d.getDate())+'/'+p2(d.getMonth()+1)},hm=t=>{const d=new Date(t);return p2(d.getHours())+':'+p2(d.getMinutes())};
 let key='';function sync(){let L=[];try{L=typeof FX!=='undefined'&&Array.isArray(FX)?FX:[]}catch(_){}const now=Date.now(),ts=m=>Date.parse(m.t),done=L.filter(m=>Array.isArray(m.sc)&&ts(m)<=now),up=L.filter(m=>!Array.isArray(m.sc)&&ts(m)>now-2*3600e3);
  const a=done.length?done[done.length-1]:null,b=up.length?up[0]:null,v={sbA:a?a.h+' · '+a.a:'Chưa có',sbB:a?a.sc[0]+' - '+a.sc[1]:'',sbC:a?dd(a.t):'',sbD:b?b.h+' · '+b.a:'Chưa có',sbE:b?hm(b.t):'',sbF:b?'Ngày '+dd(b.t):''},k=JSON.stringify(v)+document.querySelectorAll('.spSb').length;if(k===key)return;key=k;
  for(const g of document.querySelectorAll('.spSb'))for(const c in v){const e=g.querySelector('.'+c);if(e)e.textContent=v[c]}}
 setInterval(sync,5000);setTimeout(sync,800)})();


