// So sánh các mẫu dễ lẫn. b: [mẫu, dùng khi nào, ví dụ, dịch]; m: mẹo chọn nhanh; q: [câu hỏi, đúng, sai x3, giải thích]
self.SS=[
{id:'vi',t:'Vì: 아서, 니까, 느라고, 는 바람에, 길래',b:[
['아서/어서','Lý do chung, trung tính. Không đi với rủ rê, sai bảo; không chia 았/었 trước nó.','배가 아파서 병원에 갔어요.','Đau bụng nên tôi đi viện.'],
['(으)니까','Lý do người nói tự nêu, đi được với rủ rê, khuyên, nhờ.','비가 오니까 우산을 가져가세요.','Trời mưa đấy, mang ô đi.'],
['느라고','Mải làm một việc nên hỏng việc khác hoặc vất vả. Cùng chủ ngữ, chỉ động từ.','숙제하느라고 못 잤어요.','Mải làm bài tập nên tôi không ngủ được.'],
['는 바람에','Việc bất ngờ, ngoài ý muốn, dẫn tới kết quả xấu. Vế sau ở quá khứ.','버스가 늦게 오는 바람에 지각했어요.','Vì xe buýt đến muộn nên tôi đi trễ.'],
['길래','Thấy một điều nên mình đã làm. Vế trước là chuyện của người, vật khác.','빵이 맛있어 보이길래 샀어요.','Thấy bánh trông ngon nên tôi mua.']],
m:'Vế sau là rủ hoặc nhờ thì (으)니까. Mải mê, cùng chủ ngữ thì 느라고. Xui bất ngờ thì 는 바람에. Còn lại dùng 아서.',q:[
['길이 ( ) 지하철을 탑시다.','막히니까','막혀서','막히느라고','막히는 바람에','Vế sau là 읍시다 (rủ), chỉ (으)니까 đi được.'],
['갑자기 컴퓨터가 ( ) 자료를 다 잃어버렸어요.','고장 나는 바람에','고장 나느라고','고장 나려고','고장 나면','Việc bất ngờ, kết quả xấu. 느라고 không hợp vì khác chủ ngữ.'],
['어제 친구와 ( ) 전화를 못 받았어요.','이야기하느라고','이야기하길래','이야기하니까요','이야기하거든','Cùng chủ ngữ “tôi”, mải nói chuyện nên lỡ điện thoại.'],
['날씨가 ( ) 창문을 열었어요.','덥길래','덥느라고','더운 덕분에','덥거든','Thấy trời nóng (việc bên ngoài) nên tôi mở cửa. 느라고 không đi với tính từ.']]},
{id:'on-loi',t:'Nhờ hay tại: 덕분에, 탓에, 때문에',b:[
['덕분에','Kết quả tốt, có ý cảm ơn.','선생님 덕분에 합격했습니다.','Nhờ thầy mà em đỗ.'],
['탓에','Kết quả xấu, có ý trách.','늦잠을 잔 탓에 시험을 못 봤다.','Tại ngủ dậy muộn nên không thi được.'],
['때문에','Trung tính, hay nghiêng về việc không mong muốn.','감기 때문에 못 갔어요.','Vì cảm nên tôi không đi được.']],
m:'Tốt thì 덕분에, xấu thì 탓에. Danh từ + 때문에 khác danh từ + 이기 때문에: 학생 때문에 là “tại học sinh”, 학생이기 때문에 là “vì là học sinh”.',q:[
['친구가 도와준 ( ) 일을 빨리 끝냈다.','덕분에','탓에','바람에','대신에','Kết quả tốt nên dùng 덕분에.'],
['비가 많이 온 ( ) 농작물이 큰 피해를 입었다.','탓에','덕분에','김에','만큼','Kết quả xấu nên dùng 탓에.'],
['저는 ( ) 할인을 받을 수 있어요.','학생이기 때문에','학생 때문에','학생 탓에','학생 바람에','“Vì là học sinh” phải có 이다: 학생이기 때문에.']]},
{id:'de',t:'Để: (으)러, (으)려고, 기 위해, 도록, 고자',b:[
['(으)러','Chỉ đi với động từ di chuyển 가다, 오다, 다니다.','밥 먹으러 가요.','Đi ăn cơm đi.'],
['(으)려고','Ý định của chủ ngữ, vế sau là hành động bất kỳ. Không đi với sai bảo, rủ rê.','살을 빼려고 운동해요.','Tôi tập thể dục để giảm cân.'],
['기 위해(서)','Mục đích rõ, trang trọng, hay dùng khi viết.','환경을 보호하기 위해 노력한다.','Nỗ lực để bảo vệ môi trường.'],
['도록','Để cho điều gì xảy ra được, hai vế có thể khác chủ ngữ.','아이가 자도록 불을 껐다.','Tắt đèn để con ngủ.'],
['고자','Như (으)려고 nhưng rất trang trọng: báo cáo, phát biểu.','의견을 듣고자 회의를 열었습니다.','Chúng tôi mở cuộc họp để nghe ý kiến.']],
m:'Vế sau là 가다, 오다: (으)러. Khác chủ ngữ: 도록. Viết câu 54: 기 위해(서). Đơn từ, phát biểu: 고자.',q:[
['책을 ( ) 도서관에 갔어요.','빌리러','빌리도록','빌리느라고','빌리길래','Vế sau là 가다 nên dùng (으)러.'],
['환자가 편히 쉴 수 ( ) 조용히 해 주세요.','있도록','있으러','있으려고','있고자','Hai vế khác chủ ngữ và vế sau là nhờ vả, dùng 도록.'],
['본 연구는 청소년의 언어 사용을 ( ) 한다.','살펴보고자','살펴보러','살펴보느라고','살펴보거든','Văn báo cáo: 고자 하다.']]},
{id:'du',t:'Dù: 아도, 더라도, (으)ㄴ데도, (으)ㄹ지라도, 아 봤자',b:[
['아도/어도','Dù ~ (nói chung, có thật hoặc giả định).','아무리 바빠도 밥은 먹어야지.','Bận mấy cũng phải ăn chứ.'],
['더라도','Dù giả sử ~, khả năng thấp hơn 아도.','실패하더라도 해 보겠습니다.','Dù có thất bại tôi cũng sẽ thử.'],
['(으)ㄴ/는데도','Sự thật là ~ vậy mà kết quả trái ngược.','약을 먹었는데도 안 나아요.','Đã uống thuốc mà không khỏi.'],
['(으)ㄹ지라도','Dù cho ~, văn viết, mạnh.','어려움이 있을지라도 포기하지 않겠다.','Dù có khó khăn cũng không bỏ cuộc.'],
['아/어 봤자','Có làm cũng vô ích.','후회해 봤자 소용없어요.','Hối hận cũng vô ích.']],
m:'Việc đã xảy ra thật: (으)ㄴ/는데도. Giả sử: 더라도. Vô ích: 아/어 봤자.',q:[
['어제 일찍 ( ) 아직도 피곤해요.','잤는데도','자더라도','잘지라도','자 봤자','Việc có thật ở quá khứ, kết quả trái mong đợi.'],
['내일 비가 ( ) 행사는 예정대로 진행합니다.','오더라도','왔는데도','오느라고','오길래','Giả định cho ngày mai: 더라도.'],
['지금 ( ) 기차는 이미 떠났을 거예요.','뛰어가 봤자','뛰어가려고','뛰어가느라고','뛰어가도록','Có chạy cũng vô ích.']]},
{id:'neu',t:'Nếu: (으)면, 다면, 거든, 아야, 았더라면',b:[
['(으)면','Điều kiện chung, việc hay xảy ra hoặc có thể xảy ra.','시간이 있으면 오세요.','Nếu có thời gian thì đến nhé.'],
['ㄴ/는다면, 다면','Giả định khó xảy ra hoặc chưa chắc.','복권에 당첨된다면 집을 살 거예요.','Nếu trúng số tôi sẽ mua nhà.'],
['거든','Nếu, chỉ đi với nhờ, sai bảo, rủ, ý định.','도착하거든 전화하세요.','Đến nơi thì gọi nhé.'],
['아야/어야','Phải ~ thì mới được.','신분증이 있어야 들어갈 수 있어요.','Phải có giấy tờ tùy thân mới vào được.'],
['았/었더라면','Giá mà đã ~ (trái với quá khứ).','조금만 빨리 왔더라면 만났을 텐데.','Giá mà đến sớm chút thì đã gặp rồi.']],
m:'“Mới được” là 아야. Trái quá khứ là 았더라면 ~ 았을 텐데. 거든 không bao giờ đi với câu kể thông thường.',q:[
['미리 표를 ( ) 못 들어갈 뻔했어요. 다행이에요.','안 샀더라면','안 사거든','안 사야','안 산다면야','Trái với việc đã xảy ra trong quá khứ (thực tế là đã mua).'],
['꾸준히 ( ) 실력이 늘어요.','연습해야','연습하거든','연습하느라고','연습했더라면','“Phải luyện đều thì mới tiến bộ”.'],
['동생을 ( ) 이 편지를 전해 주세요.','만나거든','만나야','만났더라면','만나길래','Vế sau là nhờ, việc chưa xảy ra: 거든.']]},
{id:'doan',t:'Đoán: 것 같다, 나 보다, 모양이다, (으)ㄹ걸요, (으)ㄹ 텐데',b:[
['(으)ㄴ/는/(으)ㄹ 것 같다','Đoán theo cảm nhận riêng, dùng rộng nhất, nói về mình cũng được.','비가 올 것 같아요.','Hình như trời sắp mưa.'],
['나 보다, (으)ㄴ가 보다','Có dấu hiệu nhìn thấy, chưa tự trải qua. Không nói về mình.','사람이 많은 걸 보니 맛집인가 봐요.','Đông người thế này chắc là quán ngon.'],
['(으)ㄴ/는 모양이다','Như 나 보다, khách quan, hay viết.','불이 꺼진 걸 보니 자는 모양이다.','Đèn tắt rồi, có vẻ đang ngủ.'],
['(으)ㄹ걸요','Đoán nhẹ, nói với người ngang hàng.','지금은 문을 닫았을걸요.','Giờ chắc đóng cửa rồi đấy.'],
['(으)ㄹ 텐데','Chắc là ~, kèm lo lắng, tiếc hoặc lời khuyên.','피곤할 텐데 좀 쉬세요.','Chắc anh mệt, nghỉ chút đi.']],
m:'Có cụm 는 걸 보니 thì chọn 나 보다 hoặc 모양이다. Đã tự ăn, tự xem thì không dùng 나 보다.',q:[
['눈이 빨간 걸 보니 어제 못 ( ).','잤나 봐요','잘걸 그랬어요','잤거든요','자 봤자예요','Suy từ dấu hiệu nhìn thấy: 았/었나 보다.'],
['추( ) 따뜻하게 입고 나가세요.','울 텐데','운가 봐요','운 모양이에요','울걸요','Phỏng đoán làm nền cho lời khuyên: (으)ㄹ 텐데.'],
['제가 먹어 봤는데 이 집 음식이 좀 ( ).','짠 것 같아요','짠가 봐요','짠 모양이에요','짤지도 몰라요','Đã tự ăn thì không dùng 나 보다, 모양이다.']]},
{id:'hoi-tuong',t:'Nhớ lại: 던, 았던, 더라고요, 더니, 았더니',b:[
['던','Việc từng làm nhiều lần hoặc làm dở.','제가 마시던 커피 어디 있어요?','Cốc cà phê tôi đang uống dở đâu rồi?'],
['았/었던','Việc đã xảy ra một lần, đã xong, giờ nhớ lại.','작년에 갔던 식당이에요.','Là quán năm ngoái tôi đã đến.'],
['더라고요','Kể điều chính mình đã thấy.','그 영화 재미있더라고요.','Phim đó hay đấy (tôi xem rồi).'],
['더니','Thấy người khác ~ rồi thì ~; trước thế này, nay thế khác.','아침에는 춥더니 지금은 덥네요.','Sáng lạnh mà giờ nóng nhỉ.'],
['았/었더니','Tôi đã làm ~ thì thấy, hóa ra.','문을 열었더니 아무도 없었다.','Tôi mở cửa ra thì không có ai.']],
m:'Chủ ngữ “tôi” + việc tôi làm: 았/었더니. Chủ ngữ người khác: 더니. Dở dang hoặc thói quen: 던.',q:[
['약을 ( ) 두통이 사라졌어요.','먹었더니','먹더니','먹던','먹더라도','Tôi uống thuốc rồi thấy kết quả: 았/었더니.'],
['동생이 열심히 ( ) 결국 시험에 합격했다.','공부하더니','공부했더니라','공부하던','공부하거든','Quan sát người khác rồi nói kết quả: 더니.'],
['여기는 어렸을 때 자주 ( ) 공원이에요.','놀던','노는','놀','놀더니','Thói quen trong quá khứ: 던.']]},
{id:'ngay-ca',t:'Ngay cả: 도, 까지, 조차, 마저, 커녕',b:[
['까지','Thêm cả ~ nữa, tốt hay xấu đều được.','비도 오는데 바람까지 불어요.','Đã mưa lại còn gió.'],
['조차','Ngay cả điều cơ bản nhất cũng không. Thường đi với phủ định.','이름조차 기억나지 않는다.','Ngay cả tên cũng không nhớ.'],
['마저','Cái cuối cùng còn lại cũng ~.','막내마저 결혼해서 집을 떠났다.','Cả con út cũng lấy chồng rời nhà.'],
['은/는커녕','Đừng nói ~, đến ~ cũng không.','밥은커녕 물도 못 마셨어요.','Đừng nói cơm, nước còn chưa uống.']],
m:'Cái cuối cùng: 마저. Cái tối thiểu, câu phủ định: 조차. Nghĩa tốt: 까지.',q:[
['저축( ) 생활비도 부족해요.','은커녕','까지','마저','조차','“Đừng nói tiết kiệm, đến tiền sinh hoạt cũng thiếu”.'],
['믿었던 친구( ) 나를 떠났다.','마저','커녕','만큼','치고','Người cuối cùng còn tin tưởng cũng bỏ đi.'],
['얼굴도 예쁜데 성격( ) 좋아요.','까지','조차','마저도 안','커녕','Nghĩa tích cực: 까지.']]},
{id:'chi',t:'Chỉ: 만, 밖에, 뿐, 따름',b:[
['만','Chỉ ~, câu khẳng định hoặc phủ định đều được.','물만 마셨어요.','Tôi chỉ uống nước.'],
['밖에','Chỉ có ~, vế sau bắt buộc phủ định.','천 원밖에 없어요.','Tôi chỉ có một nghìn won.'],
['뿐이다','Chỉ là ~ mà thôi, đứng cuối câu.','믿을 사람은 너뿐이야.','Người tin được chỉ có cậu.'],
['(으)ㄹ 따름이다','Như (으)ㄹ 뿐이다, trang trọng.','감사할 따름입니다.','Tôi chỉ biết cảm ơn.']],
m:'Thấy 없다, 안, 못, 모르다 ở vế sau thì nghĩ tới 밖에.',q:[
['시간이 십 분( ) 안 남았어요.','밖에','만','뿐','따름','Vế sau phủ định: 밖에.'],
['저는 할 일을 했을 ( ).','뿐입니다','밖에 없습니다','만입니다','커녕입니다','(으)ㄹ 뿐이다: chỉ là ~ mà thôi.'],
['이 가게는 현금( ) 받아요.','만','밖에','뿐','조차','Vế sau khẳng định: 만.']]},
{id:'xong',t:'Trạng thái và hoàn tất: 고 있다, 아 있다, 아 놓다, 아 버리다, 고 말다',b:[
['고 있다','Đang làm; hoặc đang mặc, đeo, cầm.','안경을 쓰고 있어요.','Đang đeo kính.'],
['아/어 있다','Việc đã xong và trạng thái còn giữ. Chỉ nội động từ, bị động.','문이 열려 있어요.','Cửa đang mở.'],
['아/어 놓다/두다','Làm sẵn rồi để đó.','표를 예매해 놓았어요.','Tôi đã đặt vé sẵn.'],
['아/어 버리다','Làm xong hẳn, nhẹ người hoặc tiếc.','다 먹어 버렸어요.','Tôi ăn hết sạch rồi.'],
['고 말다','Rốt cuộc xảy ra, ngoài ý muốn.','결국 울고 말았다.','Cuối cùng đã bật khóc.']],
m:'Có 을/를 thì không dùng 아/어 있다. 앉다, 서다, 눕다 dùng 아/어 있다: 앉아 있다.',q:[
['의자에 ( ) 사람이 누구예요?','앉아 있는','앉고 있는','앉아 놓은','앉아 두는','Trạng thái ngồi: 앉아 있다.'],
['손님이 오기 전에 음식을 만들어 ( ).','놓았어요','있었어요','말았어요','가졌어요','Làm sẵn từ trước: 아/어 놓다.'],
['조심했지만 결국 그릇을 깨뜨리( ).','고 말았다','고 있다','어 있다','어 두었다','Kết quả ngoài ý muốn: 고 말다.']]},
{id:'nhan-tien',t:'Trong lúc: 다가, (으)면서, 는 동안, 는 길에, 는 김에',b:[
['다가','Đang làm thì chuyển sang việc khác.','공부하다가 잠들었어요.','Đang học thì ngủ quên.'],
['(으)면서','Một người làm hai việc cùng lúc.','음악을 들으면서 운동해요.','Tôi vừa nghe nhạc vừa tập.'],
['는 동안','Trong suốt lúc ~, hai vế khác chủ ngữ được.','내가 요리하는 동안 청소해 줘.','Trong lúc anh nấu thì em dọn nhé.'],
['는 길에','Trên đường đi, về thì ~. Chỉ 가다, 오다.','집에 오는 길에 우유를 샀어요.','Trên đường về tôi mua sữa.'],
['는 김에','Nhân tiện làm ~ thì làm luôn.','마트에 가는 김에 휴지도 사 와.','Nhân tiện đi siêu thị thì mua giấy luôn.']],
m:'Có “luôn thể” thì 는 김에. Chỉ là gặp trên đường thì 는 길에.',q:[
['책을 ( ) 전화를 받았어요.','읽다가','읽는 김에','읽는 길에','읽자마자는','Đang đọc thì dừng, chuyển sang nghe điện thoại.'],
['이왕 청소하는 ( ) 창문도 닦읍시다.','김에','길에','동안에만','바람에','이왕 (đã vậy thì) hay đi với 는 김에.'],
['출근하는 ( ) 친구를 만났어요.','길에','김에','셈에','탓에','Tình cờ trên đường đi: 는 길에.']]},
{id:'muc-do',t:'Coi như, gần như: 는 셈이다, 다시피 하다, (으)ㄹ 뻔하다, (으)ㄹ 지경이다',b:[
['(으)ㄴ/는 셈이다','Tính ra thì coi như.','열 명 중 아홉 명이 왔으니 다 온 셈이다.','Mười người đến chín, coi như đủ.'],
['다시피 하다','Gần như là ~ (làm rất nhiều).','요즘 회사에서 살다시피 해요.','Dạo này tôi gần như sống ở công ty.'],
['(으)ㄹ 뻔하다','Suýt ~ (nhưng không).','늦을 뻔했어요.','Suýt muộn.'],
['(으)ㄹ 지경이다','Khổ đến mức sắp ~.','머리가 터질 지경이다.','Đầu sắp nổ tung.']],
m:'Không xảy ra: 뻔하다. Tính toán: 셈이다. Phóng đại nỗi khổ: 지경이다.',q:[
['차에 부딪힐 ( ) 다행히 피했다.','뻔했지만','셈이지만','만하지만','지경이지만','Suýt xảy ra nhưng không.'],
['매일 라면만 먹으니 라면으로 사는 ( ).','셈이다','뻔하다','척하다','따름이다','Tính ra coi như sống bằng mì.'],
['시험 때문에 요즘 밤을 새우( ) 한다.','다시피','는 셈','을 뻔','려던','Gần như thức trắng: 다시피 하다.']]}
];
