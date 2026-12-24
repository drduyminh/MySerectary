/* MySerectary: biểu tượng và tab Thể thao. Sân bóng 3D nằm trong office3d-world.js, bấm sân mở tab Thể thao, nơi hiện ô Lịch thi đấu
   (cùng ô với Thư ký Vy). Chạy sau app.js, trước office.js. Sân bóng không có trong Danh sách nhân viên. */
(function(){
'use strict';
const BALL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5l4 2.9-1.5 4.7h-5L8 10.4z"/><path d="M12 3v4.5M16 10.4l4.3-1.6M14.5 15.1l2.6 3.8M9.5 15.1l-2.6 3.8M8 10.4L3.7 8.8"/></svg>';
window.__sportIcon=BALL;

/* Tab Thể thao: app.js đưa ô Lịch thi đấu của Thư ký Vy (#fxPanel) lên đầu tab khi mở, dùng chung dữ liệu.
   Bảng tỉ số, cầu thủ, đèn sân và khán đài của sảnh 3D nằm trong office3d-world.js. */
})();

/* ===================== Bảng xếp hạng Premier League trong tab Thể thao =====================
   Số liệu chép từ trang bảng xếp hạng của FotMob (https://www.fotmob.com/leagues/47/table/premier-league).
   Nút cập nhật: trên web app gọi /api/pl của máy chủ (src/football.js) rồi nhớ vào localStorage 'plData'. Trong Claude trang không tải được dữ liệu ngoài.
   Số liệu kèm sẵn: thay PL_AT và PL_ROWS, mỗi dòng theo đúng thứ hạng: mã đội (như FT_LG) thắng hoà bại bàn-thắng bàn-thua 5-trận-gần-nhất (W/D/L, mới nhất ở cuối). */
(function(){
const host=document.getElementById('v-sport');if(!host)return;
/* app.js bọc trong khối { } nên FT không nhìn thấy từ đây: ghi lại tên và màu */
const TM={};`ARS|Arsenal|d4121a|ffffff
AVL|Aston Villa|670e36|95bfe5
BOU|Bournemouth|da291c|111111
BRE|Brentford|e30613|ffffff
BHA|Brighton|0057b8|ffffff
CHE|Chelsea|034694|ffffff
COV|Coventry City|59cbe8|ffffff
CRY|Crystal Palace|1b458f|c4122e
EVE|Everton|003399|ffffff
FUL|Fulham|ffffff|111111
HUL|Hull City|f5a12d|111111
IPS|Ipswich Town|0044a9|ffffff
LEE|Leeds United|ffffff|1d428a
LIV|Liverpool|c8102e|00b2a9
MCI|Man City|6cabdd|1c2c5b
MUN|Man United|da291c|fbe122
NEW|Newcastle|111111|ffffff
NFO|Nott'm Forest|dd0000|ffffff
SUN|Sunderland|eb172b|ffffff
TOT|Tottenham|132257|ffffff`.split('\n').forEach(l=>{const [k,n,c1,c2]=l.split('|');TM[k]={n,c1:'#'+c1,c2:'#'+c2}});
const PL_AT='2026-12-22T18:30:00+07:00';
const PL_ROWS=`ARS 11 4 1 28 14 DDDWW
MCI 9 4 3 32 21 DWDDW
BHA 9 3 4 32 11 LDDWW
LIV 8 5 3 23 16 DWLDW
LEE 7 6 3 22 12 WLWDW
BRE 6 7 3 29 17 WDDWL
AVL 6 7 3 29 23 DWDWW
NEW 7 4 5 25 21 WWLWW
HUL 6 6 4 22 16 WDWWL
CHE 7 2 7 30 29 LWWDL
BOU 6 5 5 22 22 WDLLD
TOT 5 5 6 17 17 WDDLL
NFO 4 6 6 17 21 WDDDW
EVE 4 6 6 18 23 DLDLL
COV 5 1 10 17 34 LWLLD
SUN 3 5 8 14 25 LLWDD
FUL 2 7 7 15 23 LDDLL
CRY 3 3 10 22 38 LLDWD
IPS 3 3 10 18 35 DLLLL
MUN 2 5 9 21 35 LLWLL`;
const zone=i=>i<=4?'cl':i===5?'el':i>=18?'rl':'',FN={W:['T','Thắng'],D:['H','Hoà'],L:['B','Bại']},sg=n=>n>0?'+'+n:n<0?'\u2212'+-n:'0',ZN={cl:['#1faa59','Champions League'],el:['#2f6fe0','Europa League'],co:['#12a5a5','Conference League'],rl:['#e0483f','Xuống hạng']};
const es=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let D={at:Date.parse(PL_AT),src:'FotMob',rows:PL_ROWS.split('\n').map((l,i)=>{const [k,w,d,b,gf,ga,f]=l.split(' ');return {k,w:+w,d:+d,l:+b,gf:+gf,ga:+ga,pt:w*3+ +d,z:zone(i+1),f}})};
const good=x=>x&&x.at>0&&Array.isArray(x.rows)&&x.rows.length===20&&x.rows.every(r=>r&&['w','d','l','gf','ga','pt'].every(k=>Number.isInteger(r[k])));
try{const s=JSON.parse(localStorage.getItem('plData')||'null');if(good(s)&&s.at>D.at)D=s}catch(_){}
const css=document.createElement('style');css.textContent=`
#plPanel .plS{font-size:13px;font-weight:700;color:#fff;background:rgba(0,0,0,.2);border-radius:999px;padding:3px 12px;white-space:nowrap}
#plPanel table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:14px;color:var(--ink)}
#plPanel th{font-size:12px;font-weight:700;color:var(--mute);padding:4px 3px 8px;text-align:center;border-bottom:1px solid var(--line)}
#plPanel td{padding:8px 3px;white-space:nowrap;text-align:center;border-bottom:1px solid var(--line)}
#plPanel tbody tr:last-child td{border-bottom:0}
#plPanel .plN{text-align:left;font-weight:600;white-space:nowrap}
#plPanel tbody .plN{width:100%}
#plPanel .plN>span{display:flex;align-items:center;gap:7px}
#plPanel .plN i{flex:none;width:12px;height:12px;border-radius:50%;border:2px solid}
#plPanel .plK{width:26px;font-weight:700;border-left:4px solid transparent}
#plPanel .btns{align-items:center}
#plPanel .plSt{margin:0 0 10px;padding:9px 12px;border-radius:12px;background:var(--chip);font-size:13px;line-height:1.45;color:var(--ink)}#plPanel .plSt:empty{display:none}
#plPanel .plSt a{color:var(--tl);font-weight:700}
#plRef[aria-busy=true] svg{animation:plSpin .9s linear infinite}@keyframes plSpin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){#plRef[aria-busy=true] svg{animation:none;opacity:.5}}
#plPanel .plP{font-weight:800}
#plPanel tr.plMe td{background:var(--chip)}#plPanel tr.plMe .plN{font-weight:800}
#plPanel .plF{display:inline-flex;gap:3px}
#plPanel .plF b{width:20px;height:20px;border-radius:6px;display:grid;place-items:center;font-size:11px;font-weight:800;color:#fff}
#plPanel .fW{background:#16803f}#plPanel .fD{background:#66758a}#plPanel .fL{background:#c9352c}
#plPanel .plLg{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:12px;font-size:12.5px;color:var(--mute)}
#plPanel .plLg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px}
@media (min-width:641px){#plPanel th,#plPanel td{padding-left:8px;padding-right:8px}}
@media (max-width:640px){#plPanel .plWd{display:none}}`;document.head.appendChild(css);
const pn=document.createElement('div');pn.className='panel wide';pn.id='plPanel';host.appendChild(pn);
const ic=document.querySelector('#fxRef svg');
pn.innerHTML=`<h2>Bảng xếp hạng <span class="btns"><span class="plS">Premier League</span><button type="button" class="btn sm icb" id="plRef" aria-label="Cập nhật bảng xếp hạng" title="Cập nhật bảng xếp hạng">${ic?ic.outerHTML:'↻'}</button></span></h2><p class="plSt" role="status"></p><div class="plB"></div>`;
const btn=pn.querySelector('#plRef'),st=pn.querySelector('.plSt'),box=pn.querySelector('.plB');
let key='',busy=false,stT=0;
const say=(h,ms)=>{clearTimeout(stT);st.innerHTML=h;if(ms)stT=setTimeout(()=>{st.innerHTML=''},ms)};
function render(){let T=[];try{T=fxTeams()}catch(_){}const k=T.join()+D.at;if(k===key)return;key=k;
 const d=new Date(D.at+7*3600e3),p2=n=>String(n).padStart(2,'0'),at=p2(d.getUTCHours())+':'+p2(d.getUTCMinutes())+' '+p2(d.getUTCDate())+'/'+p2(d.getUTCMonth()+1)+'/'+d.getUTCFullYear(),zs=Object.keys(ZN).filter(z=>D.rows.some(r=>r.z===z)),fm=D.rows.some(r=>r.f);
 box.innerHTML=`<table><thead><tr><th scope="col"><abbr title="Hạng">#</abbr></th><th scope="col" class="plN">Đội</th><th scope="col"><abbr title="Số trận">Tr</abbr></th><th scope="col"><abbr title="Thắng">T</abbr></th><th scope="col"><abbr title="Hoà">H</abbr></th><th scope="col"><abbr title="Bại">B</abbr></th><th scope="col" class="plWd">Bàn</th><th scope="col"><abbr title="Hiệu số">HS</abbr></th><th scope="col">Điểm</th>${fm?'<th scope="col" class="plWd">5 trận gần nhất</th>':''}</tr></thead><tbody>`+
 D.rows.map((r,i)=>{const t=TM[r.k]||{n:r.n||r.k,c1:'#8795a8',c2:'#ffffff'},z=ZN[r.z];return `<tr${T.includes(r.k)?' class="plMe"':''}><td class="plK"${z?` style="border-left-color:${z[0]}"`:''}>${i+1}</td><td class="plN"><span><i style="background:${t.c1};border-color:${t.c2==='#ffffff'?t.c1:t.c2}" aria-hidden="true"></i>${es(t.n)}</span></td><td>${r.w+r.d+r.l}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td class="plWd">${r.gf}-${r.ga}</td><td>${sg(r.gf-r.ga)}</td><td class="plP">${r.pt}</td>${fm?`<td class="plWd"><span class="plF">${[...String(r.f||'')].filter(c=>FN[c]).map(c=>`<b class="f${c}" title="${FN[c][1]}">${FN[c][0]}</b>`).join('')}</span></td>`:''}</tr>`}).join('')+
 `</tbody></table><div class="plLg">${zs.map(z=>`<span><i style="background:${ZN[z][0]}"></i>${ZN[z][1]}</span>`).join('')}</div><div class="fxFt">Nguồn ${D.src==='ESPN'?'ESPN':'<a href="https://www.fotmob.com/leagues/47/table/premier-league" target="_blank" rel="noopener">FotMob</a>'} · số liệu lúc ${at}</div>`}
async function refresh(){if(busy)return;
 if(!window.__ME){say('Trong Claude, trang này không tải được dữ liệu từ bên ngoài. Hãy bấm nút này trên <a href="https://myserectary.duyminh.io.vn/#sport" target="_blank" rel="noopener">web app My Serectary</a>.');return}
 busy=true;btn.setAttribute('aria-busy','true');say('Đang lấy bảng xếp hạng…');
 try{const r=await fetch('/api/pl',{headers:{'x-app':'1'},credentials:'same-origin'}),j=await r.json().catch(()=>null);
  if(!r.ok||!good(j))throw new Error(r.status===401?'Phiên đăng nhập đã hết, hãy tải lại trang.':(j&&j.error&&j.error.message)||'Chưa lấy được bảng xếp hạng, hãy thử lại sau.');
  D=j;try{localStorage.setItem('plData',JSON.stringify(j))}catch(_){}render();say('Đã cập nhật bảng xếp hạng.',4000)}
 catch(e){say(es(e instanceof TypeError?'Mất kết nối mạng, hãy thử lại.':e.message))}
 finally{busy=false;btn.removeAttribute('aria-busy')}}
btn.addEventListener('click',refresh);
render();new MutationObserver(()=>{if(!host.hidden)render()}).observe(host,{attributes:true,attributeFilter:['hidden']});setInterval(()=>{if(!host.hidden)render()},5000);
})();
