/* Bản tin y văn ở bàn BS Đỉnh (Nghiên cứu khoa học). Ra thứ Ba và thứ Sáu.
   Số mới: thêm một mục vào ĐẦU mảng ISSUES, giữ tối đa 8 số gần nhất.
   Viết hoàn toàn bằng tiếng Việt, thuật ngữ chuyên ngành mở ngoặc ghi tiếng Anh.
   Mỗi tin: h tiêu đề, d loại nghiên cứu và l ngôn ngữ (nếu không phải tiếng Anh) ghi bằng tiếng Anh, j tạp chí, y tháng/năm, s nội dung, id PMID (gắn vào nút PubMed), doi.
   Kho mã công khai nên không ghi ghi chú cá nhân ở đây. */
(()=>{
const ISSUES=[
  {date:'2026-12-24',
   lead:'Tập luyện và nâng thể trạng trước mổ giúp giảm biến chứng chung và biến chứng hô hấp sau cắt dạ dày, theo một phân tích gộp mới. Số này còn có dữ liệu 5 năm về nạo hạch rốn lách, gánh nặng của xì miệng nối đại trực tràng và một nghiên cứu Việt Nam về thời gian nằm viện sau mổ thoát vị bẹn.',
   topics:[
    {k:'Dạ dày',items:[
      {h:'Chuẩn bị thể trạng trước mổ giúp giảm biến chứng sau cắt dạ dày',d:'Meta-analysis',j:'World J Surg Oncol',y:'08/2026',id:'43040392',doi:'10.1186/s12957-026-04562-6',
       s:'Năm thử nghiệm ngẫu nhiên có đối chứng (RCT) với 975 bệnh nhân ung thư dạ dày cho thấy chương trình chuẩn bị đa phương thức trước mổ (multimodal prehabilitation) làm giảm biến chứng chung, với tỉ số chênh (OR) 0,42 và khoảng tin cậy 95% (CI) 0,31–0,57. Biến chứng hô hấp cũng giảm (OR 0,37; CI 0,22–0,63) và thời gian nằm viện ngắn hơn 1,55 ngày. Biến chứng nặng và tỉ lệ tái nhập viện trong 30 ngày không khác biệt có ý nghĩa.'},
      {h:'Nạo hạch rốn lách: sống còn 5 năm tốt hơn, nhưng mới từ một thử nghiệm',d:'Meta-analysis',j:'Ann Gastroenterol Surg',y:'01/2027',id:'43135812',doi:'10.1002/ags3.70320',
       s:'Trong cắt toàn bộ dạ dày (total gastrectomy), phân tích hậu kiểm (post hoc) sau 5 năm của một thử nghiệm ngẫu nhiên trên 526 bệnh nhân ủng hộ nạo hạch rốn lách, tức nhóm hạch số 10 (No. 10 lymphadenectomy), có bảo tồn lách. Sống còn toàn bộ (overall survival) tốt hơn với tỉ số nguy cơ (HR) 0,74 (CI 0,56–0,98), tái phát thấp hơn (RR 0,78). Sống còn không bệnh (disease-free survival) chưa đạt ý nghĩa thống kê, biến chứng nặng không khác rõ. Tỉ lệ di căn nhóm hạch này là 14%. Nhóm tác giả đề nghị nghiên cứu tiếp ở bệnh nhân chọn lọc theo nguy cơ, tại trung tâm có kinh nghiệm.'},
      {h:'Cắt dạ dày bảo tồn môn vị ít gây hội chứng dội hơn, chứng cứ còn yếu',d:'Systematic review',j:'Cureus',y:'11/2026',id:'43182322',doi:'10.7759/cureus.119598',
       s:'Ở ung thư dạ dày giai đoạn sớm (early gastric cancer), cắt dạ dày bảo tồn môn vị (pylorus-preserving gastrectomy) ít gây hội chứng dội sớm (early dumping) hơn cắt phần xa dạ dày (distal gastrectomy), với OR 0,21 (CI 0,07–0,59). Con số này chỉ dựa trên 2 nghiên cứu với 88 bệnh nhân. Một phần lợi ích có thể đến từ việc giữ nhánh tạng của thần kinh X (celiac branch). Tổng quan chưa chứng minh được hai phương pháp tương đương về mặt ung thư học.'},
      {h:'Ung thư tâm vị: cách mổ cho AEG II vẫn chưa thống nhất',d:'Review',l:'German',j:'Chirurgie (Heidelb)',y:'12/2026',id:'43197193',doi:'10.1007/s00104-026-02639-2',
       s:'Với ung thư biểu mô tuyến vùng nối thực quản – dạ dày loại II (AEG II), giới phẫu thuật vẫn cân nhắc giữa cắt dạ dày mở rộng qua khe hoành (transhiatal extended gastrectomy) và cắt thực quản qua đường ngực (transthoracic esophagectomy). Thử nghiệm ngẫu nhiên CARDIA đang tuyển bệnh để trả lời câu hỏi này. Ở giai đoạn sớm, cắt cực trên dạ dày (proximal gastrectomy) tái tạo kiểu hai đường (double-tract) là một lựa chọn.'}
    ]},
    {k:'Đại trực tràng',items:[
      {h:'Thắt động mạch mạc treo tràng dưới cao hay thấp: chưa rõ có ảnh hưởng đến xì miệng nối',d:'Meta-analysis',j:'Colorectal Dis',y:'12/2026',id:'43207117',doi:'10.1111/codi.70709',
       s:'Gộp 5 thử nghiệm ngẫu nhiên với 1.019 bệnh nhân ung thư trực tràng, tỉ lệ xì miệng nối có triệu chứng (anastomotic leakage độ B/C) là 7,2% khi thắt thấp (low ligation) và 8,5% khi thắt cao (high ligation), OR 0,83 (CI 0,43–1,61). Số hạch lấy được và thời gian mổ không khác biệt. Độ chắc chắn của chứng cứ về xì miệng nối rất thấp, nên chưa loại trừ được lợi hoặc hại có ý nghĩa lâm sàng. Tác giả khuyên chọn mức thắt theo yêu cầu ung thư học và tái lập lưu thông ruột.'},
      {h:'Xì miệng nối làm tăng mạnh nguy cơ vào hồi sức và nằm viện kéo dài',d:'Retrospective cohort',j:'Cancers (Basel)',y:'12/2026',id:'43173947',doi:'10.3390/cancers18233898',
       s:'Đoàn hệ ATOCCS của Ý theo dõi 4.520 bệnh nhân mổ chương trình ung thư đại trực tràng tại 71 trung tâm. Xì miệng nối (anastomotic leak) xảy ra ở 4,5%, gồm 3,5% sau mổ đại tràng và 9,7% sau mổ trực tràng. Biến chứng này đi kèm nguy cơ vào khoa hồi sức tích cực (ICU) cao hơn nhiều, với tỉ số chênh hiệu chỉnh (aOR) 23,0. Nguy cơ tái nhập viện (aOR 11,6) và nằm viện trên 14 ngày (aOR 26,2) cũng tăng.'},
      {h:'Robot một cổng chưa cho thấy khác biệt so với robot nhiều cổng',d:'Meta-analysis',j:'J Robot Surg',y:'12/2026',id:'43181562',doi:'10.1007/s11701-026-04034-9',
       s:'Tổng hợp 10 đoàn hệ mổ đại trực tràng, robot một cổng (single-port) và nhiều cổng (multi-port) chưa khác biệt có ý nghĩa về biến chứng, xì miệng nối, số hạch hay diện cắt vòng quanh (circumferential resection margin). Chứng cứ ở mức thấp đến rất thấp. Tác giả lưu ý không nên hiểu kết quả này là hai kỹ thuật đã được chứng minh tương đương.'}
    ]},
    {k:'Gan mật tuỵ',items:[
      {h:'Ba ca túi mật có vách ngăn, chỉ một ống và một động mạch túi mật',d:'Case series',j:'Front Med',y:'12/2026',id:'43194850',doi:'10.3389/fmed.2026.1893896',
       s:'Cả ba bệnh nhân có túi mật vách ngăn (septated gallbladder) loại I theo Harlaftis kèm sỏi, được cắt túi mật nội soi (laparoscopic cholecystectomy). Cộng hưởng từ mật tuỵ (MRCP) trước mổ thấy túi mật hai ngăn. Khi phẫu tích tam giác gan mật (hepatocystic triangle), phẫu thuật viên xác định mỗi ca chỉ có một ống túi mật và một động mạch túi mật.'},
      {h:'Cắt túi mật nội soi ở người đảo ngược phủ tạng: đau bên phải, túi mật bên trái',d:'Case report',j:'Int J Surg Case Rep',y:'11/2026',id:'43005785',doi:'10.1097/RC9.0000000000001151',
       s:'Bệnh nhân nữ 48 tuổi bị đảo ngược phủ tạng hoàn toàn (situs inversus totalis), đau hạ sườn phải dù túi mật nằm bên trái. Kíp mổ bố trí phòng mổ và vị trí trocar theo hình ảnh soi gương. Phẫu thuật viên vẫn đạt được tầm nhìn an toàn (critical view of safety) trước khi kẹp cắt ống và động mạch túi mật. Bệnh nhân không còn triệu chứng sau 6 tháng.'}
    ]},
    {k:'Thoát vị',items:[
      {h:'Nghiên cứu Việt Nam: mổ nội soi TAPP nằm viện ngắn hơn mổ mở Lichtenstein',d:'Retrospective cohort',j:'J Clin Med Res',y:'12/2026',id:'43144377',doi:'10.14740/jocmr6734',
       s:'Nghiên cứu tại hai bệnh viện trên 298 bệnh nhân mổ thoát vị bẹn có đặt lưới (mesh). Thời gian nằm viện trung bình là 7,25 ngày với mổ mở Lichtenstein, 5,81 ngày với nội soi xuyên ổ bụng (TAPP) và 4,70 ngày với nội soi ngoài phúc mạc (TEP). Trong cùng một bệnh viện, nhóm TAPP nằm viện ngắn hơn nhóm Lichtenstein 1,25 ngày sau khi hiệu chỉnh theo tuổi. Số liệu TEP chỉ mang tính mô tả vì kỹ thuật này được làm ở bệnh viện còn lại.'},
      {h:'Thoát vị bẹn và đùi: ưu tiên mổ nội soi cho bệnh nhân nữ',d:'Review',l:'German',j:'Chirurgie (Heidelb)',y:'12/2026',id:'43137619',doi:'10.1007/s00104-026-02614-x',
       s:'Bài tổng quan ưu tiên nội soi (TAPP hoặc TEP) cho phụ nữ, vì nhóm này hay có thoát vị đùi ẩn (occult femoral hernia) và dễ phải mổ cấp cứu. Thử nghiệm BIOLAP năm 2025 cho thấy lưới sinh học (biological mesh) không giảm đau mà còn tăng tái phát và tụ dịch (seroma). Mổ robot chưa chứng minh tốt hơn nội soi thường về kết quả và chi phí.'},
      {h:'Bác sĩ nội khoa cần biết gì về thoát vị vùng bẹn',d:'Narrative review',j:'Minerva Med',y:'10/2026',id:'43037493',doi:'10.23736/S0026-4806.26.09924-6',
       s:'Theo dõi chờ đợi (watchful waiting) an toàn ở nam giới không triệu chứng, nhưng hiếm khi phù hợp với nữ vì nguy cơ thoát vị đùi và nghẹt (strangulation) cao hơn. Bài cũng tóm tắt cách tối ưu bệnh nền trước mổ như tim phổi, thuốc chống đông, đường huyết, dinh dưỡng và bỏ thuốc lá.'}
    ]}
   ]}
];
const P=document.getElementById('btPanel');if(!P||!ISSUES.length)return;
const st=document.createElement('style');
st.textContent=`#btPanel .btTabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 4px}
#btPanel .btTabs .chipbtn{min-height:40px}
#btPanel .btLead{margin:0 0 14px;font-size:16px;line-height:1.55;font-weight:500;color:var(--ink);max-width:75ch}
#btPanel .btOld{display:flex;align-items:center;gap:8px;margin:0 0 12px;font-size:14px}
#btPanel .btOld select{width:auto;min-height:40px;font-size:16px}
#btPanel .btIt{padding:16px 0;border-top:1px solid var(--line)}
#btPanel .btTabs+.btIt{border-top:0}
#btPanel .btIt h3{margin:0;font-size:18px;line-height:1.35;text-wrap:pretty}
#btPanel .btIt .tkm{margin-top:8px}
#btPanel .btTx{margin:9px 0 0;font-size:15.5px;line-height:1.6;color:var(--ink);max-width:75ch}
#btPanel .btDoi{margin:10px 0 0;font-size:13px;line-height:1.5;color:var(--mute)}
#btPanel .btDoi a{color:inherit;overflow-wrap:anywhere}
#btPanel .btPm{display:inline-flex;align-items:center;min-height:40px;margin-top:8px;padding:0 16px;border-radius:999px;background:var(--chip);color:var(--tl);font-size:14px;font-weight:700;text-decoration:none}
#btPanel .btFt{font-size:12.5px;line-height:1.5;color:var(--mute);margin:0;padding-top:12px;border-top:1px solid var(--line)}`;
document.head.appendChild(st);
const day=s=>{const[y,m,d]=s.split('-');return ['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'][new Date(+y,m-1,+d).getDay()]+', '+d+'/'+m+'/'+y};
const body=document.getElementById('btBody');
let cur=0,tab=0;
function show(){
  const I=ISSUES[cur],T=I.topics[tab]||I.topics[0],n=I.topics.reduce((a,t)=>a+t.items.length,0);
  document.getElementById('btAt').textContent=day(I.date);
  body.innerHTML=(ISSUES.length>1?`<label class="btOld">Số ra <select id="btSel">${ISSUES.map((x,i)=>`<option value="${i}"${i===cur?' selected':''}>${day(x.date)}</option>`).join('')}</select></label>`:'')+
`<p class="btLead">${I.lead}</p>
<div class="btTabs" role="group" aria-label="Chuyên đề">${I.topics.map((t,k)=>`<button type="button" class="chipbtn" data-bt="${k}" aria-pressed="${t===T}">${t.k} (${t.items.length})</button>`).join('')}</div>
${T.items.map(a=>`<article class="btIt"><h3>${a.h}</h3><div class="tkm"><span class="tkc glB">${a.d}</span>${a.l?`<span class="tkc ln">${a.l}</span>`:''}<span class="tkc ln">${a.j}</span><span class="tkc ln">${a.y}</span></div><p class="btTx">${a.s}</p><p class="btDoi">DOI: <a href="https://doi.org/${a.doi}" target="_blank" rel="noopener">${a.doi}</a></p><a class="btPm" href="https://pubmed.ncbi.nlm.nih.gov/${a.id}/" target="_blank" rel="noopener" aria-label="Mở trên PubMed: ${a.h}">PubMed</a></article>`).join('')}
<p class="btFt">${n} bài lấy từ PubMed. Bản tin ra thứ Ba và thứ Sáu. Nội dung tóm tắt từ phần tóm tắt của bài (abstract), cần đọc toàn văn trước khi áp dụng hoặc trích dẫn.</p>`;
}
body.addEventListener('click',e=>{const b=e.target.closest('[data-bt]');if(!b)return;tab=+b.dataset.bt;show();body.querySelector(`[data-bt="${tab}"]`).focus({preventScroll:true})});
body.addEventListener('change',e=>{if(e.target.id!=='btSel')return;cur=+e.target.value;tab=0;show();document.getElementById('btSel').focus({preventScroll:true})});
show();
})();
