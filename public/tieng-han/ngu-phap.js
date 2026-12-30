// Kho ngữ pháp. Mỗi dòng: cấp|bài|mẫu|nghĩa|cách ghép|ví dụ (phần mẫu nằm trong {})|dịch|lưu ý (có thể trống)
// Cấp 2 = sơ cấp, 3, 4, 5 = cấp TOPIK gần đúng. "Mẫu" + "bài" là khóa lưu tiến độ: đừng đổi nếu không cần.
self.NP = String.raw`
2|2|은/는|chủ đề, so sánh đối lập|N có patchim + 은, không có + 는|저{는} 커피{는} 마시지만 술{은} 안 마셔요.|Tôi thì cà phê có uống nhưng rượu thì không.|Dùng khi nói về điều cả hai đã biết, hoặc đặt hai thứ cạnh nhau.
2|2|이/가|chủ ngữ, thông tin mới|N có patchim + 이, không có + 가|저기 버스{가} 와요.|Kìa, xe buýt đến.|Trả lời cho câu hỏi “ai, cái gì”. 나, 저, 누구 thành 내가, 제가, 누가.
2|2|을/를|tân ngữ|N có patchim + 을, không có + 를|아침마다 신문{을} 읽어요.|Sáng nào tôi cũng đọc báo.|만나다, 타다, 좋아하다 luôn đi với 을/를.
2|2|에|ở (tồn tại), đến, vào lúc|N + 에|세 시{에} 회사{에} 가요.|Tôi đến công ty lúc ba giờ.|Không dùng với 오늘, 어제, 내일, 지금.
2|2|에서|tại (nơi diễn ra hành động), từ|N nơi chốn + 에서|도서관{에서} 공부해요.|Tôi học ở thư viện.|Có hành động thì 에서, chỉ có mặt hay tồn tại thì 에.
2|2|에게/한테/께|cho, tới (người)|N người + 에게 (viết), 한테 (nói), 께 (kính trọng)|친구{한테} 선물을 줬어요.|Tôi tặng quà cho bạn.|Nhận từ ai: 에게서, 한테서.
2|2|(으)로|bằng, về phía, thành|patchim + 으로; không patchim hoặc ㄹ + 로|지하철{로} 시청{으로} 가요.|Tôi đi về phía tòa thị chính bằng tàu điện ngầm.|서울로, 연필로: patchim ㄹ không thêm 으.
2|2|와/과, 하고, (이)랑|và, với|와/과 (viết), 하고, (이)랑 (nói)|동생{이랑} 영화를 봤어요.|Tôi xem phim với em.|와 đi sau nguyên âm, 과 đi sau patchim, ngược với cảm giác thông thường.
2|2|도|cũng|N + 도, thay cho 은/는, 이/가, 을/를|저{도} 베트남 사람이에요.|Tôi cũng là người Việt Nam.|
2|2|만|chỉ|N + 만|물{만} 주세요.|Cho tôi nước thôi.|Đi được với câu khẳng định, khác 밖에.
2|2|의|của|N + 의|한국{의} 수도는 서울입니다.|Thủ đô của Hàn Quốc là Seoul.|Khi là “của” thường đọc thành [에].
2|2|부터 ~ 까지|từ ~ đến (thời gian)|N부터 N까지|아홉 시{부터} 여섯 시{까지} 일해요.|Tôi làm từ chín giờ đến sáu giờ.|Với nơi chốn: 에서 ~ 까지.
2|2|마다|mỗi|N + 마다|주말{마다} 등산을 가요.|Cuối tuần nào tôi cũng đi leo núi.|
2|3|(으)시|kính ngữ chủ thể|patchim + 으시, không patchim + 시|할머니께서 신문을 읽{으시}네요.|Bà đang đọc báo kìa.|Đề cao người làm hành động, không bao giờ dùng cho chính mình.
2|3|(으)세요|mời, hãy (lịch sự)|patchim + 으세요, không patchim + 세요|여기 앉{으세요}.|Mời anh ngồi đây.|Từ đặc biệt: 먹다 thành 드시다, 자다 thành 주무시다, 있다 thành 계시다.
2|3|ㅂ니다/습니다|đuôi trang trọng|patchim + 습니다, không patchim + ㅂ니다|만나서 반갑{습니다}.|Rất vui được gặp anh chị.|Dùng khi họp, phát biểu, phỏng vấn.
2|3|아요/어요|đuôi lịch sự thân thiện|gốc có ㅏ, ㅗ + 아요; còn lại + 어요; 하다 thành 해요|저는 서울에 살{아요}.|Tôi sống ở Seoul.|
2|3|ㄴ다/는다/다|đuôi văn viết|ĐT không patchim + ㄴ다, có patchim + 는다; TT + 다|많은 사람이 커피를 마{신다}.|Nhiều người uống cà phê.|Bắt buộc ở câu 53 và 54 của TOPIK II.
2|4|았/었|quá khứ|gốc ㅏ, ㅗ + 았; còn lại + 었; 하다 thành 했|어제 친구를 만{났어요}.|Hôm qua tôi gặp bạn.|
2|4|(으)ㄹ 거예요|sẽ; chắc là|patchim + 을 거예요, không patchim + ㄹ 거예요|주말에 집에서 쉴 {거예요}.|Cuối tuần tôi sẽ nghỉ ở nhà.|Chủ ngữ là người khác thì thường mang nghĩa phỏng đoán.
2|4|겠|ý định; phỏng đoán tại chỗ|gốc + 겠|맛있{겠어요}!|Trông ngon quá!|Phỏng đoán dựa trên điều đang thấy hoặc vừa nghe.
2|4|안 / 지 않다|không|안 + ĐT/TT; gốc + 지 않다|오늘은 {안} 바빠요.|Hôm nay tôi không bận.|Động từ N하다 tách ra: 공부 안 해요.
2|4|못 / 지 못하다|không thể|못 + ĐT; gốc + 지 못하다|매워서 {못} 먹어요.|Cay nên tôi không ăn được.|안 là không muốn làm, 못 là không làm được.
2|4|고 싶다|muốn|gốc ĐT + 고 싶다|한국에서 일하{고 싶어요}.|Tôi muốn làm việc ở Hàn Quốc.|Ngôi thứ ba dùng 고 싶어 하다.
2|4|(으)ㄹ 수 있다/없다|có thể, không thể|patchim + 을 수, không patchim + ㄹ 수|한국어로 말할 {수 있어요}.|Tôi có thể nói bằng tiếng Hàn.|
2|4|(으)ㄹ 줄 알다/모르다|biết cách, không biết cách|patchim + 을 줄, không patchim + ㄹ 줄|운전할 {줄 알아요}?|Anh biết lái xe không?|Nói về kỹ năng đã học, không dùng cho điều kiện khách quan.
2|4|고 있다|đang|gốc ĐT + 고 있다|지금 회의를 하{고 있어요}.|Bây giờ tôi đang họp.|
2|5|고|và, rồi|gốc + 고|손을 씻{고} 밥을 먹어요.|Tôi rửa tay rồi ăn cơm.|Hai việc nối tiếp nhưng không gắn chặt với nhau.
2|5|아서/어서|vì; rồi (gắn liền)|gốc ㅏ, ㅗ + 아서; còn lại + 어서|늦{어서} 죄송합니다.|Xin lỗi vì tôi đến muộn.|Không chia quá khứ trước 아서/어서, không theo sau bằng câu mệnh lệnh, rủ rê.
2|5|(으)니까|vì (có mệnh lệnh, rủ rê)|patchim + 으니까, không patchim + 니까|비가 오{니까} 우산을 가져가세요.|Trời mưa nên anh mang ô đi nhé.|Dùng được với quá khứ: 갔으니까.
2|5|지만|nhưng|gốc + 지만|비싸{지만} 맛있어요.|Đắt nhưng ngon.|
2|5|(으)면|nếu, khi|patchim + 으면, không patchim + 면|시간이 있{으면} 같이 가요.|Nếu có thời gian thì đi cùng nhé.|
2|5|(으)려고|để, định|patchim + 으려고, không patchim + 려고|한국에 가{려고} 돈을 모아요.|Tôi để dành tiền để đi Hàn Quốc.|Vế sau không dùng câu mệnh lệnh hay rủ rê.
2|5|(으)러 (가다/오다)|đi/đến để|patchim + 으러, không patchim + 러|점심을 먹{으러} 나가요.|Tôi ra ngoài để ăn trưa.|Chỉ đi với 가다, 오다, 다니다.
2|5|(으)ㄴ/는데|bối cảnh; nhưng|ĐT + 는데; TT không patchim + ㄴ데, có patchim + 은데|지금 나가{는데} 필요한 거 있어요?|Giờ tôi ra ngoài đây, anh có cần gì không?|Đưa hoàn cảnh trước, rồi mới nói điều chính. Người Hàn dùng liên tục.
2|5|(으)면서|vừa ~ vừa|patchim + 으면서, không patchim + 면서|음악을 들{으면서} 운동해요.|Tôi vừa nghe nhạc vừa tập thể dục.|Hai vế phải cùng chủ ngữ.
2|5|거나|hoặc|gốc + 거나|주말에는 책을 읽{거나} 산책해요.|Cuối tuần tôi đọc sách hoặc đi dạo.|Giữa danh từ dùng (이)나.
2|6|는 / (으)ㄴ / (으)ㄹ N|định ngữ hiện tại, quá khứ, tương lai|ĐT: 는 (đang), (으)ㄴ (đã), (으)ㄹ (sẽ)|어제 {본} 영화가 재미있었어요.|Bộ phim tôi xem hôm qua hay.|Tiếng Việt đặt sau danh từ, tiếng Hàn đặt trước: “hôm qua xem” + “phim”.
2|6|(으)ㄴ N (tính từ)|định ngữ tính từ|patchim + 은, không patchim + ㄴ; 있다/없다 + 는|{조용한} 카페를 찾고 있어요.|Tôi đang tìm một quán cà phê yên tĩnh.|재미있는, 맛없는 dùng 는.
2|6|는 것|việc, điều|gốc ĐT + 는 것|한국 드라마 보{는 것}을 좋아해요.|Tôi thích xem phim Hàn.|Khi nói: 는 게 (chủ ngữ), 는 걸 (tân ngữ).
2|6|기|việc (danh từ hóa)|gốc + 기|한국어는 듣{기}가 어려워요.|Tiếng Hàn phần nghe khó.|Hay đi với 쉽다, 어렵다, 좋다, 싫다, 시작하다.
2|6|(으)ㅁ|việc (văn viết, ghi chú)|patchim + 음, không patchim + ㅁ|내일 회의 없{음}.|Ngày mai không có họp.|Gặp trong thông báo, biên bản: 회의 있음, 출입을 금함.
2|6|기 때문에 / 때문에|vì, tại vì|ĐT/TT + 기 때문에; N + 때문에|비가 오{기 때문에} 길이 막혀요.|Vì trời mưa nên đường tắc.|Vế sau không dùng mệnh lệnh, rủ rê.
3|7|네요|cảm thán khi vừa nhận ra|gốc + 네요|한국말을 정말 잘하시{네요}.|Anh nói tiếng Hàn giỏi quá.|
3|7|군요/는군요|à, thì ra (vừa biết)|TT + 군요, ĐT + 는군요|아, 회사가 여기 있{군요}.|À, thì ra công ty ở đây.|Trang trọng hơn 네요 một chút. Nói với bạn bè: 구나.
3|7|지요(죠)?|đúng không, nhỉ|gốc + 지요|오늘 날씨가 좋{죠}?|Hôm nay thời tiết đẹp nhỉ?|Người nói tin rằng người nghe cũng đồng ý.
3|7|거든요|vì là (giải thích thêm)|gốc + 거든요|저는 못 가요. 약속이 있{거든요}.|Tôi không đi được. Vì tôi có hẹn mà.|Nêu lý do người nghe chưa biết, đứng ở cuối câu.
3|7|잖아요|còn gì, mà|gốc + 잖아요|제가 어제 말했{잖아요}.|Hôm qua tôi nói rồi còn gì.|Nhắc điều người nghe đã biết. Dùng với người trên dễ thành trách móc.
3|7|(으)ㄴ/는데요|đấy ạ (bỏ lửng, mềm)|ĐT + 는데요, TT + (으)ㄴ데요|지금 자리에 안 계시{는데요}.|Bây giờ anh ấy không có ở chỗ ạ.|Để ngỏ cho người kia phản hồi, rất hay dùng qua điện thoại.
3|7|(으)ㄴ 지|được bao lâu kể từ khi|patchim + 은 지, không patchim + ㄴ 지|한국어를 배{운 지} 일 년 됐어요.|Tôi học tiếng Hàn được một năm rồi.|Theo sau là khoảng thời gian + 되다/넘다/지나다.
3|8|아/어 보다|thử; đã từng|gốc + 아/어 보다|이 김치 한번 먹{어 보세요}.|Anh ăn thử kim chi này xem.|Ở quá khứ nghĩa là đã từng thử: 먹어 봤어요.
3|8|아/어 주다/드리다|làm giúp|gốc + 아/어 주다, kính trọng 드리다|제가 도{와 드릴게요}.|Để tôi giúp ạ.|
3|8|(으)ㄹ래요|muốn (hỏi ý, thân mật)|patchim + 을래요, không patchim + ㄹ래요|뭐 마{실래요}?|Bạn muốn uống gì?|Không dùng với cấp trên, thay bằng 드시겠어요?
3|8|(으)ㄹ게요|tôi sẽ (hứa với người nghe)|patchim + 을게요, không patchim + ㄹ게요|제가 계산{할게요}.|Để tôi trả tiền cho.|Chỉ dùng cho “tôi”, đọc là [할께요].
3|8|(으)ㄹ까요?|nhé? nhỉ?|patchim + 을까요, không patchim + ㄹ까요|같이 점심 먹{을까요}?|Mình ăn trưa cùng nhau nhé?|Chủ ngữ ngôi thứ ba thì là phỏng đoán: 비가 올까요?
3|8|는 게 어때요?|hay là, thấy thế nào|gốc ĐT + 는 게 어때요|순한 맛으로 시키{는 게 어때요}?|Hay mình gọi vị ít cay?|
3|8|(이)나|hay là (tạm được); tận|N + (이)나|커피{나} 한잔할까요?|Mình đi uống cà phê hay gì nhé?|Sau số lượng nghĩa là “những, tận”: 세 시간이나 기다렸어요.
3|9|(으)ㄹ 때|khi|patchim + 을 때, không patchim + ㄹ 때|길을 {건널 때} 조심하세요.|Khi sang đường hãy cẩn thận.|Quá khứ: 았/었을 때.
3|9|기 전에|trước khi|gốc ĐT + 기 전에; N + 전에|타{기 전에} 카드를 찍으세요.|Trước khi lên xe hãy quẹt thẻ.|
3|9|(으)ㄴ 후에/다음에|sau khi|patchim + 은 후에, không patchim + ㄴ 후에|지하철에서 {내린 후에} 전화하세요.|Sau khi xuống tàu thì gọi điện nhé.|
3|9|다가|đang ~ thì chuyển sang|gốc + 다가|집에 가{다가} 친구를 만났어요.|Đang về nhà thì tôi gặp bạn.|Hành động trước bị ngắt giữa chừng. Hai vế cùng chủ ngữ.
3|9|았/었다가|làm xong rồi làm điều ngược lại|gốc + 았/었다가|버스를 {탔다가} 바로 내렸어요.|Tôi lên xe buýt rồi xuống ngay.|Khác 다가: hành động trước đã hoàn tất.
3|9|자마자|ngay khi|gốc ĐT + 자마자|도착하{자마자} 연락할게요.|Vừa đến nơi là tôi liên lạc ngay.|
3|9|(으)면 되다|chỉ cần ~ là được|patchim + 으면 되다, không patchim + 면 되다|저기서 갈아타{면 돼요}.|Anh đổi tàu ở đằng kia là được.|Mẫu trả lời chuẩn khi chỉ đường.
3|9|(으)려면|nếu muốn|patchim + 으려면, không patchim + 려면|시청에 가{려면} 어떻게 해야 돼요?|Muốn đến tòa thị chính thì phải làm thế nào?|
3|10|보다 (더)|hơn|N + 보다|이게 저것{보다} 더 싸요.|Cái này rẻ hơn cái kia.|Trật tự ngược tiếng Việt: thứ đem ra so đứng trước 보다.
3|10|처럼/같이|giống như|N + 처럼/같이|가수{처럼} 노래를 잘해요.|Hát hay như ca sĩ.|
3|10|만큼|bằng, đến mức như|N + 만큼; ĐT + (으)ㄴ/는/(으)ㄹ 만큼|생각{만큼} 비싸지 않네요.|Không đắt như tôi nghĩ.|
3|10|(으)ㄹ수록|càng ~ càng|(으)면 + (으)ㄹ수록|한국어는 배우면 배{울수록} 재미있어요.|Tiếng Hàn càng học càng thú vị.|
3|10|(으)ㄴ/는 편이다|thuộc loại, khá là|ĐT + 는 편, TT + (으)ㄴ 편|이 가게는 싼 {편이에요}.|Cửa hàng này thuộc loại rẻ.|Nói giảm để không khẳng định tuyệt đối.
3|10|아/어 보이다|trông có vẻ|gốc TT + 아/어 보이다|그 옷을 입으니까 젊{어 보여요}.|Mặc áo đó trông trẻ ra.|Chỉ đi với tính từ.
3|10|(으)ㄴ/는 대신(에)|thay vì, đổi lại|ĐT + 는 대신, TT + (으)ㄴ 대신, N + 대신|환불{하는 대신} 다른 걸로 바꿔 주세요.|Thay vì hoàn tiền, đổi cho tôi cái khác.|
3|11|아/어야 되다/하다|phải|gốc + 아/어야 되다|약을 하루에 세 번 먹{어야 돼요}.|Phải uống thuốc ngày ba lần.|
3|11|(으)면 안 되다|không được|patchim + 으면 안 되다|술을 마시{면 안 돼요}.|Không được uống rượu.|
3|11|아/어도 되다|được phép|gốc + 아/어도 되다|여기 앉{아도 돼요}?|Tôi ngồi đây được không?|
3|11|지 말다|đừng|gốc ĐT + 지 마세요|무리하{지 마세요}.|Đừng cố quá sức.|Nối câu: 지 말고 (đừng ~ mà hãy).
3|11|아/어지다|trở nên (tính từ)|gốc TT + 아/어지다|날씨가 추{워졌어요}.|Trời đã trở lạnh.|Biến tính từ thành động từ chỉ sự thay đổi.
3|11|게 되다|rồi thành ra, được|gốc ĐT + 게 되다|한국에서 일하{게 됐어요}.|Tôi được sang Hàn làm việc.|Do hoàn cảnh, không phải tự ý. Nghe khiêm tốn.
3|11|도록|để, sao cho|gốc + 도록|잊지 않{도록} 메모하세요.|Hãy ghi lại để không quên.|Khác (으)려고: hai vế có thể khác chủ ngữ.
3|12|아/어 있다|đang ở trạng thái (đã xong)|gốc ĐT nội động + 아/어 있다|문이 열{려 있어요}.|Cửa đang mở.|So với 고 있다: 앉고 있다 là đang ngồi xuống, 앉아 있다 là đang ngồi.
3|12|아/어 놓다/두다|làm sẵn, để đó|gốc ĐT + 아/어 놓다/두다|창문을 열{어 놓았어요}.|Tôi đã mở sẵn cửa sổ.|두다 nhấn việc giữ lâu dài, phòng khi cần.
3|12|아/어 버리다|mất rồi, cho xong|gốc ĐT + 아/어 버리다|지갑을 잃{어 버렸어요}.|Tôi làm mất ví rồi.|Tiếc nuối hoặc nhẹ nhõm tùy ngữ cảnh.
3|12|고 나다|sau khi xong hẳn|gốc ĐT + 고 나서/나면/나니|청소를 하{고 나니} 기분이 좋아요.|Dọn xong thấy thoải mái.|
3|12|(으)ㄴ 채(로)|trong tình trạng vẫn|patchim + 은 채, không patchim + ㄴ 채|불을 {켠 채로} 잠이 들었어요.|Tôi ngủ quên khi đèn vẫn bật.|
3|12|아/어 가다/오다|dần dần (tới sau, từ trước)|gốc ĐT + 아/어 가다/오다|일이 거의 끝나 {가요}.|Việc sắp xong rồi.|오다: từ quá khứ đến nay, 가다: từ nay về sau.
3|13|(으)ㄴ/는/(으)ㄹ 것 같다|hình như, có lẽ|ĐT 는/(으)ㄴ/(으)ㄹ, TT (으)ㄴ/(으)ㄹ|내일 비가 {올 것 같아요}.|Có lẽ ngày mai mưa.|Cũng dùng để nói ý kiến cho mềm.
3|13|나 보다 / (으)ㄴ가 보다|chắc là (nhìn dấu hiệu)|ĐT + 나 보다, TT + (으)ㄴ가 보다|불이 꺼졌어요. 자{나 봐요}.|Đèn tắt rồi. Chắc đang ngủ.|Cần có căn cứ, không dùng cho chính mình.
4|13|(으)ㄴ/는 모양이다|có vẻ như (khách quan)|ĐT + 는 모양이다, TT + (으)ㄴ 모양이다|사람이 많은 걸 보니 유명한 {집인 모양이에요}.|Đông người thế này, có vẻ là nơi nổi tiếng.|Hay đi với (으)ㄴ/는 걸 보니.
4|13|(으)ㄹ 텐데|chắc là ~ nên/mà|patchim + 을 텐데, không patchim + ㄹ 텐데|바쁘{실 텐데} 와 주셔서 감사합니다.|Chắc anh bận mà vẫn đến, cảm ơn anh.|
4|13|(으)ㄹ지도 모르다|không chừng|patchim + 을지도, không patchim + ㄹ지도|길이 막{힐지도 몰라요}.|Không chừng tắc đường.|Khả năng thấp hơn (으)ㄹ 것 같다.
4|13|(으)ㄹ걸요|chắc là ~ đấy|patchim + 을걸요, không patchim + ㄹ걸요|지금 가면 문을 닫{았을걸요}.|Giờ đến chắc họ đóng cửa rồi.|Lên giọng cuối câu. Không dùng khi cần trang trọng.
4|13|(으)ㄹ 리가 없다|không lý nào|patchim + 을 리가, không patchim + ㄹ 리가|그 사람이 거짓말{할 리가 없어요}.|Không lý nào người đó nói dối.|
3|14|다고/(이)라고 하다|nói rằng (trần thuật)|ĐT ㄴ다고/는다고, TT 다고, N (이)라고|내일 못 {온다고 해요}.|Nghe nói mai không đến được.|Quá khứ: 았/었다고. Tương lai: (으)ㄹ 거라고, 겠다고.
3|14|냐고 하다|hỏi rằng|gốc + 냐고; văn viết chuẩn: ĐT 느냐고, TT (으)냐고|언제 시간이 되{냐고 물었어요}.|Họ hỏi khi nào tôi có thời gian.|
3|14|자고 하다|rủ rằng|gốc ĐT + 자고|같이 저녁을 먹{자고 했어요}.|Họ rủ cùng ăn tối.|Phủ định: 지 말자고.
3|14|(으)라고 하다|bảo, yêu cầu|patchim + 으라고, không patchim + 라고|의사가 푹 쉬{라고 했어요}.|Bác sĩ bảo nghỉ ngơi cho nhiều.|Phủ định: 지 말라고.
3|14|아/어 달라고 하다|nhờ làm cho người nói|gốc + 아/어 달라고|문을 열어 {달라고 했어요}.|Người đó nhờ mở cửa giúp họ.|Giúp người thứ ba thì dùng 아/어 주라고.
4|14|대요, 냬요, 재요, 래요|dạng rút gọn khi nói|다고 해요 thành 대요; 냐고 해요 thành 냬요; 자고 해요 thành 재요; 라고 해요 thành 래요|민수 씨는 오늘 바쁘{대요}.|Nghe nói hôm nay Minsu bận.|Nghe nhanh rất dễ lẫn: 간대요 (kể), 가래요 (bảo), 가재요 (rủ).
4|14|다면서요?|nghe nói ~ phải không|như 다고|결혼하{신다면서요}?|Nghe nói anh sắp cưới phải không?|Xác nhận tin mình nghe được.
4|14|다니(요)|sao lại ~ được|như 다고, thay 고 bằng 니|벌써 {가신다니} 아쉽네요.|Anh đi sớm vậy, tiếc quá.|Diễn tả bất ngờ trước lời hoặc việc vừa biết.
4|15|이/히/리/기 (bị động)|bị, được|thuộc từng động từ|도둑이 경찰에게 {잡혔어요}.|Tên trộm bị cảnh sát bắt.|보이다, 들리다, 열리다, 막히다, 팔리다, 쌓이다, 끊기다.
4|15|아/어지다 (bị động)|được, bị|gốc ĐT + 아/어지다|새로운 말이 계속 {만들어진다}.|Từ mới liên tục được tạo ra.|Dùng cho động từ không có hậu tố riêng: 만들어지다, 이루어지다, 정해지다. Tránh bị động kép: viết 쓰여 있다, không viết 쓰여져 있다.
4|15|되다/받다/당하다|được, bị (với danh từ)|N하다 thành N되다/받다/당하다|회의가 {취소되었습니다}.|Cuộc họp đã bị hủy.|받다: 칭찬받다. 당하다: việc xấu, 사기당하다.
4|15|이/히/리/기/우 (sai khiến)|cho, làm cho|thuộc từng động từ|아이에게 밥을 {먹여요}.|Tôi cho bé ăn cơm.|입히다, 재우다, 깨우다, 씻기다, 알리다, 늦추다, 줄이다.
4|15|게 하다|bắt, để cho|gốc + 게 하다|아이가 게임을 못 하{게 했어요}.|Tôi không cho con chơi game.|Tác động gián tiếp bằng lời, còn 먹이다 là tự tay làm.
4|15|게 만들다|khiến cho|gốc + 게 만들다|그 영화는 나를 울{게 만들었다}.|Bộ phim đó khiến tôi khóc.|
4|16|느라고|vì mải làm ~ (nên không)|gốc ĐT + 느라고|시험공부를 하{느라고} 잠을 못 잤어요.|Vì ôn thi nên tôi không ngủ được.|Cùng chủ ngữ, vế sau là kết quả không tốt, không chia quá khứ.
4|16|는 바람에|vì (bất ngờ) nên hỏng việc|gốc ĐT + 는 바람에|버스를 놓치{는 바람에} 지각했어요.|Vì lỡ xe buýt nên tôi đi muộn.|Kết quả tiêu cực, luôn dùng 는 dù việc đã xảy ra.
4|16|(으)ㄴ/는 탓에|do lỗi tại|ĐT (으)ㄴ/는 탓에, N 탓에|경기가 나{쁜 탓에} 손님이 줄었다.|Do kinh tế kém nên khách giảm.|Kết quả xấu.
4|16|덕분에/(으)ㄴ/는 덕분에|nhờ có|N 덕분에, ĐT (으)ㄴ/는 덕분에|선생님 {덕분에} 합격했어요.|Nhờ thầy cô mà em đỗ.|Kết quả tốt. Trái với 탓에.
4|16|길래|thấy ~ nên (tôi)|gốc + 길래|맛있어 보이{길래} 샀어요.|Thấy trông ngon nên tôi mua.|Vế sau là hành động của người nói. Văn viết dùng 기에.
4|16|(으)므로|vì (trang trọng)|patchim + 으므로, không patchim + 므로|위험하{므로} 들어가지 마십시오.|Vì nguy hiểm, xin đừng vào.|Dùng trong thông báo, văn bản.
4|16|아/어 가지고|vì, rồi (nói)|gốc + 아/어 가지고|너무 피곤{해 가지고} 일찍 잤어요.|Mệt quá nên tôi ngủ sớm.|Chỉ dùng khi nói, thay cho 아서/어서.
4|16|(으)로 인해(서)|do, bởi (văn viết)|N + (으)로 인해|폭우{로 인해} 도로가 통제되었다.|Do mưa lớn, đường bị phong tỏa.|
4|17|ㄴ다면/다면|nếu như (giả định)|như 다고, thay 고 bằng 면|내가 {부자라면} 세계 여행을 하겠어요.|Nếu tôi giàu, tôi sẽ đi vòng quanh thế giới.|Khả năng thấp hơn (으)면.
4|17|았/었더라면|giá mà đã|gốc + 았/었더라면|일찍 {출발했더라면} 안 늦었을 거예요.|Giá đi sớm thì đã không muộn.|Trái với sự thật đã xảy ra. Đi với (으)ㄹ 텐데, 았/었을 것이다.
4|17|아/어야 (비로소)|phải ~ thì mới|gốc + 아/어야|직접 해 {봐야} 알 수 있어요.|Phải tự làm thử mới biết được.|
4|17|거든|nếu (khi nói, kèm nhờ vả)|gốc + 거든|시간이 있{거든} 한번 들러 주세요.|Nếu có thời gian thì ghé qua nhé.|Vế sau là mệnh lệnh, rủ rê hoặc ý định.
4|17|기만 하면|cứ hễ ~ là|gốc ĐT + 기만 하면|만나{기만 하면} 싸워요.|Cứ gặp nhau là cãi.|
4|17|(으)ㄹ 뻔하다|suýt nữa thì|patchim + 을 뻔하다, không patchim + ㄹ 뻔하다|넘어{질 뻔했어요}.|Tôi suýt ngã.|Luôn ở quá khứ.
5|17|는 한|chừng nào còn|gốc ĐT + 는 한|포기하지 않{는 한} 기회는 있다.|Chừng nào chưa bỏ cuộc thì vẫn còn cơ hội.|
4|17|(으)ㄹ 경우(에)|trong trường hợp|patchim + 을 경우, không patchim + ㄹ 경우|문제가 {생길 경우} 바로 연락해 주십시오.|Trường hợp có vấn đề, xin liên hệ ngay.|
3|18|기로 하다|quyết định, hẹn là|gốc ĐT + 기로 하다|금요일에 만나{기로 했어요}.|Chúng tôi hẹn gặp hôm thứ Sáu.|
3|18|(으)ㄹ까 하다|đang tính là|patchim + 을까 하다, không patchim + ㄹ까 하다|이직을 {할까 해요}.|Tôi đang tính chuyển việc.|Chưa chắc chắn. Chỉ dùng cho “tôi”.
4|18|(으)려던 참이다|đang định thì|patchim + 으려던 참, không patchim + 려던 참|안 그래도 전화하{려던 참이었어요}.|Tôi cũng đang định gọi đây.|Hay đi với 안 그래도, 마침.
4|18|는 대로|ngay khi; theo như|ĐT + 는 대로 (ngay khi), N + 대로 (theo)|확인하{는 대로} 말씀드리겠습니다.|Kiểm tra xong tôi sẽ báo ngay ạ.|Câu công sở rất hay dùng. Không dùng khi việc đã xảy ra trong quá khứ, khác 자마자.
4|18|는 김에|nhân tiện|ĐT + 는/(으)ㄴ 김에|나{가는 김에} 우편물 좀 부쳐 주세요.|Tiện ra ngoài, anh gửi giúp tôi thư nhé.|
3|18|는 중이다 / N 중|đang trong lúc|ĐT + 는 중이다, N + 중|부장님은 지금 통화 {중이십니다}.|Trưởng phòng đang nghe điện thoại ạ.|
4|18|(으)ㄹ 뿐이다|chỉ là|patchim + 을 뿐, không patchim + ㄹ 뿐|제 일을 했{을 뿐입니다}.|Tôi chỉ làm việc của mình thôi ạ.|
4|18|(으)ㄹ 겸|vừa để ~ vừa|patchim + 을 겸, không patchim + ㄹ 겸|인사도 {드릴 겸} 찾아왔습니다.|Tôi ghé qua, cũng để chào hỏi luôn.|Thường có 도 đi trước.
4|18|아/어다 주다|lấy/mua rồi mang đến|gốc ĐT + 아/어다 주다|오는 길에 커피 좀 {사다 주세요}.|Trên đường đến mua giúp tôi cà phê nhé.|
4|19|아/어도|dù|gốc + 아/어도|아무리 바빠{도} 밥은 먹어야지요.|Dù bận mấy cũng phải ăn chứ.|Hay đi với 아무리.
4|19|더라도|cho dù (giả định mạnh)|gốc + 더라도|실패하{더라도} 다시 도전하겠다.|Dù thất bại tôi vẫn sẽ thử lại.|Khả năng xảy ra thấp hơn 아/어도.
4|19|(으)ㄴ/는데도|mặc dù ~ vậy mà|ĐT 는데도, TT (으)ㄴ데도|약을 먹었{는데도} 안 나아요.|Đã uống thuốc mà không khỏi.|Nói về sự thật, trái với kỳ vọng.
4|19|기는 하지만|thì có ~ nhưng|gốc + 기는 하지만, nói nhanh 긴 하지만|비싸{기는 하지만} 품질이 좋아요.|Đắt thì có đắt nhưng chất lượng tốt.|
4|19|(으)ㄴ/는 반면(에)|trái lại|ĐT 는 반면, TT (으)ㄴ 반면|월급이 많{은 반면에} 일이 힘들다.|Lương cao, trái lại công việc vất vả.|Dùng nhiều ở câu 53 để so sánh hai số liệu.
4|19|(으)나|nhưng (văn viết)|patchim + 으나, không patchim + 나|노력했{으나} 결과는 좋지 않았다.|Đã nỗ lực nhưng kết quả không tốt.|
4|19|든지/든가|dù ~ hay ~; hoặc|gốc + 든지|가{든지} 말{든지} 마음대로 하세요.|Đi hay không thì tùy anh.|언제든지, 무엇이든지: bất cứ khi nào, bất cứ cái gì.
5|19|(으)ㄴ/는 셈 치고|coi như là|ĐT (으)ㄴ/는 셈 치고|속는 {셈 치고} 한번 해 봐.|Cứ coi như bị lừa, thử một lần xem.|
3|20|(으)ㄴ 적이 있다/없다|đã từng, chưa từng|patchim + 은 적, không patchim + ㄴ 적|제주도에 가 {본 적이 있어요}.|Tôi đã từng đến đảo Jeju.|Rất hay ghép thành 아/어 본 적이 있다.
4|20|던|hồi trước vẫn hay, còn dang dở|gốc + 던 + N|내가 자주 가{던} 카페가 없어졌다.|Quán cà phê tôi hay đến đã đóng cửa.|Việc lặp lại hoặc chưa kết thúc.
4|20|았/었던|đã từng (một lần, đã xong)|gốc + 았/었던 + N|작년에 {갔던} 식당이에요.|Đây là quán năm ngoái tôi đã đến.|
4|20|더라고요|tôi thấy là (kể lại)|gốc + 더라고요|직접 가 보니 정말 좋{더라고요}.|Đến tận nơi thấy đẹp thật.|Điều chính mình đã thấy, nghe. Không dùng cho hành động của “tôi”.
5|20|더니|trước thì ~ giờ thì; ~ rồi|gốc + 더니|아침에는 춥{더니} 지금은 덥네요.|Sáng thì lạnh mà giờ lại nóng.|Quan sát người hay việc khác, không phải “tôi”.
5|20|았/었더니|tôi làm ~ thì thấy|gốc ĐT + 았/었더니|운동을 {했더니} 몸이 가벼워졌어요.|Tập thể dục xong thấy người nhẹ hẳn.|Vế trước là “tôi” làm, vế sau là kết quả mình nhận ra.
4|20|곤 하다|thỉnh thoảng hay|gốc ĐT + 곤 하다|어릴 때 할머니 댁에 가{곤 했어요}.|Hồi nhỏ tôi hay về nhà bà.|
4|20|(으)ㄴ/는 줄 알았다/몰랐다|cứ tưởng, không ngờ|ĐT 는/(으)ㄴ/(으)ㄹ 줄|한국 사람{인 줄 알았어요}.|Tôi cứ tưởng là người Hàn.|
4|21|밖에|ngoài ~ ra không, chỉ|N + 밖에 + phủ định|천 원{밖에} 없어요.|Tôi chỉ có một nghìn won.|Luôn đi với câu phủ định.
4|21|뿐만 아니라|không những ~ mà còn|N 뿐만 아니라, ĐT/TT (으)ㄹ 뿐만 아니라|가격{뿐만 아니라} 디자인도 좋다.|Không chỉ giá mà thiết kế cũng tốt.|Vế sau hay có 도.
4|21|조차|ngay cả (điều cơ bản nhất)|N + 조차|이름{조차} 기억나지 않는다.|Ngay cả tên tôi cũng không nhớ.|Thường đi với phủ định, ngoài dự tính.
4|21|마저|đến cả (cái cuối cùng)|N + 마저|막차{마저} 놓쳤다.|Đến cả chuyến cuối cũng lỡ.|Tâm trạng tiêu cực.
4|21|까지|thậm chí cả|N + 까지|감기에 열{까지} 나요.|Đã cảm lại còn sốt.|Dùng được cho cả việc tốt và xấu.
4|21|(이)라도|dù chỉ là, ít ra|N + (이)라도|잠깐{이라도} 쉬세요.|Nghỉ một lát cũng được, anh nghỉ đi.|
5|21|(이)야말로|chính ~ mới là|N + (이)야말로|건강{이야말로} 가장 큰 재산이다.|Chính sức khỏe mới là tài sản lớn nhất.|Rất tốt để mở bài câu 54.
5|21|은/는커녕|chẳng những không ~ mà ngay cả|N 은/는커녕, ĐT 기는커녕|밥{은커녕} 물도 못 마셨다.|Cơm chẳng có, nước cũng không được uống.|Vế sau thường có 도, 조차.
4|21|치고|đã là ~ thì (không ngoại lệ); so với|N + 치고|외국인{치고} 발음이 아주 좋다.|So với người nước ngoài thì phát âm rất tốt.|
4|22|에 대해(서)/에 대한|về|N + 에 대해, N + 에 대한 N|환경 문제{에 대해} 토론했다.|Đã thảo luận về vấn đề môi trường.|
4|22|에 따르면|theo (nguồn)|N + 에 따르면|조사{에 따르면} 응답자의 절반이 찬성했다.|Theo khảo sát, một nửa người trả lời tán thành.|Hay kết thúc bằng 다고 한다, (으)로 나타났다.
4|22|에 따라(서)|tùy theo, cùng với|N + 에 따라|나이{에 따라} 답이 달랐다.|Câu trả lời khác nhau tùy độ tuổi.|
4|22|(으)로 나타났다|cho thấy là|N + (으)로, 는 것으로 나타났다|커피를 매일 마시는 {것으로 나타났다}.|Kết quả cho thấy họ uống cà phê mỗi ngày.|Câu kết quả khảo sát bắt buộc thuộc cho câu 53.
4|22|에 비해(서)|so với|N + 에 비해, ĐT 는 데 비해|작년{에 비해} 두 배 증가했다.|Tăng gấp đôi so với năm ngoái.|
4|22|을/를 통해(서)|thông qua|N + 을/를 통해|독서{를 통해} 지식을 얻는다.|Thu được kiến thức thông qua việc đọc.|
4|22|을/를 위해(서)|vì, để|N 을/를 위해, ĐT 기 위해|건강{을 위해} 운동을 한다.|Tập thể dục vì sức khỏe.|기 위해서 trang trọng hơn (으)려고.
4|22|(으)ㄹ 것으로 보이다/전망되다|dự kiến, có vẻ sẽ|patchim + 을 것으로, không patchim + ㄹ 것으로|이용자가 계속 늘어날 {것으로 전망된다}.|Dự kiến người dùng sẽ tiếp tục tăng.|Câu kết của câu 53.
4|22|에 불과하다|chỉ vỏn vẹn|N số lượng + 에 불과하다|찬성은 10%{에 불과했다}.|Tán thành chỉ vỏn vẹn 10%.|
4|23|(으)ㄹ 수밖에 없다|đành phải, tất yếu|patchim + 을 수밖에, không patchim + ㄹ 수밖에|가격이 {오를 수밖에 없다}.|Giá tất yếu phải tăng.|
4|23|기 마련이다|đương nhiên là, ai rồi cũng|gốc + 기 마련이다|누구나 실수하{기 마련이다}.|Ai rồi cũng mắc lỗi.|Quy luật chung, không dùng cho một việc cụ thể.
5|23|는 법이다|vốn dĩ là|ĐT 는 법, TT (으)ㄴ 법|노력하면 결과가 따{르는 법이다}.|Nỗ lực thì vốn dĩ sẽ có kết quả.|
4|23|다고 보다/생각하다|cho rằng|như 다고|나는 교육이 {중요하다고 본다}.|Tôi cho rằng giáo dục quan trọng.|Câu 54: dùng 라고 본다, 라고 생각한다 thay cho 같다.
5|23|아/어야 마땅하다|lẽ ra phải, đáng phải|gốc + 아/어야 마땅하다|잘못했으면 사과{해야 마땅하다}.|Làm sai thì phải xin lỗi mới đúng.|
4|23|(으)ㄹ 필요가 있다/없다|cần, không cần|patchim + 을 필요, không patchim + ㄹ 필요|대책을 마련{할 필요가 있다}.|Cần chuẩn bị đối sách.|
5|23|(으)ㄴ/는 것은 아니다|không hẳn là|(으)ㄴ/는 것은 아니다|돈이 많다고 다 행복{한 것은 아니다}.|Không phải cứ nhiều tiền là hạnh phúc.|Hay đi với 다고 해서: 다고 해서 다 ~ 것은 아니다.
5|23|(으)ㄹ 우려가 있다|có nguy cơ, đáng lo là|patchim + 을 우려, không patchim + ㄹ 우려|개인 정보가 유출{될 우려가 있다}.|Có nguy cơ lộ thông tin cá nhân.|
5|24|(으)ㄴ/는 이상|một khi đã|ĐT (으)ㄴ/는 이상|약속을 {한 이상} 지켜야 한다.|Một khi đã hứa thì phải giữ lời.|
5|24|는 가운데|trong lúc, trong bối cảnh|ĐT 는 가운데, TT (으)ㄴ 가운데|관심이 높아지{는 가운데} 새 법이 통과되었다.|Trong bối cảnh sự quan tâm tăng cao, luật mới được thông qua.|Văn báo chí.
5|24|는 한편|mặt khác, đồng thời|gốc ĐT + 는 한편|공부를 하{는 한편} 아르바이트도 한다.|Vừa học, mặt khác vừa làm thêm.|
5|24|고자|nhằm, để (trang trọng)|gốc ĐT + 고자|의견을 듣{고자} 이 자리를 마련했습니다.|Chúng tôi tổ chức buổi này nhằm lắng nghe ý kiến.|Dùng trong phát biểu, thư xin việc.
4|24|(으)로서|với tư cách là|N người + (으)로서|부모{로서} 책임을 느낀다.|Với tư cách cha mẹ, tôi thấy có trách nhiệm.|
5|24|(으)로써|bằng cách, bằng (phương tiện)|N + (으)로써, ĐT (으)ㅁ으로써|대화{로써} 문제를 해결한다.|Giải quyết vấn đề bằng đối thoại.|서 = tư cách, 써 = công cụ (nhớ 쓰다, dùng).
4|24|(으)며|và, đồng thời (viết)|patchim + 으며, không patchim + 며|이 제품은 가벼우{며} 튼튼하다.|Sản phẩm này nhẹ và bền.|
5|24|(으)면서도|vừa ~ vậy mà|patchim + 으면서도, không patchim + 면서도|알{면서도} 모르는 척했다.|Biết mà vẫn giả vờ không biết.|척하다: giả vờ.
5|24|(으)ㄴ/는 만큼|vì ~ nên tương xứng|ĐT 는/(으)ㄴ 만큼, TT (으)ㄴ 만큼|열심히 준비{한 만큼} 좋은 결과가 있을 것이다.|Đã chuẩn bị kỹ nên sẽ có kết quả tốt tương xứng.|
5|24|기에|vì (viết)|gốc + 기에|상황이 급하{기에} 먼저 결정했다.|Vì tình huống gấp nên đã quyết định trước.|
5|25|(으)ㄹ지라도|dẫu cho|patchim + 을지라도, không patchim + ㄹ지라도|몸은 떨어져 있{을지라도} 마음은 함께다.|Dẫu xa cách, lòng vẫn ở bên nhau.|
5|25|(으)ㄴ들|dù có ~ thì cũng (vô ích)|patchim + 은들, không patchim + ㄴ들|지금 후회{한들} 무슨 소용이 있겠는가?|Giờ có hối hận cũng ích gì?|Vế sau thường là câu hỏi tu từ.
5|25|거니와|đã ~ lại còn|gốc + 거니와|값도 싸{거니와} 맛도 좋다.|Đã rẻ lại còn ngon.|
5|25|(으)ㄴ/는 데다가|đã ~ thêm vào đó|ĐT 는 데다가, TT (으)ㄴ 데다가|비가 오{는 데다가} 바람까지 분다.|Trời mưa lại thêm cả gió.|
5|25|에도 불구하고|bất chấp|N 에도 불구하고, ĐT (으)ㄴ/는데도 불구하고|반대{에도 불구하고} 사업을 추진했다.|Bất chấp phản đối, dự án vẫn được đẩy mạnh.|
5|25|을/를 막론하고|bất kể|N + 을/를 막론하고|남녀노소{를 막론하고} 좋아한다.|Bất kể già trẻ gái trai đều thích.|
5|25|을/를 비롯해(서)|tiêu biểu là, kể cả|N + 을/를 비롯해|서울{을 비롯해} 여러 도시에서 열린다.|Được tổ chức ở nhiều thành phố, tiêu biểu là Seoul.|
5|25|을/를 둘러싸고|xoay quanh|N + 을/를 둘러싸고|개발{을 둘러싸고} 논란이 일고 있다.|Đang có tranh cãi xoay quanh việc phát triển.|
5|25|(으)ㄹ 바에야|nếu phải ~ thì thà|patchim + 을 바에야, không patchim + ㄹ 바에야|이 돈을 주고 {살 바에야} 직접 만들겠다.|Mất ngần này tiền để mua thì thà tự làm.|Hay có 차라리.
5|26|(으)ㄹ 만하다|đáng để|patchim + 을 만하다, không patchim + ㄹ 만하다|이 책은 읽{을 만하다}.|Cuốn sách này đáng đọc.|
4|26|(으)ㄹ 정도로|đến mức|patchim + 을 정도로, không patchim + ㄹ 정도로|말을 못 {할 정도로} 놀랐다.|Ngạc nhiên đến mức không nói được.|
5|26|(으)ㄹ 지경이다|đến nước, tới mức khổ sở|patchim + 을 지경, không patchim + ㄹ 지경|바빠서 쓰러{질 지경이다}.|Bận đến mức sắp gục.|Tiêu cực, mạnh hơn 정도.
5|26|(으)ㄴ/는 셈이다|coi như là|ĐT (으)ㄴ/는 셈이다|열 명 중 아홉 명이 왔으니 다 {온 셈이다}.|Mười người đến chín, coi như đến đủ.|
5|26|다시피 하다|gần như là|gốc ĐT + 다시피 하다|요즘 회사에서 살{다시피 한다}.|Dạo này tôi gần như sống ở công ty.|다시피 còn nghĩa “như anh đã biết”: 아시다시피.
5|26|(으)ㄹ 따름이다|chỉ biết, chỉ là (trang trọng)|patchim + 을 따름, không patchim + ㄹ 따름|그저 감사{할 따름입니다}.|Tôi chỉ biết cảm ơn mà thôi.|
5|26|기 일쑤이다|hay, thường xuyên (việc xấu)|gốc ĐT + 기 일쑤이다|아침을 거르{기 일쑤이다}.|Tôi hay bỏ bữa sáng.|
5|26|기 십상이다|rất dễ bị|gốc + 기 십상이다|그렇게 입으면 감기에 걸리{기 십상이다}.|Mặc thế rất dễ bị cảm.|
5|26|는 둥 마는 둥|làm qua loa, nửa vời|gốc ĐT + 는 둥 마는 둥|밥을 먹{는 둥 마는 둥} 하고 나갔다.|Ăn qua loa rồi đi ra ngoài.|
4|26|(으)ㄴ/는 척하다|giả vờ|ĐT 는 척, TT (으)ㄴ 척|자{는 척했어요}.|Tôi giả vờ ngủ.|체하다 cùng nghĩa.
5|26|기 그지없다|vô cùng|gốc TT + 기 그지없다|결과가 아쉽{기 그지없다}.|Kết quả vô cùng đáng tiếc.|Văn viết.
5|26|(으)ㄹ 법하다|có lẽ, đáng lẽ ra|patchim + 을 법하다, không patchim + ㄹ 법하다|한 번쯤 들어 봤{을 법한} 이야기다.|Câu chuyện có lẽ ai cũng từng nghe một lần.|
4|16|(으)ㄹ까 봐(서)|vì sợ rằng|gốc patchim + 을까 봐, không patchim + ㄹ까 봐|늦{을까 봐} 택시를 탔어요.|Vì sợ muộn nên tôi đi taxi.|Vế sau là việc đã làm để đề phòng, không dùng rủ rê, sai bảo.
3|16|(으)ㄹ 테니까|vì tôi sẽ ~ nên; vì chắc là ~ nên|gốc patchim + 을 테니까, không patchim + ㄹ 테니까|제가 요리{할 테니까} 설거지 좀 해 주세요.|Tôi sẽ nấu ăn, nên nhờ bạn rửa bát nhé.|Vế sau thường là nhờ, rủ, khuyên. Chủ ngữ “tôi” là ý định, chủ ngữ khác là phỏng đoán.
4|16|아/어서 그런지|không biết có phải vì ~ không mà|gốc + 아/어서 그런지|비가 {와서 그런지} 손님이 별로 없네요.|Không biết có phải do trời mưa không mà ít khách quá.|Người nói không chắc về nguyên nhân.
4|16|(으)ㄴ 나머지|vì quá ~ nên (kết quả xấu)|ĐT (으)ㄴ, TT (으)ㄴ + 나머지|너무 긴장{한 나머지} 이름도 말하지 못했다.|Vì quá căng thẳng nên đến tên cũng không nói được.|Vế trước là trạng thái quá mức, hay đi với 너무.
5|16|(으)로 말미암아|do, bởi (trang trọng)|N + (으)로 말미암아|홍수{로 말미암아} 큰 피해를 입었다.|Do lũ lụt nên đã chịu thiệt hại lớn.|Văn viết, mạnh hơn (으)로 인해.
5|16|(으)ㄴ/는 터라|vì đang ở hoàn cảnh ~ nên|ĐT 는/(으)ㄴ, TT (으)ㄴ + 터라|아침을 굶{은 터라} 배가 몹시 고팠다.|Vì nhịn bữa sáng nên tôi đói cồn cào.|Nêu hoàn cảnh có sẵn.
5|16|기에 망정이지|may mà ~ chứ không thì|gốc + 았/었기에 망정이지, 기에 망정이지|일찍 출발{했기에 망정이지} 비행기를 놓칠 뻔했다.|May mà đi sớm, chứ không thì suýt lỡ chuyến bay.|Vế sau hay có (으)ㄹ 뻔했다. Văn nói dùng 으니까 망정이지.
5|16|ㄴ답시고/는답시고|lấy cớ là, ra vẻ là (chê)|ĐT ㄴ/는답시고, TT 답시고, N (이)랍시고|돕{는답시고} 일을 더 어렵게 만들었다.|Mang tiếng là giúp mà lại làm việc khó thêm.|Có ý mỉa hoặc tự nhún, không dùng để khen.
4|17|다(가) 보면|cứ ~ thì rồi sẽ|gốc ĐT + 다 보면|매일 연습하{다 보면} 잘하게 될 거예요.|Cứ luyện mỗi ngày thì rồi sẽ giỏi lên.|Vế sau là kết quả chung hoặc tương lai, không chia quá khứ.
4|17|다(가) 보니(까)|cứ ~ rồi mới thấy|gốc ĐT + 다 보니|한국에서 살{다 보니} 매운 음식을 잘 먹게 됐어요.|Sống ở Hàn một thời gian rồi tôi ăn cay giỏi lúc nào không hay.|Vế sau là điều đã xảy ra hoặc mới nhận ra.
4|17|다가는|cứ ~ thế này thì (hỏng)|gốc ĐT + 다가는, 았/었다가는|그렇게 과로하{다가는} 쓰러질 거예요.|Cứ làm quá sức thế thì ngã gục mất.|Cảnh báo kết quả xấu.
4|17|(으)ㄹ걸 (그랬다)|biết thế đã ~|gốc ĐT patchim + 을걸, không patchim + ㄹ걸 그랬다|우산을 가져{올걸 그랬어요}.|Biết thế tôi đã mang ô.|Tiếc việc mình không làm. Phủ định: 지 말걸 그랬다.
4|17|았/었어야 했는데|đáng ra phải ~ (mà không)|gốc + 았/었어야 했는데|미리 예약{했어야 했는데} 깜빡했어요.|Đáng ra phải đặt trước mà tôi quên mất.|
5|17|고서야|phải ~ rồi mới; ~ thế thì làm sao|gốc ĐT + 고서야|직접 보{고서야} 그 말을 믿었다.|Tận mắt thấy rồi tôi mới tin lời đó.|Đi với câu hỏi tu từ thì nghĩa là “~ như thế thì làm sao mà”.
5|17|기 나름이다|tùy vào việc ~ thế nào|gốc ĐT + 기 나름이다, N + 나름이다|행복은 생각하{기 나름이다}.|Hạnh phúc là tùy cách nghĩ.|
4|18|게(끔)|để, sao cho|gốc + 게, 게끔|모두가 들을 수 있{게끔} 크게 말해 주세요.|Hãy nói to để mọi người nghe được.|Gần nghĩa 도록.
4|18|(으)려다가|định ~ rồi lại thôi|gốc ĐT + (으)려다가|전화를 하{려다가} 문자를 보냈어요.|Tôi định gọi điện rồi lại nhắn tin.|
4|18|기에 앞서|trước khi (trang trọng)|gốc ĐT + 기에 앞서, N + 에 앞서|회의를 시작하{기에 앞서} 자료를 나눠 드리겠습니다.|Trước khi bắt đầu họp, tôi xin phát tài liệu.|Dùng khi phát biểu, văn bản.
4|18|고 말겠다|nhất định sẽ ~ cho bằng được|gốc ĐT + 고 말겠다|이번에는 꼭 합격하{고 말겠습니다}.|Lần này tôi nhất định sẽ đỗ.|Chủ ngữ là “tôi”, thể hiện quyết tâm.
4|12|고 말다|rốt cuộc đã ~ mất|gốc ĐT + 고 말았다|결국 비밀을 말하{고 말았다}.|Cuối cùng tôi đã lỡ nói ra bí mật.|Tiếc nuối, ngoài ý muốn.
4|12|아/어 대다|cứ ~ liên tục (bực mình)|gốc ĐT + 아/어 대다|옆집 개가 밤새 짖{어 댔다}.|Chó nhà bên sủa suốt đêm.|Người nói khó chịu vì mức độ quá nhiều.
4|12|아/어 내다|~ cho ra, làm bằng được|gốc ĐT + 아/어 내다|어려운 문제를 풀{어 냈다}.|Đã giải ra được bài khó.|
5|12|(으)ㄴ 끝에|sau khi ~ rất lâu, rốt cuộc|ĐT + (으)ㄴ 끝에, N + 끝에|오래 고민{한 끝에} 결정했다.|Sau khi đắn đo rất lâu tôi đã quyết định.|Vế trước là quá trình dài, vất vả.
4|19|(으)나 마나|dù có ~ hay không cũng vậy|gốc patchim + 으나 마나, không patchim + 나 마나|물어보{나 마나} 안 된다고 할 거예요.|Có hỏi hay không thì cũng sẽ bảo là không được.|
4|19|아/어 봤자|dù có ~ cũng vô ích|gốc ĐT + 아/어 봤자|지금 가 {봤자} 늦었어요.|Bây giờ có đi cũng muộn rồi.|Vế sau là kết quả không như ý.
4|19|기보다(는)|hơn là, thay vì|gốc + 기보다(는)|집에 있{기보다는} 밖에 나가고 싶어요.|Tôi muốn ra ngoài hơn là ở nhà.|
4|19|다기보다(는)|nói là ~ thì đúng hơn là|ĐT ㄴ/는다기보다, TT 다기보다, N (이)라기보다|맵{다기보다는} 짠 것 같아요.|Nói là cay thì không đúng bằng nói là mặn.|Sửa lại cách gọi cho chính xác hơn.
4|19|고도|~ rồi mà vẫn|gốc ĐT + 고도|잘못을 하{고도} 사과하지 않았다.|Đã làm sai mà vẫn không xin lỗi.|Chủ ngữ hai vế giống nhau. TT + 고도 nghĩa là “vừa ~ vừa”.
5|19|(으)되|~ nhưng (có điều kiện kèm)|gốc + (으)되, 있다/없다/았/었 + 으되|의견은 말하{되} 남을 비난하지는 마라.|Cứ nêu ý kiến nhưng đừng chỉ trích người khác.|Văn viết, quy định.
4|7|기는(요)|đâu có, ~ gì mà|gốc + 기는요, N + 은/는요|잘하{기는요}. 아직 멀었어요.|Giỏi gì đâu ạ. Tôi còn kém lắm.|Khiêm tốn khi được khen, hoặc bác nhẹ. Nói nhanh: 긴요.
4|7|고말고(요)|tất nhiên là ~ chứ|gốc + 고말고요, N + (이)고말고요|도와드리{고말고요}.|Tất nhiên là tôi sẽ giúp chứ ạ.|
4|20|던데(요)|tôi thấy là ~ đấy (gợi chuyện)|gốc + 던데요, 았/었던데요|그 식당 음식이 맛있{던데요}.|Tôi thấy đồ ăn quán đó ngon đấy.|Dùng khi chính mình đã thấy, đã trải qua.
5|20|던 차에|đúng lúc đang ~ thì|gốc ĐT + 던 차에|심심하{던 차에} 친구가 놀러 왔다.|Đúng lúc đang chán thì bạn đến chơi.|
4|21|(이)나마|dù chỉ là ~ (vẫn cảm kích)|N + (이)나마|짧은 시간{이나마} 즐거웠습니다.|Dù chỉ là khoảng thời gian ngắn nhưng tôi đã rất vui.|Tích cực hơn (이)라도.
4|21|에다(가)|vào, thêm vào|N + 에다가|커피{에다가} 우유를 넣어요.|Tôi cho sữa vào cà phê.|
4|21|만 해도|chỉ riêng ~ thôi cũng|N + 만 해도|작년{만 해도} 이렇게 비싸지 않았어요.|Mới năm ngoái thôi vẫn chưa đắt thế này.|
5|23|(으)ㄹ 리(가) 만무하다|không đời nào|gốc + (으)ㄹ 리 만무하다|그가 거짓말을 {할 리 만무하다}.|Không đời nào anh ấy nói dối.|Văn viết của (으)ㄹ 리가 없다.
5|23|(으)ㄹ 여지가 없다|không còn chỗ để ~|gốc ĐT + (으)ㄹ 여지가 없다|변명{할 여지가 없다}.|Không còn gì để bào chữa.|Hay gặp: 의심할 여지가 없다.
4|23|지 않을 수 없다|không thể không|gốc + 지 않을 수 없다|그 소식을 듣고 놀라{지 않을 수 없었다}.|Nghe tin đó tôi không thể không ngạc nhiên.|
5|24|는가 하면|có cái ~ lại có cái|ĐT 는가 하면, TT (으)ㄴ가 하면|찬성하는 사람이 있{는가 하면} 반대하는 사람도 있다.|Có người tán thành thì cũng có người phản đối.|Rất hợp để viết câu 53, 54.
5|24|(으)로 하여금|khiến cho (ai)|N người + (으)로 하여금 ~ 게 하다|그 책은 나{로 하여금} 꿈을 갖게 했다.|Cuốn sách đó khiến tôi có ước mơ.|Vế sau luôn là 게 하다, 도록 하다.
5|24|는 마당에|trong tình cảnh đã ~|ĐT 는/(으)ㄴ, TT (으)ㄴ + 마당에|회사가 망하{는 마당에} 휴가를 갈 수는 없다.|Công ty đang phá sản thì không thể đi nghỉ được.|
4|25|(으)ㄹ뿐더러|không những ~ mà còn|gốc + (으)ㄹ뿐더러|값이 {쌀뿐더러} 품질도 좋다.|Không những giá rẻ mà chất lượng cũng tốt.|Viết liền ㄹ뿐더러.
5|25|(으)ㄹ망정|thà ~ chứ; dù ~ nhưng|gốc + (으)ㄹ망정|굶{을망정} 남의 것을 훔치지는 않겠다.|Thà nhịn đói chứ không ăn trộm của người khác.|
5|25|(으)ㄹ지언정|dù có ~ cũng quyết không|gốc + (으)ㄹ지언정|실패{할지언정} 포기하지는 않겠다.|Dù có thất bại tôi cũng không bỏ cuộc.|Trang trọng hơn (으)ㄹ망정.
5|25|기는 고사하고|đừng nói là ~, ngay cả|gốc ĐT + 기는 고사하고, N + 은/는 고사하고|저축{은 고사하고} 생활비도 모자란다.|Đừng nói tiết kiệm, đến tiền sinh hoạt còn thiếu.|Gần nghĩa 은/는커녕.
5|25|은/는 물론(이고)|~ là đương nhiên, cả ~ cũng|N + 은/는 물론(이고) N + 도|아이{는 물론이고} 어른도 좋아한다.|Trẻ con thì đương nhiên, người lớn cũng thích.|
4|26|듯(이)|như thể|gốc + 듯이, ĐT (으)ㄴ/는 듯이|땀이 비 오{듯이} 흐른다.|Mồ hôi chảy như mưa.|Nhiều cụm cố định: 불 보듯 뻔하다, 물 쓰듯 하다.
4|26|(으)ㄹ 만큼|đến mức|gốc + (으)ㄹ 만큼|말을 못 {할 만큼} 놀랐다.|Ngạc nhiên đến mức không nói được.|Gần nghĩa (으)ㄹ 정도로.
5|26|다 못해|quá ~ đến mức|gốc TT + 다 못해|배가 고프{다 못해} 아프다.|Đói quá đến mức đau bụng.|ĐT + 다 못해: không chịu nổi nữa, như 참다 못해.
5|26|(으)ㄹ 대로|đã ~ hết mức|gốc + (으)ㄹ 대로 + cùng gốc|지칠 {대로} 지쳤다.|Đã mệt đến kiệt cùng.|Lặp lại cùng động từ: 낡을 대로 낡다.
5|26|(으)려 들다|cứ chực ~, nhất quyết ~|gốc ĐT + (으)려 들다|그는 무조건 이기{려 든다}.|Anh ta lúc nào cũng cố thắng cho bằng được.|Ý chê.
5|26|에 급급하다|chỉ lo chăm chăm ~|N + 에 급급하다, 기에 급급하다|눈앞의 이익{에 급급하다}.|Chỉ chăm chăm vào cái lợi trước mắt.|Ý phê phán.
5|26|(으)ㄹ 판이다|sắp đến nước ~|gốc ĐT + (으)ㄹ 판이다|이러다가 굶어 {죽을 판이다}.|Cứ thế này thì sắp chết đói đến nơi.|Văn nói, tình cảnh xấu.
`.trim().split('\n').map(l=>{const [c,b,m,n,g,v,d,l2]=l.split('|');return{c:+c,b:+b,m,n,g,v,d,l:l2||'',k:b+m}}).sort((a,b)=>a.b-b.b);
