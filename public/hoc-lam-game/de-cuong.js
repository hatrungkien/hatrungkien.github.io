// Đề cương. n là số bước (section[data-b]) trong bo/<id>.html, phải khớp. Không đổi id và thứ tự bước vì tiến độ lưu theo đó.
const GAME={
'lam-quen':{t:'Làm quen Godot',d:'Mũi tên: đi. Robot tự đổi màu mỗi giây.'},
'ne-thien-thach':{t:'Né thiên thạch',d:'Mũi tên: bay. Phím cách: chơi lại.'},
'nhay-nhat-xu':{t:'Nhảy nhặt xu',d:'Mũi tên hoặc A D: đi. Phím cách: nhảy. Giẫm lên đầu quái để hạ.'},
'song-sot':{t:'Sống sót 60 giây',d:'WASD hoặc mũi tên: chạy. Súng tự bắn, nhặt ngọc xanh để lên cấp.'},
'ghep-ba':{t:'Ghép ba',d:'Bấm một viên rồi bấm viên kề bên để đổi chỗ.'},
'thu-thanh':{t:'Thủ thành',d:'Chọn loại tháp, bấm ô tròn để xây, rồi bấm Gọi đợt.'},
'lang-nho':{t:'Làng nhỏ',d:'WASD hoặc mũi tên: đi. E: nói chuyện, hái hoa.'},
'lan-bong':{t:'Lăn bóng 3D',d:'WASD hoặc mũi tên: lăn. Phím cách: nhảy lên bậc.'},
'ban-drone':{t:'Bắn drone 3D',d:'WASD: đi. Chuột hoặc mũi tên trái phải: xoay. Chuột trái hoặc phím cách: bắn. Esc: thả chuột.'},
'cam-giac-game':{t:'Cảm giác game',d:'Bấm vào bia. Thử tắt công tắc hiệu ứng để thấy khác biệt.'},
'choi-chung':{t:'Chơi chung',d:''}};
const TRUC=[
['Theo thể loại',['*Arcade','*Đi cảnh (platformer)','*Bắn súng, sinh tồn','*Giải đố','*Chiến thuật, thủ thành','*Nhập vai, kể chuyện','*Bắn súng góc nhìn thứ nhất','Đua xe','Đối kháng','Mô phỏng','Thẻ bài','Nhịp điệu']],
['Theo số chiều',['*2D','2.5D','*3D','VR, AR']],
['Theo kỹ năng',['*Lập trình','*Thiết kế game','*Đồ họa, hoạt ảnh','*Âm thanh','*Cảm giác game','*Xuất bản']],
['Theo công cụ',['*Godot','Unity (bộ 15 giới thiệu)','Unreal (bộ 15 giới thiệu)','GameMaker','Phaser','Roblox']],
['Theo cách chơi',['*Một người','*Chơi mạng','*Web','*Máy tính','*Điện thoại','Máy console']]];
const CHANG=[
{t:'Nền tảng',d:'Hiểu ngành game chia ra sao, cài công cụ, viết những dòng code đầu tiên.'},
{t:'2D theo thể loại',d:'Mỗi bộ một game hoàn chỉnh. Nên làm bộ 2 và 3 trước, còn lại chọn theo sở thích.'},
{t:'Bước sang 3D',d:'Thêm chiều sâu, ánh sáng, camera. Nên xong ít nhất hai game 2D.'},
{t:'Kỹ năng chung và ra mắt',d:'Học xen kẽ từ khi đã có game đầu tiên. Mỗi bộ áp dụng ngay vào game bạn đã làm.'}];
const BO=[
{id:'00',c:0,n:4,t:'Bản đồ học làm game',d:'Các cách chia, chọn engine, chọn lộ trình',m:'Trước khi cài gì, hãy biết ngành này gồm những mảng nào và mảng nào cần học trước. Đọc xong bạn chọn được đường đi của mình.',h:'1 giờ',tr:'Không cần gì',sp:'Lộ trình học của riêng bạn'},
{id:'01',c:0,n:6,g:'lam-quen',t:'Cài Godot và viết dòng code đầu tiên',d:'Cài đặt, giao diện, node, script, tín hiệu',m:'Cài đặt Godot 4.8, hiểu màn hình làm việc và ba ý tưởng mà mọi bộ sau đều dùng: node, script và tín hiệu.',h:'3 đến 4 giờ',tr:'Bộ 0',sp:'Robot đi được, đổi màu mỗi giây'},
{id:'02',c:1,n:5,g:'ne-thien-thach',t:'Arcade: Né thiên thạch',d:'Vòng lặp game, sinh vật thể, va chạm, điểm',m:'Game hoàn chỉnh đầu tiên: có bắt đầu, có thua, có điểm và chơi lại. Nhỏ nhưng đủ mọi bộ phận của một game thật.',h:'4 đến 6 giờ',tr:'Bộ 1',sp:'Game né đá tăng dần độ khó'},
{id:'03',c:1,n:6,g:'nhay-nhat-xu',t:'Đi cảnh: Nhảy nhặt xu',d:'Trọng lực, cú nhảy đã tay, camera, thiết kế màn',m:'Thể loại của Mario và Celeste. Cái khó không phải là nhảy được, mà là nhảy sướng tay.',h:'6 đến 8 giờ',tr:'Bộ 2',sp:'Một màn dài 60 ô có xu, quái, vực và cờ đích'},
{id:'04',c:1,n:6,g:'song-sot',t:'Bắn súng sinh tồn: Sống sót 60 giây',d:'Bầy quái, tự ngắm bắn, lên cấp, nâng cấp',m:'Kiểu Vampire Survivors: nhân vật tự bắn, bạn lo chạy và chọn nâng cấp. Học cách quản lý nhiều đối tượng và cân bằng sức mạnh.',h:'6 đến 8 giờ',tr:'Bộ 2',sp:'Game 60 giây với 5 loại nâng cấp'},
{id:'05',c:1,n:5,g:'ghep-ba',t:'Giải đố: Ghép ba',d:'Lưới, thuật toán tìm bộ, hiệu ứng chờ nhau',m:'Kiểu Candy Crush. Gần như không có vật lý, thay vào đó là dữ liệu trên lưới và thuật toán. Hợp với người thích logic.',h:'5 đến 7 giờ',tr:'Bộ 2',sp:'Bàn 8×8, 20 lượt, có combo dây chuyền'},
{id:'06',c:1,n:6,g:'thu-thanh',t:'Chiến thuật: Thủ thành',d:'Đường đi, tháp, đợt quái, kinh tế, dữ liệu rời code',m:'Kiểu Kingdom Rush. Trọng tâm là tách số liệu khỏi code để chỉnh độ khó mà không phải sửa chương trình.',h:'6 đến 8 giờ',tr:'Bộ 2, nên xong bộ 4',sp:'5 đợt quái, 2 loại tháp, vàng và mạng'},
{id:'07',c:1,n:7,g:'lang-nho',t:'Nhập vai: Làng nhỏ',d:'Hội thoại, nhiệm vụ, túi đồ, lưu game',m:'Nền của mọi game nhập vai và kể chuyện: nói chuyện có lựa chọn, nhiệm vụ có trạng thái, và chơi tiếp được vào hôm sau.',h:'7 đến 10 giờ',tr:'Bộ 2, nên xong bộ 3',sp:'Ngôi làng có nhiệm vụ trọn vẹn, lưu và tải được'},
{id:'08',c:2,n:5,g:'lan-bong',t:'3D nhập môn: Lăn bóng',d:'Trục tọa độ, mesh, ánh sáng, vật lý, camera',m:'Bước sang 3D bằng game đơn giản nhất: một quả bóng, vài bệ và ngọc. Mọi ý tưởng node, cảnh, tín hiệu giữ nguyên.',h:'5 đến 7 giờ',tr:'Bộ 2 và một bộ 2D khác',sp:'Đường bệ 3D có bóng đổ, 8 viên ngọc, tính giờ'},
{id:'09',c:2,n:5,g:'ban-drone',t:'Bắn súng 3D: Bắn drone',d:'Góc nhìn thứ nhất, tia bắn, kẻ địch bay',m:'Bộ khung của mọi game bắn súng góc nhìn thứ nhất. Từ đây đổi sang kinh dị hay khám phá 3D chỉ là thay nội dung.',h:'7 đến 10 giờ',tr:'Bộ 8',sp:'Đấu trường 3D, drone đuổi theo và nổ'},
{id:'10',c:3,n:5,t:'Đồ họa và hoạt ảnh',d:'Tìm ảnh miễn phí, sprite, tilemap, mô hình 3D',m:'Các game mẫu vẽ hình bằng code để bạn khỏi phải tìm ảnh. Bộ này thay chúng bằng hình thật, kể cả khi bạn không biết vẽ.',h:'5 đến 8 giờ',tr:'Bộ 3',sp:'Game đi cảnh có nhân vật hoạt hình và nền gạch'},
{id:'11',c:3,n:4,g:'cam-giac-game',t:'Cảm giác game và âm thanh',d:'Rung, mảnh vỡ, khựng hình, tiếng động, nhạc',m:'Cùng một luật chơi, bật tắt công tắc hiệu ứng là thành hai game khác hẳn. Đây là phần rẻ nhất làm game bạn hay lên.',h:'3 đến 5 giờ',tr:'Bộ 2',sp:'Sân bắn bia có công tắc so sánh trước và sau'},
{id:'12',c:3,n:5,t:'Thiết kế game',d:'Vòng lặp cốt lõi, độ khó, dạy người chơi, chơi thử',m:'Lập trình trả lời câu làm thế nào. Thiết kế trả lời câu vì sao người ta muốn chơi tiếp.',h:'4 đến 6 giờ',tr:'Đã làm xong một game',sp:'Bản thiết kế một trang và biên bản chơi thử'},
{id:'13',c:3,n:5,g:'choi-chung',t:'Chơi mạng nhiều người',d:'Chủ phòng, đồng bộ vị trí, quyền điều khiển',m:'Mảng khó nhất trong trang. Bắt đầu bằng hai cửa sổ trên cùng một máy, rồi hai máy cùng wifi.',h:'5 đến 8 giờ',tr:'Bộ 4 trở lên',sp:'Phòng chơi chung, thấy nhau di chuyển'},
{id:'14',c:3,n:5,t:'Xuất bản game',d:'Web, Windows, Android, iPhone, Steam',m:'Đưa game ra khỏi máy bạn. Làm bản web trước vì miễn phí và gửi một đường link là bạn bè chơi được.',h:'3 đến 5 giờ',tr:'Đã có một game chạy được',sp:'Đường link game công khai trên itch.io'},
{id:'15',c:3,n:5,t:'Chuyển sang Unity hoặc Unreal',d:'Khi nào nên đổi, cài đặt, từ điển đối chiếu',m:'Khi muốn đi làm ở studio hoặc cần đồ họa rất cao. Phần lớn điều bạn đã học vẫn dùng được, chỉ đổi tên gọi.',h:'4 đến 6 giờ',tr:'Xong ít nhất ba game',sp:'Né thiên thạch chạy được trong Unity'}];
