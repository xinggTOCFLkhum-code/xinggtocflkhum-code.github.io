/* XING.G TOCFL Khum? Kho đề thi
   Mỗi đề: số trang, cấu trúc (điền từ / đọc hiểu), các bài đọc theo cụm câu hỏi,
   chiến lược riêng cho đề. key = đáp án (chỉ có ở đề nào đã có đáp án chính thức của giáo viên). */
window.EXAMS = [
{
  id:"kt", band:"A", title:"Bài kiểm tra tổng hợp", sub:"Sơ cấp 5 phần tự luận", han:"綜合測驗",
  pages:4, pageH:1113, chunks:1, minutes:45, sheet:false,
  parts:[["Phần I Từ vựng","20 điểm"],["Phần II Ngữ pháp","20 điểm"],["Phần III Đọc hiểu","25 điểm"],["Phần IV Ứng dụng thực tế","20 điểm"],["Phần V Viết","15 điểm"]],
  groups:[],
  tips:[
    "Bài làm trên giấy trong 45 phút, giáo viên chấm. Trên web bạn xem đề và bấm giờ để luyện.",
    "Phần I và II làm nhanh trong khoảng 12 phút: giờ giấc (三點十分), lượng từ, ngày tháng (昨天, 明天), cách hỏi tuổi (多大, 幾歲).",
    "Phần III đọc đoạn văn về một ngày của 小明: gạch chân mọi mốc giờ trước khi đọc câu hỏi, vì 4/5 câu hỏi về thời gian và hoạt động.",
    "Phần IV có bảng giá tính theo 斤: viết đủ phép tính bằng chữ Hán và câu trả lời hoàn chỉnh, ví dụ 一共……元.",
    "Phần V viết 60–80 chữ về một ngày của bạn: dùng lại cấu trúc vừa gặp trong bài (幾點起床, 一邊…一邊…, 又…又…) để chắc ngữ pháp."
  ]
},
{
  id:"a1", band:"A", title:"Đề thi thử Band A Đề 1", han:"入門基礎級模擬試題 一", pages:20, pageH:1216, chunks:0, minutes:60, sheet:true, fill:0,
  struct:["5 phần","50 câu","60 phút","Bản chữ rõ nét"],
  groups:[[1, 15, "Phần 1: Đọc câu, chọn tranh đúng"], [16, 30, "Phần 2: Nhìn tranh, chọn câu mô tả đúng"], [31, 40, "Phần 3: Tranh tình huống, chọn từ điền"], [41, 45, "Phần 4: Đoạn văn, chọn câu điền vào chỗ trống"], [46, 50, "Phần 5: 5 đoạn văn ngắn, mỗi đoạn 1 câu hỏi"]],
  tips:[
    "Phần 2 có 5 tài liệu thực tế (giờ nghỉ quán ăn, đơn thuốc, giá vé xem phim, tờ rơi học tiếng, quảng cáo du lịch): đọc kỹ con số, giờ và điều kiện trước khi chọn.",
    "Phần 3 có 2 tranh, mỗi tranh 5 câu: câu 31 chọn 穿/帶/戴 (đeo kính dùng 戴), câu 37 chọn giới từ 幫 + người.",
    "Phần 1 (1–15): đọc câu trước, gạch chân chi tiết then chốt (số lượng, vị trí, thời gian, 正在/已經/還沒) rồi mới nhìn 3 tranh.",
    "Phần 2 (16–30): với tranh là bảng giá, lịch, biển báo, đọc câu hỏi rồi dò đúng con số; câu sai thường chỉ lệch một chi tiết nhỏ.",
    "Phần 4: một lựa chọn chỉ dùng một lần. Điền chỗ chắc chắn trước, chỗ còn lại loại trừ dần."
]
},
{
  id:"a2", band:"A", title:"Đề thi thử Band A Đề 2", han:"入門基礎級模擬試題 二", pages:22, pageH:1216, chunks:0, minutes:60, sheet:true, fill:0,
  struct:["5 phần","50 câu","60 phút","Bản chữ rõ nét"],
  groups:[[1, 15, "Phần 1: Đọc câu, chọn tranh đúng"], [16, 30, "Phần 2: Nhìn tranh, chọn câu mô tả đúng"], [31, 40, "Phần 3: Tranh tình huống, chọn từ điền"], [41, 45, "Phần 4: Đoạn văn, chọn câu điền vào chỗ trống"], [46, 50, "Phần 5: 5 đoạn văn ngắn, mỗi đoạn 1 câu hỏi"]],
  tips:[
    "Phần 3 có 2 tranh (王小姐 đi du lịch, đi siêu thị): chú ý lượng từ (包, 枝, 口) và cặp 才/就 ở câu 38.",
    "Phần 4 kể chuyện 林一正 mua nhà: xác định chỗ trống cần cụm động từ, chỗ nào cần cả một mệnh đề có chủ ngữ.",
    "Phần 1 (1–15): đọc câu trước, gạch chân chi tiết then chốt (số lượng, vị trí, thời gian, 正在/已經/還沒) rồi mới nhìn 3 tranh.",
    "Phần 2 (16–30): với tranh là bảng giá, lịch, biển báo, đọc câu hỏi rồi dò đúng con số; câu sai thường chỉ lệch một chi tiết nhỏ.",
    "Phần 4: một lựa chọn chỉ dùng một lần. Điền chỗ chắc chắn trước, chỗ còn lại loại trừ dần."
]
},
{
  id:"a3", band:"A", title:"Đề thi thử Band A Đề 3", han:"入門基礎級模擬試題 三", pages:20, pageH:1216, chunks:0, minutes:60, sheet:true, fill:0,
  struct:["5 phần","50 câu","60 phút","Bản chữ rõ nét"],
  groups:[[1, 15, "Phần 1: Đọc câu, chọn tranh đúng"], [16, 30, "Phần 2: Nhìn tranh, chọn câu mô tả đúng"], [31, 35, "Phần 3: Tranh tình huống, chọn từ điền"], [36, 45, "Phần 4: Đoạn văn, chọn câu điền vào chỗ trống"], [46, 50, "Phần 5: 5 đoạn văn ngắn, mỗi đoạn 1 câu hỏi"]],
  tips:[
    "Đề này có cấu trúc khác: Phần 3 chỉ có 5 câu (31–35), Phần 4 có 2 đoạn văn (36–40 và 41–45), mỗi đoạn có 6 lựa chọn riêng.",
    "Phần 5 có câu đố mẹo (câu 46: 小明 bỏ hai lá thư vào chung một phong bì, câu 49: một ngày làm việc 25 tiếng): đọc kỹ từng con số.",
    "Phần 1 (1–15): đọc câu trước, gạch chân chi tiết then chốt (số lượng, vị trí, thời gian, 正在/已經/還沒) rồi mới nhìn 3 tranh.",
    "Phần 2 (16–30): với tranh là bảng giá, lịch, biển báo, đọc câu hỏi rồi dò đúng con số; câu sai thường chỉ lệch một chi tiết nhỏ.",
    "Phần 4: một lựa chọn chỉ dùng một lần. Điền chỗ chắc chắn trước, chỗ còn lại loại trừ dần."
]
},
{
  id:"a4", band:"A", title:"Đề thi thử Band A Đề 4", han:"入門基礎級模擬試題 四", pages:20, pageH:1216, chunks:0, minutes:60, sheet:true, fill:0,
  struct:["5 phần","50 câu","60 phút","Bản chữ rõ nét"],
  groups:[[1, 15, "Phần 1: Đọc câu, chọn tranh đúng"], [16, 30, "Phần 2: Nhìn tranh, chọn câu mô tả đúng"], [31, 35, "Phần 3: Tranh tình huống, chọn từ điền"], [36, 45, "Phần 4: Đoạn văn, chọn câu điền vào chỗ trống"], [46, 50, "Phần 5: 5 đoạn văn ngắn, mỗi đoạn 1 câu hỏi"]],
  tips:[
    "Đề này có cấu trúc khác: Phần 3 chỉ có 5 câu (31–35), Phần 4 có 2 đoạn văn (36–40 và 41–45), mỗi đoạn có 6 lựa chọn riêng.",
    "Phần 2 có nhiều bảng biểu (giá món ăn, lịch tàu 奮起湖, thông báo cúp nước ký túc xá, cho thuê nhà): so khớp từng dòng với đáp án.",
    "Phần 1 (1–15): đọc câu trước, gạch chân chi tiết then chốt (số lượng, vị trí, thời gian, 正在/已經/還沒) rồi mới nhìn 3 tranh.",
    "Phần 2 (16–30): với tranh là bảng giá, lịch, biển báo, đọc câu hỏi rồi dò đúng con số; câu sai thường chỉ lệch một chi tiết nhỏ.",
    "Phần 4: một lựa chọn chỉ dùng một lần. Điền chỗ chắc chắn trước, chỗ còn lại loại trừ dần."
]
},
{
  id:"a5", band:"A", title:"Đề thi thử Band A Đề 5", han:"入門基礎級模擬試題 五", pages:22, pageH:1216, chunks:0, minutes:60, sheet:true, fill:0,
  struct:["5 phần","50 câu","60 phút","Bản chữ rõ nét"],
  groups:[[1, 15, "Phần 1: Đọc câu, chọn tranh đúng"], [16, 30, "Phần 2: Nhìn tranh, chọn câu mô tả đúng"], [31, 40, "Phần 3: Tranh tình huống, chọn từ điền"], [41, 45, "Phần 4: Đoạn văn, chọn câu điền vào chỗ trống"], [46, 50, "Phần 5: 5 đoạn văn ngắn, mỗi đoạn 1 câu hỏi"]],
  tips:[
    "Phần 3 có 2 tranh (mua áo khoác, nhà sách giảm giá): câu 35 chọn cặp động từ lặp 找…找…, câu 34 chọn liên từ điều kiện 要是.",
    "Phần 4 kể chuyện 王明 tìm lại cha: mỗi lựa chọn chỉ dùng một lần, loại dần các lựa chọn đã dùng.",
    "Phần 1 (1–15): đọc câu trước, gạch chân chi tiết then chốt (số lượng, vị trí, thời gian, 正在/已經/還沒) rồi mới nhìn 3 tranh.",
    "Phần 2 (16–30): với tranh là bảng giá, lịch, biển báo, đọc câu hỏi rồi dò đúng con số; câu sai thường chỉ lệch một chi tiết nhỏ.",
    "Phần 4: một lựa chọn chỉ dùng một lần. Điền chỗ chắc chắn trước, chỗ còn lại loại trừ dần."
]
},
{
  id:"b1", band:"B", title:"Đề thi thử Band B Đề 1", han:"進階高階級模擬試題 一", pages:23, pageH:1216, chunks:6, minutes:60, sheet:true, fill:15,
  groups:[[16,17,"2 đoạn ngắn: 小明 và Hàn Quốc, người mẹ và đứa con"],[18,19,"Giới thiệu tiểu thuyết「旅館主人」"],[20,21,"Bão tháng Tám"],[22,23,"Quảng cáo và hình ảnh sản phẩm"],[24,25,"4 tin rao bán máy tính"],[26,27,"Thư của 小美"],[28,29,"Sổ ghi chép của 心美"],[30,31,"Máy đổ xăng tự phục vụ"],[32,33,"Nhãn hướng dẫn sản phẩm"],[34,35,"Email đặt phòng khách sạn"],[36,37,"Báo nhận bài cộng tác"],[38,40,"Thẻ tín dụng và chuyện của 奇美"],[41,43,"Phòng khách sạn có ma"],[44,46,"Giải mã giấc mơ"],[47,50,"Nguyên nhân và cách bớt phiền muộn"]],
  tips:[
    "Câu 24–37 là 7 tài liệu thực tế (rao vặt, thư, lịch, máy đổ xăng, nhãn sản phẩm, đặt phòng, thông báo). Đọc câu hỏi trước rồi quét đúng ngày, giờ, giá, điều kiện. Đây là phần lấy điểm nhanh.",
    "Đề có nhiều câu hỏi ngược: 19, 21, 27, 28, 43 hỏi 錯的/不對; 40, 49 hỏi ý KHÔNG được nhắc tới. Khoanh chữ phủ định trong câu hỏi trước khi đọc đáp án.",
    "Câu 29 (心美 đi làm ngày nào) và 35 (gọi khách sạn lúc nào) phải đối chiếu lịch chính xác. Ghi nhanh ngày và giờ ra giấy nháp.",
    "Câu 25 là câu tình huống: muốn mua máy MỚI thì tìm ai. Loại ngay các tin rao đồ đã dùng.",
    "Phần điền từ có nhóm từ gần nghĩa 時代/時間/年級/年紀, 多久/好幾/很長/很久 và câu chọn cặp liên từ. Xem lại bài giảng 近義詞辨析 nếu hay nhầm.",
    "Câu 44 và 47 hỏi ý chính của bài: trả lời sau cùng trong mỗi bài, khi đã làm xong các câu chi tiết."
  ]
},
{
  id:"b2", band:"B", title:"Đề thi thử Band B Đề 2", han:"進階高階級模擬試題 二", pages:25, pageH:1216, chunks:7, minutes:60, sheet:true, fill:15,
  groups:[[16,23,"8 đoạn ngắn, mỗi đoạn 1 câu: hiến máu, quán lẩu, 文玉, âm nhạc, máy pha cà phê, sô-cô-la, đĩa CD, 蔡倫"],[24,25,"Thư nhượng vé xem phim"],[26,27,"Hoạt động kết bạn qua thư 秋水鄉"],[28,29,"Thông báo đại hội thể thao, cơ sở mới"],[30,31,"Tin tuyển dụng"],[32,33,"Chuyến du lịch của trung tâm Hoa ngữ"],[34,35,"Chàng trai mất trí nhớ"],[36,37,"Đi ăn nhà hàng"],[38,39,"Thông báo sửa chữa tòa nhà"],[40,41,"Ông chủ 羅 và công ty 喬山"],[42,43,"Thí nghiệm tâm lý với hai em bé"],[44,46,"Thanh thiếu niên và điện thoại"],[47,50,"Tác giả và chiếc mũ"]],
  tips:[
    "Câu 16–23 là 8 đoạn ngắn, mỗi đoạn chỉ 1 câu hỏi. Giữ nhịp khoảng 1 phút một đoạn, không đọc lại.",
    "Câu 30–31 (tuyển dụng), 33 (đăng ký du lịch) và 39 (lịch học của 王福 cả năm 2011) là câu tình huống: lập bảng điều kiện của nhân vật và đối chiếu từng dòng của thông báo.",
    "Phần điền từ có lượng từ (頓/組/場/筆) và từ trang trọng hơn Band A như 陳列, 宣傳, 典型, 與其. Đọc cả câu để xem từ đi với danh từ nào.",
    "Câu 48 hỏi thành ngữ 此地無銀三百兩 (giấu đầu hở đuôi). Đọc câu đứng ngay trước thành ngữ để biết tác giả đang tả hành vi gì.",
    "Câu 50 hỏi nghề của tác giả: gom các chi tiết về công việc rải rác trong cả bài, không chỉ đoạn cuối.",
    "Bốn bài cuối (40–50) chiếm 11 câu. Giữ ít nhất 15 phút cho phần này."
  ]
},
{
  id:"b3", band:"B", title:"Đề thi thử Band B Đề 3", han:"進階高階級模擬試題 三", pages:27, pageH:1216, chunks:7, minutes:60, sheet:true, fill:18,
  groups:[[19,19,"Bảng giờ tàu Đài Bắc – Đài Trung"],[20,21,"Quảng cáo cho thuê phòng"],[22,23,"Hướng dẫn dùng máy"],[24,25,"Khảo sát công việc lý tưởng"],[26,27,"Thông báo của tòa báo dịp Tết"],[28,30,"Thí nghiệm với thai nhi"],[31,33,"Câu chuyện cha và con trai"],[34,36,"Hỏi đáp với bác sĩ mắt"],[37,39,"Bữa sáng kiểu Mỹ và chuỗi cà phê Ý"],[40,42,"Quy định dịch vụ gửi hàng"],[43,46,"Phim về 楊紫瓊 và 翁山蘇姬"],[47,50,"Nhà vua và củ khoai tây"]],
  tips:[
    "18 câu điền từ phần lớn là từ cơ bản (giới từ 從/比/離/往, lượng từ 頁/張/份/片, phó từ 還/才/再/就). Làm gọn trong khoảng 12 phút để dư thời gian cho đọc.",
    "Câu 19: muốn đến Đài Trung trước 10:30 thì tính ngược từ giờ đến, không phải giờ đi.",
    "Câu 21: chủ nhà nhận người thuê nào. Gạch hết điều kiện (độc thân, nữ, không trẻ nhỏ…) rồi loại từng người.",
    "Câu 40–42 là ba tình huống gửi hàng (小張, 明美, 榮恩). So từng điều kiện: gửi ra nước ngoài được không, loại hàng nào bị cấm, tổng giá trị tối đa.",
    "Câu 47 hỏi ý KHÔNG được nhắc tới; câu 48 hỏi nghĩa của「市場反應」. Đọc câu chứa cụm từ đó và câu ngay sau.",
    "Câu 30, 39, 50 hỏi chủ đề hoặc ý chính: làm sau cùng trong từng bài."
  ]
},
{
  id:"b4", band:"B", title:"Đề thi thử Band B Đề 4", han:"進階高階級模擬試題 四", pages:23, pageH:1216, chunks:6, minutes:60, sheet:true, fill:17,
  groups:[[18,18,"Khách sạn bình dân"],[19,20,"Người chồng làm việc nhà"],[21,22,"Thẻ tích điểm và thẻ hội viên"],[23,24,"Hướng dẫn dùng thiết bị nhà bếp"],[25,27,"Dịch vụ của ngân hàng 永豐 cho người ra sân bay"],[28,30,"Thông báo hoàn tiền của 親水會館"],[31,33,"Nghiên cứu về bữa sáng"],[34,36,"Phim tài liệu về kỳ nhông biển"],[37,39,"Công thức của một dòng phim"],[40,42,"Lớp học chung của người già và trẻ nhỏ"],[43,46,"Nghiên cứu tốc độ nói của các ngôn ngữ"],[47,50,"Đạo diễn và vở〈林沖夜奔〉"]],
  tips:[
    "Phần điền từ có nhiều danh từ, động từ trừu tượng (常識/程序/構造/方案, 教訓/管制/號召/輔導, 缺乏/喪失/超出/忽略). Chọn theo kết hợp từ quen thuộc (搭配), ví dụ 缺乏經驗, 喪失信心.",
    "Câu 24 hỏi đây là máy gì: đọc các chi tiết như khay, nhiệt độ, thời gian để suy ra, đề không nói thẳng tên máy.",
    "Câu 27: 曾小姐 bay thứ Sáu 10/8. Kiểm tra hạn đăng ký và ngày làm việc của dịch vụ trước khi chọn.",
    "Câu 29 (小明 còn 10 vé, thấy thông báo ngày 1/5): xác định đúng khoảng thời gian hoàn tiền trong thông báo.",
    "Câu 43–45 có số liệu so sánh nhiều ngôn ngữ. Ghi nháp thứ tự nhanh–chậm và lượng thông tin của từng thứ tiếng.",
    "Bài cuối (47–50) là văn hồi ký giàu cảm xúc: câu 48 hỏi「創作的自由」, câu 49 hỏi lý do tâm trạng. Bám vào câu tác giả tự giải thích, không đoán theo ý mình."
  ]
},
{
  id:"b5", band:"B", title:"Đề thi thử Band B Đề 5", han:"進階高階級模擬試題 五", pages:23, pageH:1216, chunks:6, minutes:60, sheet:true, fill:18,
  groups:[[19,20,"2 đoạn ngắn: du lịch, quán cà phê"],[21,22,"Siêu thị bỏ bao bì rau quả"],[23,24,"小美 tìm người đi chung taxi đến vườn táo"],[25,26,"Quảng cáo khóa học rèn trí não"],[27,28,"Thời điểm học hiệu quả"],[29,30,"Kim cương máu"],[31,32,"Bảng so sánh nhà ở xã hội ba nước"],[33,34,"Câu chuyện mua tranh và lời khen"],[35,37,"「熱狗水」 và ngôn ngữ tiếp thị"],[38,40,"Dịch vụ cho thuê xe"],[41,43,"Sợ ăn một mình"],[44,46,"Danh thiếp điện tử"],[47,50,"Buổi phỏng vấn của 文奇"]],
  tips:[
    "Phần điền từ có các nhóm dễ nhầm: 當中/當天/當初/當時 và 一會兒/一口氣/一回事/一輩子. Thử thay từng từ vào câu và đọc thành tiếng trong đầu.",
    "Câu 24: bốn nhóm trả lời thư của 小美. So ngày đi, số người, điểm hẹn với yêu cầu trong thư, nhóm nào khớp cả ba mới chọn.",
    "Câu 31–32 là bảng biểu: đọc tên hàng và cột trước, rồi mới tìm điểm chung của ba nước.",
    "Câu 34 hỏi cách viết của bài (先說故事，再說道理…). Nhìn bố cục: đoạn đầu kể chuyện hay nêu định nghĩa.",
    "Câu 40 là tình huống thuê xe của 王先生: tính xem phương án nào được ưu đãi theo đúng điều kiện ngày thuê.",
    "Bài cuối (47–50) là truyện có tình tiết bất ngờ. Đọc đến câu cuối rồi mới trả lời câu 49 về lý do 文奇 được nhận."
  ]
},
{
  id:"c1", band:"C", title:"Đề thi thử Band C Đề 2022", han:"流利精通級模擬試題 2022", pages:23, pageH:1216, chunks:6, minutes:60, sheet:true, fill:15,
  groups:[[16,17,"Đàn ông ngại đi khám bệnh"],[18,20,"Chim ruồi 蜂鳥 và người đọc sách"],[21,23,"Giấy vệ sinh thân thiện môi trường"],[24,27,"Vì sao động vật có thân hình to lớn"],[28,31,"Tự phát triển hay hợp tác phát triển sản phẩm"],[32,35,"Xe đạp và an toàn"],[36,39,"Sách《祝你今年快樂》và hạnh phúc"],[40,44,"Nước ảo 虛擬水"],[45,50,"Tranh chấp bảo hiểm của 老張"]],
  tips:[
    "15 câu điền từ dùng động từ trang trọng (得以/加以/予以/足以), phó từ (居然/未必/難免/哪怕) và cặp liên từ. Câu 9 có hai chỗ trống cùng số: đọc cả hai vế như một cặp (不僅…還…).",
    "Câu 18–20: 蜂鳥 là ẩn dụ cho một kiểu người đọc sách. Tìm câu tác giả nói con chim làm gì, rồi ánh xạ sang người.",
    "Câu 22 hỏi nghĩa「迷思」(ngộ nhận). Câu 36 hỏi「那」chỉ gì: đọc lùi một câu để tìm cụm được thay thế.",
    "Câu 31 là câu loại trừ (不包括): liệt kê ra nháp những lợi ích bài có nhắc, đáp án còn lại là đáp án đúng.",
    "Câu 35 chèn câu vào vị trí I–IV; câu 45 chèn cả một đoạn. Đọc câu trước và sau mỗi vị trí để kiểm tra mạch.",
    "Câu 40–44 hỏi lần lượt theo đoạn của bài 虛擬水: đọc xong đoạn nào trả lời câu đó ngay.",
    "Bài cuối có hai phe (老張 và công ty bảo hiểm). Ghi lập trường từng bên theo đoạn cho câu 46–48, câu 50 chọn tiêu đề làm sau cùng."
  ]
},
{
  id:"c2", band:"C", title:"Đề thi thử Band C Đề 2", han:"流利精通級模擬試題 二", pages:23, pageH:1216, chunks:6, minutes:60, sheet:true, fill:16,
  groups:[[17,18,"Các trường tranh thu hút truyền thông"],[19,20,"Giấy tờ bảo hiểm và hồ sơ bệnh án"],[21,22,"Thư ngân hàng về dịch vụ thanh toán tự động"],[23,25,"Toàn cầu hóa và lao động"],[26,28,"Tin tức nhặt được của rơi"],[29,31,"Tòa nhà 中銀 và phong thủy"],[32,35,"Trang web về củ ấu 菱角"],[36,40,"Các cách diệt muỗi"],[41,45,"Thói quen ăn uống và sức khỏe"],[46,50,"Cơn sốt giáo dục ở Trung Quốc"]],
  tips:[
    "Phần điền từ nhiều cặp từ gần nghĩa trang trọng: 費力/致力/盡力/努力, 心事/心態/心思/心胸, 佐證/見證/旁證/指證, 旋即/驟然/暫且/剎那. Phân biệt theo từ đi kèm, ví dụ 致力於, 心態 + tính từ.",
    "Hai câu thành ngữ: 鉅細靡遺/無可限量/隨心所欲/斤斤計較 và 南轅北轍/川流不息/錦上添花/接踵而至. Nhớ thành ngữ dùng cho loại chủ ngữ nào (接踵而至 cho sự việc nối tiếp nhau).",
    "Câu 19–22 là giấy tờ hành chính: đọc theo tình huống từng nhân vật (葉林, 小趙, 小華) và đối chiếu giấy tờ cần nộp.",
    "Câu 27 hỏi「這類行為」: đọc câu ngay trước để tìm hành vi được thay thế, cảnh giác với đáp án diễn đạt gần giống nhưng ngược nghĩa.",
    "Bài diệt muỗi (36–40): câu 36 là câu loại trừ; câu 40 chèn câu: tìm vị trí mà câu tiếp theo bắt đầu bằng từ chuyển ý tạo tương phản (然而, 不過).",
    "Câu 44 hỏi「有其理據」, câu 45 hỏi hướng nghiên cứu mở rộng: chọn hướng nối tiếp đúng kết luận của nghiên cứu, không chọn ý mới.",
    "Câu 47 và 50 có đáp án là thành ngữ (無可厚非/可圈可點/不以為然…). Xác định thái độ khen hay chê của tác giả trước, rồi chọn thành ngữ cùng sắc thái."
  ]
},
{
  id:"c3", band:"C", title:"Đề thi thử Band C Đề 3", han:"流利精通級模擬試題 三", pages:21, pageH:1216, chunks:6, minutes:60, sheet:true, fill:18,
  groups:[[19,22,"Cổ động viên đội Cubs và cổ động viên Đài Loan"],[23,26,"Thẻ chứng thư số 自然人憑證"],[27,30,"Lịch sử con diều"],[31,34,"Nhà máy du lịch ở Đài Loan"],[35,39,"Thu phí đường bộ theo km"],[40,44,"Việc làm phi điển hình"],[45,50,"Thời trang đường phố và hàng hiệu"]],
  tips:[
    "18 câu điền từ nghiêng về văn tự sự: thành ngữ (怦然心動/黯淡無光/百感交集/匪夷所思, 裝瘋賣傻/牙牙學語/含飴弄孫/少年老成), động từ hình ảnh (纏/揪/鑲/編, 仰臥/蜷縮/聳立/盤旋). Chọn từ vẽ ra được hình ảnh đúng với cảnh.",
    "Câu 3 có hai chỗ trống cùng số: đọc như một cặp liên từ (不僅…還是…).",
    "Câu 20 hỏi「他們」(các vận động viên vừa được nhắc), câu 26 hỏi danh từ trừu tượng「風險」. Bám câu chứa từ đó.",
    "Câu 27–30 về lịch sử diều: ghi nhanh mốc thời gian và tên gọi cổ (紙鳶, 飛鳶…) theo thứ tự xuất hiện.",
    "Câu 35–38 mỗi câu hỏi một đoạn khác nhau của bài thu phí theo km. Đọc đến đâu trả lời đến đó.",
    "Câu 45 chèn câu: câu này giải thích cụ thể một nhận định. Tìm vị trí đứng ngay sau nhận định khái quát và ngay trước câu phản bác (để ý 殊不知)."
  ]
},
{
  id:"c4", band:"C", title:"Đề thi thử Band C Đề 4", han:"流利精通級模擬試題 四", pages:21, pageH:1216, chunks:6, minutes:60, sheet:true, fill:18,
  keyDoc:{chunks:3, pageH:1113, pages:12},
  key:"BDCABDDBABBAADBADCABDCBACCACDAACDCABDBDADCABCBCDCB",
  groups:[[19,20,"Thị trường hợp đồng tương lai 期貨"],[21,22,"Hàng hiệu và bảo vệ môi trường"],[23,25,"Hướng dẫn kiểm tra dầu máy xe máy"],[26,29,"Tản văn về thơ Lý Bạch"],[30,33,"Hố đen siêu khối lượng"],[34,38,"Methadone và chính sách cai nghiện"],[39,44,"Truyện võ hiệp"],[45,50,"Chính sách độc quyền muối"]],
  tips:[
    "Đề này đã có đáp án và giải thích chi tiết từng câu: nộp bài để chấm điểm, rồi mở tab Đáp án & giải thích.",
    "18 câu điền từ trộn đủ loại: cặp liên từ (既…又…, 除非…否則…), thành ngữ (蒸蒸日上, 多管閒事), cách dùng văn viết (稱…為…, 便 ≈ 就), động từ hình ảnh trong đoạn tự sự (鑽).",
    "Câu 23–25 là tài liệu kỹ thuật: đọc như tài liệu thực tế, tìm đúng bước và bộ phận được hỏi.",
    "Câu 26–29 là tản văn về Lý Bạch: hỏi tâm trạng (孤寂) và「況味」. Dựa vào tính từ cảm xúc tác giả dùng quanh câu thơ.",
    "Hai bài cuối (39–50) dài 12 câu và khó nhất: truyện võ hiệp và bài lịch sử văn phong nửa văn ngôn. Giữ ít nhất 15 phút.",
    "Câu 47 chọn thành ngữ mô tả quan hệ triều đình và người buôn muối lậu xuyên suốt cả bài, loại thành ngữ chỉ đúng một phần. Câu 49: thử nối câu chèn ngay sau liên từ đứng trước mỗi vị trí trống."
  ]
}
];

window.BAND_STRATEGY = {
  A:{
    title:"Chiến lược chung cho Band A 入門基礎級",
    intro:"Đề đọc Band A có 50 câu trong 60 phút, chia 5 phần. Ba phần đầu dựa vào tranh nên làm nhanh; dành thời gian cho Phần 4 và Phần 5.",
    points:[["Phần 1–2: tranh và câu","Mỗi câu khoảng 30–40 giây. Tìm chi tiết khác nhau giữa 3 tranh (số lượng, hành động, vị trí) rồi đối chiếu với câu."],["Phần 3: tranh tình huống","Đọc cả câu rồi mới chọn từ; chú ý lượng từ, giới từ và phó từ 才/就/都."],["Phần 4: chọn câu điền đoạn văn","Mỗi lựa chọn dùng một lần. Đọc câu trước và câu sau chỗ trống để biết cần chủ ngữ, động từ hay mệnh đề."],["Phần 5: đọc hiểu ngắn","Đọc câu hỏi trước, sau đó đọc toàn đoạn; đáp án đúng thường diễn đạt lại ý chính."]],
    time:["Phần 1–2: khoảng 20 phút.","Phần 3: khoảng 8 phút.","Phần 4: khoảng 10 phút.","Phần 5: khoảng 15 phút, còn lại dò phiếu."]
  },
  B:{
    title:"Chiến lược chung Band B 進階高階級",
    intro:"Đề Band B gồm 50 câu trong 60 phút: 15–18 câu chọn từ điền vào chỗ trống, phần còn lại là đọc hiểu. Văn bản xoay quanh đời sống: quảng cáo, thông báo, thư từ, bảng biểu, hướng dẫn sử dụng và các bài văn ngắn.",
    points:[
      ["Điền từ trong 12–14 phút","Khoảng 45 giây mỗi câu. Đọc cả câu chứa chỗ trống và câu tiếp theo, vì nhiều câu chọn theo quan hệ ý (nhân quả, tương phản) chứ không chỉ theo nghĩa từ."],
      ["Tài liệu thực tế: đọc câu hỏi trước","Với quảng cáo, thông báo, lịch, bảng giá, đọc câu hỏi rồi quét đúng số liệu cần tìm: ngày, giờ, giá, điều kiện, đối tượng."],
      ["Câu tình huống: lập bảng điều kiện","Câu kiểu 「王先生想…，他應該注意什麼？」: ghi điều kiện của nhân vật, đối chiếu từng dòng trong văn bản."],
      ["Khoanh chữ phủ định","錯的、不對、不是、沒提到 đảo ngược yêu cầu. Khoanh lại ngay khi đọc câu hỏi."],
      ["Ý chính làm sau cùng","Câu hỏi 主要在說什麼 hay 主旨 nên làm sau khi xong các câu chi tiết của bài."],
      ["Không bỏ trống","Trước khi hết giờ 3 phút, tô đáp án cho mọi câu còn trống."]
    ]
  },
  C:{
    title:"Chiến lược chung Band C 流利精通級",
    intro:"Band C đòi hỏi hiểu ý ngầm, theo dõi mạch lập luận qua nhiều đoạn và cảm nhận sắc thái ngôn ngữ trang trọng, văn học. Thời gian vẫn 60 phút cho 50 câu nhưng lượng chữ cần đọc tăng rõ rệt so với Band B.",
    compare:[["","Band B","Band C"],["Độ dài bài đọc","1 đoạn ngắn, khoảng 80–150 chữ","2–4 đoạn, có bài trên 300 chữ"],["Chủ đề","Đời sống thường ngày","Học thuật, trừu tượng: kinh tế, tâm lý, sinh học, pháp lý"],["Từ vựng điền từ","Từ đơn, cấu trúc cố định cơ bản","Thành ngữ 4 chữ, động từ trang trọng gần nghĩa"],["Dạng câu hỏi","Ý chính, chi tiết trực tiếp","Thêm chèn câu, loại trừ, suy luận đại từ, diễn giải ẩn dụ, đặt tiêu đề"]],
    fill:[
      ["Thành ngữ 4 chữ","Nhớ nghĩa bóng của cả cụm và loại chủ ngữ nó đi kèm, không dịch từng chữ."],
      ["Động từ trang trọng gần nghĩa","Quy về từ quen thuộc rồi thay vào câu: 得以 ≈ 可以, 予以 ≈ 給予, 足以 ≈ 夠."],
      ["Cặp liên từ","Đọc hết hai vế để xác định quan hệ: nhân quả, tương phản, điều kiện hay tăng tiến. Một số thứ tự xuất hiện hai lần trong đoạn là hai nửa của cùng một cặp."],
      ["Đoạn tự sự","Chọn động từ tạo hình ảnh sinh động nhất cho cảnh, ví dụ 鑽 (len sâu vào)."],
      ["Thời gian","Phần điền từ tối đa 10–12 phút. Câu phân vân quá 30 giây thì đánh dấu và làm tiếp."]
    ],
    types:[
      ["Khoanh vùng theo đoạn","根據第X段… — chỉ đọc kỹ đúng đoạn được hỏi. Khi cả loạt câu đều hỏi theo đoạn, đọc xong đoạn nào trả lời câu đó."],
      ["Chèn câu I / II / III / IV","Xác định câu chèn đang tương phản, khái quát trước ví dụ, giải thích, hay là nội dung của liên từ đứng ngay trước. Luôn đọc câu trước và sau mỗi vị trí."],
      ["Loại trừ 不包括","Ghi ra nháp các ý bài có nhắc, đáp án còn sót lại là chi tiết bị thêm vào."],
      ["Suy luận đại từ, chỉ định","那、這類行為、他們、此舉 thay cho ý hoặc hành vi vừa nêu ngay trước. Đôi khi đề hỏi danh từ trừu tượng như 風險."],
      ["Diễn giải thành ngữ, ẩn dụ","迷思、站不住腳… — suy nghĩa từ câu ngay trước và ngay sau."],
      ["Lập trường nhiều bên","Ghi lập trường từng bên theo từng đoạn. Có đề hỏi mối quan hệ tổng quát giữa hai bên bằng thành ngữ."],
      ["Chọn tiêu đề, ý chính","Làm sau cùng trong mỗi bài, khi đã nắm toàn bộ nội dung."]
    ],
    time:[
      "Điền từ: tối đa 10–12 phút.",
      "Đọc hiểu: trung bình 5–6 phút mỗi bài. Bài dài nhiều câu 6–7 phút, bài ngắn 2–3 câu chỉ 3–4 phút.",
      "Đọc hết đoạn được hỏi trước khi xem đáp án, vì đáp án Band C thường diễn đạt lại bằng từ khác.",
      "Câu chọn tiêu đề hoặc ý chính làm sau cùng."
    ]
  }
};
