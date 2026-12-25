/* My Serectary: lớp dựng hình chất lượng cao cho cảnh 3D.
   __i3Shade(T): vật liệu PBR vân theo chất liệu, bóng đổ mềm theo khoảng cách. Gọi trước khi dựng cảnh.
   __i3Render(T,R,scene,cam,K): trời HDR, phản chiếu sàn, AO, bloom, xoá phông, chỉnh màu. */
(function(){
'use strict';
const NOISE=`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
`;
/* cùng loại nhiễu nhưng đọc từ một khối 32³ tính sẵn: mỗi lần chỉ một phép đọc, nhẹ hơn nhiều trên điện thoại */
const NTEX=`
uniform highp sampler3D nT;
float vn(vec3 p){vec3 i=floor(p),f=fract(p);return textureLod(nT,(i+f*f*(3.-2.*f)+.5)/32.,0.).r;}
float fb(vec3 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
`;
/* đang vẽ hình phản chiếu trên sàn thì bóng đổ chỉ cần một lần đọc */
const LOW={value:0},GS={value:null};
/* loại chất liệu: 0 sơn/nhựa, 1 kim loại, 2 gỗ, 3 đá/vữa, 4 vải, 5 lá, 6 da, 7 tóc, 8 mắt, 9 nước */
const KIND={};const put=(k,s)=>s.split(' ').forEach(c=>KIND['#'+c]=k);
put(1,'b9c4d0 7d8998 9aa3ad d4d9df c9d1da c3ccd6 c8d2dd 8a93a0 b9c2cc 4a5360 3f4753 454d5a aab6c3 5f7d63 46604a');
put(2,'c98a58 e0a772 c98a56 b9794a cf9460 cf8f58 d29a64 d99a63 e6ad77 a86d40 bd7f50 a96d42 a5663f 8a5a3a 8a5a38 c08552 b17647 b9774a c98a5c 8f5a36 d9a06c c98257 b9744a 8f5632');
put(3,'e7e1d4 f1ecdf efe8da e4dccb f0eadc f6f1e5 dcd3c2 ece5d7 d9d3c6 b9b6ad e4e0d6 d4d0c6 e6e2d8 f1e6d3 c0735a a35a46 d9834e d98450 6b4630');
put(4,'5d9fe8 cfe5fb 8db9ea 3fb0a0 38a595 f07f2e 62ad3c 4a5160 33435a');
put(9,'6fc7ee 8fd8f4');
window.__i3Kind=c=>{const x=Array.isArray(c)?c[0]:c;return x&&KIND[x]||0};
window.__i3KindPut=(k,L)=>L.forEach(c=>KIND[c]=k);

/* mô hình dựng trong Blender (office3d-models.js): giải nén một lần rồi đổi thành hình của Three.js.
   Máy không giải nén được thì __i3Geo trả về null và cảnh tự dựng bằng khối cơ bản như trước. */
let RAW=null;
window.__i3Unzip=async()=>{const D=window.__i3Mdl;if(RAW||!D||!window.DecompressionStream)return;
 try{const s=atob(D.z),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);RAW=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());D.z=''}catch(e){console.warn('3D model:',e)}};
window.__i3Geo=(T,k)=>{const m=RAW&&window.__i3Mdl.m[k];if(!m)return null;let [o,n,c]=m;
 const u16=q=>{const a=new Uint16Array(q);for(let i=0;i<q;i++)a[i]=RAW[o+i]|RAW[o+q+i]<<8;o+=q*2;return a};
 const q=u16(n*3),d=u16(c),P=new Float32Array(n*3),N=new Int8Array(n*4);let v=0;
 for(let a=0;a<3;a++){v=0;for(let i=0;i<n;i++){v=v+q[a*n+i]&65535;P[i*3+a]=m[3+a]+v/4095*m[6+a]}}
 v=0;for(let i=0;i<c;i++)d[i]=v=v+d[i]&65535;
 for(let a=0;a<3;a++)for(let i=0;i<n;i++)N[i*4+a]=RAW[o++];
 const F=new Float32Array(n*3);for(let a=0;a<3;a++){v=0;for(let i=0;i<n;i++){v=v+RAW[o++]&255;F[i*3+a]=v*v/65025}}
 const M=new Float32Array(n);for(let i=0;i<n;i++)M[i]=RAW[o++];
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('color',new T.BufferAttribute(F,3));g.setAttribute('mt',new T.BufferAttribute(M,1));g.setIndex(new T.BufferAttribute(d,1));return g};

/* ánh sáng nướng sẵn theo từng đỉnh; gọi không tham số để hỏi có dữ liệu hay không */
window.__i3Bake=(k,n)=>{if(!k)return !!RAW||!!window.__i3Dump;const b=RAW&&window.__i3Mdl.b&&window.__i3Mdl.b[k];if(!b||b[1]!==n)return null;let o=b[0];const a=new Uint8Array(n*4),hid=a.hid=new Uint8Array(n),rd=(j,c,q)=>{let v=0;for(let i=0;i<n;i++){v=v+RAW[o++]&63;a[i*c+j]=(v&31)*255/q;if(v>31)hid[i]=1}};
 rd(0,b[2]?1:4,31);if(b[2])return a;
 for(let j=0;j<3;j++)rd(j+1,4,15);return a};

/* cảnh 2D: vẫn mô hình và bối cảnh này, chỉ thay cách tô. Vật liệu có cờ TOON2D bỏ phần tính sáng vật lý, tô phẳng hai mảng sáng tối;
   màu mảng sáng lấy từ nắng, mảng tối lấy từ đèn trời. Kênh alpha giữ mã chất liệu để lớp nét mực biết chỗ nào cần kẻ viền. */
function toonChunks(C){
 if(/TOON2D/.test(C.opaque_fragment))return;
 for(const k of ['lights_physical_fragment','lights_lambert_fragment','lights_fragment_begin','lights_fragment_maps','lights_fragment_end'])C[k]='#ifndef TOON2D\n'+C[k]+'\n#endif';
 C.opaque_fragment=`
 #ifdef TOON2D
 float tId=2.;
 {vec3 N=normalize(normal);float lit=1.,kd=0.;
  #ifdef HAS_MT
  kd=floor(vMt+.5);
  #endif
  #if NUM_DIR_LIGHTS>0
  float nl=dot(N,directionalLights[0].direction),gz=smoothstep(.1,.16,nl);lit=smoothstep(.02,.06,nl);
  #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
  if(receiveShadow&&gz>0.){DirectionalLightShadow ds=directionalLightShadows[0];lit*=smoothstep(.36,.64,getShadow(directionalShadowMap[0],ds.shadowMapSize,ds.shadowBias,ds.shadowRadius,vDirectionalShadowCoord[0]));}
  #endif
  /* mặt gần song song với tia nắng: tô một tông trung gian, vì bóng ở đó bị kéo dài thành răng cưa */
  lit=mix(min(lit,.62),lit,gz);
  #endif
  if(kd==8.)lit=1.;
  vec3 a=diffuseColor.rgb;if(kd==8.)a=min(a*1.35,vec3(1.));vec3 c=a;
  #if NUM_HEMI_LIGHTS>0&&NUM_DIR_LIGHTS>0
  vec3 sd=hemisphereLights[0].skyColor;if(kd==6.)sd=mix(sd,vec3(1.,.72,.66)*max(sd.r,max(sd.g,sd.b)),.45);
  c=a*mix(sd,directionalLights[0].color,lit);
  #endif
  #if NUM_POINT_LIGHTS>0
  for(int i=0;i<NUM_POINT_LIGHTS;i++){vec3 L=pointLights[i].position+vViewPosition;float l=length(L);c+=a*pointLights[i].color*(smoothstep(6.6,6.2,l)*.6+smoothstep(4.4,4.1,l)*.4)*(dot(N,L)>0.?1.:.55);}
  #endif
  outgoingLight=c+totalEmissiveRadiance;tId=2.+kd*2.+dot(sqrt(a),vec3(.3,.5,.2))*3.;
  #if defined(USE_MAP)||!defined(HAS_MT)
  tId=1.;
  #endif
 }
 #endif
 `+C.opaque_fragment+`
 #if defined(TOON2D)&&defined(OPAQUE)
 gl_FragColor.a=tId;
 #endif`}

window.__i3Shade=function(T){
 GS.value=new T.Color(0,0,0);toonChunks(T.ShaderChunk);
 /* bóng đổ: chân vật thì sắc, ra xa thì nhoè dần như ngoài đời */
 const C=T.ShaderChunk,nd=new Uint8Array(32768);{let s=7;for(let i=0;i<32768;i++){s=(s*1103515245+12345)&0x7fffffff;nd[i]=s>>16&255}}
 const nT=new T.Data3DTexture(nd,32,32,32);nT.format=T.RedFormat;nT.type=T.UnsignedByteType;nT.wrapS=nT.wrapT=nT.wrapR=T.RepeatWrapping;nT.minFilter=nT.magFilter=T.LinearFilter;nT.unpackAlignment=1;nT.needsUpdate=true;const NT={value:nT};
 if(!/pcssShadow/.test(C.shadowmap_pars_fragment)){
  C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.replace('float getShadow( sampler2D shadowMap',`
  uniform float uLow;
  float pcssShadow(sampler2D sm,vec2 sz,float bias,vec4 sc){
   sc.xyz/=sc.w;sc.z+=bias;if(sc.x<0.||sc.x>1.||sc.y<0.||sc.y>1.||sc.z>1.)return 1.;
   if(uLow>.5)return step(sc.z-.0004,unpackRGBAToDepth(texture2D(sm,sc.xy)));
   #ifdef TOON2D
   {vec2 q=sc.xy*sz-.5,f=fract(q),b=floor(q);float s=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 d=abs(vec2(x,y)-f);vec2 w=max(vec2(0.),2.-d);s+=w.x*w.y*step(sc.z-.00012,unpackRGBAToDepth(texture2D(sm,(b+vec2(x,y)+.5)/sz)));}return s/16.;}
   #endif
   vec2 tx=1./sz;float a0=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),b=0.,n=0.;
   for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*16.,a=a0+float(i)*2.39996;float d=unpackRGBAToDepth(texture2D(sm,sc.xy+vec2(cos(a),sin(a))*r*tx));if(d<sc.z){b+=d;n+=1.;}}
   if(n<.5)return 1.;b/=n;float w=clamp((sc.z-b)*315.,1.1,15.),s=0.;
   for(int i=0;i<10;i++){float r=sqrt((float(i)+.5)/10.)*w,a=a0+float(i)*2.39996;vec2 q=sc.xy+vec2(cos(a),sin(a))*r*tx;s+=step(sc.z-w*.000016,unpackRGBAToDepth(texture2D(sm,q)));}
   return s/10.;}
  float getShadow( sampler2D shadowMap`).replace('float shadow = 1.0;','return pcssShadow(shadowMap,shadowMapSize,shadowBias,shadowCoord);float shadow = 1.0;');
 }
 /* đèn ở quá xa hoặc nằm sau lưng bề mặt thì bỏ qua, không tính bóng và phản quang */
 if(!/visible \)RE_Direct/.test(C.lights_fragment_begin))C.lights_fragment_begin=C.lights_fragment_begin.replace(/RE_Direct\( directLight/g,'if( directLight.visible )RE_Direct( directLight').replace(/(getDirectionalLightInfo\( directionalLight,[^;]*;)/,'$1\n\t\tdirectLight.visible=dot(geometryNormal,directLight.direction)>0.;');
 const PBR=(m,key,o)=>{o=o||{};const old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(old)old.call(m,s,r);s.uniforms.nT=NT;s.uniforms.uLow=LOW;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float mt;varying float vMt;varying vec3 vLP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMt=mt;vLP=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n#define HAS_MT\nvarying float vMt;varying vec3 vLP;uniform float uT;float aH=0.,aR=.55,aM=0.,aK=0.;vec3 aSheen=vec3(0.);'+NTEX).replace('uniform float uT,uCloud;','uniform float uCloud;')
  .replace('#include <color_fragment>',`#include <color_fragment>
  #ifndef TOON2D
  {vec3 P=vLP;float fw=length(fwidth(P));int k=int(vMt+.5);vec3 c=diffuseColor.rgb;float d1=1.-smoothstep(.004,.03,fw);
   if(k==0){float n=fb(P*3.);aR=.36+.16*n;c*=.965+.07*n;aH=vn(P*46.)*.0009*d1;}
   else if(k==1){float n=vn(P*vec3(9.,60.,9.));aM=.88;aR=.26+.16*n;c=mix(c,vec3(.78),.25);}
   else if(k==2){float w=fb(P*vec3(1.6,5.,5.)),g=vn(vec3(P.x*3.,P.y*34.,P.z*34.)+w*5.),r=.5+.5*sin((P.y+P.z*1.3)*26.+w*13.);c*=.72+.3*g+.2*r*w;c=mix(c,c*vec3(1.06,.93,.8),w);aR=.42+.22*g;aH=(g*.5+r*.3)*.0042*d1;}
   else if(k==3){float n=fb(P*5.),s=vn(P*58.),q=vn(P*17.);c*=.84+.2*n+.08*s*d1;c=mix(c,c*vec3(.93,.97,.9),smoothstep(.55,.8,n)*.5);aR=.82;aH=(s*.35+q*.65)*.006*d1;}
   else if(k==4){float fx=1.-smoothstep(.0012,.0055,fw),n=fb(P*7.);float w=sin(P.x*330.)*sin(P.y*330.)+sin(P.z*330.)*sin(P.y*330.+1.5);c*=.93+.1*n+.035*w*fx;aR=.86;aH=w*.0004*fx+n*.003*d1;aSheen=c*.34+.03;}
   else if(k==5){c*=.7+.4*fb(P*6.);aR=.85;}
   else if(k==6){float n=fb(P*9.);c*=.98+.04*n;aR=.46+.08*n;aK=1.;aSheen=vec3(.36,.13,.08);}
   else if(k==7){float n=vn(vec3(P.x*70.,P.y*9.,P.z*70.));c*=.75+.5*n;aR=.56+.16*n;aH=n*.0016*d1;aSheen=c*.5+.004;}
   else if(k==8){aR=.06;}
   else if(k==9){aR=.05;c=mix(c,vec3(.05,.33,.45),.55);vec2 q=P.xz*7.;aH=(sin(q.x*2.1+uT*2.4)+sin(q.y*2.7-uT*2.)+sin((q.x+q.y)*3.3+uT*3.1)*.6)*.0055;}
   diffuseColor.rgb=c;}
  #endif`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=aR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=aM;')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;vec3 gr=sign(dt)*(dFdx(aH)*r1+dFdy(aH)*r2);normal=normalize(abs(dt)*normal-gr);}`)
  .replace('#include <opaque_fragment>',`{float nv=saturate(dot(normal,normalize(vViewPosition)));outgoingLight+=aSheen*pow(1.-nv,2.6)*(reflectedLight.indirectDiffuse+reflectedLight.directDiffuse*.55+.02)*1.5;outgoingLight+=aK*diffuseColor.rgb*vec3(.10,.028,.016);outgoingLight=min(outgoingLight,vec3(5.));}
  #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'aaa-'+key;return m};
 /* ánh sáng nướng sẵn: trời bị che bao nhiêu thì bớt ánh sáng môi trường bấy nhiêu, cộng thêm nắng dội. Vật không có gi thì như cũ */
 const GI=(m,key)=>{const old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(old)old.call(m,s,r);s.uniforms.uGS=GS;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 gi;varying float vGI;varying vec3 vGS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGI=1.;vGS=vec3(0.);if(gi.w<.999){vGI=1.-gi.x;vGS=gi.yzw;}');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uGS;varying float vGI;varying vec3 vGS;').replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=vGI;reflectedLight.indirectDiffuse+=vGS*vGS*uGS*diffuseColor.rgb;reflectedLight.indirectSpecular*=smoothstep(0.,.75,vGI);')};
  m.customProgramCacheKey=()=>'gi-'+key;return m};
 return {PBR,GI};
};

window.__i3Render=function(T,R,scene,cam,K){
 const HF=T.HalfFloatType,tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const fs=new T.Mesh(tri),fsS=new T.Scene(),fsC=new T.Camera();fs.frustumCulled=false;fsS.add(fs);
 const VS='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
 const mat=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;\n'+f,depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false});
 R.setClearColor(0,0);const pass=(m,rt)=>{fs.material=m;R.setRenderTarget(rt||null);R.render(fsS,fsC)};
 const rt=(w,h,o)=>new T.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),Object.assign({type:HF,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter},o||{}));
 const U=v=>({value:v});let Q=3,W=0,H=0,main,ao,ao2,half,dof,ref,bl=[],bu=[];

 /* ---------- bầu trời HDR làm nguồn sáng môi trường ---------- */
 const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,toneMapped:false,uniforms:{a:U(new T.Color()),b:U(new T.Color()),g:U(new T.Color()),s:U(new T.Color()),d:U(new T.Vector3()),k:U(1)},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 p;uniform vec3 a,b,g,s,d;uniform float k;${NOISE}
  void main(){vec3 n=normalize(p);vec3 c=n.y>0.?mix(b,a,pow(n.y,.55)):mix(b*.8,g,min(1.,-n.y*3.));float cl=smoothstep(.48,.72,fb(vec3(n.xz/(abs(n.y)+.25)*2.2,3.)))*smoothstep(.02,.3,n.y);c=mix(c,b*1.5+s*.12,cl*.75);
  float m=max(0.,dot(n,normalize(d)));c+=s*(pow(m,420.)*26.+pow(m,14.)*.55);gl_FragColor=vec4(c*k,1.);}`});
 const skyS=new T.Scene();skyS.add(new T.Mesh(new T.SphereGeometry(50,48,32),skyM));const pm=new T.PMREMGenerator(R);let env=null;
 const TOD={
  day:{a:'#3f8fe8',b:'#cfe9fb',g:'#7c9a55',s:'#fff0d2',k:1.0,sun:5.2,sc:'#ffe6c0',hemi:.1,env:.8,ex:1.0,tint:[1.02,1.0,.985],sat:1.1,bloom:.5,haze:'#bfe3f7',lamp:.4},
  dusk:{a:'#5b6cb8',b:'#f9bd94',g:'#6b5f4c',s:'#ff9a4a',k:.82,sun:4.3,sc:'#ffc496',hemi:.1,env:1.15,ex:1.18,tint:[1.02,1.0,.98],sat:1.0,bloom:.85,haze:'#f7b98a',lamp:1.1},
  night:{a:'#0c1838',b:'#27406f',g:'#10182a',s:'#9fc0ff',k:.62,sun:.95,sc:'#8fb0ff',hemi:.18,env:1.3,ex:1.22,tint:[1.0,1.0,1.02],sat:.95,bloom:1.25,haze:'#1c2d57',lamp:1.25}};
 let td=TOD.day;
 /* 2D: màu mảng sáng, màu mảng tối (nhân với màu vật), màu nét mực */
 const FLAT={day:{lit:[1.04,1.02,.97],shade:[.60,.70,.86],lamp:0,ink:'#1b2a4e',sat:1.06},dusk:{lit:[1.09,.88,.74],shade:[.55,.47,.66],lamp:.03,ink:'#3a1d40',sat:1.05},night:{lit:[.36,.46,.80],shade:[.20,.26,.52],lamp:.022,ink:'#0a1030',sat:1.05}};let FT=FLAT.day;
 function tod(n,sun,hemi){td=TOD[n];const u=skyM.uniforms;u.a.value.set(td.a);u.b.value.set(td.b);u.g.value.set(td.g);u.s.value.set(td.s);u.d.value.copy(sun.position);u.k.value=td.k;const e=pm.fromScene(skyS,.015,.1,100);if(env)env.dispose();env=e;scene.environment=e.texture;scene.traverse(o=>{const m=o.material;if(m&&m.isMeshStandardMaterial){if(m.userData.e0===undefined)m.userData.e0=m.envMapIntensity;m.envMapIntensity=m.userData.e0*td.env}});sun.color.set(td.sc);sun.intensity=td.sun;GS.value.copy(sun.color).multiplyScalar(td.sun*(n==='day'?.64:.35)/Math.PI);hemi.intensity*=td.hemi;K.lampL.forEach(l=>l.intensity*=td.lamp)}

 /* ---------- phản chiếu trên sàn gạch: ba phòng cùng một mặt phẳng ---------- */
 const vc=new T.PerspectiveCamera(),pn=new T.Plane(),q=new T.Vector4(),cp=new T.Vector4(),v0=new T.Vector3(),v1=new T.Vector3();
 function mirror(){const y=K.FY,cw=v0.setFromMatrixPosition(cam.matrixWorld);v1.set(0,0,-1).applyQuaternion(cam.quaternion).add(cw);
  vc.position.set(cw.x,2*y-cw.y,cw.z);vc.up.set(0,-1,0);vc.lookAt(v1.x,2*y-v1.y,v1.z);vc.near=cam.near;vc.far=cam.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);
  K.REF.m.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
  pn.setFromNormalAndCoplanarPoint(v1.set(0,1,0),v0.set(0,y+.012,0)).applyMatrix4(vc.matrixWorldInverse);cp.set(pn.normal.x,pn.normal.y,pn.normal.z,pn.constant);const e=vc.projectionMatrix.elements;
  q.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(q));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
  const vis=K.REF.hide.map(o=>o.visible);K.REF.hide.forEach(o=>o.visible=false);const au=R.shadowMap.needsUpdate;R.shadowMap.needsUpdate=false;R.setRenderTarget(ref);R.clear();LOW.value=1;R.render(scene,vc);LOW.value=0;R.shadowMap.needsUpdate=au;K.REF.hide.forEach((o,i)=>o.visible=vis[i])}

 const LIN='uniform highp sampler2D dep;uniform mat4 ip;vec3 vp(vec2 u){vec4 p=ip*vec4(vec3(u,texture2D(dep,u).x)*2.-1.,1.);return p.xyz/p.w;}\nfloat ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n';
 /* bóng khối rộng đã nướng sẵn bằng Blender, AO chỉ còn lo chỗ tiếp xúc gần và nhân vật nên dùng ít mẫu hơn.
    AO chạy ở nửa độ phân giải: tâm điểm ảnh rơi đúng ranh giới bốn điểm của ảnh độ sâu, phải bắt về đúng tâm một điểm,
    nếu không độ sâu và toạ độ lệch nhau theo hàng, bãi cỏ nhìn thấp sẽ hiện sọc ngang */
 const aoM=mat({dep:U(null),ip:U(cam.projectionMatrixInverse),px:U(new T.Vector2()),pr:U(1)},LIN+`uniform vec2 px;uniform float pr;
  void main(){vec2 v=(floor(gl_FragCoord.xy)*2.+.5)*px;vec3 p=vp(v);vec3 a=vp(v+vec2(px.x,0.))-p,a2=p-vp(v-vec2(px.x,0.)),b=vp(v+vec2(0.,px.y))-p,b2=p-vp(v-vec2(0.,px.y));vec3 dx=abs(a.z)<abs(a2.z)?a:a2,dy=abs(b.z)<abs(b2.z)?b:b2;vec3 n=normalize(cross(dx,dy));
  float th=ign(gl_FragCoord.xy)*6.2832,o=0.,o2=0.;for(int i=0;i<8;i++){float f=(float(i)+.5)/8.;float big=float(i-(i/2)*2);float R0=mix(.28,1.25,big);float an=th+float(i)*2.39996;vec2 u=v+vec2(cos(an),sin(an))*sqrt(f)*R0*pr/-p.z*vec2(px.x/px.y,1.);u=(floor(u/px)+.5)*px;vec3 d=vp(u)-p;float l=length(d);float k=max(0.,dot(n,d)/(l+1e-4)-.14)*smoothstep(R0*1.7,R0*.4,l);if(big>.5)o+=k;else o2+=k;}
  gl_FragColor=vec4(clamp(1.-o/4.*1.15,0.,1.)*clamp(1.-o2/4.*1.45,0.,1.),-p.z,0.,1.);}`);
 const blM=mat({t:U(null),d:U(new T.Vector2())},`uniform sampler2D t;uniform vec2 d;void main(){vec2 c=texture2D(t,v).xy;float s=c.x,w=1.;for(int i=-4;i<=4;i++){if(i==0)continue;vec2 q=texture2D(t,v+d*float(i)).xy;float k=exp(-float(i*i)*.09)*exp(-abs(q.y-c.y)*5.);s+=q.x*k;w+=k;}gl_FragColor=vec4(s/w,c.y,0.,1.);}`);
 const dnM=mat({t:U(null),px:U(new T.Vector2()),th:U(0)},`uniform sampler2D t;uniform vec2 px;uniform float th;vec3 g(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(9.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.6,l);}return c;}void main(){vec3 c=g(vec2(0.))*.25+(g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.125+(g(vec2(-2.,0.))+g(vec2(2.,0.))+g(vec2(0.,-2.))+g(vec2(0.,2.)))*.0625;gl_FragColor=vec4(c,1.);}`);
 const upM=mat({t:U(null),b:U(null),px:U(new T.Vector2())},`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(t,v+vec2(x,y)*px).rgb*float((2-abs(x))*(2-abs(y)))/16.;gl_FragColor=vec4(c*.85+texture2D(b,v).rgb,1.);}`);
 const COC='uniform float foc,rng,mx;float coc(float z){return clamp((abs(z-foc)-rng*.35)/rng,0.,1.)*mx;}\n';
 const dfM=mat({t:U(null),dep:U(null),ip:U(null),px:U(new T.Vector2()),foc:U(50),rng:U(10),mx:U(6)},LIN+COC+`uniform sampler2D t;uniform vec2 px;void main(){float z=-vp(v).z,c0=coc(z);vec4 s=texture2D(t,v);float w=1.;float th=ign(gl_FragCoord.xy)*6.2832;for(int i=0;i<16;i++){float r=sqrt((float(i)+.5)/16.)*mx,a=th*.35+float(i)*2.39996;vec2 u=v+vec2(cos(a),sin(a))*r*px;float zi=-vp(u).z,ci=coc(zi);float k=smoothstep(r-1.5,r+.5,zi<z?ci:min(ci,c0));vec4 c=texture2D(t,u);k*=1.+min(3.,dot(c.rgb,vec3(.33))*.5);s+=min(c,vec4(20.))*k;w+=k;}gl_FragColor=vec4((s/w).rgb,c0/max(mx,.01));}`);
 const fnM=mat({t:U(null),a:U(null),bl:U(null),df:U(null),dep:U(null),ip:U(cam.projectionMatrixInverse),ex:U(1),sat:U(1),tint:U(new T.Vector3(1,1,1)),blm:U(.5),hz:U(new T.Color()),useA:U(1),useD:U(1),hzR:U(new T.Vector2(60,160)),tm:U(0),px:U(new T.Vector2()),edg:U(new T.Vector2(200,290))},LIN+`uniform sampler2D t,a,bl,df;uniform float ex,sat,blm,useA,useD,tm;uniform vec3 tint,hz;uniform vec2 hzR,px,edg;
  vec3 aces(vec3 x){x*=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x,0.,1.);}
  void main(){vec4 s=texture2D(t,v);vec3 e=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*.25;vec3 c=s.rgb+clamp((s.rgb-e)*.12,-.05,.05);
  if(useD>.5){vec4 d=texture2D(df,v);c=mix(c,d.rgb,smoothstep(.04,.3,d.a));}
  if(useA>.5){float o=texture2D(a,v).x;float l=dot(c,vec3(.2126,.7152,.0722));float k=mix(o,1.,smoothstep(.7,3.,l)*.6);c*=mix(vec3(k),vec3(1.),vec3(.1,.05,.02)*(1.-k));}
  float z=-vp(v).z;c=mix(c,hz*s.a,smoothstep(hzR.x,hzR.y,z)*.85*s.a);
  c+=texture2D(bl,v).rgb*blm*.11;c*=ex*tint*1.35;float al=min(s.a,1.);c/=max(al,.02);al*=1.-smoothstep(edg.x,edg.y,z);
  const mat3 I=mat3(1.);c=aces(c*1.02);float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,sat));c=mix(c,c*c*(3.-2.*c),.3);
  vec2 q=v-.5;c*=1.-dot(q,q)*.42;c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(ign(gl_FragCoord.xy+tm)-.5)*.006;gl_FragColor=vec4(clamp(c,0.,1.)*al,al);}`);
 fnM.fragmentShader=fnM.fragmentShader.replace('x*=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);','x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x;');

 const fxM=mat({t:U(null),px:U(new T.Vector2())},`uniform sampler2D t;uniform vec2 px;float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
  /* làm mịn viền theo hướng cạnh, chạy sau chỉnh màu nên cạnh tương phản mạnh cũng hết răng cưa */
  void main(){vec4 m=texture2D(t,v);float a=L(texture2D(t,v+vec2(-.5,-.5)*px).rgb),b=L(texture2D(t,v+vec2(.5,-.5)*px).rgb),c=L(texture2D(t,v+vec2(-.5,.5)*px).rgb),d=L(texture2D(t,v+vec2(.5,.5)*px).rgb),e=L(m.rgb);
  float lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));if(hi-lo<max(.03,hi*.08)){gl_FragColor=m;return;}
  vec2 r=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float k=max((a+b+c+d)*.03,.008);r=clamp(r/(min(abs(r.x),abs(r.y))+k),-6.,6.)*px;
  vec4 A=.5*(texture2D(t,v+r*(-1./6.))+texture2D(t,v+r*(1./6.))),B=A*.5+.25*(texture2D(t,v-r*.5)+texture2D(t,v+r*.5));float l=L(B.rgb);gl_FragColor=l<lo||l>hi?A:B;}`);
 /* nét mực của cảnh 2D. Đo độ gãy của mặt (vi phân bậc hai của độ sâu, mặt phẳng nghiêng thì bằng 0) và chỗ đổi chất liệu.
    Nét chỉ nằm ở phía vật đứng trước (hoặc phía có mã lớn hơn) nên không lem sang nền và không thành hai nét; màu nét pha từ chính màu tô nên không bị đen gắt. wp = một điểm ảnh dài bao nhiêu trong cảnh */
 const inkM=mat({t:U(null),dep:U(null),ip:U(cam.projectionMatrixInverse),px:U(new T.Vector2()),wp:U(.02),r:U(1.5),ink:U(new T.Color()),sat:U(1)},LIN+`uniform sampler2D t;uniform vec2 px;uniform float wp,r,sat;uniform vec3 ink;
  void main(){vec4 s=texture2D(t,v);if(s.a<.01){gl_FragColor=vec4(0.);return;}
  float m=floor(r+2.)+.5;vec2 w=clamp(v,px*m,1.-px*m);s.a=texture2D(t,w).a;float z=-vp(w).z,o=0.,o1=0.,cr=0.,di=0.,d2=0.;
  for(int i=0;i<8;i++){float a=float(i)*.3927;vec2 d=floor(vec2(cos(a),sin(a))*r+.5)*px;float k=-vp(w+d).z-vp(w-d).z-2.*z;if(k>o){o1=o;o=k;}else o1=max(o1,k);cr=max(cr,abs(k)/(r*wp));
   float q=s.a-min(texture2D(t,w+d).a,texture2D(t,w-d).a);if(q>di){d2=di;di=q;}else d2=max(d2,q);}
  float lf=step(11.9,s.a)*step(s.a,15.1);
  float big=smoothstep(.16,.3,o1),mid=smoothstep(.05,.09,o1)*(1.-lf*.75),fold=smoothstep(.95,1.5,cr)*smoothstep(.022,.04,o)*(1.-lf),mt=smoothstep(.55,.85,d2)*(1.-lf*.6);
  float e=max(big*mix(.95,.5,lf),max(mid*.8,max(fold*.4,mt*.65)));
  vec3 c=mix(s.rgb,mix(s.rgb*.16,ink,.5),e);float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,sat));
  c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);
 let ldr=null,flat=false;
 function free(){[main,ldr,ao,ao2,half,dof,ref,...bl,...bu].forEach(x=>x&&x.dispose());if(main&&main.depthTexture)main.depthTexture.dispose();bl=[];bu=[];main=null}
 function size(){const d=R.getDrawingBufferSize(new T.Vector2());if(main&&d.x===W&&d.y===H)return;free();W=d.x;H=d.y;main=rt(W,H,{samples:flat&&R.getPixelRatio()>=2.5?2:4,depthBuffer:true});main.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);
  ldr=rt(W,H,{type:T.UnsignedByteType});ao=rt(W/2,H/2);ao2=rt(W/2,H/2);dof=rt(W/2,H/2);ref=rt(W/2.5,H/2.5,{depthBuffer:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});K.REF.t.value=ref.texture;let w=W,h=H;for(let i=0;i<6;i++){w/=2;h/=2;bl.push(rt(w,h));if(i<5)bu.push(rt(w,h))}}
 /* mức chất lượng: 3 đủ hiệu ứng · 2 bỏ xoá phông · 1 bỏ phản chiếu và AO */
 function level(n){Q=n;K.REF.k.value=n>1?1:0;free();W=0;size()}
 let foc=60,rng=16;
 /* 2D chỉ vẽ cảnh một lần rồi kẻ nét: không phản chiếu, AO, bloom, xoá phông */
 function ink(){const u=inkM.uniforms,wp=2/cam.projectionMatrix.elements[5]/H;R.setRenderTarget(main);R.clear();R.render(scene,cam);u.t.value=main.texture;u.dep.value=main.depthTexture;u.ip.value=cam.projectionMatrixInverse;u.px.value.set(1/W,1/H);u.wp.value=wp;{const pr=R.getPixelRatio();u.r.value=Math.max(1,Math.min(1.25*pr,.022/wp))}u.ink.value.set(FT.ink);u.sat.value=FT.sat;pass(inkM,ldr);fxM.uniforms.t.value=ldr.texture;fxM.uniforms.px.value.set(1/W,1/H);pass(fxM,null)}
 function render(t){size();if(flat){K.REF.k.value=0;ink();return}const ip=cam.projectionMatrixInverse;K.REF.k.value=0;if(Q>1){mirror();K.REF.k.value=1}
  R.setRenderTarget(main);R.clear();R.render(scene,cam);const dep=main.depthTexture;
  if(Q>1){let u=aoM.uniforms;u.dep.value=dep;u.ip.value=ip;u.px.value.set(1/W,1/H);u.pr.value=cam.projectionMatrix.elements[5]*.5;pass(aoM,ao);blM.uniforms.t.value=ao.texture;blM.uniforms.d.value.set(2/W,0);pass(blM,ao2);blM.uniforms.t.value=ao2.texture;blM.uniforms.d.value.set(0,2/H);pass(blM,ao)}
  if(Q>2){const u=dfM.uniforms;u.t.value=main.texture;u.dep.value=dep;u.ip.value=ip;u.px.value.set(1/W,1/H);u.foc.value=foc;u.rng.value=rng;u.mx.value=H/1000*9;pass(dfM,dof)}
  dnM.uniforms.t.value=main.texture;dnM.uniforms.px.value.set(1/W,1/H);dnM.uniforms.th.value=1.05;pass(dnM,bl[0]);dnM.uniforms.th.value=0;for(let i=1;i<6;i++){const s=bl[i-1];dnM.uniforms.t.value=s.texture;dnM.uniforms.px.value.set(1/s.width,1/s.height);pass(dnM,bl[i])}
  let p=bl[5];for(let i=4;i>=0;i--){upM.uniforms.t.value=p.texture;upM.uniforms.b.value=bl[i].texture;upM.uniforms.px.value.set(1/p.width,1/p.height);pass(upM,bu[i]);p=bu[i]}
  const u=fnM.uniforms;u.t.value=main.texture;u.a.value=ao.texture;u.bl.value=bu[0].texture;u.df.value=dof.texture;u.dep.value=dep;u.ip.value=ip;u.ex.value=td.ex;u.sat.value=td.sat;u.tint.value.fromArray(td.tint);u.blm.value=td.bloom;u.hz.value.set(td.haze);u.useA.value=Q>1?1:0;u.useD.value=Q>2?1:0;u.hzR.value.set(foc+28,foc+110);{const e=Math.min(foc+150,cam.far-6);u.edg.value.set(foc+(e-foc)*.4,e)}u.tm.value=(t*60%64)|0;u.px.value.set(1/W,1/H);pass(fnM,ldr);fxM.uniforms.t.value=ldr.texture;fxM.uniforms.px.value.set(1/W,1/H);pass(fxM,null)}
 return {render,tod,level,flat(on,c){flat=on;cam=c;free();W=0},flatTod(n,sun,hemi){FT=FLAT[n];sun.intensity=hemi.intensity=1;sun.color.setRGB(...FT.lit);hemi.color.setRGB(...FT.shade);K.lampL.forEach((l,i)=>{l.intensity*=FT.lamp})},focus(z,r){foc=z;rng=r},get q(){return Q},set ex(v){td.ex=v},TOD};
};
})();
