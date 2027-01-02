/* MySerectary: thế giới 3D của văn phòng (hai phòng, sân bóng đá và khuôn viên).
   Chỉ dựng hình, không biết gì về app. office3d.js gọi window.__i3World(THREE) rồi lo điều khiển. */
(function(){
'use strict';
window.__i3World=function(T){
const model=k=>window.__i3Geo?window.__i3Geo(T,k):null,RAWOK=!!(window.__i3Bake&&window.__i3Bake()),HQ=window.__i3Shade(T),KIND=window.__i3Kind;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646},rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)];
const V3=(x,y,z)=>new T.Vector3(x,y,z),CC={},col=h=>CC[h]||(CC[h]=new T.Color(h));
const mix=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString();
const dark=(c,t)=>mix(c,'#3a2a3f',t),light=(c,t)=>mix(c,'#fff6df',t);

/* ---------- gom hình: mọi vật tĩnh vào một lưới duy nhất để máy yếu vẫn mượt ---------- */
const _q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3(),_m=new T.Matrix4(),_n=new T.Matrix3(),_v=new T.Vector3(),_w=new T.Vector3(),_c=new T.Color();
class Batch{
  constructor(){this.M=[];this.mk=KIND;this.P=[];this.N=[];this.C=[];this.I=[];this.st=[new T.Matrix4()]}
  at(x,y,z,ry,fn,s){const k=s||1,m=new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry||0,0)),V3(k,k,k));
    this.st.push(this.st[this.st.length-1].clone().multiply(m));fn(this);this.st.pop();return this}
  /* c: '#màu' (tự tối dần về đáy) hoặc [trên, dưới]; o: {r:[x,y,z], s:số|[x,y,z], q} */
  add(g,c,x,y,z,o){
    o=o||{};const pos=g.attributes.position,nor=g.attributes.normal,gc=g.attributes.color,base=this.P.length/3,top=this.st[this.st.length-1];
    if(o.q)_q.copy(o.q);else if(o.r)_q.setFromEuler(_e.set(o.r[0],o.r[1],o.r[2]));else _q.identity();
    const s=o.s===undefined?1:o.s;if(typeof s==='number')_s.set(s,s,s);else _s.set(s[0],s[1],s[2]);
    _m.compose(_p.set(x||0,y||0,z||0),_q,_s);
    const gm=g.attributes.mt,mt=o.mt!==undefined?o.mt:c?this.mk(c):3;let lo=1e9,hi=-1e9;const ys=new Float32Array(pos.count);
    for(let i=0;i<pos.count;i++){_v.fromBufferAttribute(pos,i).applyMatrix4(_m);ys[i]=_v.y;if(_v.y<lo)lo=_v.y;if(_v.y>hi)hi=_v.y}
    const c1=c?col(Array.isArray(c)?c[0]:c):null,c0=c?(Array.isArray(c)?col(c[1]):_c.copy(c1).multiplyScalar(o.k===undefined?.8:o.k).clone()):null,W=top.clone().multiply(_m);_n.getNormalMatrix(W);
    for(let i=0;i<pos.count;i++){
      this.M.push(gm?gm.getX(i):mt);_v.fromBufferAttribute(pos,i).applyMatrix4(W);this.P.push(_v.x,_v.y,_v.z);
      _w.fromBufferAttribute(nor,i).applyMatrix3(_n).normalize();this.N.push(_w.x,_w.y,_w.z);
      if(c1){const t=hi-lo<1e-5?1:(ys[i]-lo)/(hi-lo);this.C.push(c0.r+(c1.r-c0.r)*t,c0.g+(c1.g-c0.g)*t,c0.b+(c1.b-c0.b)*t)}
      else this.C.push(gc.getX(i),gc.getY(i),gc.getZ(i))}
    if(g.index)for(let i=0;i<g.index.count;i++)this.I.push(base+g.index.getX(i));else for(let i=0;i<pos.count;i++)this.I.push(base+i);
    return this}
  mesh(mat,cast,recv){const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.P,3));g.setAttribute('mt',new T.Float32BufferAttribute(this.M,1));g.setAttribute('normal',new T.Float32BufferAttribute(this.N,3));g.setAttribute('color',new T.Float32BufferAttribute(this.C,3));
    g.setIndex(this.P.length/3>65535?new T.Uint32BufferAttribute(this.I,1):new T.Uint16BufferAttribute(this.I,1));
    const m=new T.Mesh(g,mat);m.castShadow=!!cast;m.receiveShadow=!!recv;this.P=this.N=this.C=this.I=null;return m}
}
/* ---------- ánh sáng dội nướng sẵn bằng Blender Cycles ----------
   baked(): chia nhỏ mặt lớn rồi gắn thuộc tính gi: x là phần trời bị che, yzw là nắng dội từ vật xung quanh.
   Thứ tự đỉnh phải khớp lúc nướng, nên đổi hình trong file này thì phải nướng lại; lệch số đỉnh thì tự bỏ qua. */
const BK=[];let GND=null;
function tess(g,L){const at=['position','normal','color','mt','uv'].filter(k=>g.attributes[k]),A=at.map(k=>Array.from(g.attributes[k].array)),Z=at.map(k=>g.attributes[k].itemSize),P=A[0];let I=Array.from(g.index.array),go=true;
  for(let pass=0;go&&pass<7;pass++){go=false;const E=new Map(),J=[];
    const mid=(a,b)=>{const dx=P[a*3]-P[b*3],dy=P[a*3+1]-P[b*3+1],dz=P[a*3+2]-P[b*3+2];if(dx*dx+dy*dy+dz*dz<L*L)return -1;const k=a<b?a*4194304+b:b*4194304+a;let m=E.get(k);if(m===undefined){m=P.length/3;E.set(k,m);A.forEach((q,i)=>{for(let j=0;j<Z[i];j++)q.push((q[a*Z[i]+j]+q[b*Z[i]+j])/2)})}return m};
    for(let i=0;i<I.length;i+=3){let a=I[i],b=I[i+1],c=I[i+2],x=mid(a,b),y=mid(b,c),z=mid(c,a);const n=(x>=0)+(y>=0)+(z>=0);if(!n){J.push(a,b,c);continue}go=true;
      if(n===3){J.push(a,x,z,x,b,y,z,y,c,x,y,z);continue}
      while(n===1?x<0:z>=0){[a,b,c]=[b,c,a];[x,y,z]=[y,z,x]}
      if(n===1)J.push(a,x,c,x,b,c);else J.push(x,b,y,a,x,y,a,y,c)}
    I=J}
  const o=new T.BufferGeometry();at.forEach((k,i)=>o.setAttribute(k,new T.Float32BufferAttribute(A[i],Z[i])));o.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1));return o}
function baked(m,name,L){if(!RAWOK)return m;m.geometry=tess(m.geometry,L||.9137);BK.push([name,m]);const n=m.geometry.attributes.position.count,d=window.__i3Bake(name,n);if(d){const g=m.geometry,H=d.hid,p=g.attributes.position.array,I=g.index.array,E=(a,b)=>Math.hypot(p[a*3]-p[b*3],p[a*3+1]-p[b*3+1],p[a*3+2]-p[b*3+2])<.45;let k=0;g.setAttribute('gi',new T.BufferAttribute(d,4,true));
    for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2];if(H[a]&&H[b]&&H[c]&&E(a,b)&&E(b,c)&&E(c,a))continue;I[k++]=a;I[k++]=b;I[k++]=c}   // mặt nhỏ bị vùi hẳn trong vật khác thì khỏi vẽ
    if(!window.__i3Dump)g.setIndex(new T.BufferAttribute(I.slice(0,k),1))}return m}

/* ---------- khối cơ bản (có nhớ đệm) ---------- */
const GC={},memo=(k,f)=>GC[k]||(GC[k]=f());
const cube=memo('cube',()=>new T.BoxGeometry(1,1,1));
function rbox(w,h,d,r){return memo('b'+[w,h,d,r].map(x=>x.toFixed(3)),()=>{
  const g=new T.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,n=g.attributes.normal;r=Math.min(r,w/2,h/2,d/2)*.999;
  const H=[w/2,h/2,d/2];
  for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],inn=[0,0,0],dir=[0,0,0];
    for(let j=0;j<3;j++){const e=Math.abs(a[j])>H[j]-1e-5,sg=a[j]<0?-1:1;inn[j]=sg*(H[j]-r);dir[j]=e?sg:0}
    const l=Math.hypot(dir[0],dir[1],dir[2])||1;p.setXYZ(i,inn[0]+dir[0]/l*r,inn[1]+dir[1]/l*r,inn[2]+dir[2]/l*r);n.setXYZ(i,dir[0]/l,dir[1]/l,dir[2]/l)}
  return g})}
const sph=(a,b)=>memo('s'+(a||12)+(b||9),()=>new T.SphereGeometry(1,a||12,b||9));
const cyl=(rt,rb,h,n,open)=>memo('c'+[rt,rb,h].map(x=>x.toFixed(3))+(n||12)+!!open,()=>new T.CylinderGeometry(rt,rb,h,n||12,1,!!open));
const cap=(r,l,n)=>memo('k'+r.toFixed(3)+l.toFixed(3)+(n||9),()=>new T.CapsuleGeometry(r,l,4,n||9));
const tor=(R,r,a,n,m)=>memo('t'+[R,r,a||6.2832].map(x=>x.toFixed(3))+(n||6)+(m||16),()=>new T.TorusGeometry(R,r,n||6,m||16,a||6.2832));
const lathe=(pts,n)=>memo('l'+JSON.stringify(pts)+(n||16),()=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n||16));
const UP=V3(0,1,0);
function limb(b,a,c,r,co,r2){const A=V3(a[0],a[1],a[2]),D=V3(c[0],c[1],c[2]).sub(A),L=D.length(),q=new T.Quaternion().setFromUnitVectors(UP,D.clone().normalize()),M=A.addScaledVector(D,.5);
  if(r<.036&&r2===undefined)r2=r;if(r2===undefined)b.add(cap(r,L),co,M.x,M.y,M.z,{q});else b.add(cyl(r2,r,L,r<.02?5:r<.036?7:10),co,M.x,M.y,M.z,{q})}
const bx=(b,w,h,d,c,x,y,z,o)=>b.add(rbox(w,h,d,(o&&o.b)||Math.min(.06,w*.3,h*.3,d*.3)),c,x,y+h/2,z,o);   // y = đáy
const raw=(b,w,h,d,c,x,y,z,o)=>b.add(cube,c,x,y+h/2,z,Object.assign({s:[w,h,d],k:.92},o||{}));
const ball=(b,r,c,x,y,z,o)=>b.add(sph(o&&o.n,o&&o.m),c,x,y,z,Object.assign({s:r},o||{}));

/* ---------- vật liệu ---------- */
const U={t:{value:0},tint:{value:new T.Color(1,1,1)},rim:{value:new T.Color('#fff3d6')},rimA:{value:.045}};
function soft(m,rim){m.onBeforeCompile=s=>{s.uniforms.rimC=U.rim;s.uniforms.rimA=U.rimA;
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 rimC;uniform float rimA;').replace('#include <opaque_fragment>',`
  {float rf=pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),2.6);outgoingLight+=rf*rimA*${rim||'1.'}*rimC*(diffuseColor.rgb*1.1+.03);}
  #include <opaque_fragment>`)};return m}
const MAT={
  solid:soft(new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0})),
  skin:soft(new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:0}),'1.5'),
  glow:new T.MeshBasicMaterial({vertexColors:true}),
  leaf:soft(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.52}),'.7'),
  lamp:new T.MeshBasicMaterial({color:'#fff0c0'})
};
/* gió thổi lá và bóng mây trôi: tính ngay trong shader nên không tốn thêm lượt vẽ nào */
U.cloud={value:.2};U.wind={value:1};
function live(m,key,wind){const old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(old)old.call(m,s,r);s.uniforms.uT=U.t;s.uniforms.uCloud=U.cloud;s.uniforms.uWind=U.wind;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uWind;varying vec2 vGr;')
   .replace('#include <begin_vertex>','#include <begin_vertex>'+(wind?'\n#ifdef USE_INSTANCING\n{vec3 o=instanceMatrix[3].xyz;float a=uWind*position.y*(.05+.05*clamp(o.y,0.,3.));float g=.6+.4*sin(uT*.5-o.x*.16-o.z*.1);transformed.x+=a*g*sin(uT*2.1+o.x*.7+o.z*.5+o.y);transformed.z+=a*g*cos(uT*1.7+o.x*.4-o.z*.8);}\n#endif':''))
   .replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvGr=(modelMatrix*q).xz;}');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uT,uCloud;varying vec2 vGr;')
   .replace('#include <opaque_fragment>','{vec2 p=vGr*.13+vec2(uT*.055,uT*.022);float n=sin(p.x*1.3+1.7*sin(p.y*.9))+sin(p.y*1.7+1.3*sin(p.x*.7+2.))+.45*sin(p.x*3.1-p.y*2.3);outgoingLight*=1.-uCloud*smoothstep(.35,1.25,n);}\n#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'live-'+key;return m}
live(MAT.solid,'solid');live(MAT.leaf,'leaf',1);HQ.PBR(MAT.solid,'solid');HQ.GI(MAT.solid,'solid');HQ.PBR(MAT.skin,'skin');
/* lá cho nắng xuyên qua */
{const o=MAT.leaf.onBeforeCompile;MAT.leaf.onBeforeCompile=(s,r)=>{o(s,r);s.fragmentShader=s.fragmentShader.replace('{vec2 p=vGr','#if NUM_DIR_LIGHTS>0\n{float b=saturate(dot(normalize(vViewPosition),-directionalLights[0].direction)*.5+.62);outgoingLight+=diffuseColor.rgb*diffuseColor.rgb*vec3(1.,1.12,.45)*directionalLights[0].color*b*.075;}\n#endif\n{vec2 p=vGr')}}
/* cỏ: pháp tuyến luôn hướng lên để bãi cỏ sáng đều */
MAT.grass=MAT.leaf.clone();MAT.grass.roughness=.8;MAT.grass.onBeforeCompile=(s,r)=>{MAT.leaf.onBeforeCompile(s,r);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.235,.43,.075),smoothstep(24.,80.,vViewPosition.z)*.85);')};MAT.grass.customProgramCacheKey=()=>'grass';
/* mặt phẳng phản chiếu của sàn gạch, office3d-hq.js vẽ vào đây */
const REF={t:{value:null},m:{value:new T.Matrix4()},k:{value:0},hide:[]};
const gloss=(m)=>{const o=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(o)o.call(m,s,r);s.uniforms.rT=REF.t;s.uniforms.rM=REF.m;s.uniforms.rK=REF.k;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 rM;varying vec4 vR;').replace('#include <project_vertex>','#include <project_vertex>\nvR=rM*modelMatrix*vec4(transformed,1.);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D rT;uniform float rK;varying vec4 vR;').replace('#include <opaque_fragment>',`if(rK>.5){vec2 u=vR.xy/vR.w;float g=dot(diffuseColor.rgb,vec3(.33));vec3 rf=textureLod(rT,u,1.2).rgb*.5+textureLod(rT,u,2.6).rgb*.5;float f=.1+.9*pow(1.-saturate(dot(normal,normalize(vViewPosition))),4.);outgoingLight=mix(outgoingLight,min(rf,vec3(6.)),clamp(f*1.25,0.,.75));}
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'gloss';return m};
const scene=new T.Group(),S=new Batch(),G=new Batch(),LAMPS=new Batch();
LAMPS.st=G.st=S.st;const van=model('van');
const anim=[];          // hàm chạy mỗi khung hình: f(t)
const walls=[];         // tường tự hạ khi máy quay đứng phía sau

/* ---------- lá: hàng nghìn phiến lá trong một lần vẽ ---------- */
const LF=[],leafGeo=(()=>{const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.22,.2,.04,0,.22,.09,.22,.2,.04,-.35,.5,.09,0,.52,.17,.35,.5,.09,-.21,.8,.05,0,.81,.11,.21,.8,.05,0,1.04,-.05],3));
  g.setAttribute('normal',new T.Float32BufferAttribute([0,-.2,1,-.35,-.1,.92,0,-.1,1,.35,-.1,.92,-.42,.05,.9,0,.05,1,.42,.05,.9,-.35,.3,.88,0,.3,.95,.35,.3,.88,0,.45,.9],3));
  g.setAttribute('color',new T.Float32BufferAttribute([.6,.66,.66,.84,.86,.84,.72,.76,.72,.84,.86,.84,.98,.98,.94,.82,.86,.8,.98,.98,.94,1.06,1.06,.98,.92,.94,.88,1.06,1.06,.98,1.16,1.14,1.02],3));
  /* 36 chỉ số đầu: lá đủ nét khi nhìn gần; 12 chỉ số sau: lá đơn giản khi nhìn xa */g.setIndex([0,2,1,0,3,2,1,2,5,1,5,4,2,3,6,2,6,5,4,5,8,4,8,7,5,6,9,5,9,8,7,8,10,8,9,10,0,6,4,4,6,9,4,9,7,7,9,10]);g.setDrawRange(0,36);return g})();
const _x=V3(),_y=V3(),_z=V3();
function leaf(x,y,z,up,out,len,w,c){_y.copy(up).normalize();_x.crossVectors(_y,out).normalize();_z.crossVectors(_x,_y);
  const m=new T.Matrix4().makeBasis(_x.multiplyScalar(w),_y.multiplyScalar(len),_z.multiplyScalar(len*.6));m.setPosition(x,y,z);m.premultiply(S.st[S.st.length-1]);LF.push([m,new T.Color(c)])}
/* một cụm lá tròn phủ lá xếp lớp kiểu ngói */
function clump(x,y,z,r,cs,o){o=o||{};const sy=o.sy||.82,rows=o.rows||5,ln=(o.ln||.52)*r;
  S.add(sph(14,10),[cs[1],cs[0]],x,y,z,{s:[r*.93,r*sy*.93,r*.93]});
  for(let i=0;i<rows;i++){const th=.16+i*(1.9/rows)+(o.th||0),n=Math.max(3,Math.round(Math.sin(th)*(o.n||15)));
    for(let j=0;j<n;j++){const ph=(j+(i%2)*.5)/n*6.2832+rr(-.07,.07),nx=Math.sin(th)*Math.cos(ph),ny=Math.cos(th),nz=Math.sin(th)*Math.sin(ph);
      const out=V3(nx,ny/sy,nz).normalize(),dn=V3(Math.cos(th)*Math.cos(ph),-Math.sin(th),Math.cos(th)*Math.sin(ph)).addScaledVector(out,.34);
      const t=Math.max(0,Math.min(1,(ny+.55)/1.5+rr(-.14,.14)));
      leaf(x+nx*r*.94,y+ny*r*sy*.94,z+nz*r*.94,dn,out,ln*rr(.88,1.12),ln*(o.w||.95),mix(cs[1],cs[2],t))}}
}
const GREEN=['#2c5f28','#5f9c36','#b4d95c'],DEEP=['#28582c','#4f8f3c','#9ccc58'];
function trunk(x,z,h,r,c){S.add(lathe([[r*1.75,0],[r*1.2,h*.12],[r*.92,h*.45],[r*1.06,h]],9),c||['#8a5a3a','#5d3a2a'],x,0,z)}
function tree(x,y,z,s,cs,ry){S.at(x,y,z,ry||0,()=>{trunk(0,0,1.7*s,.2*s);for(let i=0;i<5;i++){const a=i*1.257+.3;limb(S,[0,1.35*s,0],[Math.cos(a)*.75*s,(2.05+(i%2)*.4)*s,Math.sin(a)*.75*s],.07*s,'#8a5a3a',.03*s)}});
  const sd=seed;seed=Math.abs(Math.round(x*131+z*977))%9999+17;const D=['#1f4a22',cs[1],cs[2]];
  for(let i=0;i<22;i++){const f=(i+.5)/22,th=Math.acos(1-1.62*f),ph=i*2.39996+ry,R=1.12*s,px=Math.sin(th)*Math.cos(ph)*R*rr(.86,1.12),pz=Math.sin(th)*Math.sin(ph)*R*rr(.86,1.12),py=(2.55+Math.cos(th)*1.02+rr(-.1,.1))*s;clump(x+px,y+py,z+pz,rr(.4,.56)*s,[D[0],mix(D[1],'#2c6a2c',.3),D[2]],{rows:6,n:15,ln:.4,w:.62,sy:.78})}
  S.add(sph(14,10),'#1d4520',x,y+2.5*s,z,{s:[1.0*s,.9*s,1.0*s],mt:5});seed=sd;
}
function ctree(x,y,z,s,cs,ry){S.at(x,y,z,ry||0,()=>{trunk(0,0,1.7*s,.2*s);for(let i=0;i<5;i++){const a=i*1.257+.3;limb(S,[0,1.35*s,0],[Math.cos(a)*.75*s,(2.05+(i%2)*.4)*s,Math.sin(a)*.75*s],.07*s,'#8a5a3a',.03*s)}});
  const sd=seed;seed=Math.abs(Math.round(x*131+z*977))%9999+17;const D=[cs[0],cs[1],cs[2]];
  for(let i=0;i<11;i++){const f=(i+.5)/11,th=Math.acos(1-1.62*f),ph=i*2.39996+ry,R=1.12*s,px=Math.sin(th)*Math.cos(ph)*R*rr(.86,1.12),pz=Math.sin(th)*Math.sin(ph)*R*rr(.86,1.12),py=(2.55+Math.cos(th)*1.02+rr(-.1,.1))*s;clump(x+px,y+py,z+pz,rr(.52,.66)*s,[D[0],D[1],D[2]],{rows:6,n:12,ln:.4,w:.62,sy:.78})}
  S.add(sph(14,10),cs[0],x,y+2.5*s,z,{s:[1.0*s,.9*s,1.0*s],mt:5});seed=sd;
}
function flower(x,y,z,s,c,o){const h=(o&&o.h||.34)*s;leaf(x,y,z,V3(rr(-.2,.2),1,rr(-.2,.2)),V3(0,0,1),h*1.1,.1*s,'#4f9a3a');
  for(let i=0;i<3;i++){const a=i*2.1+x;leaf(x,y,z,V3(Math.cos(a),.9,Math.sin(a)),V3(0,1,0),.3*s,.14*s,'#5aa83e')}
  for(let i=0;i<6;i++){const a=i*1.047+z;leaf(x,y+h,z,V3(Math.cos(a),.45,Math.sin(a)),V3(0,1,0),.17*s,.15*s,c)}
  S.add(sph(6,5),o&&o.c||'#ffd23f',x,y+h+.04*s,z,{s:.05*s})}
function tuft(x,y,z,s,c){for(let i=0;i<4;i++){const a=i*1.6+x*3;leaf(x+Math.cos(a)*.05,y,z+Math.sin(a)*.05,V3(Math.cos(a)*.5,1,Math.sin(a)*.5),V3(0,.2,1),s*rr(.7,1.1),.09*s*2,c||pick(['#6fb83a','#8fd050','#5fa834']))}}

/* ---------- đất: đường viền bo tròn, mép cỏ rủ, vách đá nhiều lớp ---------- */
function outline(pts,r,wob,ph){const out=[],n=pts.length;
  for(let i=0;i<n;i++){const A=pts[(i+n-1)%n],B=pts[i],D=pts[(i+1)%n],la=Math.hypot(A[0]-B[0],A[1]-B[1]),lb=Math.hypot(D[0]-B[0],D[1]-B[1]),R=Math.min(B[2]||r,la/2.05,lb/2.05);
    const p=[B[0]+(A[0]-B[0])/la*R,B[1]+(A[1]-B[1])/la*R],q=[B[0]+(D[0]-B[0])/lb*R,B[1]+(D[1]-B[1])/lb*R],k=Math.max(3,Math.ceil(R*2.2));
    for(let j=0;j<=k;j++){const t=j/k,u=1-t;out.push([u*u*p[0]+2*u*t*B[0]+t*t*q[0],u*u*p[1]+2*u*t*B[1]+t*t*q[1]])}}
  const res=[];for(let i=0;i<out.length;i++){const a=out[i],b=out[(i+1)%out.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(l/.55));if(l<.02)continue;for(let j=0;j<m;j++)res.push([a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m])}
  let ar=0;for(let i=0;i<res.length;i++){const a=res[i],b=res[(i+1)%res.length];ar+=a[0]*b[1]-b[0]*a[1]}if(ar<0)res.reverse();
  let s=0;const N=normals(res);return res.map((p,i)=>{s+=.55;const w=wob*(Math.sin(s*.9+(ph||0))*.6+Math.sin(s*2.1+1.3*(ph||0))*.4);return [p[0]+N[i][0]*w,p[1]+N[i][1]*w]})}
function normals(p){const n=p.length;return p.map((_,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/l,-(b[0]-a[0])/l]})}
const offset=(p,d)=>{const N=normals(p);return p.map((q,i)=>[q[0]+N[i][0]*d,q[1]+N[i][1]*d])};
function strip(rings){const P=[],C=[],I=[],n=rings[0].p.length,m=rings.length;
  rings.forEach(R=>{const c=col(R.c);R.p.forEach(q=>{P.push(q[0],R.y,q[1]);C.push(c.r,c.g,c.b)})});
  for(let k=0;k<m-1;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n,c=a+n,d=b+n;I.push(a,b,c,b,d,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
/* ---------- ảnh vẽ tay bằng canvas ---------- */
function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const F='"Baloo 2","Be Vietnam Pro",system-ui,sans-serif';
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function poly(g,p){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()}
let GLASS=null;
function panel(w,h,tex,x,y,z,ry,o){o=o||{};const m=new T.Mesh(new T.PlaneGeometry(w,h),o.lit===false?new T.MeshBasicMaterial({map:tex}):new T.MeshStandardMaterial({map:tex,roughness:tex===GLASS?.04:.6,metalness:tex===GLASS?.35:0,envMapIntensity:tex===GLASS?2.2:1,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.05}));m.position.set(x,y,z);m.rotation.set(o.rx||0,ry||0,0,'YXZ');m.updateMatrix();if(!o.to){m.applyMatrix4(S.st[S.st.length-1])}(o.to||scene).add(m);return m}

/* ---------- đồ đạc ---------- */
const scr=(w,h,f,o)=>canvas(w,h,(g,W,H)=>{g.fillStyle=o||'#173a5c';g.fillRect(0,0,W,H);f(g,W,H)});
const SCR_BARS=scr(128,84,(g,W,H)=>{g.fillStyle='#ffffff';g.fillRect(0,0,W,13);['#ff6b6b','#ffd23f','#6bd07a','#4fb3ff','#ff9f43'].forEach((c,i)=>{g.fillStyle=c;const h=[34,50,26,44,56][i];g.fillRect(14+i*22,H-8-h,14,h)})},'#d7efff');
const SCR_LIST=scr(128,84,(g,W,H)=>{for(let i=0;i<5;i++){g.fillStyle=['#6bd07a','#6bd07a','#ffd23f','#cfe0f2','#cfe0f2'][i];rrect(g,10,9+i*15,11,9,3);g.fill();g.fillStyle='#9fb7d0';g.fillRect(28,11+i*15,[74,60,82,50,66][i],5)}},'#f7fbff');
const ECG=scr(256,64,(g,W,H)=>{g.strokeStyle='#5dff9c';g.lineWidth=4;g.lineJoin='round';g.beginPath();for(let k=0;k<2;k++){const o=k*128;[[0,36],[30,36],[38,30],[46,36],[56,36],[62,42],[70,8],[78,56],[84,36],[98,36],[106,28],[116,36],[128,36]].forEach((p,i)=>(k||i)?g.lineTo(o+p[0],p[1]):g.moveTo(p[0],p[1]))}g.stroke()},'#10243a');ECG.wrapS=T.RepeatWrapping;
/* màn hình đặt theo toạ độ thế giới của góc bàn */
function local(x,y,z,ry,lx,ly,lz){const c=Math.cos(ry),s=Math.sin(ry);return [x+lx*c+lz*s,y+ly,z-lx*s+lz*c]}
function monitor(x,y,z,ry,tex,w){w=w||.86;const h=w*.62;S.at(x,y,z,ry,()=>{bx(S,.34,.03,.22,'#3d4350',0,0,0);bx(S,.07,.2,.05,'#3d4350',0,.02,0);bx(S,w,h,.06,'#3d4350',0,.17,0,{b:.028});bx(S,w*.3,h*.4,.05,'#4a5160',0,.17+h*.3,.05)});
  const p=local(x,y,z,ry,0,.17+h/2,-.034);panel(w*.92,h*.88,tex,p[0],p[1],p[2],ry+Math.PI,{lit:false})}
function paper(x,y,z,ry,n){for(let i=0;i<(n||3);i++)raw(S,.3,.012,.4,i%2?'#f3efe2':'#ffffff',x,y+i*.013,z,{r:[0,ry+i*.08,0]})}
/* ====================================================================
   KHUÔN VIÊN BỆNH VIỆN: dựng theo hai ảnh phòng mẫu ban đầu.
   Toạ độ trong phòng: gốc ở góc trong cùng, x chạy dọc tường phải, z chạy dọc tường trái, 1 đơn vị = 74 px ảnh gốc.
   ==================================================================== */
const FY=.42,CO={X:-9.67,Z:-4.3,LX:5.9,LZ:3.45,j:1},CM={X:-16.5,Z:-4.3,LX:6.5,LZ:8.7,jr:1},CN={X:6.2,Z:-4.9,LX:7.35,LZ:9.85},LAB={X:-21,Z:-18.5,LX:11.4,LZ:8.8},WH=3.45;
const BLUE='#4f97da',BLUED='#3577bd',CREAM='#f1e6d3',WHITE='#fbfcfe',STEEL='#b9c4d0',STEELD='#7d8998',DARK='#39414f',NAVY='#1d3b66',TEAL='#7bcac3';
const inRoom=(R,f)=>S.at(R.X,FY,R.Z,0,f);

/* ---------- mặt đất ---------- */
const G1='#80ab46',OUTER=[[-22.6,-8.7,2.6],[17.6,-8.7,2.6],[17.6,9.9,2.6],[4.3,9.9,.8],[4.3,14.6,.1],[1.3,14.6,.1],[1.3,9.9,.8],[-22.6,9.9,2.6]];
const ISL=[
  [[-20.3,-6.5,1.5],[15.3,-6.5,1.5],[15.3,-1.3,.8],[12,-1.3,.1],[12,.1,.1],[5,-.45,.1],[-3.3,-.45,.1],[-3.6,-1,.1],[-12,-1,.1],[-12,2.5,.1],[-7.9,2.5,.8],[-7.9,7.5,1.2],[-20.3,7.5,1.5]],
  [[-4.5,.85,1.4],[2.3,.85,1.4],[2.3,7.5,1.4],[-4.5,7.5,1.4]],
  [[4.5,3.4,.8],[7.9,3.4,.1],[7.9,7.5,.9],[4.5,7.5,1.2]],
  [[10.9,3.1,.1],[12,1.4,.1],[15.3,1.4,.9],[15.3,7.5,1.5],[10.9,7.5,.9]]
].map((p,i)=>outline(p,1,.03,i));
const PARK=[[-8.95,-13.5],[-5.3,-13.5],[-5.3,-8.9],[-8.95,-8.9]];
{const PK=64,X=x=>(x+25)*PK,Z=z=>(z+16)*PK,PP=p=>p.map(q=>[X(q[0]),Z(q[1])]);
 const tex=canvas(48*PK,32*PK,(g,W,H)=>{
  g.fillStyle=G1;g.fillRect(0,0,W,H);
  const blob=(x,y,r,c,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=1};
  const grassy=n=>{for(let i=0;i<n;i++){const r=rr(50,150),x=rr(r,W-r),y=rr(r,H-r);blob(x,y,r,pick(['#76ab42','#4c842c','#699e38','#548d30']),rr(.25,.55))}g.lineCap='round';for(let i=0;i<n*9;i++){const x=rnd()*W,y=rr(14,H);g.strokeStyle=pick(['#4a8029','#83b54c']);g.globalAlpha=.45;g.lineWidth=2.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-4,4),y-rr(6,12));g.stroke()}g.globalAlpha=1};
  grassy(90);
  const out=outline(OUTER,2,.0,0);
  // lối đi lát đá tự nhiên
  g.save();poly(g,PP(out));g.clip();g.fillStyle='#a08f70';g.fillRect(0,0,W,H);
  const c=.66*PK,nx=Math.ceil(W/c)+1,nz=Math.ceil(H/c)+1,Q=[];for(let j=0;j<=nz;j++){Q[j]=[];for(let i=0;i<=nx;i++)Q[j][i]=[(i+(j&1?.5:0)+rr(-.27,.27))*c,(j+rr(-.27,.27))*c]}
  const stones=()=>{g.fillStyle='#a08f70';g.fillRect(0,0,W,H);g.lineJoin='round';for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=Q[j][i],b=Q[j][i+1],d=Q[j+1][i+1],e=Q[j+1][i],cx=(a[0]+b[0]+d[0]+e[0])/4,cy=(a[1]+b[1]+d[1]+e[1])/4,q=[a,b,d,e].map(p=>[cx+(p[0]-cx)*.66,cy+(p[1]-cy)*.66]);
    g.fillStyle=g.strokeStyle=pick(['#e6d6b7','#dac7a3','#efe2c8','#d2bd98','#e1cfae','#dccdb4','#cfc0a6']);g.lineWidth=8;poly(g,q);g.fill();g.stroke();g.globalAlpha=.5;g.strokeStyle='#fffaf0';g.lineWidth=2;g.beginPath();g.moveTo(q[0][0],q[0][1]-2);g.lineTo(q[1][0],q[1][1]-2);g.stroke();g.globalAlpha=1}};stones();
  g.restore();
  // thảm cỏ
  for(const p of ISL){g.save();poly(g,PP(p));g.clip();g.fillStyle=G1;g.fillRect(0,0,W,H);for(let i=0;i<60;i++)blob(rr(0,W),rr(0,H),rr(50,140),pick(['#76ab42','#4c842c','#699e38','#548d30']),rr(.25,.5));g.lineCap='round';for(let i=0;i<900;i++){const x=rnd()*W,y=rnd()*H;g.strokeStyle=pick(['#4a8029','#83b54c']);g.globalAlpha=.5;g.lineWidth=2.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-4,4),y-rr(6,12));g.stroke()}g.globalAlpha=1;g.restore()}
  // quanh chòi, lối xuống sân giữa, chỗ ghế băng, lối vào Phòng Lab: cùng loại đá
  g.save();g.beginPath();g.arc(X(1.55),Z(-3.1),2.7*PK,0,7);for(const [x,z,w,d] of [[.5,-3,2.1,2.62],[-2.4,-1.55,2.5,1.1],[3,-1.55,2.5,1.1],[-21,-9.6,2.1,1.15]]){g.moveTo(X(x),Z(z));g.lineTo(X(x+w),Z(z));g.lineTo(X(x+w),Z(z+d));g.lineTo(X(x),Z(z+d));g.closePath()}g.clip('nonzero');stones();g.restore();
  // bãi đỗ xe
  g.fillStyle='#8b93a0';poly(g,PP(outline(PARK,.7,0,0)));g.fill();g.save();g.clip();for(let i=0;i<30;i++)blob(X(rr(-15,-6)),Z(rr(-13,-9)),rr(40,110),pick(['#9aa2ae','#7f8794']),.5);g.restore();
  g.strokeStyle='#f7f9fb';g.lineWidth=6;for(const x of [-8.35,-5.85]){g.beginPath();g.moveTo(X(x),Z(-13));g.lineTo(X(x),Z(-9.9));g.stroke()}
  // bóng mềm sát chân tường
  for(const R of [CM,CN,CO,LAB])for(let i=7;i>0;i--){g.globalAlpha=.055;g.fillStyle='#2e4a1e';rrect(g,X(R.X-.5-i*.1),Z(R.Z-.5-i*.1),(R.LX+1+i*.2)*PK,(R.LZ+1+i*.2)*PK,20);g.fill()}g.globalAlpha=1;
 });
 const gm=live(new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:5,roughness:.9}),'gnd'),m=GND=baked(new T.Mesh(new T.PlaneGeometry(48,32,RAWOK?120:1,RAWOK?80:1),gm),'gnd',9);HQ.GI(gm,'gnd');m.rotation.x=-Math.PI/2;m.position.set(-1,0,0);m.receiveShadow=true;scene.add(m);
 // đồng cỏ xa, tan dần vào nền trời ở mép cảnh
 const rg=new T.RingGeometry(.1,190,96,40),P=rg.attributes.position,C=[],a=col(G1);for(let i=0;i<P.count;i++){C.push(a.r,a.g,a.b,1)}rg.setAttribute('color',new T.Float32BufferAttribute(C,4));
 const fm=new T.Mesh(rg,live(new T.MeshStandardMaterial({vertexColors:true,roughness:1}),'far'));fm.rotation.x=-Math.PI/2;fm.position.set(-1,-.02,0);fm.receiveShadow=true;fm.renderOrder=-3;scene.add(fm);
}
/* bó vỉa xám */
function curb(p){const a=offset(p,-.04),b=offset(p,.2);const n=p.length;S.add(strip([{p:a,y:0,c:'#b3b1aa'},{p:offset(p,-.03),y:.09,c:'#d9d6cd'},{p:offset(p,.02),y:.13,c:'#eceae2'},{p:offset(p,.14),y:.13,c:'#eceae2'},{p:offset(p,.19),y:.09,c:'#d0cdc4'},{p:b,y:0,c:'#a9a7a0'}]),null);
  for(let i=0;i<n;i+=2){const q=offset([p[(i+n-1)%n],p[i],p[(i+1)%n]],.08)[1],A=p[(i+n-1)%n],B=p[(i+1)%n];S.add(cube,'#b9b6ad',q[0],.075,q[1],{s:[.025,.125,.25],r:[0,Math.atan2(-(B[1]-A[1]),B[0]-A[0]),0],k:1})}}
for(const p of ISL)curb(p);curb(outline(OUTER,2,0,0));curb(outline(PARK,.7,0,0));

/* ---------- phòng: tường khung xanh, hai màu, sàn gạch ---------- */
function shp(L,H,il,ir,ib,it,rl,rr2){const s=new T.Shape(),x0=il,x1=L-ir,y0=ib,y1=H-it;s.moveTo(x0,y0);s.lineTo(x1,y0);s.lineTo(x1,y1-rr2);if(rr2)s.quadraticCurveTo(x1,y1,x1-rr2,y1);s.lineTo(x0+rl,y1);if(rl)s.quadraticCurveTo(x0,y1,x0,y1-rl);s.lineTo(x0,y0);return s}
const ext=(s,d,bv)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!bv,bevelThickness:bv||0,bevelSize:bv||0,bevelSegments:2,curveSegments:8});
function tallWall(R,side,c,deco){           // side: 'w' tường trái (tây), 'n' tường phải (bắc); s chạy từ trái sang phải khi đứng trong phòng nhìn ra
  const L=side==='w'?R.LZ:R.LX,fl=side==='w',g=new T.Group(),b=new Batch(),rl=fl?.55:0,rr2=fl||R.jr?0:.55;
  if(fl){g.rotation.y=Math.PI/2;g.position.set(R.X,FY,R.Z+R.LZ)}else g.position.set(R.X,FY,R.Z);
  const oL=!fl&&R.j?0:-.34,oR=!fl&&R.jr?-.33:-.34;
  b.add(ext(shp(L,WH,oL,oR,0,-.16,!fl&&R.j?0:rl+.2,!fl&&R.jr?0:rr2+.2),.26,.05),BLUE,0,0,-.33,{k:.9});
  b.add(ext(shp(L,WH,fl?-.12:R.j?0:-.3,fl?-.3:-.12,0,.08,rl,rr2),.02),[CREAM,'#d9cbb4'],0,0,-.41,{k:1});          // mặt ngoài
  b.add(ext(shp(L,WH,fl?-.14:0,fl?0:-.14,0,-.02,rl+.05,!fl&&R.jr?0:rr2+.05),.03),WHITE,0,0,-.03,{k:.97});
  b.add(ext(shp(L,WH,fl?.0:0,fl?0:.0,0,.12,rl,rr2),.02),c.up,0,0,.0,{k:.99});
  raw(b,L,1.05,.02,c.band,L/2,0,.025,{k:.97});bx(b,L,.15,.06,c.base,L/2,0,.04,{b:.015});
  g.add(baked(b.mesh(MAT.solid,true,true),'w'+walls.length));
  const d=new T.Group(),db=new Batch();deco(db,d);d.add(baked(db.mesh(MAT.solid,true,true),'d'+walls.length));g.add(d);scene.add(g);walls.push({g,deco:d,nx:fl?-1:0,nz:fl?0:-1,x:R.X,z:R.Z,k:1})}
function lowWall(x0,z0,x1,z1){const hor=Math.abs(x1-x0)>Math.abs(z1-z0),L=hor?x1-x0:z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,w=hor?L:.3,d=hor?.3:L;
  bx(S,w,.9,d,[CREAM,'#e2d3ba'],cx,-.3,cz,{b:.06,k:1});bx(S,w+.03,.1,d+.05,WHITE,cx,.55,cz,{b:.04});bx(S,w+.1,.4,d+.12,[BLUE,BLUED],cx,-.42,cz,{b:.06})}
GLASS=canvas(128,256,(g,W,H)=>{const q=g.createLinearGradient(0,0,W,H);q.addColorStop(0,'#d6f1fb');q.addColorStop(1,'#8fcde8');g.fillStyle=q;g.fillRect(0,0,W,H);g.fillStyle='#ffffff';g.globalAlpha=.55;g.beginPath();g.moveTo(0,120);g.lineTo(110,0);g.lineTo(128,0);g.lineTo(128,20);g.lineTo(0,160);g.fill();g.globalAlpha=.35;g.beginPath();g.moveTo(0,215);g.lineTo(128,75);g.lineTo(128,100);g.lineTo(0,240);g.fill()});
/* cửa kính hai cánh: khung xanh (cửa chính) hoặc xám (cửa trong) */
function door(b,to,x,y,z,ry,w,h,fr,leafC){const run=(bb)=>{for(const s of [-1,1])bx(bb,.17,h+.12,.34,fr,s*(w/2+.06),0,0,{b:.045});bx(bb,w+.3,.18,.36,fr,0,h,0,{b:.05});for(const s of [-1,1]){const cw=w/2-.03;bx(bb,cw,h-.02,.1,leafC,s*(w/4),0.01,0,{b:.03});for(const f of [-1,1]){const X=s*.13;bb.add(cyl(.022,.022,.5,8),STEELD,X,h*.46,f*.12);for(const e of [-.22,.22])bb.add(cyl(.018,.018,.07,6),STEELD,X,h*.46+e,f*.085,{r:[1.571,0,0]})}}};
  b.at(x,y,z,ry,run);const cw=w/2-.03;for(const s of [-1,1])for(const f of [0,1]){const lx=s*(w/4),lz=f?-.056:.056,c=Math.cos(ry),q=Math.sin(ry);panel(cw-.34,h-.5,GLASS,x+lx*c+lz*q,y+h/2+.03,z-lx*q+lz*c,ry+f*Math.PI,to?{to}:{})}}
function tiles(c1,c2,ln){const t=canvas(512,512,(g,W)=>{const n=4,q=W/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){g.fillStyle=mix(c1,c2,rnd());g.fillRect(i*q,j*q,q,q);const r=g.createLinearGradient(i*q,j*q,(i+1)*q,(j+1)*q);r.addColorStop(0,'rgba(255,255,255,.16)');r.addColorStop(.5,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(i*q,j*q,q,q)}g.strokeStyle=ln;g.lineWidth=4;for(let i=0;i<=n;i++){g.beginPath();g.moveTo(i*q,0);g.lineTo(i*q,W);g.moveTo(0,i*q);g.lineTo(W,i*q);g.stroke()}});t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function floorOf(R,t){t.repeat.set(R.LX/4,R.LZ/4);const m=new T.Mesh(new T.PlaneGeometry(R.LX+.1,R.LZ+.1),gloss(new T.MeshStandardMaterial({map:t,roughness:.22,envMapIntensity:.55})));HQ.GI(m.material,'gloss');m.geometry=RAWOK?new T.PlaneGeometry(R.LX+.1,R.LZ+.1,Math.round(R.LX*5),Math.round(R.LZ*5)):m.geometry;baked(m,'f'+R.X,9);REF.hide.push(m);m.rotation.x=-Math.PI/2;m.position.set(R.X+R.LX/2,FY,R.Z+R.LZ/2);m.receiveShadow=true;scene.add(m);
  bx(S,R.LX+.6,.4,R.LZ+.6,[BLUE,BLUED],R.X+R.LX/2,0,R.Z+R.LZ/2,{b:.08})}
/* bảng tên gắn trên nóc tường */
function roofSign(b,to,s,L,a,c){const H=1.42,y=WH+.34;for(const e of [-L*.33,L*.33])b.add(cyl(.07,.07,.4,10),STEEL,s+e,WH+.22,-.2);b.add(ext(shp(L,H-.36,0,0,0,0,.38,.38),.3,.05),BLUE,s-L/2,y+.36,-.35,{k:.95});{const f=ext(shp(L,.38,0,0,0,0,.37,.37),.3,.05).clone();f.rotateZ(Math.PI);b.add(f,BLUE,s+L/2,y+.38,-.35,{k:.95})}
  const t=canvas(1024,Math.round(1024*(H-.26)/(L-.26)),(g,W,h)=>{g.fillStyle=BLUE;g.fillRect(0,0,W,h);g.fillStyle='#fdf3e0';rrect(g,3,3,W-6,h-6,h*.23);g.fill();g.fillStyle=NAVY;g.textAlign='center';g.textBaseline='middle';g.font='800 '+Math.round(h*.52)+'px '+F;g.fillText(a,W/2,h*.54,W*.92)});
  for(const f of [0,1])panel(L-.26,H-.24,t,s,y+H/2,f?-.415:.015,f?Math.PI:0,{to})}

/* ---------- tranh ảnh trên tường ---------- */
const clip=(f)=>canvas(150,220,(g,W,H)=>{g.fillStyle='#fffefb';g.fillRect(0,0,W,H);f(g,W,H)}),lines=(g,x,y,w,n,c)=>{g.fillStyle=c||'#a9bccd';for(let i=0;i<n;i++)g.fillRect(x,y+i*18,w*(i%3===2?.7:1),6)};
function clipboard(b,to,s,y,w,h,t){bx(b,w,h,.05,'#8d9cae',s,y-h/2,.045,{b:.02});panel(w-.1,h-.16,t,s,y-.03,.075,0,{to});bx(b,w*.36,.13,.09,STEELD,s,y+h/2-.06,.06,{b:.03});b.add(tor(.06,.016,0,5,12),STEELD,s,y+h/2+.1,.06)}
const P_A=clip(g=>{g.fillStyle='#7fb7dc';g.fillRect(18,44,52,58);lines(g,82,48,50,3);lines(g,18,120,114,5)}),P_B=clip(g=>{g.fillStyle='#ea7d78';g.fillRect(20,48,50,74);g.fillStyle='#7fa9d8';g.fillRect(80,48,50,74);lines(g,20,142,110,3)}),P_C=clip(g=>{g.fillStyle='#8fc1df';g.fillRect(18,44,114,44);lines(g,18,104,114,5);g.fillStyle='#e4585f';g.beginPath();g.arc(112,192,12,0,7);g.fill()});
const ANAT=canvas(180,256,(c,w,h)=>{c.fillStyle='#fffdf8';c.fillRect(0,0,w,h);c.fillStyle='#8ecbe0';c.fillRect(40,12,100,12);c.fillStyle='#e58b80';c.beginPath();c.ellipse(90,54,14,18,0,0,7);c.fill();rrect(c,66,76,48,76,20);c.fill();rrect(c,69,140,19,96,9);c.fill();rrect(c,92,140,19,96,9);c.fill();for(const s of [-1,1]){c.save();c.translate(90+s*24,84);c.rotate(-s*.16);rrect(c,-7,0,14,78,7);c.fill();c.restore()}c.strokeStyle='#c96a62';c.lineWidth=3;c.beginPath();c.moveTo(90,72);c.lineTo(90,150);c.stroke();c.strokeStyle='#9db4c8';c.lineWidth=3;[[14,70,36],[14,104,34],[14,140,40],[126,84,40],[126,122,36],[122,176,42]].forEach(p=>{c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+p[2],p[1]);c.stroke()})});
const FRAMED=canvas(180,220,(g,W,H)=>{g.fillStyle='#f4fbfb';g.fillRect(0,0,W,H);g.fillStyle='#e4585f';g.fillRect(40,38,18,54);g.fillRect(22,56,54,18);g.fillRect(118,112,12,36);g.fillRect(106,124,36,12);g.fillStyle='#8fd3c6';rrect(g,22,130,58,60,8);g.fill();lines(g,94,40,64,4);lines(g,94,168,64,2)});
const BOARD=canvas(320,200,(g,W,H)=>{g.fillStyle='#f5fafc';g.fillRect(0,0,W,H);g.fillStyle='#5b97d2';g.fillRect(0,0,W,24);g.fillStyle='#bfe0ea';g.fillRect(16,40,104,142);g.strokeStyle='#ffffff';g.lineWidth=9;g.beginPath();g.arc(66,92,24,0,7);g.moveTo(40,160);g.lineTo(98,140);g.stroke();lines(g,136,44,70,7);g.fillStyle='#e4585f';g.fillRect(246,46,16,46);g.fillRect(231,61,46,16);g.fillStyle='#a9d8b4';g.fillRect(228,118,66,56)});
const VIEW=canvas(256,240,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#a9dcf7');q.addColorStop(1,'#e8f8fd');g.fillStyle=q;g.fillRect(0,0,W,H);for(const [x,y,r,c] of [[30,220,52,'#a6db7a'],[110,236,64,'#8fcf68'],[200,226,60,'#b4e28a'],[250,236,40,'#8fcf68']]){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.fillStyle='#fff';g.globalAlpha=.6;g.beginPath();g.moveTo(20,130);g.lineTo(130,10);g.lineTo(160,10);g.lineTo(20,165);g.fill();g.globalAlpha=1});
const CORK=canvas(256,190,(g,W,H)=>{g.fillStyle='#d9a469';g.fillRect(0,0,W,H);for(let i=0;i<260;i++){g.fillStyle=pick(['#c88f55','#e5b57f']);g.fillRect(rnd()*W,rnd()*H,3,3)}[['#fffdf6',18,18,62,78,-.05],['#ffe27a',96,22,36,36,.06],['#ffe27a',92,76,38,36,-.05],['#a9d6f2',150,26,52,62,.05],['#fffdf6',20,118,44,46,.04],['#fffdf6',172,110,56,64,-.06]].forEach(([c,x,y,w,h,a])=>{g.save();g.translate(x+w/2,y+h/2);g.rotate(a);g.fillStyle=c;g.fillRect(-w/2,-h/2,w,h);g.fillStyle='rgba(60,80,110,.35)';for(let k=12;k<h-8;k+=10)g.fillRect(-w/2+7,-h/2+k,w-14,3);g.fillStyle='#e4585f';g.beginPath();g.arc(0,-h/2+4,5,0,7);g.fill();g.restore()})});

/* ===== hai phòng ===== */
floorOf(CM,tiles('#7db0de','#8abbe6','#a9d0f0'));floorOf(CN,tiles('#8fd4d9','#9cdde0','#c4efef'));
const MINT={up:'#def7fb',band:'#8fdacd',base:'#5d92cd'},SAND2={up:'#fbf0dd',band:'#f4cb7d',base:'#b27a4e'};
tallWall(CM,'w',MINT,(b,g)=>{const L=CM.LZ;clipboard(b,g,L-7.5,2.0,.8,1.2,P_A);panel(1.12,1.6,ANAT,L-6.2,2.0,.045,0,{to:g});bx(b,1.02,1.22,.08,'#6f93b8',L-4.68,1.38,.05,{b:.03});panel(.84,1.04,FRAMED,L-4.68,1.99,.095,0,{to:g});
  b.add(cap(.09,1.5,10),'#ffffff',L-1.83,2.78,.16,{r:[0,0,1.571],k:1});for(const e of [-.82,.82])b.add(cyl(.11,.11,.16,12),STEELD,L-1.83+e,2.78,.15,{r:[0,0,1.571]});bx(b,1.4,.07,.1,STEEL,L-1.83,2.84,.06);
  roofSign(b,g,L-4.75,4.1,'PHÒNG KHÁM')});
tallWall(CM,'n',MINT,(b,g)=>{clipboard(b,g,2.35,2.1,.74,1.1,P_B)});
tallWall(CN,'w',SAND2,(b,g)=>{const L=CN.LZ;door(b,g,L-6.95,0,.06,0,2.2,2.45,'#a9b4c1','#d5dce4');bx(b,.36,.44,.05,'#e9edf1',L-5.28,1.42,.04);b.add(tor(.08,.025,0,6,12),DARK,L-5.28,1.64,.08);
  bx(b,1.92,1.22,.07,'#5b97d2',L-3.65,1.45,.045,{b:.03});panel(1.78,1.1,BOARD,L-3.65,2.06,.085,0,{to:g});clipboard(b,g,L-1.86,1.95,.58,.86,P_C);
  door(b,g,L-6.95,0,-.4,Math.PI,2.2,2.45,'#a9b4c1','#d5dce4')});
tallWall(CN,'n',SAND2,(b,g)=>{const wx=1.95;for(const s of [-1,1])bx(b,.12,2.0,.14,'#dfe5eb',wx+s*1.0,1.0,.05);bx(b,2.12,.12,.14,'#dfe5eb',wx,2.94,.05);bx(b,2.3,.12,.34,'#f1f4f7',wx,.9,.14,{b:.03});panel(1.94,1.94,VIEW,wx,1.97,.04,0,{to:g});raw(b,.08,1.94,.08,'#eef2f5',wx,1.0,.07);raw(b,1.94,.08,.08,'#eef2f5',wx,2.2,.07);
  const cx=3.72,cy=2.6;b.add(cyl(.47,.47,.12,28),'#3f86c9',cx,cy,.08,{r:[1.571,0,0]});b.add(cyl(.38,.38,.13,28),'#ffffff',cx,cy,.085,{r:[1.571,0,0],k:1});for(let i=0;i<12;i++){const a=i*.5236;raw(b,.025,i%3?.05:.09,.01,NAVY,cx+Math.sin(a)*.31,cy+Math.cos(a)*.31-(i%3?.025:.045),.155,{r:[0,0,-a]})}
  const H=[[.2,.045],[.29,.03]].map(([l,w])=>{const m=new T.Mesh(new T.BoxGeometry(w,l,.012).translate(0,l/2-.02,0),new T.MeshBasicMaterial({color:'#33425c'}));m.position.set(cx,cy,.17);g.add(m);return m});anim.push(()=>{const d=new Date(),m=d.getMinutes();H[0].rotation.z=-((d.getHours()%12)+m/60)*.5236;H[1].rotation.z=-m*.10472});
  bx(b,1.7,1.28,.1,'#a86d40',5.3,1.6,.05,{b:.03});panel(1.5,1.08,CORK,5.3,2.24,.105,0,{to:g});roofSign(b,g,3.95,4.1,'HÀNH CHÁNH')});
/* tường thấp phía trước + cửa chính */
inRoom(CM,()=>{const X=CM.LX+.17,Z=CM.LZ+.17;lowWall(-.32,Z,X+.15,Z);lowWall(X,-.32,X,4.1);lowWall(X,6.3,X,Z+.15);door(S,null,X,-.02,5.2,Math.PI/2,2.0,2.35,BLUE,'#dfe6ee');bx(S,.7,.22,2.2,'#d9d3c6',X+.5,-.42,5.2)});
inRoom(CN,()=>{const X=CN.LX+.17,Z=CN.LZ+.17;lowWall(-.32,Z,1.9,Z);lowWall(4.45,Z,X+.15,Z);lowWall(X,-.32,X,3.65);lowWall(X,6.05,X,Z+.15);for(const z of [3.72,5.98])bx(S,.4,1.16,.18,[BLUE,BLUED],X,-.4,z,{b:.05});door(S,null,3.17,-.02,Z,0,2.2,2.35,BLUE,'#dfe6ee');bx(S,2.3,.22,.7,'#d9d3c6',3.17,-.42,Z+.5);bx(S,.8,.22,2.1,'#d9d3c6',X+.45,-.42,4.85)});

/* ---------- đồ trong phòng ---------- */
/* cây chậu lá bản rộng như ảnh gốc */
function leafy(x,z,s,c){S.add(lathe([[0,0],[.2,0],[.29,.34],[.31,.36],[.31,.44],[.26,.44],[.25,.38],[0,.38]],16),c,x,0,z,{s});S.add(cyl(.25,.25,.02,14),'#6b4630',x,.38*s,z,{s});
  for(let i=0;i<11;i++){const a=i*2.4,k=i/10,h=(.62+k*.62)*s,q=(.2-.1*k)*s,X=x+Math.sin(a)*q,Z=z+Math.cos(a)*q;limb(S,[x,.38*s,z],[X,h,Z],.016*s,'#5f9c45');
    const e=.25+k*1.1;leaf(X,h,Z,V3(Math.sin(a),e,Math.cos(a)),V3(-Math.sin(a)*e,1,-Math.cos(a)*e),s*rr(.44,.56),s*.4,mix('#3c9a44','#93dc62',rnd()))}}
const WD='#c98a58',WDT='#e0a772';
function whiteDesk(L,D,drawerAt){const h=.86;bx(S,L,.1,D,'#ffffff',0,h-.1,0,{b:.04});for(const s of [-1,1])bx(S,.09,h-.08,D-.1,['#eef2f7','#cdd6e1'],s*(L/2-.09),0,0,{b:.02,k:1});const x=(drawerAt||1)*(L/2-.36);bx(S,.5,h-.14,D-.14,['#f3f6f9','#d5dde6'],x,.02,0,{k:1});for(let i=0;i<3;i++)for(const f of [-1,1]){raw(S,.42,.21,.02,'#ffffff',x,.08+i*.24,f*(D/2-.06));raw(S,.16,.03,.03,STEELD,x,.2+i*.24,f*(D/2-.045))}}
function woodDesk(L,D){const h=.88;bx(S,L,.12,D,WDT,0,h-.12,0,{b:.045});for(const s of [-1,1])bx(S,.12,h-.1,D-.08,[WD,'#a56c42'],s*(L/2-.1),0,0,{b:.03,k:1});bx(S,L-.2,h-.3,.08,['#bd7f50','#a0683f'],0,.14,D/2-.13,{k:1})}
function officeChair(c,bare){c=c||DARK;const l=light(c,.16);bx(S,.64,.13,.6,l,0,.5,0,{b:.06});bx(S,.6,.78,.13,[l,c],0,.66,-.33,{b:.06,r:[-.1,0,0],k:1});if(!bare)for(const s of [-1,1]){limb(S,[s*.34,.56,-.2],[s*.36,.8,-.05],.026,c);bx(S,.08,.05,.34,c,s*.36,.8,.02,{b:.02})}S.add(cyl(.045,.045,.34,8),STEELD,0,.33,0);for(let i=0;i<5;i++){const a=i*1.2566;bx(S,.06,.055,.32,c,Math.sin(a)*.17,.08,Math.cos(a)*.17,{r:[0,a,0]});ball(S,.05,'#23272f',Math.sin(a)*.32,.055,Math.cos(a)*.32)}}
const kb=(x,y,z,ry)=>{bx(S,.56,.035,.2,'#4b5362',x,y,z,{r:[0,ry||0,0],b:.012});for(let r=0;r<3;r++)raw(S,.5,.008,.04,'#77808f',x,y+.034,z-.055+r*.055)};
function clipOn(x,y,z,ry){bx(S,.4,.03,.54,'#3f6fb0',x,y,z,{r:[0,ry,0],b:.01});raw(S,.32,.012,.42,'#ffffff',x,y+.03,z,{r:[0,ry,0]});for(let i=0;i<4;i++)raw(S,.22,.004,.02,'#a9bccd',x,y+.043,z-.1+i*.07,{r:[0,ry,0]})}
const pens=(x,y,z,c)=>{S.add(cyl(.08,.07,.17,12),c,x,y+.085,z);['#e4585f','#5bb46a','#f0b429','#8a5a3a'].forEach((k,i)=>limb(S,[x-.02+i*.013,y+.1,z],[x-.06+i*.04,y+.3,z-.02+i*.015],.013,k))};
const bottle=(x,y,z,c,s)=>{s=s||1;S.add(cyl(.055*s,.055*s,.15*s,10),c,x,y+.075*s,z);S.add(cyl(.04*s,.04*s,.05*s,10),'#f7f9fb',x,y+.175*s,z)};
const caster=(x,z)=>{ball(S,.085,['#4a5160','#272b34'],x,.085,z,{s:[.05,.085,.085]});S.add(cyl(.02,.02,.1,6),STEELD,x,.19,z)};
const SCR_MED=scr(160,100,(g,W,H)=>{g.strokeStyle='#59e0b0';g.lineWidth=3;g.strokeRect(12,14,40,32);g.beginPath();g.moveTo(58,32);[[70,32],[76,18],[82,42],[88,32],[100,32]].forEach(p=>g.lineTo(p[0],p[1]));g.stroke();g.fillStyle='#4aa8c9';for(let i=0;i<5;i++)g.fillRect(112,14+i*10,[36,26,38,22,32][i],4);g.fillStyle='#59e0b0';for(let i=0;i<4;i++)g.fillRect(12,60+i*9,[60,46,66,38][i],4);g.fillStyle='#e8a33c';for(let i=0;i<4;i++)g.fillRect(90+i*16,88-i*7,10,6+i*7)},'#123a44');

inRoom(CM,()=>{
  leafy(.42,7.95,1.15,'#f6f8fa');
  // bàn chị Phượng
  S.at(2.0,0,7.55,0,()=>{whiteDesk(2.15,.88,1);monitor(-.42,.86,.1,.12,SCR_LIST,.92);kb(.02,.86,-.14);clipOn(.62,.86,.06,.12)});S.at(1.85,0,6.55,0,()=>officeChair());
  // xe đẩy dụng cụ
  S.at(.62,0,4.3,Math.PI/2,()=>{for(const x of [-.42,.42])for(const z of [-.27,.27]){caster(x,z);S.add(cyl(.026,.026,.95,8),STEEL,x,.7,z)}for(const z of [-.27,.27])S.add(cyl(.024,.024,.84,8),STEEL,0,1.17,z,{r:[0,0,1.571]});for(const x of [-.42,.42])S.add(cyl(.024,.024,.54,8),STEEL,x,1.17,0,{r:[1.571,0,0]});bx(S,.82,.05,.54,'#dfe7ee',0,.28,0);bx(S,.8,.26,.52,TEAL,0,.6,0,{b:.03});raw(S,.24,.04,.03,'#ffffff',0,.71,.275);bx(S,.84,.05,.56,'#c9ece6',0,.88,0);bx(S,.44,.12,.34,'#e8c9d0',-.1,.33,0);bottle(-.28,.93,-.1,'#e9a15a',1.2);bottle(-.06,.93,-.14,'#8fd0e2',1.3);bx(S,.3,.06,.24,'#e58b80',.2,.93,.04);ball(S,.07,'#f6f1e6',-.12,.97,.1)});
  // truyền dịch + monitor theo dõi
  S.at(.85,0,1.35,0,()=>{for(let i=0;i<4;i++){const a=i*1.571+.5;limb(S,[0,.1,0],[Math.sin(a)*.3,.07,Math.cos(a)*.3],.028,STEEL);ball(S,.045,DARK,Math.sin(a)*.3,.045,Math.cos(a)*.3)}S.add(cyl(.026,.026,2.35,8),STEEL,0,1.2,0);S.add(cyl(.04,.04,.12,8),DARK,0,1.25,0);for(const s of [-1,1]){limb(S,[0,2.32,0],[s*.26,2.4,0],.02,STEEL);limb(S,[s*.26,2.4,0],[s*.3,2.28,0],.016,STEEL)}bx(S,.26,.42,.1,['#e6f5fb','#b9ddea'],.3,1.8,0,{b:.06,k:1});bx(S,.2,.2,.104,'#f2c9c4',.3,1.83,0,{b:.05});limb(S,[.3,1.8,0],[.36,1.0,.2],.011,'#cfe9f3');limb(S,[.36,1.0,.2],[.75,.95,.75],.011,'#cfe9f3')});
  S.at(1.75,0,.72,.5,()=>{for(const s of [-1,1]){bx(S,.09,.09,.72,'#dfe5ec',s*.26,.13,0);for(const z of [-.3,.3])caster(s*.26,z)}bx(S,.5,.1,.3,'#e8edf2',0,.17,0);bx(S,.2,.78,.2,['#f3f6f9','#cdd6e0'],0,.22,0,{b:.05,k:1});bx(S,.86,.3,.56,'#eef2f6',0,.96,.06,{b:.09,r:[.16,0,0]});for(let i=0;i<8;i++)raw(S,.08,.03,.07,['#e4585f','#f0b429','#5bc27a','#4f8fe0','#8fd0e2','#f0b429','#e4585f','#b9c4d0'][i],-.24+(i%4)*.15,1.235-(i>3?.03:0),.0+(i>3?.16:0)+.02,{r:[.16,0,0]});bx(S,.94,.68,.16,'#e3e9ef',0,1.38,-.04,{b:.07});panel(.78,.52,ECG,0,1.72,.045,0,{lit:false})});
  // giường bệnh
  S.at(2.2,0,2.45,0,()=>{for(const x of [-.75,.95])for(const z of [-.42,.42])caster(x,z);bx(S,2.1,.1,.84,'#c9d3dd',.1,.26,0);limb(S,[-.6,.34,0],[-.3,.52,0],.07,STEELD);limb(S,[.7,.34,0],[.4,.52,0],.07,STEELD);bx(S,2.5,.12,1.1,'#e6ebf1',0,.5,0,{b:.05});
    bx(S,1.66,.22,1.02,'#f6f9fc',.42,.6,0,{b:.09});S.add(rbox(.98,.22,1.02,.09),'#8db9ea',-.8,.86,0,{r:[0,0,-.42]});
    bx(S,1.5,.17,1.1,['#5d9fe8','#3b7fd0'],.5,.72,0,{b:.08});bx(S,.34,.19,1.11,'#cfe5fb',-.2,.73,0,{b:.08,r:[0,0,-.06]});S.add(rbox(.56,.19,.8,.09),'#ffffff',-.94,1.06,0,{r:[0,0,-.42]});
    for(const x of [-1.3,1.28]){const t=x<0?1.28:.98;bx(S,.1,t-.46,1.16,'#f1f4f8',x,.46,0,{b:.045});raw(S,.12,.12,.6,'#c3ced9',x,t-.24,0)}
    for(const z of [-.6,.6]){{S.add(rbox(.78,.08,.06,.03),'#eef2f6',-.28,1.08,z);S.add(rbox(.78,.06,.05,.02),'#eef2f6',-.28,.78,z);for(const x of [-.64,-.28,.08])S.add(cyl(.022,.022,.34,6),'#dfe6ed',x,.92,z)}}});
  // rèm
  S.at(3.85,0,.95,0,()=>{for(const z of [-.78,.78]){limb(S,[0,.16,z],[0,2.72,z],.035,STEEL);limb(S,[-.3,.14,z],[.3,.14,z],.03,STEEL);for(const x of [-.3,.3])ball(S,.06,DARK,x,.06,z)}limb(S,[0,2.76,-.78],[0,2.76,.78],.035,STEEL);limb(S,[0,.36,-.78],[0,.36,.78],.022,STEEL);
    const n=44,P=[],N=[],C=[],I=[],a=col('#57bcd0'),b=col('#2b8fab');for(const f of [1,-1])for(let i=0;i<=n;i++){const u=i/n,ph=u*38,x=Math.sin(ph)*.055,nz=-Math.cos(ph)*.9,t=.5+.5*Math.sin(ph)*f;for(const y of [.46,2.68]){P.push(x+f*.006,y,-.72+1.44*u);const l=Math.hypot(1,nz);N.push(f/l,0,f*nz/l);const k=y>1?1:.86;C.push((b.r+(a.r-b.r)*t)*k,(b.g+(a.g-b.g)*t)*k,(b.b+(a.b-b.b)*t)*k)}}
    const V2=2*(n+1);for(let f=0;f<2;f++)for(let i=0;i<n;i++){const q=f*V2+i*2;f?I.push(q,q+2,q+1,q+1,q+2,q+3):I.push(q,q+1,q+2,q+1,q+3,q+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);S.add(g,null,0,0,0,{mt:4});for(let i=0;i<9;i++)S.add(tor(.045,.012,0,4,10),STEEL,0,2.72,-.68+i*.17)});
  // tủ thuốc
  S.at(5.55,0,.42,0,()=>{bx(S,1.3,.92,.74,['#f7f9fb','#d9e0e8'],0,0,0,{k:1});bx(S,1.4,.1,.84,TEAL,0,.92,0,{b:.035});for(const s of [-1,1]){bx(S,.58,.74,.03,'#ffffff',s*.31,.08,.375);raw(S,.03,.2,.03,STEELD,s*.08,.4,.4)}bx(S,.9,.62,.3,'#eef2f6',.1,1.02,-.2);bx(S,1.24,1.0,.46,['#f7f9fb','#dde4eb'],0,1.6,-.14,{b:.04,k:1});for(const s of [-1,1]){raw(S,.5,.78,.02,'#bfe0ea',s*.29,1.71,.1);bx(S,.04,.84,.03,'#ffffff',s*.56,1.68,.105);raw(S,.025,.16,.03,STEELD,s*.07,2.0,.12)}for(let r=0;r<2;r++)for(let i=0;i<6;i++)raw(S,.1,.2,.015,['#e4585f','#f0b429','#5b97d2','#f6f1e4','#5bc27a'][(i+r*2)%5],-.5+i*.2,1.76+r*.36,.115);
    bottle(-.28,1.02,.2,'#d8474d',1.1);bottle(-.1,1.02,.24,'#d8474d',1.0);bottle(.26,1.02,.22,'#f0a53a',1.1);bottle(.46,1.02,.2,'#a9c9b4',1.0);bx(S,.22,.03,.14,'#eef2f6',-.5,1.02,.22)});
  // xe máy thở
  S.at(3.66,0,7.98,0,()=>{for(const x of [-.4,.4])for(const z of [-.32,.32]){caster(x,z);S.add(cyl(.026,.026,.9,8),STEEL,x,.66,z)}for(const y of [.3,.72])bx(S,.86,.05,.7,'#dfe6ed',0,y,0);bx(S,.6,.14,.5,'#f4f7fa',0,.35,0);bx(S,.62,.12,.5,'#e9eef3',0,.5,0);bx(S,.66,.66,.56,['#f7f9fb','#d3dbe4'],0,.78,0,{b:.08,k:1});raw(S,.02,.34,.36,'#8fd0c9',.335,1.0,-.02);raw(S,.34,.3,.02,'#8fd0c9',-.06,1.02,.285);for(let i=0;i<3;i++)ball(S,.03,['#e4585f','#f0b429','#5bc27a'][i],.2,1.06+i*.1,.285);limb(S,[.36,.95,.1],[.46,.5,.2],.022,DARK)});
  // bàn xanh ngọc + màn hình trắng
  S.at(.52,0,5.8,-Math.PI/2,()=>{bx(S,1.2,.84,.74,['#f1f5f8','#ccd6e0'],0,0,0,{k:1});bx(S,1.3,.1,.84,TEAL,0,.84,0,{b:.035});S.at(-.14,.94,.06,0,()=>{bx(S,.34,.03,.24,'#e6ebf1',0,0,0);bx(S,.08,.22,.06,'#dfe6ed',0,.02,0);bx(S,.8,.54,.07,['#f7f9fb','#d5dde6'],0,.2,0,{b:.03,k:1})});panel(.7,.44,SCR_LIST,-.14,1.41,.02,Math.PI,{lit:false});S.at(.36,.94,.08,0,()=>{bx(S,.36,.12,.2,'#dbe4ec',0,0,0,{b:.02});for(let i=0;i<4;i++)S.add(cyl(.026,.026,.2,7),['#bfe0ea','#e8a0a0','#bfe0ea','#f0d79a'][i],-.12+i*.08,.14,0)})});
  // bàn BS Phàm: cùng hướng với bàn chị Phượng
  S.at(5.3,0,7.55,0,()=>{whiteDesk(2.0,.88,1);monitor(-.36,.86,.1,.12,SCR_MED,.92);kb(.04,.86,-.14);clipOn(.6,.86,.06,.12);ball(S,.06,['#f2f4f7','#c9d3dd'],.4,.88,-.2,{s:[.05,.03,.08]});S.add(cyl(.06,.07,.14,10),'#6fb7e6',-.9,.93,-.06);S.add(cyl(.03,.03,.06,8),'#ffffff',-.9,1.03,-.06)});S.at(5.2,0,6.55,0,()=>officeChair());
});

inRoom(CN,()=>{
  // tủ hồ sơ gỗ trong góc
  bx(S,.74,1.98,.92,['#d99a63','#b87848'],.4,0,.5,{b:.04,k:1});for(let i=0;i<3;i++){bx(S,.04,.54,.78,'#e6ad77',.78,.1+i*.62,.5,{b:.02});raw(S,.03,.13,.26,'#fffdf3',.81,.42+i*.62,.5);raw(S,.05,.05,.22,'#f0e3c9',.82,.3+i*.62,.5)}
  const wdesk=(x,z,L,f)=>S.at(x,0,z,0,()=>{woodDesk(L,.95);f()});
  wdesk(2.95,2.0,2.2,()=>{monitor(-.12,.88,.02,.1,SCR_BARS,.92);kb(.24,.88,-.24);pens(-.82,.88,.02,'#7fc3dc');paper(.66,.88,.1,.1,6)});S.at(2.95,0,.95,0,()=>officeChair());
  wdesk(5.65,2.0,2.1,()=>{monitor(-.12,.88,.02,.1,SCR_LIST,.92);kb(.24,.88,-.24);pens(-.8,.88,.02,'#8d7cc4');S.at(.66,.88,.08,.1,()=>{bx(S,.4,.09,.32,'#e2ddd0',0,0,0);bx(S,.13,.07,.34,'#cfc8b8',-.12,.09,0,{b:.03});for(let i=0;i<6;i++)raw(S,.04,.015,.04,'#8a8f98',.04+(i%2)*.08,.09,-.08+Math.floor(i/2)*.08)})});S.at(5.65,0,.95,0,()=>officeChair());
  wdesk(4.05,5.3,2.35,()=>{monitor(.0,.88,.02,.1,SCR_BARS,.94);kb(.36,.88,-.24);['#3f7cc4','#3f7cc4','#f4e8cf','#f0b429'].forEach((c,i)=>{bx(S,.1,.44-(i>1?.08:0),.36,c,-1.0+i*.115,.88,.02,{b:.015});if(i<2)raw(S,.06,.12,.01,'#ffffff',-1.0+i*.115,1.1,.205)});S.at(.82,.88,.1,.1,()=>{bx(S,.42,.1,.34,DARK,0,0,0);bx(S,.12,.08,.4,'#2a2f39',-.12,.11,0,{b:.035});for(let i=0;i<6;i++)raw(S,.04,.015,.04,'#aab3c0',.05+(i%2)*.08,.1,-.08+Math.floor(i/2)*.08)})});S.at(4.1,0,4.2,0,()=>officeChair());
  const arm=(c)=>{const l=light(c,.2);bx(S,.98,.34,.9,[c,dark(c,.12)],0,.14,0,{b:.1,k:1});bx(S,.62,.18,.7,l,0,.44,.08,{b:.08});bx(S,.94,.82,.26,[l,c],0,.36,-.36,{b:.12,r:[-.08,0,0],k:1});for(const s of [-1,1])bx(S,.2,.52,.82,[l,c],s*.42,.22,.04,{b:.09,k:1});for(const x of [-.36,.36])for(const z of [-.32,.34])S.add(cyl(.045,.03,.16,8),'#8a5a38',x,.08,z)};
  const OR='#f07f2e',GR='#62ad3c';
  S.at(.62,0,4.95,Math.PI/2,()=>arm(OR));S.at(.62,0,3.6,Math.PI/2,()=>arm(GR));
  leafy(.45,2.75,1.2,'#f0e6d6');leafy(.48,9.2,1.15,'#f0e6d6');leafy(6.55,9.05,1.2,'#f0e6d6');
  S.at(4.95,0,9.05,Math.PI,()=>arm(OR));S.at(6.75,0,7.7,-Math.PI/2,()=>arm(GR));S.at(6.75,0,6.55,-Math.PI/2,()=>arm(OR));
  // bình nước
  S.at(6.85,0,.5,0,()=>{bx(S,.72,1.22,.7,['#ffffff','#d6dfe8'],0,0,0,{b:.06,k:1});bx(S,.46,.34,.04,'#c9d5e0',0,.68,.345);ball(S,.045,'#e4585f',-.1,.92,.38);ball(S,.045,'#4f8fe0',.1,.92,.38);S.add(lathe([[0,0],[.2,0],[.24,.08],[.29,.14],[.29,.3],[.26,.34],[.29,.38],[.29,.58],[.22,.66],[0,.68]],20),['#a9e0fa','#5fb5ea'],0,1.2,0)});
  // lưỡi hổ
  S.add(lathe([[0,0],[.22,0],[.29,.36],[.32,.38],[.32,.46],[.26,.46],[.25,.38],[0,.38]],14),'#d98450',6.85,0,3.1,{s:1.05});for(let i=0;i<13;i++){const a=i*2.4,e=2.4-i*.05;leaf(6.85+Math.sin(a)*.1,.36,3.1+Math.cos(a)*.1,V3(Math.sin(a)*.8,e,Math.cos(a)*.8),V3(-Math.sin(a),.4,-Math.cos(a)),rr(.75,1.05),.26,mix('#2f8a45','#a4da6a',rnd()))}
});

/* ===== Phòng mổ: sáng đèn và có kíp mổ vào ngày có lịch mổ (office3d.js gọi OR.set) ===== */
const OR={};
floorOf(CO,tiles('#a5ddd0','#b3e5d9','#d3f3ea'));
{const MO={up:'#e6f7f2',band:'#6cc3ae',base:'#3f8f80'},c=document.createElement('canvas');c.width=640;c.height=360;const bt=new T.CanvasTexture(c);bt.colorSpace=T.SRGBColorSpace;bt.anisotropy=8;
 tallWall(CO,'n',MO,(b,g)=>{bx(b,2.3,1.36,.1,'#2b3240',4.5,1.83,.06,{b:.04});panel(2.14,1.2,bt,4.5,2.51,.12,0,{to:g,lit:false});roofSign(b,g,3.0,3.0,'PHÒNG MỔ');
  bx(b,1.3,.9,.08,'#dfe6ed',1.5,1.6,.05,{b:.03});for(let i=0;i<2;i++)raw(b,.56,.74,.02,'#cfeaf6',1.2+i*.6,1.68,.1);          // hộp đọc phim
  for(let i=0;i<2;i++){b.add(sph(10,8),'#7f9bb0',1.08+i*.6,2.08,.11,{s:[.09,.22,.012]});b.add(sph(10,8),'#7f9bb0',1.32+i*.6,2.08,.11,{s:[.09,.22,.012]})}});
 OR.board=d=>{const g=c.getContext('2d'),W=640;g.fillStyle='#0f2233';g.fillRect(0,0,W,360);g.fillStyle='#1f9a86';g.fillRect(0,0,W,74);g.textAlign='center';g.fillStyle='#ffffff';g.font='800 44px '+F;g.fillText('LỊCH MỔ HÔM NAY',W/2,53);
  if(d.total){g.fillStyle='#7ff0cf';g.font='800 150px '+F;g.fillText(d.total,W*.27,232);g.fillStyle='#ffd23f';g.fillText(d.mine,W*.73,232);g.fillStyle='#d6e6f2';g.font='700 38px '+F;g.fillText('ca của khoa',W*.27,296);g.fillText('ca của bác',W*.73,296);g.fillStyle='#2c4a63';g.fillRect(W/2-2,100,4,210)}
  else{g.fillStyle='#8fb0c8';g.font='800 52px '+F;g.fillText('Chưa có ca mổ',W/2,222)}
  if(d.demo){g.fillStyle='#8fb0c8';g.font='600 25px '+F;g.fillText('số liệu ví dụ',W/2,344)}bt.needsUpdate=true};
}
const SCOPE=canvas(256,160,(g,W,H)=>{const q=g.createRadialGradient(W/2,H/2,8,W/2,H/2,86);q.addColorStop(0,'#f2a08c');q.addColorStop(.6,'#cf6557');q.addColorStop(1,'#7d2f2c');g.fillStyle='#0a0d12';g.fillRect(0,0,W,H);g.save();g.beginPath();g.arc(W/2,H/2,76,0,7);g.clip();g.fillStyle=q;g.fillRect(0,0,W,H);g.strokeStyle='#f7c5a8';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(60,60);g.bezierCurveTo(100,20,130,110,200,66);g.stroke();g.strokeStyle='#a8322f';g.lineWidth=3;g.beginPath();g.moveTo(70,110);g.quadraticCurveTo(120,70,190,118);g.stroke();for(const [a,b,x,y] of [[40,150,112,88],[220,150,146,92]]){g.strokeStyle='#cfd8e2';g.lineWidth=8;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke()}g.restore()});
inRoom(CO,()=>{const X=CO.LX+.17,Z=CO.LZ+.17;
  lowWall(.02,Z,.36,Z);lowWall(2.64,Z,X+.15,Z);lowWall(X,-.32,X,Z+.15);door(S,null,1.5,-.02,Z,0,1.95,2.3,BLUE,'#dfe6ee');bx(S,2.1,.22,.42,'#d9d3c6',1.5,-.42,Z+.36);
  // bàn mổ
  S.at(3.1,0,1.95,0,()=>{bx(S,.95,.12,.62,'#c3ced9',0,0,0,{b:.04});bx(S,.4,.62,.34,['#e6ecf2','#aab6c3'],0,.1,0,{b:.05,k:1});bx(S,2.3,.1,.8,'#c9d3dd',0,.72,0,{b:.03});bx(S,2.26,.12,.76,'#33435a',0,.81,0,{b:.05});bx(S,.42,.1,.4,'#33435a',-1.12,.86,0,{b:.05})});
  // đèn mổ có chân ở phía sau
  S.at(3.2,0,.55,0,()=>{bx(S,.7,.1,.5,'#dfe6ed',0,0,0,{b:.04});limb(S,[0,.1,0],[0,3.46,0],.05,STEEL);ball(S,.09,'#f4f7fa',0,3.46,0);limb(S,[0,3.46,0],[-.85,3.58,.8],.04,'#eef2f6');limb(S,[0,3.46,0],[.45,3.58,.8],.04,'#eef2f6');for(const [x,z,y] of [[-.85,.8,3.58],[.45,.8,3.58]]){limb(S,[x,y,z],[x,y-.32,z+.32],.03,STEELD);S.add(lathe([[0,-.05],[.33,-.05],[.39,-.05],[.38,.02],[.17,.12],[0,.13]],24),['#ffffff','#d3dce5'],x,y-.38,z+.4,{r:[.22,0,0]})}});
  // giàn nội soi
  S.at(5.15,0,.75,-.35,()=>{for(const x of [-.36,.36])for(const z of [-.26,.26])caster(x,z);bx(S,.86,1.2,.62,['#f4f7fa','#cfd8e2'],0,.16,0,{b:.05,k:1});for(let i=0;i<3;i++){bx(S,.72,.2,.03,['#dbe7f0','#33435a','#dbe7f0'][i],0,.36+i*.3,.31,{b:.02});raw(S,.1,.04,.01,['#5bc27a','#59e0b0','#f0b429'][i],.22,.44+i*.3,.33)}limb(S,[0,1.34,-.1],[0,1.7,-.1],.05,STEELD);bx(S,1.2,.78,.08,'#2b3240',0,1.56,0,{b:.03});panel(1.1,.68,SCOPE,0,1.95,.045,0,{lit:false})});
  // máy gây mê
  S.at(.62,0,1.0,.75,()=>{for(const x of [-.32,.32])for(const z of [-.26,.26])caster(x,z);bx(S,.8,.9,.6,['#eef3f7','#c6d1dc'],0,.16,0,{b:.05,k:1});for(let i=0;i<3;i++)raw(S,.6,.18,.02,i%2?'#dfe8ef':'#8fd0c9',0,.26+i*.24,.3);bx(S,.88,.06,.66,TEAL,0,1.06,0);bx(S,.7,.5,.1,'#2b3240',.02,1.3,-.1,{b:.03});limb(S,[0,1.1,-.12],[0,1.35,-.12],.04,STEELD);panel(.6,.4,ECG,.02,1.55,-.043,0,{lit:false});for(const x of [-.24,-.08])S.add(cyl(.055,.055,.24,10),x<-.1?'#f0b429':'#4f8fe0',x,1.2,.18)});
  // bàn dụng cụ
  S.at(4.75,0,2.75,.1,()=>{limb(S,[0,.08,0],[0,.82,0],.035,STEEL);bx(S,.6,.06,.36,STEEL,0,0,0);bx(S,.95,.05,.56,'#e6ecf2',0,.82,0,{b:.02});raw(S,.86,.015,.48,'#2f9c8c',0,.87,0);for(let i=0;i<6;i++){limb(S,[-.34+i*.13,.9,-.16],[-.32+i*.13,.9,.12],.012,'#f4f7fa');S.add(tor(.025,.009,0,4,8),'#dbe3ea',-.32+i*.13,.9,.15,{r:[1.571,0,0]})}});
});
/* phần chỉ hiện khi có ca mổ: người bệnh phủ săng, chùm sáng đèn mổ */
{const g=new T.Group(),b=new Batch();g.position.set(CO.X+3.1,FY,CO.Z+1.95);
 b.add(rbox(1.75,.3,.98,.13),['#3fb0a0','#257e71'],.24,1.02,0,{k:1});b.add(sph(14,10),'#3fb0a0',.2,1.1,0,{s:[.55,.2,.36]});bx(b,.4,.02,.3,'#f0c9a8',.15,1.285,0);bx(b,.03,.56,1.0,'#3fb0a0',-.68,1.0,0,{b:.01});for(const z of [-.49,.49])b.add(rbox(1.75,.42,.04,.015),['#38a595','#257e71'],.24,.8,z,{k:1});
 b.add(sph(14,10),'#f0c4a0',-1.08,1.12,0,{s:.2});b.add(new T.SphereGeometry(1,14,8,0,6.2832,0,1.5),'#8fd3e6',-1.12,1.14,0,{s:.215,r:[0,0,.9]});b.add(sph(10,7),'#d9f3f0',-.98,1.27,0,{s:[.1,.07,.09]});
 for(const [x,z,a] of [[.02,.12,.5],[.3,.12,-.5]])limb(b,[x,1.28,z-.1],[x-Math.sin(a)*.3,1.62,z+.24],.014,'#4a5160');
 const m=b.mesh(MAT.solid,true,true);g.add(m);
 const head=new T.MeshBasicMaterial({color:'#aeb9c4'});for(const [x,z,y] of [[-.75,-.2,3.2],[.55,-.2,3.2]]){const d=new T.Mesh(new T.CircleGeometry(.32,24),head);d.position.set(x,y-.055,z);d.rotation.x=1.571+.22;scene.add(d);d.position.x+=g.position.x;d.position.z+=g.position.z;d.position.y+=FY}
 const ct=canvas(8,64,(q,W,H)=>{const r=q.createLinearGradient(0,0,0,H);r.addColorStop(0,'rgba(255,250,225,.55)');r.addColorStop(1,'rgba(255,250,225,.02)');q.fillStyle=r;q.fillRect(0,0,W,H)}),cone=new T.MeshBasicMaterial({map:ct,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
 for(const [x,z] of [[-.75,-.2],[.55,-.2]]){const h=1.95,q=new T.Mesh(new T.CylinderGeometry(.29,.7,h,24,1,true),cone),A=V3(x,3.12,z),B=V3(.2,1.25,0),d=A.clone().sub(B).normalize();q.position.copy(A).add(B).multiplyScalar(.5);q.quaternion.setFromUnitVectors(V3(0,1,0),d);q.renderOrder=4;g.add(q)}
 g.visible=false;scene.add(g);OR.g=g;OR.on=v=>{g.visible=v;head.color.set(v?'#fffbe8':'#aeb9c4');if(v)head.color.multiplyScalar(5)};OR.cone=v=>{cone.opacity=v}}


/* ===== Phòng Lab: bãi cỏ giữa Phòng chuyên môn và Phòng chức năng. BS Minh, BS Đỉnh làm việc ở đây ===== */
floorOf(LAB,tiles('#c9c0ea','#d5cdf1','#ebe6fb'));
const DNA=canvas(360,216,(g,W,H)=>{g.fillStyle='#14263f';g.fillRect(0,0,W,H);g.lineCap='round';for(let i=0;i<15;i++){const x=20+i*11.5,a=i*.52,y=Math.sin(a)*42;g.strokeStyle=['#ffd23f','#7ff0cf','#ff8fb0','#8fd0ff'][i%4];g.lineWidth=4;g.beginPath();g.moveTo(x,104-y);g.lineTo(x,104+y);g.stroke()}
  for(const s of [-1,1]){g.strokeStyle=s<0?'#7ff0cf':'#8fd0ff';g.lineWidth=8;g.beginPath();for(let i=0;i<=60;i++){const u=i/60;g.lineTo(20+u*161,104+s*Math.sin(u*14*.52)*42)}g.stroke()}
  g.fillStyle='#1f3a5c';rrect(g,206,26,134,84,8);g.fill();g.strokeStyle='#ffb02e';g.lineWidth=5;g.lineJoin='round';g.beginPath();[[216,96],[238,82],[258,88],[282,58],[304,64],[330,38]].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();['#ff7a8a','#ffd23f','#7ff0cf','#8fd0ff','#b79bff'].forEach((c,i)=>{g.fillStyle=c;const h=[26,44,34,54,40][i];g.fillRect(212+i*26,190-h,17,h)});lines(g,20,172,150,2,'#3d5c80')});
const MOLE=clip((g,W)=>{g.fillStyle='#8a6bd6';g.fillRect(0,0,W,30);const A=[[45,86,15,'#8a6bd6'],[84,64,12,'#f0a53a'],[114,92,15,'#2fa39a'],[96,134,13,'#e4585f'],[52,128,12,'#4f8fe0']];g.strokeStyle='#8d9cae';g.lineWidth=6;g.beginPath();A.forEach((a,i)=>{const b=A[(i+1)%5];g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])});g.stroke();for(const a of A){g.fillStyle=a[3];g.beginPath();g.arc(a[0],a[1],a[2],0,7);g.fill()}lines(g,20,168,110,3)});
/* màn hình simulator: bài tập chuyển vòng, hai dụng cụ */
const SIMV=canvas(384,240,(g,W,H)=>{g.fillStyle='#0c1522';g.fillRect(0,0,W,H);g.save();g.beginPath();g.arc(140,128,98,0,7);g.clip();const q=g.createRadialGradient(140,120,10,140,128,105);q.addColorStop(0,'#f7b3a0');q.addColorStop(.65,'#d9766a');q.addColorStop(1,'#7c2f35');g.fillStyle=q;g.fillRect(0,0,W,H);
  g.fillStyle='#f4e6d2';g.beginPath();g.ellipse(140,156,72,30,0,0,7);g.fill();[[100,150,'#2fa39a'],[128,166,'#f0b429'],[158,146,'#4f8fe0'],[184,164,'#8a6bd6']].forEach(([x,y,c],i)=>{g.strokeStyle='#8a94a2';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x,y-26);g.stroke();if(i!==2){g.strokeStyle=c;g.lineWidth=7;g.beginPath();g.ellipse(x,y-4,13,6,0,0,7);g.stroke()}});
  g.strokeStyle='#4f8fe0';g.lineWidth=7;g.beginPath();g.ellipse(150,98,14,8,.3,0,7);g.stroke();for(const [a,b,x,y] of [[30,210,136,98],[262,206,166,104]]){g.strokeStyle='#dfe6ee';g.lineWidth=11;g.beginPath();g.moveTo(a,b);g.lineTo(x+(a-x)*.22,y+(b-y)*.22);g.stroke();g.lineWidth=5;for(const s of [-5,5]){g.beginPath();g.moveTo(x+(a-x)*.22,y+(b-y)*.22);g.lineTo(x+s*.4,y+s);g.stroke()}}g.restore();
  g.fillStyle='#7ff0cf';g.font='700 21px \"Be Vietnam Pro\",sans-serif';g.textAlign='left';g.fillText('SIMULATOR',252,42);[['#7ff0cf',.86],['#ffd23f',.64],['#8fd0ff',.74]].forEach(([c,v],i)=>{g.fillStyle='#22344c';rrect(g,254,64+i*34,112,14,7);g.fill();g.fillStyle=c;rrect(g,254,64+i*34,112*v,14,7);g.fill()});g.fillStyle='#ffffff';g.font='800 40px \"Be Vietnam Pro\",sans-serif';g.fillText('92',254,212);g.fillStyle='#8fa6c0';g.font='600 17px \"Be Vietnam Pro\",sans-serif';g.fillText('điểm',308,210)});
const LILAC={up:'#f3effc',band:'#b7a2e6',base:'#6f5ab0'};
/* lọ hoá chất nút tròn, bình tam giác, ống nghiệm */
const jar=(b,x,y,z,c,s)=>{s=s||1;b.add(cyl(.07*s,.07*s,.17*s,12),[light(c,.25),c],x,y+.085*s,z);b.add(cyl(.045*s,.045*s,.05*s,10),'#f7f9fb',x,y+.195*s,z);raw(b,.07*s,.07*s,.01,'#ffffff',x,y+.05*s,z+.068*s)};
const flask=(b,x,y,z,c,s)=>{b.add(lathe([[0,0],[.13,0],[.14,.02],[.07,.15],[0,.15]],16),[light(c,.2),c],x,y,z,{s});b.add(lathe([[.071,.15],[.036,.22],[.034,.3],[.046,.315],[.046,.33],[0,.33]],16),['#f4fbfe','#cfe9f3'],x,y,z,{s})};
const rackT=(b,x,y,z,cs)=>{const w=cs.length*.075+.05;for(const h of [.02,.13])bx(b,w,.025,.1,'#eef2f6',x,y+h,z,{b:.008});for(const s of [-1,1])bx(b,.02,.15,.1,'#dfe5ec',x+s*w/2,y,z,{b:.006});cs.forEach((c,i)=>{const X=x-(cs.length-1)*.0375+i*.075;b.add(cap(.024,.13,8),c,X,y+.115,z);b.add(cyl(.026,.026,.05,8),'#eaf7fb',X,y+.215,z)})};
const scope_=(b)=>{bx(b,.3,.05,.38,DARK,0,0,0,{b:.02});bx(b,.1,.46,.1,['#f7f9fb','#cdd6e0'],0,.04,-.14,{b:.035,k:1});bx(b,.11,.09,.3,'#f4f7fa',0,.43,-.03,{b:.035});bx(b,.24,.025,.22,'#2f3542',0,.19,.05,{b:.008});raw(b,.09,.008,.05,'#bfe6f5',0,.216,.05);b.add(cyl(.045,.05,.07,12),STEELD,0,.4,.07);for(const s of [-1,1])b.add(cyl(.017,.013,.1,8),s<0?'#f0b429':'#dfe5ec',s*.028,.325,.07,{r:[0,0,s*.18]});limb(b,[0,.47,-.08],[0,.66,-.2],.045,'#eef2f6');for(const s of [-1,1])b.add(cyl(.033,.03,.1,10),DARK,s*.045,.69,-.222,{r:[-.58,0,0]});for(const s of [-1,1])b.add(cyl(.05,.05,.03,14),STEELD,s*.075,.15,-.14,{r:[0,0,1.571]})};
tallWall(LAB,'w',LILAC,(b,g)=>{const L=LAB.LZ;bx(b,2.1,1.3,.1,'#2b3240',L-2.85,1.72,.06,{b:.04});panel(1.96,1.17,DNA,L-2.85,2.37,.12,0,{to:g,lit:false})});
tallWall(LAB,'n',LILAC,(b,g)=>{for(const y of [1.78,2.42]){bx(b,2.5,.07,.34,'#ffffff',2.05,y,.2,{b:.02});for(const s of [-1.05,1.05])bx(b,.05,.16,.26,'#cdd6e0',2.05+s,y-.15,.17,{b:.01})}
  ['#8a6bd6','#2fa39a','#f0a53a','#e4585f','#4f8fe0','#5bc27a','#f58aa6','#8a6bd6'].forEach((c,i)=>jar(b,.98+i*.3,1.85,.22,c,1.25));[['#4f8fe0',1.05],['#5bc27a',1.5],['#e4585f',1.95]].forEach(([c,x])=>flask(b,x,2.49,.22,c,1.05));['#8a6bd6','#f0b429','#2fa39a','#4f8fe0'].forEach((c,i)=>bx(b,.09,.36-(i%2)*.05,.25,c,2.42+i*.1,2.49,.19,{b:.015}));
  clipboard(b,g,4.0,2.2,.84,1.22,MOLE);roofSign(b,g,2.75,4.0,'PHÒNG LAB')});
inRoom(LAB,()=>{const X=LAB.LX+.17,Z=LAB.LZ+.17;
  lowWall(2.1,Z,X+.15,Z);lowWall(X,-.32,X,Z+.15);bx(S,.32,.9,.3,[CREAM,'#e2d3ba'],-.17,-.3,Z,{b:.06,k:1});door(S,null,1.06,-.02,Z,0,1.78,2.3,BLUE,'#dfe6ee');bx(S,1.95,.22,.42,'#d9d3c6',1.06,-.42,Z+.36);
  // bàn thí nghiệm dọc tường
  S.at(2.45,0,.48,0,()=>{bx(S,3.1,.84,.7,['#f4f6fa','#cfd6e2'],0,0,0,{k:1});bx(S,3.2,.09,.8,'#6f5ab0',0,.84,0,{b:.03});for(let i=0;i<4;i++){bx(S,.68,.66,.03,'#ffffff',-1.14+i*.76,.09,.35,{b:.012});raw(S,.2,.03,.03,STEELD,-1.14+i*.76,.62,.38)}
    S.at(-1.2,.93,.04,.35,()=>scope_(S),1.05);rackT(S,-.66,.93,.12,['#e4585f','#f0b429','#5bc27a','#4f8fe0','#8a6bd6']);rackT(S,-.66,.93,-.12,['#8a6bd6','#4f8fe0','#5bc27a','#f0b429','#e4585f']);
    S.at(1.18,.93,-.02,-.3,()=>{S.add(lathe([[0,0],[.25,0],[.27,.05],[.27,.2],[.2,.3],[0,.33]],24),['#f7f9fb','#c6d0dc'],0,0,0);bx(S,.2,.09,.04,DARK,0,.07,.255,{b:.012});raw(S,.1,.035,.01,'#7ff0cf',0,.1,.278);ball(S,.035,DARK,0,.33,0)})});
  monitor(2.5,.93,.42,Math.PI,SCR_BARS,.8);kb(2.5,.93,.74,0);
  // tủ an toàn sinh học
  S.at(5.6,0,.5,0,()=>{bx(S,1.5,.84,.72,['#eef2f6','#c3ccd8'],0,0,0,{b:.04,k:1});bx(S,1.56,.09,.8,STEEL,0,.84,0,{b:.025});for(const s of [-1,1])bx(S,.09,1.06,.72,['#fbfcfe','#dce3eb'],s*.72,.93,0,{b:.03,k:1});bx(S,1.36,1.0,.06,'#dff3f8',0,.94,-.3);bx(S,1.56,.36,.78,['#fbfcfe','#dce3eb'],0,1.94,0,{b:.05,k:1});bx(S,1.2,.05,.03,'#6f5ab0',0,2.1,.385);LAMPS.add(rbox(1.2,.04,.1,.015),'#ffffff',0,1.92,.1);flask(S,-.36,.94,0,'#5bc27a',1.1);flask(S,-.06,.94,-.06,'#8a6bd6',1.3);rackT(S,.36,.94,.02,['#e4585f','#f0b429','#4f8fe0','#5bc27a'])});
  panel(1.34,.46,GLASS,5.6,1.7,.86,0,{rx:-.08});
  leafy(10.9,.65,.9,'#f6f8fa');leafy(3.0,8.2,.85,'#f6f8fa');leafy(10.85,6.25,.8,'#f6f8fa');
  // tủ hoá chất cửa kính
  S.at(7.45,0,.42,0,()=>{bx(S,1.15,2.2,.62,['#fbfcfe','#d3dbe5'],0,0,0,{b:.05,k:1});for(const s of [-1,1]){raw(S,.46,1.15,.02,'#dff0f7',s*.27,.9,.315);raw(S,.46,.66,.02,'#eef2f6',s*.27,.12,.315);raw(S,.03,.22,.03,STEELD,s*.07,1.3,.33)}for(let r=0;r<3;r++){raw(S,1.0,.02,.02,'#b9c8d4',0,.92+r*.38,.33);for(let i=0;i<7;i++)raw(S,.075,.17+.05*((i+r)%2),.02,['#8a6bd6','#2fa39a','#f0a53a','#e4585f','#4f8fe0'][(i*2+r)%5],-.42+i*.14,.94+r*.38,.33)}});
  // kệ sách của ĐD Thông, sát tường bắc bên phải
  S.at(9.5,0,.36,0,()=>{bx(S,1.75,2.0,.5,['#fbfcfe','#d9dfe9'],0,0,-.04,{b:.04,k:1});raw(S,1.59,1.8,.02,'#cfc6ea',0,.12,.212);for(let r=0;r<4;r++){bx(S,1.63,.05,.34,'#ffffff',0,.1+r*.46,.07,{b:.01});for(let i=0;i<11;i++){if((i*3+r*5)%11===0)continue;bx(S,.1,.3+.05*((i+r)%3),.26,['#6f5ab0','#4f8fe0','#2fa39a','#f0a53a','#e4585f','#f4f1e8'][(i+r*2)%6],-.7+i*.14,.15+r*.46,.1,{b:.01});raw(S,.05,.07,.01,'#ffffff',-.7+i*.14,.27+r*.46,.235)}}bx(S,1.83,.07,.58,'#6f5ab0',0,2.0,-.02,{b:.02})});
  // bàn thấp sát tường đông: máy in, kính hiển vi, giá ống nghiệm
  S.at(11.0,0,4.1,-Math.PI/2,()=>{bx(S,2.5,.72,.58,['#f4f6fa','#cfd6e2'],0,0,0,{k:1,b:.03});bx(S,2.6,.08,.68,'#6f5ab0',0,.72,0,{b:.03});bx(S,.62,.26,.44,['#f7f9fb','#cdd6e0'],-.85,.8,0,{b:.05});raw(S,.44,.02,.3,'#ffffff',-.85,1.07,.04);rackT(S,-.1,.8,.06,['#e4585f','#f0b429','#5bc27a','#4f8fe0','#8a6bd6']);flask(S,.4,.8,.05,'#4f8fe0',.95);flask(S,.66,.8,-.08,'#5bc27a',.8);S.at(1.02,.8,0,.5,()=>scope_(S))});
  // góc sofa: ghế dài, hai ghế đơn quanh bàn trà, thảm
  {const sofa=(w,c)=>{const l=light(c,.14),d=dark(c,.16),n=Math.max(1,Math.round((w-.4)/.8)),cw=(w-.44)/n;for(const x of [-w/2+.16,w/2-.16])for(const z of [-.32,.32])S.add(cyl(.04,.03,.14,8),'#6b4a34',x,.07,z);bx(S,w,.26,.92,[c,d],0,.12,0,{b:.08,k:1});bx(S,w,.72,.26,[l,d],0,.26,-.36,{b:.11,k:1});for(const s of [-1,1])bx(S,.24,.5,.9,[l,d],s*(w/2-.12),.2,.02,{b:.1,k:1});for(let i=0;i<n;i++){const x=-(n-1)*cw/2+i*cw;bx(S,cw-.03,.18,.66,[l,c],x,.36,.1,{b:.07});bx(S,cw-.06,.4,.18,[l,c],x,.52,-.18,{b:.08,r:[-.14,0,0]})}};
   const cush=(x,c,r)=>bx(S,.36,.34,.14,[light(c,.15),c],x,.56,.02,{b:.07,r:[-.3,0,r]});
   bx(S,3.5,.03,1.75,'#8f79d3',8.3,0,7.55,{b:.01});bx(S,3.26,.034,1.51,'#e9e2fa',8.3,0,7.55,{b:.01});
   S.at(8.3,0,6.5,0,()=>{sofa(2.7,'#2f9f97');cush(-.86,'#f0b429',.18);cush(.86,'#f58aa6',-.18)});
   S.at(6.2,0,7.55,Math.PI/2,()=>{sofa(1.12,'#f0a04a')});S.at(10.4,0,7.5,-Math.PI/2,()=>{sofa(1.12,'#f0a04a')});
   S.at(8.3,0,7.7,0,()=>{bx(S,1.5,.07,.72,['#ffffff','#e3def5'],0,.42,0,{b:.03});bx(S,1.52,.03,.74,'#6f5ab0',0,.39,0,{b:.01});bx(S,1.2,.05,.5,'#d9cff3',0,.16,0,{b:.02});for(const x of [-.64,.64])for(const z of [-.26,.26])S.add(cyl(.03,.03,.42,8),STEEL,x,.21,z);
    bx(S,.42,.025,.3,'#b9c4d0',-.36,.49,.04,{b:.008});bx(S,.42,.28,.025,DARK,-.36,.505,-.13,{b:.01,r:[-.2,0,0]});raw(S,.37,.23,.01,'#8fd0ff',-.36,.53,-.11,{r:[-.2,0,0]});S.add(cyl(.05,.045,.1,12),'#f58aa6',.1,.54,.16);S.add(cyl(.05,.045,.1,12),'#8fd0ff',.56,.54,-.12);bx(S,.3,.03,.22,'#f0b429',.36,.49,.12,{b:.008,r:[0,.3,0]})})}
  // dàn nội soi simulator: cột máy, màn hình, hộp tập, dụng cụ, bàn đạp
  S.at(.12,0,6.1,Math.PI/2,()=>{
   bx(S,3.0,.03,2.75,'#8f79d3',0,0,1.4,{b:.01});bx(S,2.8,.034,2.55,'#dcd2f7',0,0,1.4,{b:.01});
   S.at(-.98,0,.48,0,()=>{for(const x of [-.34,.34])for(const z of [-.24,.24])caster(x,z);bx(S,.84,1.42,.6,['#f7f9fb','#cdd6e0'],0,.14,0,{b:.05,k:1});[['#33435a','#59e0b0'],['#dbe7f0','#f0b429'],['#33435a','#8fd0ff'],['#dbe7f0','#e4585f']].forEach(([c,l],i)=>{bx(S,.7,.24,.03,c,0,.24+i*.32,.3,{b:.02});raw(S,.1,.05,.01,l,.22,.34+i*.32,.32);S.add(cyl(.045,.045,.03,12),STEEL,-.22,.36+i*.32,.32,{r:[1.571,0,0]})});bx(S,.92,.06,.68,'#6f5ab0',0,1.56,0,{b:.02});bx(S,.34,.2,.3,['#ffffff','#cdd6e0'],.05,1.62,0,{b:.04})});
   limb(S,[.12,.05,.3],[.12,1.7,.3],.055,STEEL);bx(S,.8,.08,.5,'#dfe6ed',.12,0,.34,{b:.03});bx(S,1.72,1.1,.1,'#2b3240',.2,1.38,.4,{b:.04});panel(1.6,.98,SIMV,.2,1.93,.457,0,{lit:false});
   // bàn nâng và hộp tập nội soi có miếng da silicone
   S.at(.2,0,1.5,0,()=>{bx(S,1.1,.09,.66,'#c3ced9',0,0,0,{b:.03});bx(S,.3,.66,.28,['#eef2f6','#b6c1cd'],0,.09,0,{b:.05,k:1});bx(S,1.86,.1,.9,['#ffffff','#dfe5ec'],0,.74,0,{b:.04});bx(S,1.9,.04,.94,'#6f5ab0',0,.72,0,{b:.02});
    bx(S,1.36,.13,.74,['#2f7de0','#2361b5'],.05,.84,0,{b:.05});bx(S,1.26,.3,.66,['#fbfcfe','#d3dbe5'],.05,.94,0,{b:.13,k:1});bx(S,.94,.07,.5,['#f6cfae','#e6b48f'],.05,1.21,.02,{b:.03});for(const s of [-1,1])bx(S,.05,.16,.3,'#2f7de0',.05+s*.64,1.02,0,{b:.02});raw(S,.5,.07,.01,'#7ff0cf',.05,1.04,.335);
    for(const [x,z] of [[-.2,.12],[.3,.12],[.05,-.02],[.16,.2]]){S.add(cyl(.06,.06,.12,14),'#ffffff',x,1.32,z);S.add(cyl(.042,.042,.02,12),'#4f8fe0',x,1.39,z)}
    // hai dụng cụ và ống soi
    for(const [x,s] of [[-.2,-1],[.3,1]]){limb(S,[x,1.34,.12],[x+s*.34,1.72,.42],.026,STEEL);limb(S,[x+s*.34,1.72,.42],[x+s*.47,1.86,.53],.065,s<0?'#e4585f':'#f0b429');limb(S,[x+s*.47,1.86,.53],[x+s*.5,1.7,.66],.034,DARK);S.add(tor(.075,.024,0,7,16),DARK,x+s*.51,1.63,.71,{r:[.4,s*.5,0]});S.add(tor(.075,.024,0,7,16),DARK,x+s*.58,1.9,.62,{r:[.4,s*.5,0]})}
    limb(S,[.05,1.36,-.02],[.05,1.66,-.1],.026,DARK);bx(S,.13,.2,.13,['#f7f9fb','#cdd6e0'],.05,1.62,-.12,{b:.03});limb(S,[.05,1.8,-.12],[-.5,1.66,-.34],.018,'#3d4350');limb(S,[-.5,1.66,-.34],[-.8,1.2,-.5],.018,'#3d4350');
    limb(S,[.8,.8,-.3],[.8,1.5,-.3],.03,STEEL);limb(S,[.8,1.5,-.3],[.12,1.72,-.14],.026,STEEL)});
   for(const x of [-.05,.4])bx(S,.3,.08,.36,['#f0b429','#4f8fe0'][x>0?1:0],x,.03,2.35,{b:.03,r:[.12,0,0]});
   });
  // tủ lạnh mẫu
  S.at(.5,0,1.3,Math.PI/2,()=>{bx(S,.84,1.86,.72,['#fbfcfe','#d3dbe5'],0,.06,0,{b:.05,k:1});raw(S,.64,1.36,.02,'#2c4a63',0,.42,.36);for(let r=0;r<4;r++){raw(S,.62,.02,.03,'#dfe8ef',0,.46+r*.33,.372);for(let i=0;i<5;i++)raw(S,.08,.17,.02,['#8fd0ff','#ff8fb0','#7ff0cf','#ffd23f','#b79bff'][(i+r*2)%5],-.24+i*.12,.48+r*.33,.372)}bx(S,.04,.5,.05,STEELD,.37,.9,.38,{b:.015});raw(S,.16,.05,.01,'#7ff0cf',0,1.82,.362)});
  // bàn giữa phòng
  S.at(5.1,0,3.9,0,()=>{bx(S,3.3,.8,.62,['#f4f6fa','#cfd6e2'],0,0,0,{k:1,b:.03});bx(S,3.4,.09,.74,'#6f5ab0',0,.8,0,{b:.03});for(let i=0;i<5;i++){bx(S,.58,.6,.03,'#ffffff',-1.26+i*.63,.1,.31,{b:.012});raw(S,.16,.03,.03,STEELD,-1.26+i*.63,.58,.34)}
    S.at(.62,.89,.04,Math.PI+.25,()=>scope_(S));flask(S,-.72,.89,.1,'#2fa39a',.95);flask(S,-.44,.89,-.1,'#f0a53a',.8);flask(S,1.42,.89,-.02,'#8a6bd6',.9);rackT(S,1.06,.89,.16,['#4f8fe0','#f0b429','#e4585f','#5bc27a']);rackT(S,-.1,.89,.2,['#e4585f','#8a6bd6','#5bc27a']);for(const [x,z] of [[-.7,-.2],[-.1,-.08]]){S.add(cyl(.09,.09,.02,18),'#eaf7fb',x,.9,z);S.add(cyl(.07,.07,.022,18),'#f5b8c6',x,.902,z)}S.add(cyl(.13,.15,.05,18),'#3d4350',-1.3,.915,0)});
});
/* mô hình DNA quay chậm trên bàn giữa */
{const b=new Batch(),n=13,g=new T.Group();for(let i=0;i<n;i++){const a=i*.5,y=.05+i*.048,x=Math.cos(a)*.11,z=Math.sin(a)*.11;limb(b,[x,y,z],[-x,y,-z],.009,['#ffd23f','#f58aa6','#8fd0ff','#9be3c1'][i%4]);ball(b,.029,'#8a6bd6',x,y,z,{n:8,m:6});ball(b,.029,'#2fa39a',-x,y,-z,{n:8,m:6})}limb(b,[0,0,0],[0,.66,0],.008,STEEL);
 const m=b.mesh(MAT.solid,true,false);g.add(m);g.position.set(LAB.X+3.8,FY+.94,LAB.Z+3.9);scene.add(g);LAB.dna=g;anim.push(t=>{g.rotation.y=t*.5})}

/* ---------- sân vườn ---------- */
const HG=['#34692f','#5c9a38','#a6d158'],RND=['#3d7a34','#6aaa3e','#b5dd65'];
function blossom(x,y,z,n,s,c,cc){const t=Math.abs(n.y)>.95?V3(1,0,0):V3(0,1,0),u=V3().crossVectors(t,n).normalize(),v=V3().crossVectors(n,u);for(let i=0;i<5;i++){const a=i*1.2566,d=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a)).addScaledVector(n,.25);leaf(x,y,z,d,n,s,s*.95,c)}S.add(sph(6,5),cc||'#ffd23f',x+n.x*s*.2,y+n.y*s*.2,z+n.z*s*.2,{s:s*.3})}
function fbush(x,z,r,c,o){o=o||{};const y=(o.y||0)+r*.55;clump(x,y,z,r,o.g||GREEN,o.lite?{rows:5,n:13,ln:.5}:{rows:7,n:20,ln:.36});const n=o.n||10;for(let i=0;i<n;i++){const th=.25+1.15*Math.sqrt((i+.4)/n),ph=i*2.4+x,N=V3(Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph));blossom(x+N.x*r*1.06,y+N.y*r*.88,z+N.z*r*1.06,N,(o.s||.17),Array.isArray(c)?c[i%c.length]:c,o.c)}}
const topi=(x,z,r)=>clump(x,r*.74,z,r,RND,{rows:11,n:34,ln:.2,w:1.05,sy:.92});
function hedge(x0,z0,x1,z1,h,w){w=w||.85;h=h||.8;const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0);S.at((x0+x1)/2,0,(z0+z1)/2,a,()=>{bx(S,L,h,w,[HG[1],HG[0]],0,0,0,{b:.16,k:1,mt:5});
  const put=(x,y,z,n,dn)=>{const t=Math.min(1,y/h*.62+rr(0,.38));leaf(x,y,z,dn.addScaledVector(n,.4),n,rr(.28,.38),.3,mix(HG[1],HG[2],t))};
  for(let x=-L/2+.08;x<L/2;x+=.25){for(const s of [-1,1])for(let r=0;r<3;r++)put(x+rr(-.06,.06),h*(.96-r*.3),s*(w/2+.0),V3(0,.1,s),V3(rr(-.3,.3),-1,0));for(let z=-w/2+.14;z<w/2;z+=.24)put(x+rr(-.08,.08),h+.0,z,V3(0,1,0),V3(rr(-1,1),0,rr(-1,1)).normalize())}
  for(const s of [-1,1])for(let z=-w/2+.1;z<w/2;z+=.24)for(let r=0;r<3;r++)put(s*L/2,h*(.96-r*.3),z,V3(s,.1,0),V3(0,-1,rr(-.3,.3)))})}
const NL=[];            // đèn toả sáng ban đêm: [x, y, z, cỡ quầng sáng, cỡ vệt sáng dưới đất]
const PK_='#f58aa6',YE='#ffcf3a',WHF='#ffffff',RE='#f26d6d',ORF='#ff9d3f';
function flowerBox(x,z,len,ry,cs,o){o=o||{};S.at(x,0,z,ry,()=>{bx(S,len,.36,.82,o.stone?['#dcd3c2','#b9ae9b']:['#b9774a','#8f5632'],0,0,0,{b:.08,k:1});bx(S,len+.08,.1,.9,o.stone?'#ece5d7':'#c98a5c',0,.3,0,{b:.04});raw(S,len-.16,.03,.68,'#6b4630',0,.39,0);const n=Math.round(len/.78);for(let i=0;i<n;i++)fbush(-len/2+len*(i+.5)/n,rr(-.04,.04),.44,cs[i%cs.length],{y:.3,n:o.n||6,s:.16,c:o.c&&o.c[i%o.c.length]})})}
function bench(x,z,ry){S.at(x,0,z,ry,()=>{for(const s of [-1,1]){const X=s*.86;limb(S,[X,0,.3],[X,.5,.26],.04,'#454d5a');limb(S,[X,0,-.34],[X,.5,-.24],.04,'#454d5a');limb(S,[X,.5,-.24],[X,1.16,-.42],.04,'#454d5a');limb(S,[X,.48,-.24],[X,.48,.3],.04,'#454d5a');limb(S,[X,.5,.28],[X,.78,.3],.035,'#454d5a');limb(S,[X,.78,.3],[X,.82,-.28],.045,'#454d5a')}for(let i=0;i<4;i++)bx(S,1.96,.07,.13,['#cf8f58','#b0713f'],0,.49,-.2+i*.155,{b:.025});for(let i=0;i<4;i++)bx(S,1.96,.13,.06,['#cf8f58','#b0713f'],0,.62+i*.15,-.28-i*.042,{b:.025,r:[-.25,0,0]})})}
function pot(x,z,s,kind,c){S.add(lathe([[0,0],[.2,0],[.29,.4],[.34,.42],[.34,.52],[.28,.52],[.26,.42],[0,.42]],14),c||'#d9834e',x,0,z,{s});if(kind==='tulip'){for(let i=0;i<9;i++){const a=i*2.4,q=.05+.16*Math.sqrt(i/9),X=x+Math.sin(a)*q*s,Z=z+Math.cos(a)*q*s,h=rr(.5,.75)*s;tulip(X,.42*s,Z,h,[RE,ORF,'#f4564e'][i%3],s)}}else for(let i=0;i<14;i++){const a=i*2.4,e=.8+i*.12;leaf(x,.42*s,z,V3(Math.sin(a),e,Math.cos(a)),V3(-Math.sin(a)*e,1,-Math.cos(a)*e),s*rr(.6,.85),.2*s,mix('#3f9447','#b1e070',rnd()))}}
function tulip(x,y,z,h,c,s){s=s||1;limb(S,[x,y,z],[x,y+h,z],.014*s,'#5aa83e');for(let i=0;i<2;i++){const a=i*3+x*5;leaf(x,y,z,V3(Math.cos(a)*.5,1,Math.sin(a)*.5),V3(0,.2,1),h*.75,.12*s,'#62b045')}for(let i=0;i<5;i++){const a=i*1.257;leaf(x+Math.cos(a)*.03,y+h-.02,z+Math.sin(a)*.03,V3(Math.cos(a)*.28,1,Math.sin(a)*.28),V3(Math.cos(a),.1,Math.sin(a)),.2*s,.17*s,c)}}
function picket(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0),n=Math.round(L/.36);S.at((x0+x1)/2,0,(z0+z1)/2,a,()=>{for(let i=0;i<=n;i++){const X=-L/2+L*i/n;bx(S,.18,.66,.07,['#d29a64','#a96d40'],X,0,0,{b:.02});S.add(cyl(0,.13,.16,4),'#d29a64',X,.73,0,{r:[0,.785,0],s:[1,1,.4]})}for(const y of [.2,.48])bx(S,L,.09,.06,'#b9794a',0,y,-.06)})}
function pillar(x,z,h){bx(S,.62,h||1.0,.62,['#e4dccb','#b9ae9a'],x,0,z,{b:.04,k:1});bx(S,.8,.16,.8,'#f0eadc',x,h||1.0,z,{b:.04});bx(S,.6,.1,.6,'#f6f1e5',x,(h||1.0)+.16,z,{b:.04})}
const bollard=(x,z)=>{S.add(cyl(.2,.22,.1,14),'#4a5160',x,.05,z);S.add(cyl(.16,.16,.78,14),['#6a7382','#474e5b'],x,.46,z);LAMPS.add(cyl(.165,.165,.1,14),'#ffffff',x,.78,z);NL.push([x,.8,z,1.1,2.6]);ball(S,.165,'#5a6372',x,.85,z,{s:[.165,.1,.165]})};
function fingerpost(x,z,items,c){S.add(cyl(.32,.36,.12,18),STEELD,x,.06,z);S.add(cyl(.075,.085,3.5,12),['#c3ccd6','#97a3b1'],x,1.8,z);ball(S,.1,'#dfe5ec',x,3.56,z);items.forEach(([t,fg,ry],i)=>S.at(x,2.95-i*.62,z,ry,()=>{const s=new T.Shape();[[0,-.23],[1.3,-.23],[1.62,0],[1.3,.23],[0,.23]].forEach((p,k)=>k?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));S.add(ext(s,.08,.015),c||'#f4f6f8',.02,0,-.04,{k:.9});const tx=canvas(300,92,(g,W,H)=>{g.fillStyle=c||'#f4f6f8';g.fillRect(0,0,W,H);g.fillStyle=fg;g.font='800 58px '+F;g.textAlign='center';g.fillText(t,W/2,66,W-20)});panel(1.16,.36,tx,.7,0,.062,0);panel(1.16,.36,tx,.7,0,-.062,Math.PI)}))}
function lampPost(x,z){NL.push([x,3.0,z,2.3,6.4]);S.add(cyl(.2,.26,.22,12),'#3f4753',x,.11,z);S.add(cyl(.12,.16,.2,12),'#4a5360',x,.3,z);S.add(cyl(.06,.08,2.3,10),'#4a5360',x,1.5,z);S.add(cyl(.16,.08,.12,6),'#3f4753',x,2.7,z);LAMPS.add(cyl(.22,.15,.5,6),'#ffffff',x,3.0,z);for(let i=0;i<6;i++){const a=i*1.047+.52;limb(S,[x+Math.sin(a)*.155,2.75,z+Math.cos(a)*.155],[x+Math.sin(a)*.23,3.25,z+Math.cos(a)*.23],.018,'#3f4753')}S.add(cyl(.05,.31,.26,6),'#3f4753',x,3.38,z);ball(S,.06,'#3f4753',x,3.56,z)}
function wheel(x,y,z,r,c){S.add(tor(r,.035,0,7,26),'#3a3f49',x,y,z);S.add(tor(r-.045,.012,0,5,24),'#c9d1da',x,y,z);ball(S,.035,'#8a93a0',x,y,z);for(let i=0;i<6;i++){const a=i*.5236;limb(S,[x-Math.cos(a)*r*.92,y-Math.sin(a)*r*.92,z],[x+Math.cos(a)*r*.92,y+Math.sin(a)*r*.92,z],.005,'#b9c2cc')}}
function bike(x,z,ry,c){S.at(x,0,z,ry,()=>{const r=.36;wheel(-.56,r,0,r);wheel(.56,r,0,r);const A=[-.56,r,0],B=[-.2,.82,0],C=[.36,.84,0],D=[-.06,.34,0],E=[.56,r,0],w=.028;limb(S,B,C,w,c);limb(S,B,D,w,c);limb(S,C,D,w,c);limb(S,A,D,w*.8,c);limb(S,A,B,w*.7,c);limb(S,C,E,w,c);limb(S,C,[.32,1.02,0],.02,STEELD);limb(S,[.32,1.02,-.22],[.32,1.02,.22],.02,STEELD);for(const s of [-1,1])limb(S,[.32,1.02,s*.22],[.2,1.0,s*.24],.026,DARK);limb(S,B,[-.22,.94,0],.02,STEELD);bx(S,.3,.07,.17,DARK,-.22,.94,0,{b:.03});S.add(cyl(.1,.1,.03,14),STEELD,-.06,.34,.05,{r:[1.571,0,0]})})}
function rack(x,z,n){S.at(x,0,z,0,()=>{bx(S,n*.7,.06,.1,STEELD,0,0,-.5);bx(S,n*.7,.06,.1,STEELD,0,0,.2);for(let i=0;i<n;i++){const X=-n*.35+.35+i*.7;S.add(tor(.35,.035,3.1416,7,16),STEEL,X,.45,-.15,{r:[0,1.571,0]});for(const z of [-.5,.2])S.add(cyl(.035,.035,.45,8),STEEL,X,.225,z)}})}

// phía tây và nam Phòng chuyên môn
bench(-24,-.6,Math.PI/2);fbush(-23.9,-3.0,.8,PK_);fbush(-23.6,-2.0,.62,YE);pot(-23.8,-4.6,1.35);
fbush(-18.7,-2.4,.8,PK_,{n:13});fbush(-18.9,-.2,.85,WHF,{n:13});fbush(-18.8,2.1,.85,PK_,{n:13});topi(-18.7,4.1,.62);
hedge(-18.0,6.4,-10.4,6.4,.8,.8);fbush(-9.0,5.7,.55,PK_,{n:9});topi(-9.0,6.6,.4);


// thùng rác
for(const [x,z,c] of [[-9.1,4.25,'#3f9a52'],[-9.1,3.4,'#8a93a0']])S.at(x,.0,z,Math.PI/2,()=>{S.add(lathe([[0,0],[.3,0],[.39,.82],[0,.82]],4),[c,dark(c,.2)],0,.06,0,{r:[0,.785,0],s:[1,1,.95]});bx(S,.66,.14,.64,light(c,.12),0,.86,0,{b:.05,r:[-.06,0,0]});for(const s of [-1,1])S.add(cyl(.1,.1,.06,12),'#2d323c',s*.27,.1,-.26,{r:[0,0,1.571]});panel(.3,.3,canvas(64,64,(g)=>{g.fillStyle=c;g.fillRect(0,0,64,64);g.strokeStyle='#fff';g.lineWidth=7;for(let i=0;i<3;i++){g.beginPath();g.arc(32,32,18,i*2.094+.25,i*2.094+1.75);g.stroke()}}),0,.5,.3,0,{rx:-.07})});
// phía đông Phòng chuyên môn
fingerpost(-3.4,-9.15+3.4,[['Lối ra','#2c3e55',.0],['Cấp cứu','#d8363f',.0]]);
topi(-15.6,-5.45,.5);topi(-13.4,-5.45,.5);topi(-11.2,-5.45,.5);topi(-9.0,-5.45,.5);topi(-6.8,-5.45,.5);topi(-4.8,-5.45,.5);
// phía bắc: xe điện cấp cứu, giá xe đạp
if(van)S.add(van,null,-7.1,0,-11.3);else S.at(-7.1,0,-11.3,0,()=>{const W1='#fbf8f0',Wd='#d9d3c4';bx(S,1.42,.3,2.9,[Wd,'#8d8a86'],0,.3,0,{b:.1});bx(S,1.46,.62,.95,[W1,Wd],0,.42,1.02,{b:.2});bx(S,1.2,.12,.08,DARK,0,.46,1.49);for(const s of [-1,1]){LAMPS.add(cyl(.11,.11,.05,14),'#ffffff',s*.5,.76,1.49,{r:[1.571,0,0]});for(const z of [-.95,.95]){S.add(cyl(.32,.32,.2,18),'#353a44',s*.66,.32,z,{r:[0,0,1.571]});S.add(cyl(.17,.17,.21,14),'#c9d1da',s*.66,.32,z,{r:[0,0,1.571]})}}
  raw(S,.12,.36,.02,'#e03a3f',0,.62,1.505);raw(S,.36,.12,.02,'#e03a3f',0,.74,1.505);bx(S,1.36,.06,2.0,W1,0,.6,-.35);for(const s of [-1,1]){for(const [z0,z1] of [[.7,.4],[-1.25,-1.2]])limb(S,[s*.66,.95,z0],[s*.64,2.1,z1],.035,W1);limb(S,[s*.67,.9,.62],[s*.67,1.15,.78],.02,DARK);bx(S,.07,.2,.16,DARK,s*.82,1.35,.68)}bx(S,1.5,.1,2.0,[W1,Wd],0,2.08,-.42,{b:.05});S.add(rbox(1.24,.86,.04,.02),['#d6f1fb','#9fd3ea'],0,1.5,.58,{r:[-.28,0,0]});bx(S,.9,.16,.26,['#5aa5f0','#2f74cf'],0,2.18,.1,{b:.06});bx(S,.3,.17,.27,'#ffffff',0,2.18,.1,{b:.05});
  for(const z of [-.1,-.95]){bx(S,1.16,.2,.46,'#4a5160',0,.66,z,{b:.07});bx(S,1.16,.56,.13,'#4a5160',0,.8,z-.26,{b:.06,r:[-.12,0,0]})}});
bike(-25.35,-10.3,1.5,'#e0643a');bike(-24.45,-10.25,1.6,'#3f86d6');bike(-23.55,-10.3,1.5,'#d9862f');bike(-22.65,-10.3,1.62,'#5bae5f');
// sân giữa: chòi gỗ, đài phun nước, ghế băng
S.at(1.55,0,-3.1,.39,()=>{const R=1.85,wd=['#c98a56','#9c623a'];S.add(cyl(R+.12,R+.18,.3,8),['#b9794a','#8f5a36'],0,.15,0,{r:[0,.3927,0]});S.add(cyl(R+.02,R+.02,.03,8),'#d9a06c',0,.315,0,{r:[0,.3927,0]});
  for(let i=0;i<8;i++){const a=i*.7854,X=Math.sin(a)*R,Z=Math.cos(a)*R;bx(S,.17,2.1,.17,wd,X,.3,Z,{b:.03,r:[0,a,0]});const b=a+.3927,D=R*Math.cos(.3927),w=2*R*Math.sin(.3927);S.at(Math.sin(b)*D,0,Math.cos(b)*D,b,()=>{bx(S,w,.16,.14,'#b9794a',0,2.26,0);if(i!==7){bx(S,w-.1,.08,.09,'#cf9460',0,.98,0);bx(S,w-.1,.07,.07,'#b9794a',0,.42,0);for(let k=0;k<7;k++)raw(S,.06,.5,.05,'#c98a56',-w/2+.18+k*(w-.36)/6,.46,0);bx(S,w-.35,.08,.36,'#cf9460',0,.72,-.28)}for(const s of [-1,1])limb(S,[s*(w/2-.08),1.9,0],[s*(w/2-.36),2.26,0],.04,'#a96d42')})}
  for(let i=0;i<8;i++){const a=i*.7854,b=a+.7854,R2=2.45,h0=2.36,h1=3.62,g=new T.BufferGeometry(),P=[],C=[];const n=6;for(let k=0;k<n;k++){const u=k/n,v=(k+1)/n,L=(t)=>{const r=R2*(1-t)+.14*t,y=h0+(h1-h0)*t;return [[Math.sin(a)*r,y,Math.cos(a)*r],[Math.sin(b)*r,y,Math.cos(b)*r]]},[p,q]=L(u),[s,t]=L(v),c=col(k%2?'#b9744a':'#c98257'),sh=.94+.1*((i*3)%4)/4;for(const w of [p,q,s,q,t,s]){P.push(...w);C.push(c.r*sh,c.g*sh,c.b*sh)}}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();S.add(g,null,0,0,0,{mt:2});limb(S,[Math.sin(a)*2.45,h0+.02,Math.cos(a)*2.45],[Math.sin(a)*.14,h1+.02,Math.cos(a)*.14],.04,'#a5663f');limb(S,[Math.sin(a)*2.45,h0,Math.cos(a)*2.45],[Math.sin(b)*2.45,h0,Math.cos(b)*2.45],.06,'#a5663f')}
  S.add(cyl(2.36,2.36,.04,8),'#8f5a36',0,2.36,0,{r:[0,.3927,0],k:1});S.add(cyl(.17,.22,.16,10),'#a5663f',0,3.68,0);ball(S,.15,'#c98257',0,3.86,0);S.at(Math.sin(-.3927)*2.0,0,Math.cos(-.3927)*2.0,-.3927,()=>{bx(S,1.3,.2,.4,'#c08552',0,0,.2);bx(S,1.5,.1,.4,'#b17647',0,0,.55)})});
for(const [x,z,c,r] of [[-1.9,-2.5,RE,.4],[5.0,-2.5,RE,.4],[-1.6,-5.3,YE,.42],[4.7,-5.3,YE,.42]])fbush(x,z,r,c,{n:8});
ctree(-1.35,0,-4.0,.72,GREEN,1.1);ctree(4.45,0,-4.0,.72,GREEN,2.3);bench(-1.15,-1.0,0);bench(4.25,-1.0,0);hedge(-.6,-5.75,3.7,-5.75,.8,.7);
/* ===== đài nước giữa sân: tượng danh y ngồi trên bệ, hồ bầu dục, vành hoa ===== */
const PZ=[-1.1,3.55],PF=.78;
S.at(PZ[0],0,PZ[1],0,()=>{const ST=['#f6ecd8','#cdb995'],sx=1.42;
  S.add(cyl(2.98,3.02,.16,56),'#e7dfd0',0,.08,0,{s:[sx*PF,1,PF]});S.add(cyl(2.84,2.84,.05,56),'#4f8a35',0,.18,0,{s:[sx*PF,1,PF],mt:5});
  S.add(lathe([[1.9,.15],[2.14,.15],[2.14,.5],[2.2,.53],[2.2,.64],[1.9,.64],[1.87,.56],[1.87,.2]],56),['#fbf5e8','#cfc3ac'],0,0,0,{s:[sx*PF,1,PF]});
  S.add(cyl(1.9,1.9,.02,56),'#5cc9dc',0,.47,0,{s:[sx*PF,1,PF],k:1});S.add(lathe([[.98,0],[1.9,0]],56),'#8fe0ea',0,.484,0,{s:[sx*PF,1,PF],k:1});
  // bệ trụ
  S.add(lathe([[0,.2],[.86,.2],[.86,.6],[.8,.68],[.72,.74],[.62,.84],[.58,1.0],[.56,1.62],[.58,1.68],[.68,1.74],[.7,1.79],[.7,1.88],[0,1.88]],36),ST,0,0,0);
  bx(S,.62,.34,.05,'#b9a070',0,1.16,.575,{b:.02});
  S.at(0,1.6,0,0,()=>{
    // bán thân: đế nhỏ, ngực và vai áo giao lĩnh
    S.add(lathe([[0,.26],[.4,.26],[.4,.33],[.27,.39],[.24,.47],[.32,.55],[0,.55]],26),ST,0,0,0);
    S.add(lathe([[0,.47],[.26,.49],[.4,.58],[.52,.74],[.6,.92],[.62,1.04],[.58,1.16],[.47,1.27],[.32,1.36],[.2,1.42],[0,1.44]],36),ST,0,0,0,{s:[1.42,1,.84]});
    S.add(cyl(.17,.19,.2,14),'#efe2c8',0,1.36,.02);
    // đầu: trán cao, búi tóc, mày râu dài
    S.add(sph(26,20),['#f8efdd','#dccaa6'],0,1.86,.02,{s:[.54,.58,.52]});S.add(sph(20,14),'#e3d4b6',0,1.97,-.13,{s:[.55,.53,.46]});S.add(sph(14,10),'#e3d4b6',0,2.5,-.1,{s:[.2,.17,.2]});S.add(tor(.13,.035,0,6,16),'#e3d4b6',0,2.38,-.09,{r:[1.571,0,0]});
    for(const s of [-1,1]){S.add(sph(10,8),'#efe2c8',s*.54,1.82,.02,{s:[.08,.15,.1]});limb(S,[s*.1,2.02,.5],[s*.34,1.98,.42],.035,'#fffaf0',.018);limb(S,[s*.34,1.98,.42],[s*.43,1.8,.4],.02,'#fffaf0',.01);S.add(sph(10,7),'#5b4a35',s*.2,1.88,.495,{s:[.075,.032,.025]});limb(S,[s*.03,1.69,.55],[s*.26,1.56,.5],.045,'#fffaf0',.02);limb(S,[s*.26,1.56,.5],[s*.32,1.36,.47],.022,'#fffaf0',.01)}
    S.add(sph(10,8),'#f3e5c9',0,1.78,.55,{s:[.085,.1,.08]});limb(S,[-.08,1.62,.53],[.08,1.62,.53],.014,'#a8875c');
    S.add(sph(16,12),'#fffaf0',0,1.42,.36,{s:[.36,.24,.2]});for(const [x,l,r] of [[0,.9,.13],[-.13,.98,.11],[.13,.98,.11],[-.25,1.12,.08],[.25,1.12,.08]])limb(S,[x,1.42,.42],[x*.45,l,.5],r,'#fffaf0',.025)});
  for(let i=0;i<15;i++){const a=i*.41888,r=2.5*PF;fbush(Math.cos(a)*r*sx,Math.sin(a)*r,.3,[[PK_,WHF],[RE,PK_],[PK_,'#ffd0dd']][i%3],{y:.16,n:6,s:.18,lite:1})}
});
ctree(-3.75,0,1.6,.52,GREEN,.4);ctree(1.55,0,1.6,.52,GREEN,1.9);
fbush(7.1,6.0,.55,PK_,{n:10});topi(7.1,6.8,.34);
// quanh Phòng chức năng
flowerBox(12.9,6.3,2.4,0,[PK_,WHF,PK_]);flowerBox(14.5,3.4,2.5,Math.PI/2,[YE,RE,YE]);flowerBox(14.55,-3.2,2.5,Math.PI/2,[YE,PK_,YE]);lampPost(14.6,-5.4);lampPost(4.9,6.7);lampPost(-8.3,6.7);lampPost(-19.3,-5.5);lampPost(-24.3,-7.9);lampPost(-9.4,11.0);lampPost(10.4,11.0);
for(const SX of [17.6,-24])S.at(SX,0,-10.4,0,()=>{bx(S,4.1,.05,2.5,'#c9ccd0',0,0,-.05,{b:.01});for(const x of [-1.9,1.9]){S.add(cyl(.07,.08,2.2,10),STEELD,x,1.1,-.7);limb(S,[x,2.2,-.7],[x,2.5,.2],.05,STEELD);limb(S,[x,2.5,.2],[x,2.3,1.0],.05,STEELD)}for(let i=0;i<5;i++){const X=-1.95+i*.975,q=[];for(let k=0;k<=8;k++){const t=k/8;q.push([X,1.95+.62*Math.sin(.5+t*2.2),-1.0+2.1*t])}for(let k=0;k<8;k++)limb(S,q[k],q[k+1],.03,STEELD)}});
for(const SX of [17.6,-24]){const P=[],I=[];for(let k=0;k<=10;k++){const t=k/10;for(const x of [-1.95,1.95])P.push(SX+x,1.97+.62*Math.sin(.5+t*2.2),-10.4-1.0+2.1*t);if(k<10){const a=k*2;I.push(a,a+2,a+1,a+1,a+2,a+3)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({color:'#c9e9f4',transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}));scene.add(m)}
bike(16.4,-10.3,1.5,'#d9433f');bike(17.3,-10.25,1.6,'#e8a02f');bike(18.2,-10.3,1.5,'#3f86d6');bike(19.1,-10.3,1.62,'#5bae5f');
hedge(18.6,-6.2,18.6,-1.6,.95,.85);hedge(18.6,2.2,18.6,7.4,.95,.85);
// dải vườn phía nam
{const fl=(x,z,c,r)=>fbush(x,z,r||.36,c,{n:7,s:.17,lite:1}),tl=(x0,x1,z,d)=>{let i=0;for(let x=x0;x<=x1;x+=d)tulip(x+rr(-.05,.05),0,z+rr(-.07,.07),rr(.4,.56),[RE,ORF,PK_,'#c99af0',YE][i++%5],1.1)};
 // quanh đài nước
 [[-3.5,6.6,PK_],[-2.4,6.85,WHF],[-1.1,6.9,RE],[.2,6.85,YE],[1.3,6.6,PK_]].forEach(p=>fl(...p));tl(-3,.9,7.25,.32);fl(-1.1,1.15-.05,YE,.26);
 // cạnh Phòng chức năng
 [[5.15,4.15,RE],[5.2,5.35,YE],[6.15,6.6,WHF]].forEach(p=>fl(...p));tl(5.5,7.4,7.2,.3);
 // trước Phòng chuyên môn, Phòng Lab
 tl(-18.4,-9.2,7.15,.42);tl(-18.4,-9.7,-9.05,.36);fl(-22.5,-13.4,PK_,.5);fl(-22.5,-15.6,YE,.45);
 // thảm phía bắc, phía tây, phía đông
 [[-14.5,-5.5,PK_],[-12.3,-5.5,WHF],[-10.1,-5.5,YE],[-7.9,-5.5,PK_],[-5.8,-5.5,RE],[-2.6,-5.2,WHF],[-19.2,-4.2,YE],[-19.4,1,RE],[14.3,6.3,RE],[-23.6,-7,PK_,.5],[-23.7,1,YE,.5],[-23.4,7.6,RE,.5],[-19,12,PK_,.01+.45],[19.8,1,PK_,.5],[19.6,8.8,YE,.5],[16.6,12,PK_,.46]].forEach(p=>fl(...p));tl(-7,-4.4,12.35,.3);tl(9,11.4,12.5,.3)}
hedge(-20.5,11.9,-16.8,11.9,.65,.7);hedge(-13.0,11.9,-10.2,11.9,.65,.7);hedge(8.9,11.9,11.6,11.9,.65,.7);hedge(15.2,11.9,18.6,11.9,.65,.7);bench(-7.4,11.5,0);fbush(-5.6,11.7,.5,PK_,{n:9});fbush(-.4,11.5,.5,YE,{n:9});fbush(6.0,11.5,.5,PK_,{n:9});for(let i=0;i<12;i++)tulip(7.6+(i%6)*.3-.6,0,12.3+Math.floor(i/6)*.36,rr(.42,.6),[RE,'#c99af0',PK_,ORF][i%4],1.1);
fingerpost(5.3,10.9,[['Lối ra','#ffffff',.0]],'#3f86c9');pillar(.75,12.4,1.25);pillar(4.85,12.4,1.25);
for(const [x,z,s,c] of [[-23.2,-3.6,1.0,GREEN],[-23.4,4.4,1.0,DEEP],[-24.6,-17.6,1.1,DEEP],[-19.0,-22.1,1.15,GREEN],[-12.4,-22.0,1.15,DEEP],[17.4,-15.4,1.05,GREEN],[18.6,-21.6,1.1,DEEP],[20.0,-4.0,.95,DEEP],[20.0,4.6,.95,GREEN],[-15.0,11.7,.9,GREEN],[-3.0,11.7,.9,DEEP],[13.4,11.7,.9,GREEN]])tree(x,0,z,s,c,x);
for(let i=0;i<90;i++){const p=ISL[i%ISL.length],q=p[Math.floor(rnd()*p.length)],N=[rr(-1,1),rr(-1,1)];const x=q[0]+N[0]*.9,z=q[1]+N[1]*.9;if(S&&!inside(x,z,p))continue;tuft(x,0,z,rr(.2,.32))}
function inside(x,z,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
for(let i=0;i<70;i++){const a=rnd()*6.283,r=rr(18,27);const x=-1+Math.cos(a)*r*1.1,z=Math.sin(a)*r*.75;if(z>-10.4&&z<14.3&&x>-21.8&&x<18)continue;if(x>-26.2&&x<-5&&z<-8&&z>-19.8)continue;if(x>-5.4&&x<15.2&&z<-8.6&&z>-24)continue;tuft(x,0,z,rr(.28,.44))}

/* ---------- sân bóng đá (Thể thao): phía bắc khuôn viên, giữa bãi xe và nhà để xe đạp ----------
   Dựng sau cùng và dùng hạt giống ngẫu nhiên riêng, nên cây cỏ đã có giữ nguyên dáng. */
const FLD={X:1.4,Z:-12.4,HX:5.3,HZ:3.3,CX:3.8,CZ:2.1},SPORT={};
{const sd=seed;seed=2026;
 /* cả sân dựng theo cỡ cũ rồi phóng FK lần quanh tâm mới, để người trên sân bằng cỡ nhân viên */
 const FK=1.76,FC=[4.9,-14.9],FM=new T.Matrix4().makeTranslation(FC[0],0,FC[1]).multiply(new T.Matrix4().makeScale(FK,FK,FK)).multiply(new T.Matrix4().makeTranslation(-FLD.X,0,-FLD.Z));
 const WORLD=scene;{const scene=new T.Group();scene.matrixAutoUpdate=false;scene.matrix.copy(FM);WORLD.add(scene);S.st.push(FM);
 const {X:FX,Z:FZ,HX,HZ,CX:LX,CZ:LZ}=FLD,PXU=150,TW=Math.round(HX*2*PXU),TH=Math.round(HZ*2*PXU);
 // mặt sân: gạch đỏ quanh, viền xi măng, sân cỏ xanh, vạch trắng
 const tex=canvas(TW,TH,(g,W,H)=>{const u=v=>v*PXU,cx=W/2,cz=H/2;
  g.fillStyle='#9c5442';g.fillRect(0,0,W,H);
  const bw=.32*PXU,bh=.16*PXU;for(let j=0;j*bh<H;j++)for(let i=-1;i*bw<W;i++){g.fillStyle=pick(['#c0735a','#b0654f','#c9826a','#b86c55','#a95f4b','#c47a61']);g.fillRect(i*bw+(j&1?bw/2:0)+2,j*bh+2,bw-4,bh-4)}
  g.globalAlpha=.16;for(let i=0;i<70;i++){const r=rr(20,70),x=rr(0,W),y=rr(0,H),q=g.createRadialGradient(x,y,0,x,y,r);const c0=pick(['#ffffff','#5a2a1e']);q.addColorStop(0,c0);q.addColorStop(1,c0+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}g.globalAlpha=1;
  const cw=LX+.2,ch=LZ+.2;g.fillStyle='#e9e3d7';rrect(g,cx-u(cw),cz-u(ch),u(cw*2),u(ch*2),6);g.fill();g.strokeStyle='#c9c0b0';g.lineWidth=3;g.stroke();
  g.fillStyle='#55ad43';g.fillRect(cx-u(LX),cz-u(LZ),u(LX*2),u(LZ*2));{const n=10,sw=u(LX*2)/n;for(let i=0;i<n;i+=2){g.fillStyle='#62bb4f';g.fillRect(cx-u(LX)+i*sw,cz-u(LZ),sw,u(LZ*2))}}   // cỏ xanh, sọc cắt cỏ
  g.save();g.beginPath();g.rect(cx-u(LX),cz-u(LZ),u(LX*2),u(LZ*2));g.clip();
  for(let i=0;i<150;i++){const r=rr(14,50),x=rr(cx-u(LX),cx+u(LX)),y=rr(cz-u(LZ),cz+u(LZ)),q=g.createRadialGradient(x,y,0,x,y,r);const c0=pick(['#8fd46a40','#3f8f3333','#a6e07a33']);q.addColorStop(0,c0);q.addColorStop(1,c0.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
  for(let i=0;i<1400;i++){g.fillStyle=pick(['rgba(220,255,200,.3)','rgba(40,100,30,.2)']);g.fillRect(rr(cx-u(LX),cx+u(LX)),rr(cz-u(LZ),cz+u(LZ)),2,2)}
  g.restore();
  g.strokeStyle='#fbf8f2';g.lineWidth=u(.075);g.lineJoin='round';const ix=LX-.16,iz=LZ-.16;
  g.strokeRect(cx-u(ix),cz-u(iz),u(ix*2),u(iz*2));
  g.beginPath();g.moveTo(cx,cz-u(iz));g.lineTo(cx,cz+u(iz));g.stroke();
  g.beginPath();g.arc(cx,cz,u(.85),0,6.2832);g.stroke();g.fillStyle='#fbf8f2';g.beginPath();g.arc(cx,cz,u(.09),0,6.2832);g.fill();
  for(const s of [-1,1]){const ex=cx+s*u(ix),bx0=cx+s*u(ix-1.25);g.beginPath();g.moveTo(ex,cz-u(1.55));g.lineTo(bx0+s*u(.45)*0,cz-u(1.55));g.lineTo(bx0,cz-u(1.05));g.lineTo(bx0,cz+u(1.05));g.lineTo(bx0,cz+u(1.55));g.lineTo(ex,cz+u(1.55));g.stroke();
   g.beginPath();g.arc(cx+s*u(ix-1.75),cz,u(.08),0,6.2832);g.fill()}
 });
 tex.anisotropy=8;
 bx(S,HX*2,.035,HZ*2,['#a35a46','#7d4334'],FX,0,FZ,{b:.015,k:1});
 {const m=new T.Mesh(new T.PlaneGeometry(HX*2,HZ*2),new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:3,roughness:.88}));m.rotation.x=-Math.PI/2;m.position.set(FX,.037,FZ);m.receiveShadow=true;scene.add(m)}
 bx(S,1.5,.03,.5,['#c0735a','#9c5442'],FX,0,FZ+HZ+.2,{b:.01});            // lối vào nối vỉa hè
 // khung thành ống trắng và lưới
 const WP='#f4f6f8',netT=canvas(64,64,(g,W,H)=>{g.clearRect(0,0,W,H);g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=5;for(const p of [0,32,64]){g.beginPath();g.moveTo(p,0);g.lineTo(p,H);g.stroke();g.beginPath();g.moveTo(0,p);g.lineTo(W,p);g.stroke()}});
 netT.wrapS=netT.wrapT=T.RepeatWrapping;
 const netM=new T.MeshLambertMaterial({map:netT,transparent:true,alphaTest:.25,side:T.DoubleSide,depthWrite:false});
 for(const s of [-1,1]){const gx=FX+s*(LX-.16),bx2=gx+s*.8,gw=1.0,gh=1.2;
  for(const z of [-gw,gw]){limb(S,[gx,0,FZ+z],[gx,gh,FZ+z],.05,WP);limb(S,[gx,gh,FZ+z],[bx2,.02,FZ+z],.04,WP);limb(S,[gx,.03,FZ+z],[bx2,.03,FZ+z],.035,WP);ball(S,.06,WP,gx,gh,FZ+z)}
  limb(S,[gx,gh,FZ-gw],[gx,gh,FZ+gw],.05,WP);limb(S,[bx2,.03,FZ-gw],[bx2,.03,FZ+gw],.035,WP);
  const P=[],UV=[],tri=(a,b,c)=>{for(const p of [a,b,c]){P.push(...p);UV.push((p[0]*s+p[1])*3,p[2]*3)}};
  const A=[gx,gh,FZ-gw],B=[gx,gh,FZ+gw],C=[bx2,.03,FZ+gw],D=[bx2,.03,FZ-gw];tri(A,B,C);tri(A,C,D);
  for(const z of [-gw,gw])tri([gx,.03,FZ+z],[gx,gh,FZ+z],[bx2,.03,FZ+z]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.computeVertexNormals();
  const m=new T.Mesh(g,netM);m.renderOrder=2;scene.add(m)}
 // hàng rào sắt xanh, vòng trang trí
 const IR='#5f7d63',IRD='#46604a';
 function iron(x0,z0,x1,z1,h){const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0),n=Math.max(1,Math.round(L/1.05));
  S.at((x0+x1)/2,0,(z0+z1)/2,a,()=>{for(let i=0;i<=n;i++){const X=-L/2+L*i/n;bx(S,.09,h,.09,[IR,IRD],X,0,0,{b:.02});ball(S,.065,IR,X,h+.04,0)}
   for(const y of [.12,h-.1])bx(S,L,.05,.05,IR,0,y,0,{b:.015});
   for(let i=0;i<n;i++){const X=-L/2+L*(i+.5)/n;S.add(tor(.2,.016,0,5,18),IRD,X,h*.52,0,{s:[1.25,1,1]});for(const d of [-.18,.18])limb(S,[X+d*1.5,.14,0],[X+d*1.5,h-.12,0],.012,IRD)}})}
 const x0=FX-HX,x1=FX+HX,z0=FZ-HZ,z1=FZ+HZ,gate0=FX-.75,gate1=FX+.75;
 iron(x0,z0,x1,z0,.6);iron(x0,z0,x0,z1,.52);iron(x1,z0,x1,z1,.52);iron(x0,z1,gate0,z1,.52);iron(gate1,z1,x1,z1,.52);
 // cổng có bảng tên
 {const SG=canvas(512,112,(g,W,H)=>{g.fillStyle='#2f7de0';rrect(g,0,0,W,H,26);g.fill();g.fillStyle='#ffffff';rrect(g,9,9,W-18,H-18,19);g.fill();g.fillStyle='#1d3b66';g.font='800 64px '+F;g.textAlign='center';g.fillText('SÂN BÓNG ĐÁ',W/2,79,W-50)});
  for(const x of [gate0,gate1]){bx(S,.13,2.05,.13,['#3a86d8','#2a66b0'],x,0,z1,{b:.03});ball(S,.09,'#ffd23f',x,2.12,z1)}
  bx(S,1.9,.46,.17,'#2f7de0',FX,1.62,z1,{b:.05});panel(1.78,.39,SG,FX,1.85,z1+.091,0);panel(1.78,.39,SG,FX,1.85,z1-.091,Math.PI)}
 // ghế cầu thủ có mái che, giỏ bóng
 S.at(FX-1.3,0,z0+.62,0,()=>{const YF='#f4c534',YD='#d9a521';for(const x of [-1.05,1.05]){bx(S,.12,1.62,.12,[YF,YD],x,0,.28,{b:.03});bx(S,.12,1.9,.12,[YF,YD],x,0,-.3,{b:.03})}
  bx(S,2.4,.08,.95,['#4f9bf0','#2f74cf'],0,1.86,0,{b:.03,r:[-.28,0,0]});bx(S,2.42,.12,.1,YF,0,1.7,.5,{b:.03,r:[-.28,0,0]});
  const BK=canvas(256,128,(g,W,H)=>{g.fillStyle='#fdf6df';g.fillRect(0,0,W,H);[['#4fb3ff',30,40,70],['#ffd23f',120,70,60],['#6bd07a',190,30,55],['#ff7a6b',70,95,45]].forEach(([c,x,y,r])=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.2832);g.fill()});g.fillStyle='#1d3b66';g.font='800 30px '+F;g.fillText('ĐỘI NHÀ',18,118)});
  bx(S,2.0,1.0,.06,'#fdf6df',0,.62,-.32,{b:.02});panel(1.94,.94,BK,0,1.12,-.285,0);
  bx(S,2.0,.1,.42,['#e0483f','#b3352e'],0,.46,-.05,{b:.04});for(const x of [-.8,0,.8])bx(S,.08,.46,.3,'#c9cfd6',x,0,-.05,{b:.02});bx(S,2.0,.36,.08,'#e0483f',0,.6,-.24,{b:.03})});
 S.at(FX+.6,0,z0+.55,0,()=>{bx(S,.62,.46,.46,['#ffd23f','#e0a91c'],0,0,0,{b:.05});bx(S,.66,.06,.5,'#3f86d6',0,.44,0,{b:.02});for(const [x,z] of [[-.13,-.08],[.14,.05],[0,.12]])ball(S,.14,'#ffffff',x,.56,z);ball(S,.05,'#262a33',-.13,.67,-.08);ball(S,.05,'#262a33',.14,.67,.05)});
 // ghế đá
 const stone=(x,z,ry)=>S.at(x,0,z,ry,()=>{for(const s of [-1,1])bx(S,.26,.34,.36,['#d4d0c6','#a9a499'],s*.52,0,0,{b:.06});bx(S,1.5,.14,.5,['#e6e2d8','#bdb7aa'],0,.33,0,{b:.07})});
 stone(FX+2.6,z0+.55,0);stone(FX-2.6,z1-.52,Math.PI);
 // bụi cây quanh sân, cây hoa vàng ở góc
 for(const [x,z,r] of [[x0+.55,z0+.55,.5],[x0+.55,z0+1.55,.45],[x1-.55,z0+.55,.5],[x1-.55,z0+1.5,.45],[x0+.55,z1-.55,.5],[x0+.55,z1-1.5,.45],[x1-.55,z1-.55,.5],[x1-.55,z1-1.5,.45],[FX+4.1,z0+.52,.46],[FX-3.6,z0+.52,.42],[FX+3.4,z1-.5,.44],[FX+4.4,z1-.48,.4],[FX-3.6,z1-.5,.42]])topi(x,z,r*.72);
 for(const [x,z] of [[x0+.5,FZ+.95],[x1-.5,FZ-.95]])fbush(x,z,.4,[WHF,'#d9f2b0'],{n:7,c:['#ffd23f','#ffffff']});
 S.st.pop();const TX=-7.0,TZ=-17.4;tree(TX,0,TZ,1.0,['#2f6f32','#5aa83c','#ffd84a'],.6);for(let i=0;i<14;i++){const a=i*2.4,h=rr(2.2,3.6);ball(S,rr(.09,.13),pick(['#ffd23f','#ffe36b','#f9c51e']),TX+Math.cos(a)*rr(.6,1.5),h,TZ+Math.sin(a)*rr(.6,1.5))}
 lampPost(FC[0]+HX*FK-.8,FC[1]-HZ*FK+.8);S.st.push(FM);
 /* ===== khán đài nhỏ có cờ: phía bắc, ngoài hàng rào ===== */
 const ST={X:FX+2.35,Z:z0-1.05,L:3.6};
 S.at(ST.X,0,ST.Z,0,()=>{const L=ST.L,CON=['#e4e0d6','#b9b3a6'],SC=['#e0483f','#2f7de0','#f4c534'];
  for(let i=0;i<3;i++){const z=.5-i*.46,y=.3*(i+1);bx(S,L,y,.46,CON,0,0,z,{b:.03});
   for(let j=0;j<7;j++){const x=-L/2+.3+j*(L-.6)/6,c=SC[(i+j)%3];bx(S,.36,.09,.3,[c,dark(c,.2)],x,y,z+.03,{b:.03});bx(S,.36,.3,.06,[c,dark(c,.25)],x,y+.05,z-.15,{b:.025})}}
  bx(S,L+.1,1.05,.12,['#3f86d6','#2a66b0'],0,0,-.96,{b:.03});
  for(const x of [-L/2,L/2]){bx(S,.1,2.5,.1,['#d4d9df','#9aa3ad'],x,0,-.96,{b:.02});bx(S,.1,2.1,.1,['#d4d9df','#9aa3ad'],x,0,.66,{b:.02})}
  bx(S,L+.36,.07,1.86,['#4f9bf0','#2f74cf'],0,2.27,-.15,{b:.025,r:[.22,0,0]});
  for(const x of [-L/2+.06,-.6,.6,L/2-.06])limb(S,[x,.03,.79],[x,.5,.79],.022,'#9aa3ad');limb(S,[-L/2+.06,.5,.79],[L/2-.06,.5,.79],.024,'#9aa3ad')});
 const flags=[];[['#e0483f','#ffffff'],['#2f7de0','#ffd23f'],['#2fa36b','#ffffff'],['#f39a2b','#1d3b66']].forEach(([a,b],i)=>{const x=ST.X-1.35+i*.9,z=ST.Z-1.03,y0=2.49;
  limb(S,[x,y0-.12,z],[x,y0+.95,z],.022,'#d4d9df');ball(S,.04,'#ffd23f',x,y0+.98,z);
  const tx=canvas(64,40,(g,W,H)=>{g.fillStyle=a;g.fillRect(0,0,W,H);g.fillStyle=b;if(i%2)g.fillRect(0,H*.5,W,H*.5);else{g.beginPath();g.moveTo(0,0);g.lineTo(W*.46,H/2);g.lineTo(0,H);g.closePath();g.fill()}});
  const geo=new T.PlaneGeometry(.56,.34,8,1);geo.translate(.28,0,0);const m=new T.Mesh(geo,new T.MeshLambertMaterial({map:tx,side:T.DoubleSide}));m.position.set(x+.02,y0+.76,z);scene.add(m);
  flags.push({m,p:geo.attributes.position,b:Float32Array.from(geo.attributes.position.array),ph:i*1.3})});
 anim.push(t=>{for(const f of flags){const P=f.p,B=f.b;for(let i=0;i<P.count;i++){const x=B[i*3];P.setZ(i,Math.sin(x*8-t*5.5+f.ph)*.07*(x/.56));P.setY(i,B[i*3+1]-Math.sin(x*5-t*3+f.ph)*.015*(x/.56))}P.needsUpdate=true;f.m.geometry.computeVertexNormals()}});

 /* ===== bảng tỉ số điện tử phía sau ghế cầu thủ: trận kế tiếp và kết quả gần nhất ===== */
 const SB={X:FX-1.3,Z:z0-.55};
 for(const x of [-.9,.9])bx(S,.14,2.1,.14,['#5a6372','#343b47'],SB.X+x,0,SB.Z,{b:.03});
 bx(S,2.44,1.34,.22,['#2b3240','#1c212b'],SB.X,1.98,SB.Z,{b:.06});bx(S,2.44,.09,.28,'#e0483f',SB.X,3.3,SB.Z,{b:.03});
 const sbC=document.createElement('canvas');sbC.width=640;sbC.height=320;const sbT=new T.CanvasTexture(sbC);sbT.colorSpace=T.SRGBColorSpace;sbT.anisotropy=8;
 {const m=new T.Mesh(new T.PlaneGeometry(2.26,1.13),new T.MeshBasicMaterial({map:sbT}));m.position.set(SB.X,2.65,SB.Z+.112);scene.add(m)}
 const p2=n=>String(n).padStart(2,'0'),dd=t=>{const d=new Date(t);return p2(d.getDate())+'/'+p2(d.getMonth()+1)},hm=t=>{const d=new Date(t);return p2(d.getHours())+':'+p2(d.getMinutes())};
 function board(d){const g=sbC.getContext('2d'),W=640,H=320;g.clearRect(0,0,W,H);g.fillStyle='#0d1422';g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,.04)';for(let y=3;y<H;y+=7)for(let x=3;x<W;x+=7)g.fillRect(x,y,3,3);
  g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#ffd23f';g.font='800 34px '+F;g.fillText('BẢNG TỈ SỐ',W/2,44);
  g.fillStyle='#2c3a55';g.fillRect(W/2-2,66,4,H-84);g.fillRect(24,58,W-48,3);
  const col=(cx,lab,m,res)=>{g.fillStyle='#8fd0ff';g.font='700 26px '+F;g.fillText(lab,cx,98);
   if(!m){g.fillStyle='#6f7d96';g.font='700 30px '+F;g.fillText('Chưa có',cx,190);return}
   g.fillStyle='#ffffff';g.font='800 44px '+F;g.fillText((m.h||'?')+'  ·  '+(m.a||'?'),cx,158);
   if(res){g.fillStyle='#ffb02e';g.font='800 70px '+F;g.fillText(m.sc[0]+' - '+m.sc[1],cx,238);g.fillStyle='#b9c6dc';g.font='600 26px '+F;g.fillText(dd(m.t),cx,286)}
   else{g.fillStyle='#ffb02e';g.font='800 54px '+F;g.fillText(hm(m.t),cx,226);g.fillStyle='#b9c6dc';g.font='600 30px '+F;g.fillText('Ngày '+dd(m.t),cx,278)}};
  col(W/4,'KẾT QUẢ',d&&d.last,1);col(W*3/4,'TRẬN KẾ',d&&d.next,0);sbT.needsUpdate=true}
 board(null);

 /* ===== đèn sân: bốn cột ở hai đầu sân, tự bật buổi tối ===== */
 const LH=new Batch(),heads=[],TL=.35;
 for(const [x,z] of [[x0-.25,z0-.2],[x1+.25,z0-.2],[x0-.25,FZ+.9],[x1+.25,FZ-1.2]]){
  S.add(cyl(.17,.21,.2,10),'#9aa3ad',x,.1,z);S.add(cyl(.05,.07,2.95,10),['#d4d9df','#8d96a1'],x,1.67,z);
  const a=Math.atan2(FX-x,FZ-z);S.at(x,3.12,z,a,()=>{bx(S,1.0,.58,.12,['#4a5360','#2f3540'],0,-.29,0,{b:.03,r:[TL,0,0]});limb(S,[0,-.5,-.12],[0,-.15,-.03],.035,'#5a6372')});
  LH.at(x,3.12,z,a,()=>{for(const [lx,ly] of [[-.25,.13],[.25,.13],[-.25,-.13],[.25,-.13]])LH.add(cyl(.1,.1,.03,14),'#ffffff',lx,ly*Math.cos(TL)-.07*Math.sin(TL),ly*Math.sin(TL)+.07*Math.cos(TL),{r:[1.571+TL,0,0]})});
  heads.push(V3(x+Math.sin(a)*.15,3.05,z+Math.cos(a)*.15))}
 const headM=new T.MeshBasicMaterial({color:'#8d96a1'});scene.add(LH.mesh(headM));
 const fl=[-1,1].map(s=>{const l=new T.PointLight('#fff3d6',0,20,1.2);l.position.set(FX+s*2.6,3.5,FZ);scene.add(l);return l});
 const poolT=canvas(256,128,(g,W,H)=>{for(const cx of [W*.3,W*.7]){const q=g.createRadialGradient(cx,H/2,0,cx,H/2,W*.42);q.addColorStop(0,'rgba(255,246,214,.85)');q.addColorStop(1,'rgba(255,246,214,0)');g.fillStyle=q;g.fillRect(0,0,W,H)}});
 const pool=new T.Mesh(new T.PlaneGeometry(LX*2.5,LZ*2.6),new T.MeshBasicMaterial({map:poolT,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));pool.rotation.x=-Math.PI/2;pool.position.set(FX,.06,FZ);pool.renderOrder=3;pool.visible=false;scene.add(pool);
 const glT=canvas(64,64,(g,W,H)=>{const q=g.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,244,210,.55)');q.addColorStop(1,'rgba(255,244,210,0)');g.fillStyle=q;g.fillRect(0,0,W,H)});
 const glows=heads.map(h=>{const s=new T.Sprite(new T.SpriteMaterial({map:glT,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));s.position.copy(h);s.scale.setScalar(1.7);s.visible=false;scene.add(s);return s});
 let lv=0;function lights(v){lv=v;fl.forEach(l=>l.intensity=v*11);pool.material.opacity=v*.3;pool.visible=v>0;headM.color.set(v>0?mix('#c9cfd6','#fffbe6',Math.min(1,v*1.5)):'#8d96a1');glows.forEach(s=>{s.material.opacity=v*.95;s.visible=v>0})}

 /* ===== cầu thủ nhỏ: hai đội chuyền bóng, sút, ăn mừng khi có bàn ===== */
 const SKN=['#f3c6a0','#e8b48a','#f6cdae','#d9a27a','#efbd94','#e2ab83'],HAIR=['#23202a','#3a2823','#1f1b20','#6b4226','#2a2535','#4a3020'];
 /* mô hình Blender ghi số vùng (áo, quần, da...) trong mt và độ sáng trong màu: tô lại theo từng người, ai trùng màu thì dùng chung lưới */
 const ZM=[4,4,6,4,0,7,8,8,6,4,4,4],TC={},tinted=(nm,c)=>{const k=nm+c.join();if(TC[k])return TC[k].clone();const g=model(nm);if(!g)return null;const Z=c.map(x=>col(x)),A=g.attributes.color.array,M=g.attributes.mt.array;for(let i=0;i<M.length;i++){const z=M[i],q=Z[z]||Z[0];A[i*3]*=q.r;A[i*3+1]*=q.g;A[i*3+2]*=q.b;M[i]=ZM[z]}return TC[k]=new T.Mesh(g,MAT.solid)};
 const pal=(sh,so,sk,sock,hair,glove)=>[sh,so,sk,sock,'#262a33',hair,'#2a1a18','#ffffff',sk,glove||sk,'#a03a3a',dark(sh,.3)];
 function kid(i,shirt,shorts,sock,glove){
  const mk=f=>{const b=new Batch();f(b);return b.mesh(MAT.solid,false,false)},sk=SKN[i%6],hr=HAIR[i%6],g=new T.Group();
  const PL=pal(shirt,shorts,sk,sock,hr,glove),MB=tinted('kBody',PL);
  const body=MB||mk(b=>{b.add(cap(.15,.17,10),[shirt,dark(shirt,.22)],0,.62,0,{s:[1,1,.78]});b.add(cyl(.15,.155,.15,12),[shorts,dark(shorts,.15)],0,.44,0,{s:[1,1,.8]});b.add(cyl(.05,.055,.07,8),sk,0,.86,0)});
  const leg=s=>{const m=MB?tinted('kLeg',PL):mk(b=>{limb(b,[0,0,0],[0,-.17,0],.055,sk);limb(b,[0,-.17,0],[0,-.33,0],.05,[sock,dark(sock,.15)]);b.add(sph(10,8),'#262a33',0,-.36,.035,{s:[.058,.045,.095]})});m.position.set(s*.075,.42,0);return m};
  const arm=s=>{const m=MB?tinted('kArm',PL):mk(b=>{ball(b,.05,shirt,0,0,0);limb(b,[0,0,0],[0,-.12,0],.048,shirt);limb(b,[0,-.12,0],[0,-.27,0],.038,sk);ball(b,glove?.055:.042,glove||sk,0,-.3,0)});m.position.set(s*.19,.77,0);return m};
  const head=new T.Group();head.position.y=.86;head.add(MB?tinted('kHead',PL):mk(b=>{b.add(sph(14,10),sk,0,.15,0,{s:[.155,.15,.15]});b.add(new T.SphereGeometry(1,14,8,0,6.2832,0,1.25),[light(hr,.1),hr],0,.165,-.012,{s:[.165,.16,.165]});
   for(const s of [-1,1]){ball(b,.022,'#1d1b22',s*.055,.15,.137);b.add(sph(6,5),sk,s*.15,.13,0,{s:[.03,.045,.035]})}}));
  const lL=leg(1),lR=leg(-1),aL=arm(1),aR=arm(-1);g.add(body,lL,lR,aL,aR,head);g.scale.setScalar(.92);scene.add(g);
  const sh=new T.Mesh(new T.CircleGeometry(.24,18),new T.MeshBasicMaterial({color:'#10240c',transparent:true,opacity:.24,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.renderOrder=2;scene.add(sh);
  return {g,body,lL,lR,aL,aR,head,sh,pos:V3(0,0,0),vel:V3(0,0,0),tg:V3(0,0,0),yaw:0,ph:i*1.7,dive:0,dv:0}}
 const ATT=[1,-1],GL=tm=>FX+ATT[tm]*(LX-.16),XA=FX-LX+.3,XB=FX+LX-.3,ZA=FZ-LZ+.28,ZB=FZ+LZ-.28,BR=.1,cl=(v,a,b)=>v<a?a:v>b?b:v,R2=(a,b)=>a+(b-a)*Math.random();
 const PLY=[];
 const mkp=(tm,gk,home,c)=>{const p=kid(PLY.length,...c);p.head.scale.setScalar(1.36);p.g.scale.setScalar(1.02);p.tm=tm;p.gk=gk;p.home=home;p.pos.set(home[0],0,home[1]);p.tg.copy(p.pos);p.yaw=tm?-1.571:1.571;PLY.push(p);return p};
 const KA=['#e0483f','#ffffff','#e0483f'],KB=['#2f7de0','#1d3b66','#ffffff'];
 mkp(0,0,[FX-1.25,FZ-.75],KA);mkp(0,0,[FX-1.0,FZ+.85],KA);mkp(1,0,[FX+1.25,FZ+.75],KB);mkp(1,0,[FX+1.0,FZ-.85],KB);
 mkp(0,1,[FX-LX+.55,FZ],['#f4c534','#262a33','#f4c534','#3a3f4a']);mkp(1,1,[FX+LX-.55,FZ],['#2fa36b','#262a33','#2fa36b','#ffffff']);
 const ballTx=canvas(128,64,(g,W,H)=>{g.fillStyle='#ffffff';g.fillRect(0,0,W,H);g.fillStyle='#262a33';for(const [x,y] of [[16,32],[48,12],[48,52],[80,32],[112,12],[112,52],[0,10],[128,10]]){g.beginPath();for(let k=0;k<5;k++){const a=k*1.2566-1.571;g.lineTo(x+Math.cos(a)*8,y+Math.sin(a)*8)}g.fill()}});
 const BALL=new T.Mesh(new T.SphereGeometry(BR,16,12),new T.MeshLambertMaterial({map:ballTx}));scene.add(BALL);
 const bsh=new T.Mesh(new T.CircleGeometry(.12,14),new T.MeshBasicMaterial({color:'#10240c',transparent:true,opacity:.28,depthWrite:false}));bsh.rotation.x=-Math.PI/2;bsh.renderOrder=2;scene.add(bsh);
 const BP=V3(FX,BR,FZ),_ax=V3(),_bq=new T.Quaternion();
 const SIM={st:'play',own:null,hold:1.2,fly:null,cel:0,tm:-1,wait:0,kick:null,goals:[0,0],clock:0};
 const field=()=>PLY.filter(p=>!p.gk),mates=p=>PLY.filter(q=>q.tm===p.tm&&!q.gk&&q!==p),keeper=tm=>PLY.find(q=>q.gk&&q.tm===tm);
 function give(p,h){SIM.own=p;SIM.hold=h||R2(.7,1.5);SIM.fly=null;PLY.forEach(q=>q.recv=false)}
 function kick(to,h,dur,end){SIM.fly={a:BP.clone(),b:to,h,t:0,dur,end};SIM.own=null}
 function pass(p,q){const to=q.pos.clone().addScaledVector(q.vel,.45);to.x=cl(to.x,XA,XB);to.z=cl(to.z,ZA,ZB);to.y=BR;const d=Math.hypot(to.x-BP.x,to.z-BP.z);q.recv=true;q.tg.set(to.x,0,to.z);kick(to,d>2.3?.32:.05,Math.max(.35,d/4.4),()=>give(q))}
 function shoot(p){const tm=1-p.tm,gk=keeper(tm),gx=GL(p.tm),dir=ATT[p.tm],z=FZ+R2(-.82,.82);
  if(Math.random()<.42){gk.tg.z=z;gk.dv=Math.sign(z-gk.pos.z)||1;kick(V3(gx-dir*.35,.42,z),.1,.6,()=>{gk.dv=0;give(gk,1.2)})}
  else{const wz=cl(FZ-(z-FZ)*.6+(Math.random()-.5)*.3,FZ-.7,FZ+.7);gk.tg.z=wz;gk.dv=Math.sign(wz-gk.pos.z)||1;
   kick(V3(gx+dir*.5,R2(.18,.75),z),.12,.62,()=>{SIM.st='goal';SIM.cel=2.8;SIM.tm=p.tm;SIM.goals[p.tm]++;BP.y=BR})}}
 function decide(p){if(p.gk){const m=field().filter(q=>q.tm===p.tm);pass(p,m[Math.random()*m.length|0]);return}
  const d=Math.abs(GL(p.tm)-p.pos.x);if(d<2.5&&Math.random()<.6){shoot(p);return}
  if(Math.random()<.24){const o=field().filter(q=>q.tm!==p.tm).sort((a,b)=>a.pos.distanceTo(p.pos)-b.pos.distanceTo(p.pos))[0];pass(p,o)}else pass(p,mates(p)[0])}
 function steer(p,sp,dt){const dx=p.tg.x-p.pos.x,dz=p.tg.z-p.pos.z,L=Math.hypot(dx,dz);if(L>.04){const v=Math.min(sp,L*3);p.vel.x+=(dx/L*v-p.vel.x)*Math.min(1,dt*6);p.vel.z+=(dz/L*v-p.vel.z)*Math.min(1,dt*6)}else p.vel.multiplyScalar(Math.max(0,1-dt*8));p.pos.addScaledVector(p.vel,dt)}
 let prev=null;
 function step(t){const dt=prev===null?0:cl(t-prev,0,.05);prev=t;SIM.clock+=dt;
  // bóng đang bay
  if(SIM.fly){const f=SIM.fly;f.t+=dt;const k=Math.min(1,f.t/f.dur);BP.lerpVectors(f.a,f.b,k);BP.y=f.a.y+(f.b.y-f.a.y)*k+f.h*4*k*(1-k);if(k>=1){SIM.fly=null;f.end()}}
  if(SIM.st==='play'&&!SIM.fly&&!SIM.own){SIM.st='kickoff';SIM.kick=null}
  if(SIM.st==='play'&&SIM.own&&dt>0){SIM.hold-=dt;if(SIM.hold<=0)decide(SIM.own)}
  if(SIM.st==='goal'){SIM.cel-=dt;if(SIM.cel<=0){SIM.st='kickoff';SIM.kick=null;BP.set(FX,BR,FZ);PLY.forEach(q=>q.dv=0)}}
  if(SIM.st==='kickoff'){if(!SIM.kick){SIM.kick=field().find(q=>q.tm===(SIM.tm<0?0:1-SIM.tm));BP.set(FX,BR,FZ);SIM.wait=1.2}
   const k=SIM.kick;k.tg.set(FX-ATT[k.tm]*.22,0,FZ);if(Math.hypot(k.pos.x-k.tg.x,k.pos.z-k.tg.z)<.12){SIM.wait-=dt;if(SIM.wait<=0){SIM.st='play';SIM.tm=-1;give(k,.6)}}}
  // chọn chỗ chạy
  const bo=SIM.own,atk=bo?bo.tm:SIM.fly&&PLY.find(q=>q.recv)?PLY.find(q=>q.recv).tm:-1;
  for(const p of PLY){let sp=1.7;
   if(p.gk){p.tg.x=p.home[0]+ATT[p.tm]*(SIM.st==='goal'?0:.05);if(!p.dv)p.tg.z=cl(FZ+(BP.z-FZ)*.6,FZ-.7,FZ+.7);sp=SIM.fly&&p.dv?3.4:1.3}
   else if(SIM.st==='goal'){if(p.tm===SIM.tm){p.tg.set(GL(p.tm)-ATT[p.tm]*1.3,0,FZ+(p.home[1]>FZ?.35:-.35));sp=2.2}else{p.tg.set(p.home[0],0,p.home[1]);sp=.7}}
   else if(SIM.st==='kickoff'){if(p!==SIM.kick)p.tg.set(p.home[0],0,p.home[1]);sp=1.4}
   else if(p.recv){sp=2.3}
   else if(p===bo){p.tg.set(cl(p.pos.x+ATT[p.tm]*.8,XA,XB),0,cl(p.pos.z+Math.sin(SIM.clock*1.3+p.ph)*.5,ZA,ZB));sp=.95}
   else if(p.tm===atk){const ref=bo||{pos:BP};p.tg.set(cl(ref.pos.x+ATT[p.tm]*1.2,XA,XB),0,ref.pos.z>FZ?FZ-.85:FZ+.85)}
   else{const ms=field().filter(q=>q.tm===p.tm).sort((a,b)=>a.pos.distanceTo(BP)-b.pos.distanceTo(BP));
    if(ms[0]===p)p.tg.set(cl(BP.x-ATT[p.tm]*.45,XA,XB),0,cl(BP.z,ZA,ZB));else{const og=GL(1-p.tm);p.tg.set(cl((BP.x+og)/2,XA,XB),0,FZ+(BP.z-FZ)*.45)}sp=1.5}
   steer(p,sp,dt);if(!p.gk){p.pos.x=cl(p.pos.x,XA,XB);p.pos.z=cl(p.pos.z,ZA-.1,ZB+.1)}}
  // không chồng lên nhau
  for(let i=0;i<PLY.length;i++)for(let j=i+1;j<PLY.length;j++){const a=PLY[i],b=PLY[j],dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z,d=Math.hypot(dx,dz);if(d>0&&d<.52){const k=(.52-d)/2/d;a.pos.x-=dx*k;a.pos.z-=dz*k;b.pos.x+=dx*k;b.pos.z+=dz*k}}
  // bóng trong chân, trong tay thủ môn
  const ob=SIM.own;if(ob&&!SIM.fly){const fx=Math.sin(ob.yaw),fz=Math.cos(ob.yaw);if(ob.gk){BP.set(ob.pos.x+fx*.2,.55,ob.pos.z+fz*.2)}else{const nx=ob.pos.x+fx*.22,nz=ob.pos.z+fz*.22;BP.set(BP.x+(nx-BP.x)*Math.min(1,dt*14),BR+Math.abs(Math.sin(SIM.clock*7))*.03,BP.z+(nz-BP.z)*Math.min(1,dt*14))}}
  // dáng người
  for(const p of PLY){const s=Math.hypot(p.vel.x,p.vel.z),cel=SIM.st==='goal'&&p.tm===SIM.tm&&!p.gk;
   const ty=s>.18?Math.atan2(p.vel.x,p.vel.z):Math.atan2(BP.x-p.pos.x,BP.z-p.pos.z);let dy=ty-p.yaw;while(dy>Math.PI)dy-=6.2832;while(dy<-Math.PI)dy+=6.2832;p.yaw+=dy*Math.min(1,dt*9);
   p.ph+=dt*(5+s*6);const k=Math.min(1,s/1.4),sw=Math.sin(p.ph)*.85*k;p.lL.rotation.x=sw;p.lR.rotation.x=-sw;
   let jy=Math.abs(Math.sin(p.ph))*.035*k,aZ=0,aX=-sw*.8;
   if(cel&&Math.hypot(p.tg.x-p.pos.x,p.tg.z-p.pos.z)<.5){jy=Math.abs(Math.sin(SIM.clock*7+p.ph))*.24;aZ=2.6;aX=0}
   p.dive+=((p.gk&&SIM.fly?p.dv:0)-p.dive)*Math.min(1,dt*(p.gk&&SIM.fly?10:4));
   if(p.gk&&SIM.own===p){aX=-1.25}
   p.aL.rotation.set(aX,0,aZ+(p.gk?Math.abs(p.dive)*1.6:0));p.aR.rotation.set(-aX*(aX<-1?-1:1),0,-aZ-(p.gk?Math.abs(p.dive)*1.6:0));
   p.g.position.set(p.pos.x,jy+Math.abs(p.dive)*.12,p.pos.z);p.g.rotation.set(0,p.yaw,0);p.g.rotateZ(p.dive*.9*Math.sin(p.yaw));
   p.sh.position.set(p.pos.x,.045,p.pos.z)}
  // bóng lăn
  const mvx=BP.x-BALL.position.x,mvz=BP.z-BALL.position.z,mv=Math.hypot(mvx,mvz);if(mv>1e-4&&mv<1){_ax.set(mvz,0,-mvx).normalize();_bq.setFromAxisAngle(_ax,mv/BR);BALL.quaternion.premultiply(_bq)}
  BALL.position.copy(BP);bsh.position.set(BP.x,.044,BP.z);bsh.scale.setScalar(1/(1+(BP.y-BR)*1.5))}
 give(PLY[0],1.4);step(0);anim.push(step);
 /* khán giả trên khán đài: ngồi đung đưa, thỉnh thoảng giơ tay cổ vũ, đứng bật dậy khi có bàn */
 const FANS=[];{const L=ST.L,SH=['#e0483f','#2f7de0','#ffd23f','#2fa36b','#f39a2b','#ffffff','#9b59b6','#e86ea0'];let n=0;
  for(let i=0;i<3;i++)for(let j=0;j<7;j++){if((i*7+j)%3===1)continue;n++;
   const x=ST.X-L/2+.3+j*(L-.6)/6,z=ST.Z+.5-i*.46+.05,y=.3*(i+1)+.09,sh=SH[(i*5+j*3)%SH.length],sk=SKN[(i+j*2)%6],hr=HAIR[(i*2+j)%6],LG='#3f4a63';
   const mk=f=>{const b=new Batch();f(b);return b.mesh(MAT.solid,false,false)},g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(1.3);
   const PL=pal(sh,LG,sk,LG,hr),MB=tinted('fBody',PL),body=MB||mk(b=>{b.add(cap(.11,.13,9),[sh,dark(sh,.2)],0,.21,0,{s:[1,1,.8]});
    for(const s of [-1,1]){limb(b,[s*.06,.03,.02],[s*.06,.03,.2],.045,LG);limb(b,[s*.06,.03,.2],[s*.06,-.22,.24],.04,LG);b.add(sph(8,6),'#262a33',s*.06,-.25,.28,{s:[.045,.035,.07]})}
    b.add(sph(16,12),sk,0,.51,0,{s:[.165,.16,.16]});b.add(new T.SphereGeometry(1,16,9,0,6.2832,0,1.22),[light(hr,.1),hr],0,.528,-.012,{s:[.175,.17,.175]});for(const s of [-1,1])ball(b,.022,'#1d1b22',s*.056,.5,.146)});
   const arm=s=>{const m=MB?tinted('fArm',PL):mk(b=>{ball(b,.04,sh,0,0,0);limb(b,[0,0,0],[0,-.18,0],.035,sh);ball(b,.035,sk,0,-.2,0)});m.position.set(s*.14,.32,0);return m};
   const aL=arm(1),aR=arm(-1);g.add(body,aL,aR);let fl=null;
   if(n%4===0){const fc=n%8===0?'#e0483f':'#2f7de0';fl=mk(b=>{limb(b,[0,0,0],[0,.34,0],.009,'#d4d9df');b.add(cube,fc,.1,.28,0,{s:[.2,.12,.012]})});fl.position.set(0,-.2,0);aL.add(fl)}
   scene.add(g);FANS.push({g,aL,aR,fl,ph:n*1.37,y})}}
 anim.push(t=>{const goal=SIM.st==='goal';for(const f of FANS){const c=goal||Math.sin(t*.7+f.ph*2.1)>.93,k=Math.abs(Math.sin(t*7+f.ph));
  f.g.position.y=f.y+(goal?k*.12:0);f.g.rotation.z=Math.sin(t*1.3+f.ph)*.04;
  const up=c?2.6:.15+Math.sin(t*1.1+f.ph)*.05;f.aL.rotation.z=up+(c?Math.sin(t*9+f.ph)*.25:0);f.aR.rotation.z=-up-(c?Math.sin(t*9+f.ph+1)*.25:0);if(f.fl)f.fl.rotation.z=-f.aL.rotation.z}});

 /* ===== người đi dạo quanh khuôn viên: dùng lại khung người của cầu thủ, thêm áo blouse, tóc dài, xe lăn ===== */
 {const lane=(o)=>{const x0=-21.0-o,x1=16.0+o,z0=-7.2-o,z1=8.7+o,r=2,w=x1-x0-2*r,h=z1-z0-2*r,q=r*1.5708,L=2*(w+h)+4*q;
   return {L,at(s){s=((s%L)+L)%L;const seg=[[w,x0+r,z1,1,0],[q,x1-r,z1-r,0],[h,x1,z1-r,0,-1],[q,x1-r,z0+r,1],[w,x1-r,z0,-1,0],[q,x0+r,z0+r,2],[h,x0,z0+r,0,1],[q,x0+r,z1-r,3]];
     for(const g of seg){if(s<=g[0]){if(g.length===5)return [g[1]+g[3]*s,g[2]+g[4]*s,Math.atan2(g[3],g[4])];const a=1.5708-(g[3]*1.5708+s/r);return [g[1]+Math.cos(a)*r,g[2]+Math.sin(a)*r,Math.atan2(Math.sin(a),-Math.cos(a))]}s-=g[0]}return [x0+r,z1,1.5708]}}};
  const IN=lane(0),OUT=lane(.95),mesh=f=>{const b=new Batch();f(b);return b.mesh(MAT.solid,false,false)},WK=[];
  const coat=c=>b=>b.add(lathe([[0,.3],[.2,.3],[.185,.5],[.165,.74],[.1,.84],[0,.85]],14),[c,dark(c,.16)],0,0,0,{s:[1,1,.84]});
  const long=(c)=>b=>{b.add(sph(12,9),[light(c,.08),c],0,.1,-.07,{s:[.16,.19,.12]});b.add(sph(10,7),c,0,-.06,-.1,{s:[.11,.12,.07]})};
  const cap_=b=>{b.add(rbox(.2,.08,.12,.03),'#ffffff',0,.32,.02);raw(b,.025,.06,.01,'#e4585f',0,.29,.085);raw(b,.06,.025,.01,'#e4585f',0,.307,.085)};
  function walker(i,o){const p=kid(i,o.c[0],o.c[1],o.c[1]);const PQ=pal(o.coat||'#fff','#fff','#fff','#fff',o.hair||'#fff');if(o.coat){p.g.add(tinted('kCoat',PQ)||mesh(coat(o.coat)));p.aL.position.x=.205;p.aR.position.x=-.205;p.aL.rotation.z=.16;p.aR.rotation.z=-.16}if(o.hair)p.head.add(tinted('kLong',PQ)||mesh(long(o.hair)));if(o.cap)p.head.add(mesh(cap_));p.g.scale.setScalar(o.s||1.62);p.head.scale.setScalar(1.36);p.sh.scale.setScalar(1.7);p.sh.position.y=.05;WORLD.add(p.g,p.sh);
   WK.push(Object.assign(p,{ln:o.out?OUT:IN,s0:o.at,v:o.v,arms:o.arms,side:o.side||0}));return p}
  walker(0,{c:['#ffffff','#33406b'],coat:'#f7f8fc',at:6,v:.75,out:1});
  walker(3,{c:['#8fdcb6','#1f8f74'],coat:'#9be3c1',hair:'#3a2a2e',cap:1,at:30,v:-.5,arms:-1.05});
  const pt=walker(4,{c:['#cfe3f7','#cfe3f7'],at:0,v:0,s:1.5});
  walker(2,{c:['#f39a2b','#3f4a63'],hair:'#23202a',coat:'#f3b06a',at:62,v:.62});walker(5,{c:['#4f9bf0','#e0483f'],at:62,v:.62,side:.75,s:1.12});
  walker(1,{c:['#2f7de0','#2f7de0'],at:86,v:-.8,out:1});
  // xe lăn: điều dưỡng đẩy, người bệnh ngồi
  const ch=new T.Group();ch.add(mesh(b=>{for(const s of [-1,1]){b.add(tor(.36,.035,0,7,24),'#353c48',s*.34,.38,-.05,{r:[0,1.571,0]});b.add(cyl(.05,.05,.06,10),STEEL,s*.34,.38,-.05,{r:[0,0,1.571]});for(let i=0;i<4;i++){const a=i*.785;limb(b,[s*.34,.38-Math.cos(a)*.34,-.05-Math.sin(a)*.34],[s*.34,.38+Math.cos(a)*.34,-.05+Math.sin(a)*.34],.007,STEEL)}
    b.add(tor(.11,.028,0,6,14),'#353c48',s*.3,.13,.5,{r:[0,1.571,0]});limb(b,[s*.3,.62,-.3],[s*.3,1.12,-.42],.026,STEEL);limb(b,[s*.3,1.12,-.42],[s*.3,1.12,-.58],.03,DARK);limb(b,[s*.3,.6,-.28],[s*.3,.6,.36],.026,STEEL);limb(b,[s*.3,.6,.36],[s*.3,.14,.52],.024,STEEL);bx(b,.07,.05,.42,DARK,s*.32,.8,.02)}
   bx(b,.56,.08,.56,'#3f86d6',0,.55,.02,{b:.03});bx(b,.56,.52,.07,'#3f86d6',0,.62,-.31,{b:.03,r:[-.12,0,0]});bx(b,.5,.04,.22,STEELD,0,.12,.6)}));WORLD.add(ch);
  anim.push(t=>{for(const p of WK){if(p===pt)continue;const q=p.ln.at(p.s0+t*p.v),dir=p.v<0?-1:1,yaw=q[2]+(dir<0?Math.PI:0),sd=p.side,x=q[0]+Math.cos(yaw)*sd,z=q[1]-Math.sin(yaw)*sd,ph=t*Math.abs(p.v)*(p.side?7.6:5.4)+p.ph,sw=Math.sin(ph)*.5;
    p.lL.rotation.x=sw;p.lR.rotation.x=-sw;p.aL.rotation.x=p.arms||-sw*.8;p.aR.rotation.x=p.arms||sw*.8;p.g.position.set(x,Math.abs(Math.cos(ph))*.03,z);p.g.rotation.y=yaw;p.head.rotation.y=Math.sin(t*.4+p.ph*2)*.45;p.sh.position.set(x,.05,z);
    if(p.arms){const f=.98,cx=x+Math.sin(yaw)*f,cz=z+Math.cos(yaw)*f;ch.position.set(cx,.02,cz);ch.rotation.y=yaw;pt.g.position.set(cx-Math.sin(yaw)*.08,0.02,cz-Math.cos(yaw)*.08);pt.g.rotation.y=yaw;pt.lL.rotation.x=pt.lR.rotation.x=-1.2;pt.aL.rotation.x=pt.aR.rotation.x=-.5;pt.head.rotation.y=Math.sin(t*.5)*.5;pt.sh.position.set(cx,.05,cz)}}});
  SPORT.WK=WK;SPORT.OUT=[...WK,...PLY,...FANS].map(p=>p.g)}

 Object.assign(SPORT,{board,lights,SIM,PLY,SB:{x:FC[0]+(SB.X-FLD.X)*FK,z:FC[1]+(SB.Z-FLD.Z)*FK},ST:{x:FC[0]+(ST.X-FLD.X)*FK,z:FC[1]+(ST.Z-FLD.Z)*FK,l:ST.L*FK},K:FK,level:()=>lv});
 S.st.pop()}Object.assign(FLD,{X:FC[0],Z:FC[1],HX:FLD.HX*FK,HZ:FLD.HZ*FK});seed=sd}

/* tia nước hai đài phun */
{const dm=new T.MeshBasicMaterial({color:'#dff5ff',transparent:true,opacity:.92}),drops=[];for(const [x,y,z,n,R,h] of [...Array(10)].map((_,i)=>{const a=i*.6283+.31;return [PZ[0]+Math.cos(a)*1.72,.5,PZ[1]+Math.sin(a)*1.16,7,.3,.95]}))for(let i=0;i<n;i++)for(let k=0;k<2;k++)drops.push([x,y,z,i/n*6.283,k/2+i*.07,R,h]);
 const m=new T.InstancedMesh(new T.SphereGeometry(.035,6,5),dm,drops.length),M=new T.Matrix4();m.frustumCulled=false;scene.add(m);anim.push(t=>{drops.forEach((d,i)=>{const u=(t*.75+d[4])%1,r=d[5]*u,y=d[1]+d[6]*4*u*(1-u)*.9-u*u*.28;M.makeScale(1,1.5,1);M.setPosition(d[0]+Math.sin(d[3])*r,y,d[2]+Math.cos(d[3])*r);m.setMatrixAt(i,M)});m.instanceMatrix.needsUpdate=true})}
anim.push(t=>{ECG.offset.x=t*.22%1});ECG.repeat.set(.6,1);

/* ---------- chim, bướm ban ngày; đom đóm ban đêm; đèn đường toả sáng ---------- */
const night=(()=>{
 const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute([0,0,.5, 1,0,.25, .75,0,-.35, 0,0,-.4],3));wg.setIndex([0,1,2,0,2,3]);wg.computeVertexNormals();
 const FL=[];for(let i=0;i<7;i++)FL.push({b:1,i,s:.42,c:i%2?'#f4f8fc':'#e3ebf3'});
 const BF=[[-1.4,-3.6],[4.4,-3.6],[-5.6,4.2],[1.8,4.4],[12.7,6.2],[14.4,3.2],[-18.9,2],[-9,5.8],[7.4,12.3],[14.4,-3]];BF.forEach((p,i)=>FL.push({b:0,i,s:.17,c:['#ff9d3f','#6fc7ff','#fff27a','#f58ad0','#b79bff'][i%5],x:p[0],z:p[1]}));
 const m=new T.InstancedMesh(wg,new T.MeshBasicMaterial({side:T.DoubleSide}),FL.length*2),o=new T.Object3D(),w=new T.Matrix4(),e=new T.Matrix4();m.frustumCulled=false;FL.forEach((f,i)=>{m.setColorAt(i*2,col(f.c));m.setColorAt(i*2+1,col(f.c))});scene.add(m);
 const bd=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:'#f7fafd'}),7);bd.frustumCulled=false;scene.add(bd);
 anim.push(t=>{if(!m.visible)return;FL.forEach((f,i)=>{let fl;if(f.b){const a=t*.16+[0,.07,.07,.14,.14,.21,.21][f.i],R=19+[0,.7,-.7,1.4,-1.4,2.1,-2.1][f.i];o.position.set(-1+Math.cos(a)*R*1.25,7.6+Math.sin(t*.7+f.i)*.25,Math.sin(a)*R*.8);o.rotation.set(0,Math.atan2(-Math.sin(a)*1.25,Math.cos(a)*.8),0);fl=Math.sin(t*6.5+f.i*.9)*.6*(Math.sin(t*.9+f.i)>-.2?1:.25)+.12}
   else{const a=t*.6+f.i*2;o.position.set(f.x+Math.sin(a)*.8+Math.sin(a*2.3)*.3,1.15+Math.sin(t*2.2+f.i)*.22,f.z+Math.cos(a*.8)*.7);o.rotation.set(0,a+1.6,0);fl=.35+Math.abs(Math.sin(t*9+f.i))*.95}
   if(f.b)o.scale.set(f.s*1.45,f.s,f.s*.62);else o.scale.setScalar(f.s);if(f.b){o.updateMatrix();bd.setMatrixAt(f.i,e.copy(o.matrix).scale(_s.set(.13,.17,1.15)))}else o.updateMatrix();
   for(const s of [0,1]){w.makeRotationZ(s?-fl:fl);if(s)w.scale(_s.set(-1,1,1)),w.makeRotationZ(-fl).multiply(e.makeScale(-1,1,1));m.setMatrixAt(i*2+s,e.multiplyMatrices(o.matrix,w))}});m.instanceMatrix.needsUpdate=true;bd.instanceMatrix.needsUpdate=true});
 // quầng sáng và vệt sáng đèn đường
 const gt=canvas(128,128,(g,W)=>{const q=g.createRadialGradient(W/2,W/2,0,W/2,W/2,W/2);q.addColorStop(0,'rgba(255,240,200,1)');q.addColorStop(.18,'rgba(255,222,150,.6)');q.addColorStop(.5,'rgba(255,205,120,.17)');q.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=q;g.fillRect(0,0,W,W)});
 const sm=new T.SpriteMaterial({map:gt,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}),pm=new T.MeshBasicMaterial({map:gt,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}),grp=new T.Group();grp.visible=false;scene.add(grp);
 {const pb=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),pm,NL.length);pb.frustumCulled=false;pb.renderOrder=3;NL.forEach((n,i)=>{pb.setMatrixAt(i,w.makeScale(n[4],1,n[4]).setPosition(n[0],.16,n[2]));const s=new T.Sprite(sm);s.position.set(n[0],n[1],n[2]);s.scale.setScalar(n[3]);grp.add(s)});grp.add(pb)}
 // đom đóm
 const PT=[];for(let i=0;PT.length<70&&i<400;i++){const p=ISL[i%ISL.length],q=p[i*7%p.length],x=q[0]+Math.sin(i*5.1)*1.6,z=q[1]+Math.cos(i*3.7)*1.6;if([CM,CN,CO,LAB].some(R=>x>R.X-1.2&&x<R.X+R.LX+1.2&&z>R.Z-1.2&&z<R.Z+R.LZ+1.2))continue;PT.push([x,z])}
 const N=PT.length,P=new Float32Array(N*3),A=new Float32Array(N);for(let i=0;i<N;i++){P[i*3]=PT[i][0];P[i*3+1]=.6+(i%7)*.22;P[i*3+2]=PT[i][1];A[i]=i*1.7}
 const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(P,3));fg.setAttribute('ph',new T.BufferAttribute(A,1));
 const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:U.t,z:{value:900}},vertexShader:'attribute float ph;uniform float t,z;varying float a;void main(){vec3 p=position+vec3(sin(t*.5+ph)*.7,sin(t*.8+ph*2.)*.3,cos(t*.4+ph)*.7);a=pow(max(0.,sin(t*1.3+ph*3.)),2.);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=z/-m.z;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);float k=smoothstep(.5,0.,d);gl_FragColor=vec4(vec3(.85,1.,.45)*k,k*a);}'}),ff=new T.Points(fg,fm);ff.frustumCulled=false;ff.visible=false;scene.add(ff);
 // đèn hiệu xe cấp cứu: nháy chậm vào ngày bác có lịch trực
 const bt=canvas(64,64,(g,W)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(210,235,255,1)');q.addColorStop(.3,'rgba(70,150,255,.75)');q.addColorStop(1,'rgba(40,110,255,0)');g.fillStyle=q;g.fillRect(0,0,W,W)}),bc=[-.32,.32].map(d=>{const s=new T.Sprite(new T.SpriteMaterial({map:bt,transparent:true,depthWrite:false}));s.position.set(-7.1+d,2.3,van?-10.95:-11.2);s.scale.setScalar(1.3);s.visible=false;scene.add(s);return s});
 let duty=false;OR.duty=v=>{duty=v;bc.forEach(s=>s.visible=v)};anim.push(t=>{if(duty)bc.forEach((s,i)=>s.material.opacity=.12+.88*Math.pow(.5+.5*Math.sin(t*3.2+i*Math.PI),2))});
 return v=>{grp.visible=v>0;sm.opacity=v;pm.opacity=v*.62;ff.visible=v===1;m.visible=bd.visible=v<1;U.cloud.value=v===1?.07:.2}})();

/* ---------- cỏ thật: hàng chục nghìn ngọn trong một lần vẽ ---------- */
{const keep=seed;seed=99;const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.36,.45,.06,.36,.45,.06,0,1,.26],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],3));
 g.setAttribute('color',new T.Float32BufferAttribute([.42,.5,.4,.42,.5,.4,.8,.86,.7,.8,.86,.7,1.25,1.2,.9],3));g.setIndex([0,1,2,1,3,2,2,3,4]);
 const RM=[CM,CN,CO,LAB],bad=(x,z)=>RM.some(R=>x>R.X-.55&&x<R.X+R.LX+.6&&z>R.Z-.55&&z<R.Z+R.LZ+.6)||(x>FLD.X-FLD.HX-.2&&x<FLD.X+FLD.HX+.2&&z>FLD.Z-FLD.HZ-.2&&z<FLD.Z+FLD.HZ+.3)||(x>-9.15&&x<-5.1&&z>-13.7&&z<-8.6)||Math.hypot(x-1.55,z+3.1)<2.8||(Math.abs(x-1.55)<1.15&&z>-3&&z<0)||(z>-1.6&&z<-.4&&x>-2.45&&x<5.55)||(x>1.1&&x<4.5&&z>9&&z<14.8)||((Math.abs(x-17.6)<2.1||Math.abs(x+24)<2.1)&&z>-11.75&&z<-9.1)||((x+1.1)/3.4)**2+((z-3.55)/2.42)**2<1||(x>-21.1&&x<-18.8&&z>-9.8&&z<-8.6);
 const L=[],C=[col('#76a443'),col('#90b850'),col('#a9cc62'),col('#64943e')];
 const add=(x,z,h)=>{if(bad(x,z))return;const n=.5+.5*Math.sin(x*.9+Math.sin(z*.7)*2)*Math.cos(z*.8);L.push([x,z,h*(.75+.5*rnd()),C[Math.min(3,Math.floor((n*.7+rnd()*.5)*3.2))]])};
 for(const p of ISL){const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),n=(x1-x0)*(z1-z0)*150;const q=offset(p,-.12);for(let i=0;i<n;i++){const x=rr(x0,x1),z=rr(z0,z1);if(inside(x,z,q))add(x,z,.17)}}
 for(let i=0;i<52000;i++){const a=rnd()*6.283,r=Math.sqrt(rnd())*34,x=-1+Math.cos(a)*r*1.12,z=Math.sin(a)*r*.86;if(x>-22.85&&x<17.85&&z>-8.95&&z<10.15)continue;add(x,z,.2)}
 const gk=GND&&GND.geometry.attributes.gi,gc=new T.Color(),gAt=(x,z)=>{const u=(x+25)/.4,v=(z+16)/.4,i=u|0,j=v|0;if(u<0||v<0||i>119||j>79)return 1;const q=(a,b)=>1-gk.getX(b*121+a),f=u-i,h=v-j;return .45+.55*((q(i,j)*(1-f)+q(i+1,j)*f)*(1-h)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*h)};
 const m=new T.InstancedMesh(g,MAT.grass,L.length),o=new T.Object3D();L.forEach((l,i)=>{o.position.set(l[0],0,l[1]);o.rotation.set(0,rnd()*6.283,0);o.scale.set(rr(.028,.045),l[2],l[2]);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,gk?gc.copy(l[3]).multiplyScalar(gAt(l[0],l[1])):l[3])});m.receiveShadow=true;m.frustumCulled=false;m.userData.grass=1;scene.add(m);REF.hide.push(m);REF.grass=m;seed=keep}

/* sàn phòng không soi được cầu thủ, khán giả, người đi dạo: khỏi vẽ trong lượt phản chiếu */
REF.hide.push(...(SPORT.OUT||[]));
/* ---------- đóng gói ---------- */
scene.add(baked(S.mesh(MAT.solid,true,true),'S',1.97));scene.add(LAMPS.mesh(MAT.lamp));
{const m=new T.InstancedMesh(leafGeo,MAT.leaf,LF.length);m.castShadow=true;REF.leaf=m;REF.hide.push(m);const lk=RAWOK&&window.__i3Bake('leaf',LF.length),lc=new T.Color();LF.forEach((l,i)=>{m.setMatrixAt(i,l[0]);m.setColorAt(i,lk?lc.copy(l[1]).multiplyScalar(.5+.62*lk[i]/255):l[1])});m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}
const lampL=[[-13.2,3.6,.2],[9.8,3.6,.2],[CO.X+2.95,2.5,CO.Z+2.45],[LAB.X+5.7,2.8,LAB.Z+4.5]].map(p=>{const l=new T.PointLight('#ffe2b0',0,12,1.5);l.position.set(p[0],p[1],p[2]);scene.add(l);return l});
return {scene,U,MAT,anim,model,BK,LF,walls,lampL,Batch,bx,raw,ball,limb,rbox,sph,cyl,cap,tor,lathe,mix,dark,light,local,CM,CN,CO,LAB,OR,night,REF,FY,FLD,SPORT,leaves:LF.length};
};
})();
