/* Bản tin y văn ở bàn BS Đỉnh (Nghiên cứu khoa học). Ra thứ Ba và thứ Sáu.
   Số mới: thêm một mục vào ĐẦU mảng ISSUES, giữ tối đa 8 số gần nhất.
   Viết hoàn toàn bằng tiếng Việt, thuật ngữ chuyên ngành mở ngoặc ghi tiếng Anh.
   Mỗi tin: h tiêu đề, d loại nghiên cứu và l ngôn ngữ (nếu không phải tiếng Anh) ghi bằng tiếng Anh, j tạp chí, y tháng/năm, s nội dung, id PMID (gắn vào nút PubMed), doi.
   Kho mã công khai nên không ghi ghi chú cá nhân ở đây. */
(()=>{
const ISSUES=[
  {date:'2027-01-01',
   lead:'Trong mổ nội soi TAPP, lưới tự dính ít gây đau bẹn mạn tính hơn lưới cố định bằng ghim, theo một thử nghiệm ngẫu nhiên. Số này còn có phân tích gộp so sánh robot với nội soi trong ung thư trực tràng, đối chiếu khuyến cáo quốc tế về nạo hạch D2 và đồng thuận về kiểm soát chảy máu khi cắt gan.',
   topics:[
    {k:'Dạ dày',items:[
      {h:'Các hướng dẫn quốc tế thống nhất về D2 bảo tồn lách và tuỵ, còn khác nhau ở chi tiết',d:'Guideline review',j:'Eur J Surg Oncol',y:'12/2026',id:'43253713',doi:'10.1016/j.ejso.2026.113331',
       s:'Bài tổng quan đối chiếu khuyến cáo nạo hạch (lymphadenectomy) trong ung thư dạ dày cắt được. Nạo hạch D2 bảo tồn lách và tuỵ là khuyến cáo chủ đạo cho bệnh nhân đủ sức khoẻ có u cT2–4 hoặc cN+. D1 hoặc D1+ dành cho một số u cT1N0 không phù hợp cắt qua nội soi. Nạo hạch cạnh động mạch chủ (para-aortic dissection) dự phòng thường quy không được khuyến khích. Mốc tối thiểu hay dùng để xếp giai đoạn là 16 hạch. Định nghĩa giải phẫu và chỉ định mở rộng quá D2 vẫn khác nhau giữa các tài liệu.'},
      {h:'Sau điều trị tân bổ trợ, ypStage I có tiên lượng kém hơn đáp ứng hoàn toàn',d:'Retrospective cohort',j:'Eur J Surg Oncol',y:'11/2026',id:'43250566',doi:'10.1016/j.ejso.2026.112348',
       s:'Tại ba trung tâm Trung Quốc, 156 bệnh nhân đạt đáp ứng hoàn toàn trên mô bệnh học (pathological complete response) có sống còn 5 năm 81,1%, so với 67,5% ở 182 bệnh nhân ypStage I. Khác biệt về tái phát chủ yếu xuất hiện sau 24 tháng. Hoá trị hỗ trợ (adjuvant chemotherapy) đi kèm sống còn tốt hơn ở nhóm ypT1N1 hoặc ypT2N0 (70,8% so với 46,3%), nhưng không thấy ở ypT1N0 hay nhóm đáp ứng hoàn toàn. Đây là dữ liệu hồi cứu với các phân nhóm nhỏ, chưa đủ để tự ý bỏ hoá trị.'},
      {h:'Robot và nội soi ở ung thư dạ dày giai đoạn III: sống còn 3 năm chưa khác biệt rõ',d:'Propensity-matched cohort',j:'Eur J Surg Oncol',y:'11/2026',id:'43250565',doi:'10.1016/j.ejso.2026.112189',
       s:'Nghiên cứu đa trung tâm phân tích 828 bệnh nhân giai đoạn III lâm sàng sau ghép cặp. Sống còn toàn bộ 3 năm là 75,8% với mổ robot (robotic gastrectomy) và 69,2% với mổ nội soi (p = 0,067). Sống còn không bệnh (disease-free survival) cao hơn ở nhóm robot, 74,4% so với 65,5% (p = 0,014). Mổ robot kéo dài hơn nhưng mất máu ít hơn. Ghép cặp không loại hết yếu tố nhiễu, nên cần nghiên cứu tiến cứu trước khi kết luận robot có lợi về ung thư học.'}
    ]},
    {k:'Đại trực tràng',items:[
      {h:'Ung thư trực tràng: robot ít chuyển mổ mở và ít dương tính diện cắt hơn, sống còn chưa khác',d:'Meta-analysis',j:'J Laparoendosc Adv Surg Tech A',y:'12/2026',id:'43254395',doi:'10.1177/10926429261519952',
       s:'Gộp 8 thử nghiệm ngẫu nhiên với 2.641 bệnh nhân. So với nội soi, robot ít phải chuyển mổ mở hơn, tỉ số nguy cơ (RR) 0,55 với khoảng tin cậy 95% (CI) 0,36–0,83, và ít dương tính diện cắt vòng quanh (circumferential resection margin) hơn, RR 0,64 (CI 0,45–0,91). Đổi lại, thời gian mổ dài hơn khoảng 40 phút. Sống còn, xì miệng nối, biến chứng nặng và thời gian nằm viện không khác biệt có ý nghĩa. Kết quả về mổ lại và tái phát tại chỗ cần được xác nhận thêm.'},
      {h:'Chức năng cương sau cắt trực tràng: robot có lợi thế sớm, đến 12 tháng khác biệt nhỏ',d:'Meta-analysis',j:'Colorectal Dis',y:'01/2027',id:'43251631',doi:'10.1111/codi.70732',
       s:'Tổng quan 20 nghiên cứu ở nam giới cắt toàn bộ mạc treo trực tràng (total mesorectal excision). Điểm chức năng cương (IIEF-5) cao hơn sau mổ robot 1,91 điểm ở tháng thứ 3 (CI 0,68–3,14) và 1,00 điểm ở tháng thứ 12 (CI 0,41–1,60). Ngưỡng có ý nghĩa lâm sàng được chọn là 2 điểm, nên khác biệt lúc 12 tháng có thể không đáng kể. Triệu chứng tiết niệu chỉ chênh khoảng 1 điểm. Nguy cơ sai lệch cao vì người bệnh tự đánh giá và biết mình được mổ bằng cách nào.'},
      {h:'Sau cắt tại chỗ ung thư trực tràng sớm nguy cơ cao: xạ trị đi kèm ít hậu môn nhân tạo hơn, độ an toàn chưa rõ',d:'Meta-analysis',j:'Eur J Surg Oncol',y:'12/2026',id:'43253712',doi:'10.1016/j.ejso.2026.113332',
       s:'Gộp 13 nghiên cứu với 9.864 bệnh nhân pT1–2, so sánh xạ trị hoặc hoá xạ trị hỗ trợ với mổ bổ sung cắt toàn bộ mạc treo trực tràng (completion total mesorectal excision). Tỉ lệ không phải mang hậu môn nhân tạo là 97% ở nhóm xạ trị và 56% ở nhóm mổ. Ước tính tái phát tại chỗ rất không chính xác, tỉ số chênh (OR) 1,60 (CI 0,45–5,69), nên chưa loại trừ nguy cơ cao hơn đáng kể sau xạ trị. Chỉ có một thử nghiệm ngẫu nhiên, độ chắc chắn về ung thư học rất thấp.'},
      {h:'Thời điểm cắt ruột thừa: mổ muộn hơn chưa thấy tăng tái nhập viện',d:'Retrospective cohort',j:'Surgery',y:'12/2026',id:'43250508',doi:'10.1016/j.surg.2026.110881',
       s:'Trong 3.211 bệnh nhân viêm ruột thừa cấp (acute appendicitis) tại một trung tâm, 35,4% được mổ trong 12 giờ, 44,4% trong 12–24 giờ và 20,2% từ 24 giờ trở đi. Chờ lâu hơn chỉ đi kèm thời gian mổ dài hơn chút ít, không liên quan có ý nghĩa với thời gian nằm viện sau mổ hay tái nhập viện. Ca phức tạp thường được ưu tiên mổ sớm, nên kết quả dễ bị nhiễu. Tác giả nhấn mạnh dữ liệu này không chứng minh trì hoãn là an toàn.'}
    ]},
    {k:'Gan mật tuỵ',items:[
      {h:'Đồng thuận Ấn Độ về kiểm soát chảy máu khi cắt gan',d:'Expert consensus',j:'Ann Hepatobiliary Pancreat Surg',y:'12/2026',id:'43251879',doi:'10.14701/ahbps.26-081',
       s:'Nhóm chuyên gia phẫu thuật gan mật và gây mê đạt đồng thuận 20/21 nội dung qua ba vòng Delphi. Các khuyến cáo gồm hạn chế dịch truyền để giữ áp lực tĩnh mạch trung tâm thấp (low central venous pressure), kẹp cuống gan ngắt quãng (intermittent Pringle maneuver) và cân nhắc mổ ít xâm lấn. Nhóm không khuyên dùng thường quy rút máu giảm thể tích (hypovolemic phlebotomy) và tranexamic acid. Đây là ý kiến của 16 chuyên gia hoàn thành đủ ba vòng, không phải bằng chứng từ thử nghiệm.'},
      {h:'Cắt gan nội soi ở bệnh nhân ASA từ 3 trở lên: biến chứng chưa thấy tăng, nằm viện ngắn hơn',d:'Propensity-matched cohort',j:'HPB (Oxford)',y:'12/2026',id:'43251369',doi:'10.1016/j.hpb.2026.12.003',
       s:'Từ sổ bộ quốc tế LiverMetSurvey, tác giả ghép cặp 322 bệnh nhân cắt gan nội soi (laparoscopic liver resection) với 322 bệnh nhân mổ mở, đều có di căn gan đại trực tràng và nguy cơ gây mê cao. Biến chứng, mổ lại, tử vong 90 ngày và kết quả ung thư học không cho thấy khác biệt rõ. Nhóm nội soi nằm viện 5 ngày so với 7 ngày. Dữ liệu trải từ 2002 đến 2024 và bệnh nhân được chọn lọc, nên chưa thể áp dụng cho mọi người có ASA cao.'},
      {h:'Chấn thương lách nặng: nút động mạch lách đi kèm tử vong thấp hơn mổ',d:'Meta-analysis',j:'J Trauma Inj',y:'12/2026',id:'43259195',doi:'10.20408/jti.2025.0293',
       s:'Gộp 5 nghiên cứu với 12.612 người lớn chấn thương lách kín độ III–V. Nút động mạch lách (splenic artery embolization) đi kèm tử vong nội viện thấp hơn phẫu thuật, RR 0,67 (CI 0,54–0,83). Tử vong 30 ngày chưa đạt ý nghĩa thống kê. Độ không đồng nhất cao (I² 80,3%). Bệnh nhân phải mổ thường nặng và mất ổn định hơn, nên khác biệt có thể do chọn bệnh. Kết quả ủng hộ nút mạch ở người có huyết động ổn định được chọn lọc phù hợp.'},
      {h:'Chờ cắt túi mật càng lâu, cuộc mổ càng khó',d:'Retrospective cohort',j:'Scand J Gastroenterol',y:'12/2026',id:'43253062',doi:'10.1080/00365521.2026.2782036',
       s:'Trong 271 ca cắt túi mật nội soi chương trình (elective laparoscopic cholecystectomy), thời gian chờ trung vị là 232 ngày. Tỉ lệ ca khó (Parkland từ độ 3) tăng từ 4,4% khi chờ không quá 90 ngày lên 37,0% khi chờ trên 365 ngày. Nhập viện nhiều lần trước mổ và tái nhập viện sau mổ cũng tăng theo. Tác giả khuyên tránh để chờ quá 18 tuần, dù không tìm thấy ngưỡng rõ ràng. Mẫu nhỏ và hồi cứu nên các khoảng tin cậy khá rộng.'}
    ]},
    {k:'Thoát vị',items:[
      {h:'TAPP: lưới tự dính ít đau bẹn mạn tính hơn lưới cố định bằng ghim',d:'RCT',j:'J Vis Exp',y:'12/2026',id:'43257158',doi:'10.3791/71432',
       s:'Thử nghiệm một trung tâm chia ngẫu nhiên 312 bệnh nhân thoát vị bẹn (inguinal hernia) một bên mổ nội soi TAPP. Sau 6 tháng, đau bẹn mạn tính (chronic postoperative inguinal pain) gặp ở 8,00% (12/150) nhóm lưới polyester tự dính và 16,78% (25/149) nhóm lưới polypropylene nhẹ cố định bằng ghim tự tiêu, RR 0,49 (CI 0,26–0,95). Điểm chất lượng sống cũng tốt hơn. Tái phát sau 12 tháng là 1/148 và 3/145, quá ít để so sánh. Hai nhóm khác nhau cả loại lưới lẫn cách cố định, nên chưa rõ yếu tố nào tạo ra lợi ích.'}
    ]}
   ]},
  {date:'2026-12-29',
   lead:'Cắt nhu mô tuỵ bằng sóng cao tần làm giảm rò tuỵ so với stapler trong cắt thân đuôi tuỵ, theo một thử nghiệm ngẫu nhiên tại Tây Ban Nha. Số này còn có lưới dự phòng thoát vị cạnh hậu môn nhân tạo, thời điểm mổ và hoá trị ở ung thư đại tràng giai đoạn III, cùng dữ liệu lớn so sánh mổ nội soi với mổ mở thoát vị bẹn.',
   topics:[
    {k:'Dạ dày',items:[
      {h:'Phẫu thuật chuyển đổi ở giai đoạn IV: sống lâu hơn khi mổ sạch hết tổn thương',d:'Retrospective cohort',j:'J Surg Oncol',y:'12/2026',id:'43243426',doi:'10.1002/jso.70479',
       s:'Một trung tâm theo dõi 221 bệnh nhân ung thư dạ dày giai đoạn IV được phẫu thuật chuyển đổi (conversion surgery). Sống còn toàn bộ (overall survival) trung vị là 49,7 tháng, ước tính sau 3 năm là 57,9%. Nhóm không còn bằng chứng bệnh sau mổ (no evidence of disease) sống lâu hơn, với tỉ số nguy cơ (HR) 0,29. Còn hạch di căn sau điều trị (ypN+) đi kèm tiên lượng xấu hơn (HR 2,31). Đây là nhóm bệnh nhân đã được chọn lọc và không so với người không mổ, nên chưa kết luận được lợi ích của phẫu thuật.'},
      {h:'Đã đáp ứng hoàn toàn trên mô bệnh học, có cần hoá trị sau mổ?',d:'Retrospective cohort',j:'Am Surg',y:'12/2026',id:'43250210',doi:'10.1177/00031348261519476',
       s:'Dữ liệu ung thư quốc gia Mỹ gồm 578 bệnh nhân ung thư dạ dày giai đoạn I–III đạt đáp ứng hoàn toàn trên mô bệnh học (pathologic complete response) sau hoá trị trước mổ. Trong đó 182 người hoá trị tiếp sau mổ, 396 người không. Hoá trị sau mổ chưa cho thấy cải thiện sống còn có ý nghĩa, HR 0,65 với khoảng tin cậy 95% (CI) 0,36–1,19. Khoảng tin cậy rộng nên chưa loại trừ được lợi ích. Kết quả này chưa đủ để bỏ hoá trị sau mổ.'},
      {h:'Cắt toàn bộ dạ dày nội soi sau hoá trị kèm miễn dịch: biến chứng chưa thấy tăng',d:'Retrospective cohort',j:'Front Oncol',y:'12/2026',id:'43246377',doi:'10.3389/fonc.2026.1859108',
       s:'Nghiên cứu tại bốn trung tâm so sánh bệnh nhân cắt toàn bộ dạ dày nội soi (laparoscopic total gastrectomy) sau hoá trị kèm miễn dịch (neoadjuvant chemoimmunotherapy) với sau hoá trị đơn thuần. Tỉ lệ biến chứng là 25,6% và 22,4%, khác biệt không có ý nghĩa. Nhóm có miễn dịch đạt đáp ứng hoàn toàn trên mô bệnh học nhiều hơn và có ít hạch dương tính hơn. Phần tóm tắt không nêu cỡ mẫu và chỉ có kết quả ngắn hạn.'}
    ]},
    {k:'Đại trực tràng',items:[
      {h:'Ung thư đại tràng giai đoạn III: mổ sau 45 ngày và hoá trị muộn đi kèm tử vong cao hơn',d:'Retrospective cohort',j:'J Am Coll Surg',y:'12/2026',id:'43244173',doi:'10.1097/XCS.0000000000002358',
       s:'Phân tích 73.430 bệnh nhân trong cơ sở dữ liệu ung thư quốc gia Mỹ. Nguy cơ tử vong tăng khi mổ từ ngày thứ 45 trở đi sau chẩn đoán, và khi bắt đầu hoá trị hỗ trợ (adjuvant chemotherapy) từ ngày thứ 44 trở đi sau mổ. Sống còn 5 năm đã chuẩn hoá là 73,5% nếu hoá trị vào ngày 43, 71,1% vào ngày 56 và 67,6% vào ngày 84. Đây là dữ liệu hồi cứu, người bắt đầu muộn có thể vốn nặng hơn hoặc hồi phục chậm hơn.'},
      {h:'Khâu phục hồi phúc mạc chậu đi kèm ít rối loạn đại tiện hơn sau cắt trực tràng thấp',d:'Retrospective cohort',j:'Front Oncol',y:'12/2026',id:'43249476',doi:'10.3389/fonc.2026.2008108',
       s:'Nghiên cứu trên 270 bệnh nhân cắt trước thấp nội soi vì ung thư trực tràng thấp, một nửa được khâu phục hồi phúc mạc chậu (pelvic peritoneal reconstruction) bằng chỉ có gai. Sau 1 năm, hội chứng cắt trước thấp (LARS) mức độ nặng gặp ở 15,9% nhóm phục hồi và 36,0% nhóm chứng. Ruột non sa xuống chậu cũng ít hơn (9,5% so với 46,4%). Biến chứng 30 ngày không khác biệt có ý nghĩa, nhưng thời gian mổ dài hơn. Bệnh nhân không được chia ngẫu nhiên nên cần thử nghiệm để xác nhận.'},
      {h:'Tắc đầu ra hậu môn nhân tạo bảo vệ gặp ở khoảng 12% bệnh nhân',d:'Retrospective cohort',j:'Colorectal Dis',y:'01/2027',id:'43244093',doi:'10.1111/codi.70733',
       s:'Trong 559 bệnh nhân có mở thông ruột kiểu quai (loop stoma) tại một trung tâm châu Âu, 11,8% bị tắc đầu ra (stoma outlet obstruction), trung vị vào ngày thứ 3. Mở thông hồi tràng bị nhiều hơn mở thông đại tràng (23,3% so với 10,1%). Biến chứng này đi kèm nằm viện lâu hơn (8 so với 4 ngày), dịch ra nhiều và tái nhập viện sớm. Nam giới là yếu tố liên quan độc lập, tỉ số chênh (OR) 2,39 (CI 1,30–4,39). Mổ nội soi cũng có liên quan, nhưng chỉ dựa trên 15 ca.'},
      {h:'Di căn gan đại trực tràng: từ 10 ổ trở lên có kết quả kém hơn sau cắt gan',d:'Retrospective cohort',j:'Liver Transpl',y:'12/2026',id:'43241448',doi:'10.1097/LVT.0000000000001081',
       s:'Mayo Clinic phân tích 551 bệnh nhân cắt gan do di căn đại trực tràng (colorectal liver metastases). Sống còn 5 năm là 59,0% ở nhóm điểm Oslo 0–2 và 28,7% ở nhóm 3–4. Trong nhóm điểm thấp, 58 người có từ 10 ổ di căn được cắt trở lên có sống còn trung vị 48 tháng, so với 77 tháng ở người có ít ổ hơn (HR 1,62; CI 1,07–2,45). Tái phát tại gan là 77,6% so với 48,6%. Tác giả gợi ý xem xét ghép gan cho nhóm này, nhưng nghiên cứu không so trực tiếp với ghép gan.'}
    ]},
    {k:'Gan mật tuỵ',items:[
      {h:'Cắt tuỵ bằng sóng cao tần ít rò tuỵ hơn stapler sau cắt thân đuôi tuỵ',d:'RCT',j:'Ann Surg',y:'12/2026',id:'43244158',doi:'10.1097/SLA.0000000000007282',
       s:'Thử nghiệm TRANSPAIRE tại tám trung tâm Tây Ban Nha so sánh cắt nhu mô bằng sóng cao tần (radiofrequency transection) với stapler trong cắt thân đuôi tuỵ (left pancreatectomy). Rò tuỵ sau mổ (postoperative pancreatic fistula) gặp ở 17,4% (8/46) nhóm sóng cao tần và 36,0% (18/50) nhóm stapler, p = 0,044. Ba ca rò độ C phải mổ lại đều thuộc nhóm stapler. Cần thận trọng vì 112 người được chia ngẫu nhiên nhưng chỉ phân tích 96, và khoảng tin cậy rất rộng (OR 2,67; CI 1,03–6,93).'},
      {h:'Cắt túi mật cấp cứu ban đêm không thua kém ban ngày về biến chứng',d:'Retrospective cohort',j:'Am J Surg',y:'12/2026',id:'43243669',doi:'10.1016/j.amjsurg.2026.117455',
       s:'Một bệnh viện đại học ở Brazil phân tích 586 ca cắt túi mật nội soi cấp cứu do viêm túi mật cấp (acute cholecystitis), 43% mổ ban đêm. Chênh lệch chỉ số biến chứng tổng hợp (Comprehensive Complication Index) 30 ngày sau hiệu chỉnh là −0,05 điểm (CI −1,83 đến 1,73), nằm trong giới hạn không thua kém (non-inferiority) 6 điểm đặt trước. Tác giả ủng hộ xếp lịch theo mức ưu tiên lâm sàng. Nghiên cứu hồi cứu tại một trung tâm, kết quả còn tuỳ nhân lực trực đêm từng nơi.'},
      {h:'Sỏi ống mật chủ sau cắt túi mật: ERCP hồi phục nhanh hơn, nội soi ổ bụng lợi hơn ở sỏi phức tạp',d:'Retrospective cohort',j:'Front Surg',y:'12/2026',id:'43247760',doi:'10.3389/fsurg.2026.2031681',
       s:'Nghiên cứu so sánh 191 ca nội soi mật tuỵ ngược dòng (ERCP) với 162 ca mổ nội soi mở ống mật chủ lấy sỏi (laparoscopic common bile duct exploration). Sau hiệu chỉnh, nhóm ERCP nằm viện sau thủ thuật ngắn hơn 1,48 ngày. Tỉ lệ sạch sỏi chung là 93,2% và 95,1%, khác biệt không có ý nghĩa. Với sỏi phức tạp, tỉ lệ này là 83,7% ở nhóm ERCP và 94,7% ở nhóm mổ. Hai nhóm không được chia ngẫu nhiên. Tác giả khuyên chọn phương pháp theo đặc điểm sỏi.'},
      {h:'Chảy máu động mạch gan sau cắt khối tá tuỵ: tử vong gần 44%',d:'Retrospective cohort',j:'J Hepatobiliary Pancreat Sci',y:'12/2026',id:'43243886',doi:'10.1002/jhbp.70249',
       s:'Trong 2.471 ca cắt khối tá tuỵ (pancreaticoduodenectomy) tại bốn trung tâm, 113 ca (4,6%) chảy máu sau mổ (postpancreatectomy hemorrhage). Nguồn chảy từ động mạch gan có tử vong 43,8%, so với 10,8% ở các nguồn khác. Can thiệp cầm máu trong 150 phút đi kèm tử vong thấp hơn (31% so với 62%), nhưng không còn là yếu tố độc lập khi phân tích đa biến. Sốc lúc bắt đầu chảy máu là yếu tố liên quan độc lập, tỉ số chênh hiệu chỉnh (aOR) 5,74 (CI 1,71–21,60).'}
    ]},
    {k:'Thoát vị',items:[
      {h:'Đặt lưới dự phòng đi kèm ít thoát vị cạnh hậu môn nhân tạo hơn',d:'Meta-analysis',j:'Front Surg',y:'12/2026',id:'43249619',doi:'10.3389/fsurg.2026.2032311',
       s:'Phân tích gộp 22 nghiên cứu, trong đó 13 thử nghiệm ngẫu nhiên, về đặt lưới dự phòng (prophylactic mesh) khi làm hậu môn nhân tạo đại tràng vĩnh viễn. Chỉ tính thử nghiệm ngẫu nhiên, lưới đi kèm nguy cơ thoát vị cạnh hậu môn nhân tạo (parastomal hernia) thấp hơn khi chẩn đoán bằng khám lâm sàng, tỉ số nguy cơ (RR) 0,43 (CI 0,20–0,91), và bằng hình ảnh, RR 0,65 (CI 0,45–0,95). Độ chắc chắn của chứng cứ thấp. Phần tóm tắt không nêu số liệu về biến chứng do lưới.'},
      {h:'Thoát vị bẹn nội soi và mổ mở: khác biệt biến chứng 30 ngày rất nhỏ',d:'Propensity-matched cohort',j:'Surgery',y:'10/2026',id:'43240276',doi:'10.1016/j.surg.2026.110804',
       s:'Dữ liệu NSQIP của Mỹ ghép cặp 224.728 bệnh nhân mổ thoát vị bẹn (inguinal hernia) lần đầu. Nhóm nội soi ít biến chứng nhiễm trùng hơn (0,42% so với 0,63%). Ngược lại, nhóm này có nhiều nhiễm trùng tiểu (0,35% so với 0,26%), chảy máu (0,13% so với 0,06%) và tái nhập viện ngoài kế hoạch (1,44% so với 1,32%) hơn. Cỡ mẫu rất lớn nên chênh lệch nhỏ cũng đạt ý nghĩa thống kê. Phần tóm tắt không có số liệu về tái phát hay đau mạn tính.'},
      {h:'RefluxStop điều trị trào ngược: hứa hẹn nhưng còn thiếu nghiên cứu so sánh',d:'Systematic review',j:'Surg Innov',y:'12/2026',id:'43240113',doi:'10.1177/15533506261520828',
       s:'RefluxStop là thủ thuật chống trào ngược (antireflux procedure) có cấy ghép vĩnh viễn, không quấn quanh thực quản. Các nghiên cứu ghi nhận chất lượng sống tốt hơn và giảm dùng thuốc ức chế bơm proton, kéo dài tới 5 năm ở đoàn hệ ban đầu. Vài nghiên cứu nhỏ báo cáo khả năng thực hiện ở người có thoát vị hoành lớn (large hiatal hernia). Phần lớn nghiên cứu chỉ có một nhóm. NICE của Anh hiện khuyên chỉ dùng trong nghiên cứu hoặc nơi có thu thập dữ liệu.'}
    ]}
   ]},
  {date:'2026-12-25',
   lead:'Rạch giảm căng cơ hoành khi mổ thoát vị cạnh thực quản chưa cho thấy giảm tái phát sau một năm, theo một thử nghiệm ngẫu nhiên. Số này còn có rối loạn đại tiện sau cắt gian cơ thắt, lidocaine tĩnh mạch trong mổ ung thư đại trực tràng và thuyên tắc khí CO₂ khi cắt gan ít xâm lấn.',
   topics:[
    {k:'Dạ dày',items:[
      {h:'Ép mô mỡ với acetone giúp tìm được nhiều hạch hơn trong bệnh phẩm',d:'Before-after study',j:'Ann Surg Open',y:'12/2026',id:'43237004',doi:'10.1097/AS9.0000000000000724',
       s:'Trên 83 bệnh phẩm ung thư đường tiêu hoá trên, nhóm tác giả xử lý mô bệnh học thường quy rồi ép phần mô mỡ còn lại với acetone (acetone compression). Số hạch trung bình mỗi bệnh phẩm tăng từ 23,3 lên 48,2, số hạch di căn tăng từ 2,4 lên 3,9. Có 4,3% bệnh nhân ban đầu được coi là chưa di căn hạch được phát hiện thêm di căn. Phương pháp tốn kém và mất công, nên tác giả chỉ khuyên dùng cho ca chọn lọc. Nghiên cứu không đánh giá sống còn.'},
      {h:'Ung thư dạ dày sớm: đọc hạch trên CT theo vị trí u nhạy hơn ngưỡng 6 mm',d:'Retrospective cohort',j:'Tomography',y:'12/2026',id:'43239485',doi:'10.3390/tomography12120182',
       s:'Trong 308 bệnh nhân cắt dạ dày vì ung thư giai đoạn sớm (early gastric cancer), 12,0% có di căn hạch. Tiêu chuẩn mới tìm hạch từ 3 mm ở các nhóm hạch nguy cơ cao theo vị trí u, đạt độ nhạy 67,6% và độ đặc hiệu 81,9%. Tiêu chuẩn cũ lấy ngưỡng 6 mm ở mọi vị trí chỉ đạt độ nhạy 18,9%, độ đặc hiệu 82,7%. Di căn hạch vẫn gặp ở 5,1% người có kết quả CT âm tính. Đây là nghiên cứu hồi cứu, mô hình kết hợp CT với nội soi mới được kiểm định nội bộ.'},
      {h:'Phục hồi sớm sau cắt dạ dày: nằm viện trung vị khoảng 5 ngày',d:'Prospective trial',j:'BMC Cancer',y:'10/2026',id:'43235102',doi:'10.1186/s12885-026-17097-6',
       s:'Một trung tâm ung thư tại Mỹ áp dụng quy trình phục hồi sớm sau mổ (ERAS) gồm 8 yếu tố cho 51 bệnh nhân, trong đó 80% mổ robot. Thời gian nằm viện trung vị là 4,5 ngày sau cắt phần xa dạ dày (distal gastrectomy) và 5,4 ngày sau cắt toàn bộ dạ dày (total gastrectomy). Biến chứng gặp ở 24%, và nhóm này tuân thủ quy trình kém hơn. Chất lượng sống chung được giữ ở mốc 6 tháng. Cỡ mẫu nhỏ và nghiên cứu không báo cáo nhóm chứng, nên chưa kết luận được hiệu quả của quy trình.'}
    ]},
    {k:'Đại trực tràng',items:[
      {h:'Gần một nửa bệnh nhân bị rối loạn đại tiện nặng sau cắt gian cơ thắt',d:'Meta-analysis',j:'World J Surg Oncol',y:'07/2026',id:'43235433',doi:'10.1186/s12957-026-04526-w',
       s:'Phân tích gộp 18 nghiên cứu về cắt gian cơ thắt (intersphincteric resection) cho ung thư trực tràng thấp và rất thấp, với 1.141 bệnh nhân có điểm đánh giá sau mổ. Hội chứng cắt trước thấp (LARS) mức độ nặng gặp ở 46%, khoảng tin cậy 95% (CI) 33–60%. Các yếu tố được nêu gồm u thấp, miệng nối thấp và hoá xạ trị, nhưng kết quả giữa các nghiên cứu chưa nhất quán. Độ không đồng nhất rất cao (I² 97%), nên con số 46% chỉ là ước lượng. Kết quả này đáng đưa vào phần tư vấn trước mổ.'},
      {h:'Lidocaine tĩnh mạch trong mổ giúp giảm mệt mỏi sau mổ ung thư đại trực tràng',d:'RCT',j:'Front Med',y:'12/2026',id:'43236204',doi:'10.3389/fmed.2026.1970545',
       s:'Thử nghiệm mù đôi tại một bệnh viện Trung Quốc chia ngẫu nhiên 240 bệnh nhân, phân tích 219 người. Nhóm lidocaine dùng liều nạp 1,0 mg/kg rồi truyền 1,5 mg/kg/giờ trong mổ. Vào ngày thứ 3, hội chứng mệt mỏi sau mổ (postoperative fatigue syndrome) gặp ở 35,5% nhóm lidocaine và 61,5% nhóm chứng. Đau ít hơn ở ngày 3 và ngày 7, chức năng ruột phục hồi sớm hơn. Lượng sufentanil, thời gian nằm viện và biến cố bất lợi không khác biệt có ý nghĩa.'},
      {h:'Đóng hậu môn nhân tạo bảo vệ: 85% thực hiện được trong 12 tháng',d:'Retrospective cohort',l:'Chinese',j:'Zhonghua Wei Chang Wai Ke Za Zhi',y:'12/2026',id:'43235627',doi:'10.3760/cma.j.cn441530-20260502-00182',
       s:'Trong 886 bệnh nhân mổ ung thư trực tràng có mở thông ruột bảo vệ (diverting stoma) tại Bắc Kinh, 60,0% được đóng trong 6 tháng và 85,4% trong 12 tháng. Xì miệng nối (anastomotic leakage) liên quan mạnh đến đóng muộn, với tỉ số chênh (OR) 5,91 (CI 3,12–11,18). U giai đoạn T4 (OR 5,36), hoá xạ trị trước mổ (OR 1,78), miệng nối gần rìa hậu môn và mở thông đại tràng (colostomy) cũng là yếu tố liên quan. Đây là dữ liệu hồi cứu của một trung tâm.'},
      {h:'“Cắt ruột thừa âm tính” chưa có định nghĩa thống nhất',d:'Systematic review',j:'Ann Surg Open',y:'12/2026',id:'43236955',doi:'10.1097/AS9.0000000000000708',
       s:'Trong 1.012 bài toàn văn phù hợp về viêm ruột thừa, 87,0% bàn về cắt ruột thừa âm tính (negative appendicectomy) mà không nêu định nghĩa mô bệnh học của ruột thừa bình thường. Trong 132 bài có định nghĩa, tiêu chuẩn rất khác nhau, từ không có viêm đến không có viêm xuyên thành (transmural inflammation). Vì vậy khó dùng tỉ lệ này để so sánh chất lượng giữa các nơi. Tác giả đề xuất một định nghĩa và cách tính để giới chuyên môn thảo luận.'}
    ]},
    {k:'Gan mật tuỵ',items:[
      {h:'Thuyên tắc khí CO₂ khi cắt gan ít xâm lấn: hay gặp, hiếm khi có triệu chứng',d:'Scoping review',j:'Diseases',y:'11/2026',id:'43237931',doi:'10.3390/diseases14120440',
       s:'Tổng quan 21 nghiên cứu với 822 bệnh nhân mổ nội soi hoặc robot. Khi theo dõi bằng siêu âm tim qua thực quản (transoesophageal echocardiography) trong hai thử nghiệm ngẫu nhiên, 94,7% trong 190 bệnh nhân có khí trong tuần hoàn, nhưng hiếm khi có ý nghĩa lâm sàng. Trong ba loạt ca hồi cứu chỉ theo dõi lâm sàng, tỉ lệ là 5,0%. Khoảng 80% nghiên cứu cho rằng khí vào từ tĩnh mạch gan bị hở. Không có tử vong do thuyên tắc, nhưng có 3 ca nhồi máu não ở nhóm khí sang tuần hoàn hệ thống. Giảm áp lực bơm hơi là biện pháp phòng ngừa duy nhất đã có thử nghiệm ngẫu nhiên riêng.'},
      {h:'Dẫn lưu mật trước cắt khối tá tuỵ không đi kèm giảm biến chứng',d:'Retrospective cohort',j:'Curr Oncol',y:'12/2026',id:'43238074',doi:'10.3390/curroncol33120802',
       s:'Trong 173 bệnh nhân u quanh bóng Vater có tắc mật được cắt khối tá tuỵ (pancreaticoduodenectomy), biến chứng chung là 69,2% khi dẫn lưu qua nội soi, 58,5% khi dẫn lưu xuyên gan qua da (PTBD) và 57,7% khi không dẫn lưu, khác biệt không có ý nghĩa. Nhiễm trùng vết mổ ở nhóm nội soi cao hơn nhóm PTBD (59,0% so với 24,4%), với tỉ số chênh hiệu chỉnh (aOR) 4,35 (CI 1,81–10,45). Chỉ nhóm PTBD được dùng kháng sinh theo kết quả cấy mật, nên khác biệt này có thể do kháng sinh chứ không do cách dẫn lưu.'},
      {h:'Cắt khối tá tuỵ bằng robot: một phần ba ra viện vào ngày thứ 3',d:'Cohort study',j:'Ann Surg Open',y:'12/2026',id:'43237001',doi:'10.1097/AS9.0000000000000722',
       s:'Trong 113 bệnh nhân theo quy trình phục hồi sớm (ERAS), 34,2% ca mổ robot ra viện vào ngày thứ 3 sau mổ, còn nhóm mổ mở không có ai. Nhóm ra viện sớm không khác biệt về biến chứng nặng, tái nhập viện và tử vong 90 ngày. Amylase dịch dẫn lưu ngày thứ nhất dưới 300 U/L giúp nhận ra người có thể về sớm, diện tích dưới đường cong (AUC) 0,843. Bệnh nhân về sớm vốn là người hồi phục thuận lợi, nên chưa thể coi việc ra viện sớm là nguyên nhân của kết quả tốt hơn.'}
    ]},
    {k:'Thoát vị',items:[
      {h:'Thoát vị cạnh thực quản: rạch giảm căng cơ hoành chưa giảm được tái phát',d:'RCT',j:'Ann Surg Open',y:'12/2026',id:'43236937',doi:'10.1097/AS9.0000000000000696',
       s:'Thử nghiệm mù đôi tại hai trung tâm chia ngẫu nhiên 76 bệnh nhân thoát vị cạnh thực quản (paraesophageal hernia). Một nhóm khâu trụ hoành thường quy, nhóm kia thêm đường rạch giảm căng bên trái cơ hoành (diaphragmatic relaxing incision) có phủ lưới tổng hợp. Sau 12 tháng, tái phát trên CT là 65,7% và 55,3% (p = 0,36). Ba bệnh nhân nhóm rạch bị thoát vị tại chính đường rạch. Triệu chứng và chất lượng sống cải thiện ở cả hai nhóm, không liên quan với tái phát trên phim. Tác giả không ủng hộ dùng thường quy. Cỡ mẫu nhỏ nên chưa loại trừ được khác biệt vừa phải.'},
      {h:'Thoát vị thành bụng: lưới tổng hợp có lợi ở ca mổ sạch, robot chưa rõ hơn nội soi',d:'Systematic review',j:'Ann Surg Open',y:'12/2026',id:'43236935',doi:'10.1097/AS9.0000000000000718',
       s:'Tổng quan này chọn 21 nghiên cứu từ các thử nghiệm ngẫu nhiên công bố từ 5/2015 đến 6/2025 về thoát vị thành bụng (ventral hernia). Kết quả ủng hộ gia cố bằng lưới tổng hợp (synthetic mesh) trong ca mổ sạch. Chứng cứ còn hạn chế cho việc đặt dẫn lưu dưới da và đai bụng sau mổ nhằm giảm biến chứng và đau. Vai trò của giảm cân trước mổ và ưu thế của robot so với nội soi vẫn chưa rõ.'}
    ]}
   ]},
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
