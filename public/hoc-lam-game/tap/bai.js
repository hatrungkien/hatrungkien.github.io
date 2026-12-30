// Bài của sân tập. ma: code ban đầu, giai: lời giải, kiem: phần chấm (thân hàm GDScript, n là node của người học, k là đồ nghề trong Kiem).
// Không đổi id: tiến độ và code đang viết dở lưu theo id. Chạy tools/thu-tap.sh sau mỗi lần sửa.
const TAP=[
{id:'01',nh:'Ngôn ngữ',t:'In ra màn hình',de:`<p><code>print()</code> in chữ hoặc số ra khung kết quả. Chữ đặt trong ngoặc kép, số thì không.</p><p><b>Việc của bạn:</b> tạo biến <code>vang</code> bằng 50, cộng thêm 25, rồi in ra. Kết quả phải là 75.</p>`,
ma:`extends Node2D

func _ready() -> void:
	var vang := 0
	# cộng thêm 25 rồi in ra
	print(vang)
`,giai:`extends Node2D

func _ready() -> void:
	var vang := 50
	vang += 25
	print(vang)
`,goi:'<code>vang += 25</code> là cách viết ngắn của <code>vang = vang + 25</code>.',
kiem:`k.dat("75" in k.in_ra(), "In ra số 75", "Khung kết quả chưa có số 75.")`},

{id:'02',nh:'Ngôn ngữ',t:'Hàm nhận vào, trả ra',de:`<p>Hàm giống một cái máy: đưa nguyên liệu vào, <code>return</code> trả sản phẩm ra.</p><p><b>Việc của bạn:</b> viết hàm <code>sat_thuong(cong, thu)</code> trả về <code>cong - thu</code>, nhưng không bao giờ nhỏ hơn 1. Đánh trúng thì ít nhất cũng mất 1 máu.</p>`,
ma:`extends Node2D

func sat_thuong(cong: int, thu: int) -> int:
	return 0

func _ready() -> void:
	print(sat_thuong(10, 4))
	print(sat_thuong(3, 9))
`,giai:`extends Node2D

func sat_thuong(cong: int, thu: int) -> int:
	return maxi(cong - thu, 1)

func _ready() -> void:
	print(sat_thuong(10, 4))
	print(sat_thuong(3, 9))
`,goi:'<code>maxi(a, b)</code> trả về số nguyên lớn hơn trong hai số.',
kiem:`if k.co_ham(n, "sat_thuong"):
	k.thu(n, "sat_thuong", [10, 4], 6)
	k.thu(n, "sat_thuong", [3, 9], 1)
	k.thu(n, "sat_thuong", [5, 5], 1)`},

{id:'03',nh:'Ngôn ngữ',t:'Rẽ nhánh: xếp hạng',de:`<p><code>if</code>, <code>elif</code>, <code>else</code> được xét từ trên xuống, gặp điều kiện đúng đầu tiên thì dừng. Vì vậy thứ tự rất quan trọng.</p><p><b>Việc của bạn:</b> hàm <code>hang(diem)</code> trả về <code>"Vàng"</code> khi từ 100 trở lên, <code>"Bạc"</code> khi từ 50, còn lại là <code>"Đồng"</code>.</p>`,
ma:`extends Node2D

func hang(diem: int) -> String:
	if diem >= 50:
		return "Bạc"
	elif diem >= 100:
		return "Vàng"
	else:
		return "Đồng"

func _ready() -> void:
	print(hang(120))
`,giai:`extends Node2D

func hang(diem: int) -> String:
	if diem >= 100:
		return "Vàng"
	elif diem >= 50:
		return "Bạc"
	else:
		return "Đồng"

func _ready() -> void:
	print(hang(120))
`,goi:'120 cũng lớn hơn 50, nên nhánh đầu bắt mất nó.',
kiem:`if k.co_ham(n, "hang"):
	k.thu(n, "hang", [120], "Vàng")
	k.thu(n, "hang", [100], "Vàng")
	k.thu(n, "hang", [99], "Bạc")
	k.thu(n, "hang", [50], "Bạc")
	k.thu(n, "hang", [0], "Đồng")`},

{id:'04',nh:'Ngôn ngữ',t:'Vòng lặp trên mảng',de:`<p><code>for x in mang:</code> lần lượt lấy từng phần tử. Đây là cách duyệt mọi quái, mọi viên đạn trong game.</p><p><b>Việc của bạn:</b> hàm <code>manh_nhat(mau)</code> nhận mảng máu của các con quái, trả về số lớn nhất. Mảng rỗng thì trả về 0.</p>`,
ma:`extends Node2D

func manh_nhat(mau: Array) -> int:
	var lon := 0
	for m in mau:
		pass    # thay dòng này
	return lon

func _ready() -> void:
	print(manh_nhat([3, 12, 7]))
`,giai:`extends Node2D

func manh_nhat(mau: Array) -> int:
	var lon := 0
	for m in mau:
		if m > lon:
			lon = m
	return lon

func _ready() -> void:
	print(manh_nhat([3, 12, 7]))
`,goi:'Nếu <code>m</code> lớn hơn số lớn nhất từng thấy thì ghi lại <code>m</code>.',
kiem:`if k.co_ham(n, "manh_nhat"):
	k.thu(n, "manh_nhat", [[3, 12, 7]], 12)
	k.thu(n, "manh_nhat", [[40, 1]], 40)
	k.thu(n, "manh_nhat", [[]], 0)`},

{id:'05',nh:'Ngôn ngữ',t:'Từ điển: túi đồ',de:`<p>Từ điển lưu cặp <b>khóa, giá trị</b>. Túi đồ, bảng giá, số liệu quái đều hợp với nó.</p><p><b>Việc của bạn:</b> hàm <code>nhat(tui, mon)</code> thêm một món vào túi. Có rồi thì tăng số lượng, chưa có thì ghi là 1. Trả lại chính cái túi.</p>`,
ma:`extends Node2D

func nhat(tui: Dictionary, mon: String) -> Dictionary:
	tui[mon] = 1
	return tui

func _ready() -> void:
	var tui := {}
	nhat(tui, "táo")
	nhat(tui, "táo")
	nhat(tui, "kiếm")
	print(tui)
`,giai:`extends Node2D

func nhat(tui: Dictionary, mon: String) -> Dictionary:
	tui[mon] = tui.get(mon, 0) + 1
	return tui

func _ready() -> void:
	var tui := {}
	nhat(tui, "táo")
	nhat(tui, "táo")
	nhat(tui, "kiếm")
	print(tui)
`,goi:'<code>tui.get(mon, 0)</code> trả về số đang có, hoặc 0 nếu chưa có.',
kiem:`if k.co_ham(n, "nhat"):
	k.thu(n, "nhat", [{}, "táo"], {"táo": 1})
	k.thu(n, "nhat", [{"táo": 2}, "táo"], {"táo": 3})
	k.thu(n, "nhat", [{"táo": 2}, "kiếm"], {"táo": 2, "kiếm": 1})`},

{id:'06',nh:'Ngôn ngữ',t:'Vòng while và lỗi treo máy',de:`<p><code>while</code> lặp chừng nào điều kiện còn đúng. Quên thay đổi biến trong điều kiện thì vòng lặp chạy mãi và game đứng hình. Trang này có chốt an toàn nên cứ thử sai thoải mái.</p><p><b>Việc của bạn:</b> mỗi lượt đánh trừ 7 máu. Hàm <code>so_luot(mau)</code> trả về số lượt cần để hạ con quái.</p>`,
ma:`extends Node2D

func so_luot(mau: int) -> int:
	var luot := 0
	while mau > 0:
		luot += 1
	return luot

func _ready() -> void:
	print(so_luot(20))
`,giai:`extends Node2D

func so_luot(mau: int) -> int:
	var luot := 0
	while mau > 0:
		mau -= 7
		luot += 1
	return luot

func _ready() -> void:
	print(so_luot(20))
`,goi:'Trong vòng lặp, máu chưa hề giảm.',
kiem:`if k.co_ham(n, "so_luot"):
	k.thu(n, "so_luot", [20], 3)
	k.thu(n, "so_luot", [7], 1)
	k.thu(n, "so_luot", [0], 0)`},

{id:'07',nh:'Vẽ và chuyển động',t:'Vẽ bằng tọa độ',de:`<p>Gốc (0, 0) ở góc <b>trên bên trái</b>, trục Y hướng <b>xuống</b>. Lưới trên màn hình cách nhau 100 pixel.</p><p><b>Việc của bạn:</b> vẽ một hình tròn đỏ tâm (320, 200), bán kính 60. Biến <code>tam</code> và <code>ban_kinh</code> phải đúng hai giá trị đó.</p>`,
ma:`extends Node2D

var tam := Vector2(100, 100)
var ban_kinh := 20.0

func _draw() -> void:
	draw_circle(tam, ban_kinh, Color.RED)
	draw_rect(Rect2(0, 340, 640, 60), Color("3fae49"))    # góc trái trên, rồi rộng và cao
`,giai:`extends Node2D

var tam := Vector2(320, 200)
var ban_kinh := 60.0

func _draw() -> void:
	draw_circle(tam, ban_kinh, Color.RED)
	draw_rect(Rect2(0, 340, 640, 60), Color("3fae49"))    # góc trái trên, rồi rộng và cao
`,goi:'Khung hình rộng 640, cao 400, nên (320, 200) là chính giữa.',
kiem:`k.dat(n.get("tam") == Vector2(320, 200), "Tâm ở (320, 200)", "Đang ở %s." % n.get("tam"))
k.dat(n.get("ban_kinh") == 60, "Bán kính 60", "Đang là %s." % n.get("ban_kinh"))`},

{id:'08',nh:'Vẽ và chuyển động',t:'Chuyển động đều với delta',de:`<p><code>_process(delta)</code> chạy mỗi khung hình. <code>delta</code> là số giây từ khung trước, thường khoảng 0,016.</p><p><b>Việc của bạn:</b> cho hộp chạy sang phải đúng <b>200 pixel mỗi giây</b>, bất kể máy nhanh hay chậm.</p>`,
ma:`extends Node2D

func _ready() -> void:
	position = Vector2(50, 200)

func _process(delta: float) -> void:
	position.x += 2    # máy 60 Hz và 144 Hz cho hai tốc độ khác nhau

func _draw() -> void:
	draw_rect(Rect2(-20, -20, 40, 40), Color("e4002b"))
`,giai:`extends Node2D

func _ready() -> void:
	position = Vector2(50, 200)

func _process(delta: float) -> void:
	position.x += 200 * delta

func _draw() -> void:
	draw_rect(Rect2(-20, -20, 40, 40), Color("e4002b"))
`,goi:'Quãng đường = tốc độ × thời gian. Thời gian ở đây là <code>delta</code>.',
kiem:`var a: float = n.position.x
n._process(0.5)
k.dat(absf(n.position.x - a - 100) < 1, "Gọi _process(0.5) thì đi 100 pixel", "Đi %.0f pixel. Bạn đã nhân với delta chưa?" % (n.position.x - a))
a = n.position.x
n._process(0.01)
k.dat(absf(n.position.x - a - 2) < 0.1, "Gọi _process(0.01) thì đi 2 pixel", "Đi %.1f pixel." % (n.position.x - a))`},

{id:'09',nh:'Vẽ và chuyển động',t:'Đi bằng bàn phím',phim:1,de:`<p><code>Input.get_vector</code> gộp bốn phím mũi tên thành một hướng, và giới hạn độ dài bằng 1 để đi chéo không nhanh hơn.</p><p><b>Việc của bạn:</b> cho hộp đi theo phím mũi tên, tốc độ 300.</p>`,
ma:`extends Node2D

const TOC_DO := 300.0

func _ready() -> void:
	position = Vector2(320, 200)

func _process(delta: float) -> void:
	var huong := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	# dùng huong, TOC_DO và delta để đổi position

func _draw() -> void:
	draw_rect(Rect2(-20, -20, 40, 40), Color("0b57c9"))
`,giai:`extends Node2D

const TOC_DO := 300.0

func _ready() -> void:
	position = Vector2(320, 200)

func _process(delta: float) -> void:
	var huong := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	position += huong * TOC_DO * delta

func _draw() -> void:
	draw_rect(Rect2(-20, -20, 40, 40), Color("0b57c9"))
`,goi:'<code>position</code> và <code>huong</code> đều là Vector2 nên cộng thẳng được, không cần tách x và y.',
kiem:`var a: Vector2 = n.position
await k.cho(0.2)
k.dat(n.position.distance_to(a) < 1, "Không bấm phím thì đứng yên", "Hộp tự chạy.")
k.giu("ui_right")
n._process(0.1)
k.dat(absf(n.position.x - a.x - 30) < 1, "Giữ phím phải 0,1 giây thì đi 30 pixel", "Đi %.0f pixel." % (n.position.x - a.x))
k.giu("ui_up")
a = n.position
n._process(0.1)
k.dat(n.position.y < a.y, "Phím lên làm hộp đi lên", "Y phải giảm khi đi lên.")
k.dat(absf(n.position.distance_to(a) - 30) < 1, "Đi chéo vẫn 30 pixel, không nhanh hơn", "Đi %.0f pixel." % n.position.distance_to(a))
k.tha()`},

{id:'10',nh:'Vẽ và chuyển động',t:'Không ra khỏi màn hình',phim:1,de:`<p><code>clamp</code> kẹp một giá trị giữa hai đầu mút. Vector2 cũng có <code>clamp</code>.</p><p><b>Việc của bạn:</b> giữ hộp luôn nằm trọn trong màn hình 640 × 400. Hộp rộng 40 nên tâm chỉ được ở từ (20, 20) đến (620, 380).</p>`,
ma:`extends Node2D

func _ready() -> void:
	position = Vector2(560, 200)

func _process(delta: float) -> void:
	position += Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * 400 * delta

func _draw() -> void:
	draw_rect(Rect2(-20, -20, 40, 40), Color("0b57c9"))
`,giai:`extends Node2D

func _ready() -> void:
	position = Vector2(560, 200)

func _process(delta: float) -> void:
	position += Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * 400 * delta
	position = position.clamp(Vector2(20, 20), Vector2(620, 380))

func _draw() -> void:
	draw_rect(Rect2(-20, -20, 40, 40), Color("0b57c9"))
`,goi:'Kẹp <b>sau</b> khi di chuyển: <code>position = position.clamp(goc_nho, goc_lon)</code>.',
kiem:`k.giu("ui_right")
k.giu("ui_down")
n._process(3.0)
k.dat(n.position.is_equal_approx(Vector2(620, 380)), "Dừng ở góc dưới phải (620, 380)", "Đang ở %s." % n.position.round())
k.tha()
k.giu("ui_left")
k.giu("ui_up")
n._process(5.0)
k.dat(n.position.is_equal_approx(Vector2(20, 20)), "Dừng ở góc trên trái (20, 20)", "Đang ở %s." % n.position.round())`},

{id:'11',nh:'Vẽ và chuyển động',t:'Bóng nảy',de:`<p>Vật thể có <b>vận tốc</b>: một Vector2 cho biết mỗi giây đi bao xa theo từng trục. Nảy lại chính là đổi dấu một thành phần của vận tốc.</p><p><b>Việc của bạn:</b> bóng chạm mép trên hoặc mép dưới thì nảy lại, giống như cách nó đã nảy ở hai bên.</p>`,
ma:`extends Node2D

var van_toc := Vector2(260, 190)

func _ready() -> void:
	position = Vector2(100, 100)

func _process(delta: float) -> void:
	position += van_toc * delta
	if position.x < 15:
		van_toc.x = absf(van_toc.x)
	if position.x > 625:
		van_toc.x = -absf(van_toc.x)

func _draw() -> void:
	draw_circle(Vector2.ZERO, 15, Color("e08600"))
`,giai:`extends Node2D

var van_toc := Vector2(260, 190)

func _ready() -> void:
	position = Vector2(100, 100)

func _process(delta: float) -> void:
	position += van_toc * delta
	if position.x < 15:
		van_toc.x = absf(van_toc.x)
	if position.x > 625:
		van_toc.x = -absf(van_toc.x)
	if position.y < 15:
		van_toc.y = absf(van_toc.y)
	if position.y > 385:
		van_toc.y = -absf(van_toc.y)

func _draw() -> void:
	draw_circle(Vector2.ZERO, 15, Color("e08600"))
`,goi:'Màn hình cao 400, bóng bán kính 15. Vì sao dùng <code>absf</code> chứ không chỉ đổi dấu? Đổi dấu hai khung liền nhau làm bóng kẹt trong tường.',
kiem:`var ngoai := false
for i in 1500:
	n._process(0.016)
	if n.position.x < 0 or n.position.x > 640 or n.position.y < 0 or n.position.y > 400:
		ngoai = true
k.dat(not ngoai, "Bóng không lọt ra ngoài trong 24 giây", "Bóng đã bay ra khỏi màn hình.")
k.dat(n.van_toc.abs().is_equal_approx(Vector2(260, 190)), "Tốc độ giữ nguyên sau khi nảy", "Vận tốc nay là %s." % n.van_toc)`},

{id:'12',nh:'Vẽ và chuyển động',t:'Trọng lực và cú nhảy',phim:1,de:`<p>Trọng lực là thứ <b>cộng vào vận tốc</b> mỗi khung hình, không phải cộng vào vị trí. Nhờ thế vật rơi ngày càng nhanh. Nhảy là đặt vận tốc hướng lên, tức số âm.</p><p><b>Việc của bạn:</b> thêm trọng lực, và chỉ cho nhảy khi đang đứng trên đất.</p>`,
ma:`extends Node2D

const TRONG_LUC := 1500.0
const NHAY := -600.0
const DAT := 340.0
var vy := 0.0

func _ready() -> void:
	position = Vector2(320, DAT)

func _process(delta: float) -> void:
	# 1. cộng trọng lực vào vy
	# 2. bấm ui_accept (phím cách) khi đang ở đất thì vy = NHAY
	position.y += vy * delta
	if position.y >= DAT:
		position.y = DAT
		vy = 0.0

func _draw() -> void:
	draw_rect(Rect2(-20, -40, 40, 40), Color("e4002b"))
`,giai:`extends Node2D

const TRONG_LUC := 1500.0
const NHAY := -600.0
const DAT := 340.0
var vy := 0.0

func _ready() -> void:
	position = Vector2(320, DAT)

func _process(delta: float) -> void:
	vy += TRONG_LUC * delta
	if Input.is_action_pressed("ui_accept") and position.y >= DAT:
		vy = NHAY
	position.y += vy * delta
	if position.y >= DAT:
		position.y = DAT
		vy = 0.0

func _draw() -> void:
	draw_rect(Rect2(-20, -40, 40, 40), Color("e4002b"))
`,goi:'<code>vy += TRONG_LUC * delta</code>, rồi <code>if Input.is_action_pressed("ui_accept") and position.y >= DAT:</code>',
kiem:`n.set_process(false)
k.giu("ui_accept")
n._process(0.016)
k.tha()
var cao: float = n.position.y
var ve_dat := -1
for i in 120:
	n._process(0.016)
	cao = minf(cao, n.position.y)
	if n.position.y >= 340 and ve_dat < 0:
		ve_dat = i
k.dat(cao < 260, "Bấm phím cách thì nhảy lên", "Cao nhất chỉ tới y = %.0f." % cao)
k.dat(ve_dat > 0, "Rơi trở lại mặt đất", "Vẫn đang bay. Đã cộng trọng lực vào vy chưa?")
n.position.y = 200
n.vy = 0.0
k.giu("ui_accept")
n._process(0.016)
k.dat(n.position.y > 199, "Đang ở trên không thì không nhảy tiếp được", "Bấm giữa trời mà vẫn bay lên.")`},

{id:'13',nh:'Ghép thành game',t:'Đuổi theo người chơi',de:`<p><code>a.direction_to(b)</code> cho hướng từ a tới b, độ dài luôn bằng 1. Nhân với tốc độ là có một con quái biết đuổi.</p><p><b>Việc của bạn:</b> quái (đỏ) đuổi theo mục tiêu (xanh) với tốc độ 120, và dừng lại khi cách dưới 40 pixel.</p>`,
ma:`extends Node2D

var muc_tieu := Vector2(320, 200)
var quai := Vector2(40, 40)
var gio := 0.0

func _process(delta: float) -> void:
	gio += delta
	muc_tieu = Vector2(320 + cos(gio) * 200, 200 + sin(gio) * 120)
	duoi(delta)
	queue_redraw()

func duoi(delta: float) -> void:
	pass    # đổi biến quai ở đây

func _draw() -> void:
	draw_circle(muc_tieu, 14, Color("0b57c9"))
	draw_circle(quai, 18, Color("e4002b"))
`,giai:`extends Node2D

var muc_tieu := Vector2(320, 200)
var quai := Vector2(40, 40)
var gio := 0.0

func _process(delta: float) -> void:
	gio += delta
	muc_tieu = Vector2(320 + cos(gio) * 200, 200 + sin(gio) * 120)
	duoi(delta)
	queue_redraw()

func duoi(delta: float) -> void:
	if quai.distance_to(muc_tieu) > 40:
		quai += quai.direction_to(muc_tieu) * 120 * delta

func _draw() -> void:
	draw_circle(muc_tieu, 14, Color("0b57c9"))
	draw_circle(quai, 18, Color("e4002b"))
`,goi:'Hai hàm cần dùng: <code>quai.distance_to(muc_tieu)</code> và <code>quai.direction_to(muc_tieu)</code>.',
kiem:`if k.co_ham(n, "duoi"):
	n.set_process(false)
	n.quai = Vector2(0, 0)
	n.muc_tieu = Vector2(300, 400)
	n.duoi(0.5)
	k.dat(n.quai.distance_to(Vector2(36, 48)) < 1, "Nửa giây đi 60 pixel về phía mục tiêu", "Quái đang ở %s, đúng ra là (36, 48)." % n.quai)
	n.quai = Vector2(290, 390)
	n.duoi(0.1)
	k.dat(n.quai.distance_to(Vector2(290, 390)) < 0.1, "Đã sát mục tiêu thì dừng", "Quái vẫn lấn tới.")`},

{id:'14',nh:'Ghép thành game',t:'Tín hiệu: báo khi hết máu',de:`<p>Tín hiệu là cách một vật báo tin mà không cần biết ai nghe. Khai báo bằng <code>signal</code>, phát bằng <code>.emit()</code>.</p><p><b>Việc của bạn:</b> hàm <code>trung_don(n)</code> trừ máu. Khi máu về 0 thì phát tín hiệu <code>da_chet</code> <b>đúng một lần</b>, kể cả khi bị đánh tiếp.</p>`,
ma:`extends Node2D

signal da_chet

var mau := 10

func trung_don(sat_thuong: int) -> void:
	mau -= sat_thuong

func _ready() -> void:
	da_chet.connect(func(): print("Quái đã gục"))
	trung_don(6)
	trung_don(6)
	trung_don(6)
`,giai:`extends Node2D

signal da_chet

var mau := 10

func trung_don(sat_thuong: int) -> void:
	if mau <= 0:
		return
	mau -= sat_thuong
	if mau <= 0:
		da_chet.emit()

func _ready() -> void:
	da_chet.connect(func(): print("Quái đã gục"))
	trung_don(6)
	trung_don(6)
	trung_don(6)
`,goi:'Đã hết máu từ trước thì <code>return</code> ngay ở đầu hàm.',
kiem:`if k.co_ham(n, "trung_don") and k.dat(n.has_signal("da_chet"), "Có tín hiệu da_chet"):
	var dem := [0]
	n.connect("da_chet", func() -> void: dem[0] += 1)
	n.mau = 10
	n.trung_don(4)
	k.dat(dem[0] == 0, "Còn máu thì chưa báo", "Báo quá sớm.")
	n.trung_don(6)
	k.dat(dem[0] == 1, "Máu về đúng 0 thì báo", "Chưa phát tín hiệu.")
	n.trung_don(5)
	k.dat(dem[0] == 1, "Đánh thêm cũng không báo lại", "Đã báo %d lần. Một con quái chết hai lần là cộng điểm hai lần." % dem[0])`},

{id:'15',nh:'Ghép thành game',t:'Sinh vật thể theo nhịp',de:`<p>Đếm ngược thời gian rồi tạo node mới là cách sinh quái, đạn, sao rơi trong mọi game.</p><p><b>Việc của bạn:</b> cứ <b>0,5 giây</b> thêm một ngôi sao, và xóa sao đã rơi quá y = 420 bằng <code>queue_free()</code>. Lớp <code>Sao</code> đã viết sẵn phần rơi.</p>`,
ma:`extends Node2D

class Sao extends Node2D:
	func _process(delta: float) -> void:
		position.y += 300 * delta
		# rơi quá 420 thì tự xóa
	func _draw() -> void:
		draw_circle(Vector2.ZERO, 8, Color("e08600"))

var cho := 0.0

func _process(delta: float) -> void:
	cho -= delta
	# hết giờ chờ thì gọi tha_sao() và đặt lại cho

func tha_sao() -> void:
	var s := Sao.new()
	s.position = Vector2(randf_range(20, 620), -10)
	add_child(s)
`,giai:`extends Node2D

class Sao extends Node2D:
	func _process(delta: float) -> void:
		position.y += 300 * delta
		if position.y > 420:
			queue_free()
	func _draw() -> void:
		draw_circle(Vector2.ZERO, 8, Color("e08600"))

var cho := 0.0

func _process(delta: float) -> void:
	cho -= delta
	if cho <= 0:
		tha_sao()
		cho += 0.5

func tha_sao() -> void:
	var s := Sao.new()
	s.position = Vector2(randf_range(20, 620), -10)
	add_child(s)
`,goi:'<code>if cho <= 0:</code> thì thả sao rồi <code>cho += 0.5</code>. Dùng += thay vì = để không bị trôi nhịp.',
kiem:`await k.cho(2.2)
var c: int = n.get_child_count()
k.dat(c >= 2 and c <= 5, "Sau 2 giây có vài ngôi sao đang rơi", "Đang có %d ngôi sao." % c)
await k.cho(1.8)
c = n.get_child_count()
k.dat(c >= 2 and c <= 4, "Sao rơi hết màn hình thì bị xóa", "Vẫn còn %d ngôi sao. Quên dọn thì game chậm dần." % c)`},

{id:'16',nh:'Ghép thành game',t:'Va chạm bằng khoảng cách',phim:1,de:`<p>Với hình tròn, hai vật chạm nhau khi khoảng cách giữa hai tâm nhỏ hơn tổng hai bán kính. Không cần node vật lý nào.</p><p><b>Việc của bạn:</b> người chơi (bán kính 16) chạm đồng xu (bán kính 10) thì cộng 1 điểm và xóa đồng xu khỏi mảng <code>xu</code>.</p>`,
ma:`extends Node2D

var nguoi := Vector2(320, 200)
var xu: Array[Vector2] = [Vector2(400, 200), Vector2(480, 200), Vector2(100, 80), Vector2(200, 320)]
var diem := 0

func _process(delta: float) -> void:
	nguoi += Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * 300 * delta
	nhat_xu()
	queue_redraw()

func nhat_xu() -> void:
	pass

func _draw() -> void:
	for x in xu:
		draw_circle(x, 10, Color("e08600"))
	draw_circle(nguoi, 16, Color("0b57c9"))
	draw_string(ThemeDB.fallback_font, Vector2(20, 40), "Điểm %d" % diem, HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color.BLACK)
`,giai:`extends Node2D

var nguoi := Vector2(320, 200)
var xu: Array[Vector2] = [Vector2(400, 200), Vector2(480, 200), Vector2(100, 80), Vector2(200, 320)]
var diem := 0

func _process(delta: float) -> void:
	nguoi += Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * 300 * delta
	nhat_xu()
	queue_redraw()

func nhat_xu() -> void:
	for i in range(xu.size() - 1, -1, -1):
		if nguoi.distance_to(xu[i]) < 26:
			xu.remove_at(i)
			diem += 1

func _draw() -> void:
	for x in xu:
		draw_circle(x, 10, Color("e08600"))
	draw_circle(nguoi, 16, Color("0b57c9"))
	draw_string(ThemeDB.fallback_font, Vector2(20, 40), "Điểm %d" % diem, HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color.BLACK)
`,goi:'Vừa duyệt vừa xóa thì phải duyệt <b>từ cuối về đầu</b>: <code>for i in range(xu.size() - 1, -1, -1):</code>. Duyệt xuôi sẽ bỏ sót phần tử đứng sau phần tử vừa xóa.',
kiem:`n.set_process(false)
var a: Array[Vector2] = [Vector2(100, 100), Vector2(110, 100), Vector2(300, 300), Vector2(127, 100)]
n.xu = a
n.diem = 0
n.nguoi = Vector2(100, 100)
n.nhat_xu()
k.dat(n.diem == 2, "Đứng chạm hai đồng xu thì được 2 điểm", "Được %d điểm. Có bỏ sót đồng đứng cạnh nhau không?" % n.diem)
k.dat(n.xu.size() == 2, "Còn lại 2 đồng ở xa", "Còn %d đồng." % n.xu.size())`},

{id:'17',nh:'Ghép thành game',t:'Trạng thái của quái',de:`<p>Quái biết <b>tuần tra</b>, <b>đuổi</b>, <b>bỏ chạy</b>. Mỗi lúc chỉ một trạng thái, đổi theo luật rõ ràng: đó là máy trạng thái, bộ não của phần lớn quái trong game.</p><p><b>Việc của bạn:</b> viết <code>nghi(kc, mau)</code> trả về trạng thái mới. Máu dưới 30 thì <code>CHAY</code>. Nếu không, gần hơn 150 thì <code>DUOI</code>. Đang đuổi thì chỉ bỏ cuộc khi xa hơn 250. Còn lại là <code>TUAN</code>.</p>`,
ma:`extends Node2D

enum { TUAN, DUOI, CHAY }
var trang_thai := TUAN

func nghi(kc: float, mau: int) -> int:
	if kc < 150:
		return DUOI
	return TUAN

func _ready() -> void:
	for kc in [300, 140, 200, 260]:
		trang_thai = nghi(kc, 100)
		print("cách ", kc, " -> ", ["tuần tra", "đuổi", "bỏ chạy"][trang_thai])
`,giai:`extends Node2D

enum { TUAN, DUOI, CHAY }
var trang_thai := TUAN

func nghi(kc: float, mau: int) -> int:
	if mau < 30:
		return CHAY
	if kc < 150:
		return DUOI
	if trang_thai == DUOI and kc <= 250:
		return DUOI
	return TUAN

func _ready() -> void:
	for kc in [300, 140, 200, 260]:
		trang_thai = nghi(kc, 100)
		print("cách ", kc, " -> ", ["tuần tra", "đuổi", "bỏ chạy"][trang_thai])
`,goi:'Hai ngưỡng 150 và 250 khác nhau là cố ý. Dùng chung một ngưỡng thì quái đứng ngay ranh giới sẽ đổi ý liên tục.',
kiem:`if k.co_ham(n, "nghi"):
	n.trang_thai = 0
	k.dat(n.nghi(200.0, 100) == 0, "Đang tuần tra, cách 200: chưa đuổi", "Ngưỡng bắt đầu đuổi là 150.")
	k.dat(n.nghi(100.0, 100) == 1, "Cách 100: đuổi")
	n.trang_thai = 1
	k.dat(n.nghi(200.0, 100) == 1, "Đang đuổi, cách 200: vẫn đuổi", "Đang đuổi thì tới 250 mới bỏ cuộc.")
	k.dat(n.nghi(300.0, 100) == 0, "Đang đuổi, cách 300: bỏ cuộc")
	k.dat(n.nghi(100.0, 20) == 2, "Máu 20: bỏ chạy dù đang ở gần", "Xét máu trước khi xét khoảng cách.")`},

{id:'18',nh:'Ghép thành game',t:'Game hoàn chỉnh: hứng sao',phim:1,de:`<p>Ghép mọi thứ đã học: di chuyển, sinh vật thể, va chạm, điểm, thua. Khung đã có sẵn, chỉ thiếu luật.</p><p><b>Việc của bạn:</b> trong <code>xet(s)</code>: sao chạm giỏ (cách tâm giỏ dưới 40) thì cộng <code>diem</code>, sao rơi quá y = 400 thì trừ <code>mang</code>. Trả về <code>true</code> ở cả hai trường hợp để sao bị xóa. Hết mạng thì <code>thua = true</code>.</p>`,
ma:`extends Node2D

var gio := Vector2(320, 360)
var sao: Array[Vector2] = []
var cho := 0.0
var diem := 0
var mang := 3
var thua := false

func xet(s: Vector2) -> bool:
	return false

func _process(delta: float) -> void:
	if thua:
		if Input.is_action_just_pressed("ui_accept"):
			sao.clear()
			diem = 0
			mang = 3
			thua = false
		return
	gio.x = clampf(gio.x + Input.get_axis("ui_left", "ui_right") * 420 * delta, 40, 600)
	cho -= delta
	if cho <= 0:
		cho = maxf(0.35, 0.9 - diem * 0.02)
		sao.append(Vector2(randf_range(30, 610), -10))
	for i in range(sao.size() - 1, -1, -1):
		sao[i].y += (160 + diem * 6) * delta
		if xet(sao[i]):
			sao.remove_at(i)
	queue_redraw()

func _draw() -> void:
	for s in sao:
		draw_circle(s, 9, Color("e08600"))
	draw_rect(Rect2(gio - Vector2(36, 12), Vector2(72, 24)), Color("0b57c9"))
	var chu := "Điểm %d   Mạng %d" % [diem, mang] if not thua else "Thua! Điểm %d. Phím cách: chơi lại" % diem
	draw_string(ThemeDB.fallback_font, Vector2(20, 40), chu, HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color.BLACK)
`,giai:`extends Node2D

var gio := Vector2(320, 360)
var sao: Array[Vector2] = []
var cho := 0.0
var diem := 0
var mang := 3
var thua := false

func xet(s: Vector2) -> bool:
	if s.distance_to(gio) < 40:
		diem += 1
		return true
	if s.y > 400:
		mang -= 1
		if mang <= 0:
			thua = true
		return true
	return false

func _process(delta: float) -> void:
	if thua:
		if Input.is_action_just_pressed("ui_accept"):
			sao.clear()
			diem = 0
			mang = 3
			thua = false
		return
	gio.x = clampf(gio.x + Input.get_axis("ui_left", "ui_right") * 420 * delta, 40, 600)
	cho -= delta
	if cho <= 0:
		cho = maxf(0.35, 0.9 - diem * 0.02)
		sao.append(Vector2(randf_range(30, 610), -10))
	for i in range(sao.size() - 1, -1, -1):
		sao[i].y += (160 + diem * 6) * delta
		if xet(sao[i]):
			sao.remove_at(i)
	queue_redraw()

func _draw() -> void:
	for s in sao:
		draw_circle(s, 9, Color("e08600"))
	draw_rect(Rect2(gio - Vector2(36, 12), Vector2(72, 24)), Color("0b57c9"))
	var chu := "Điểm %d   Mạng %d" % [diem, mang] if not thua else "Thua! Điểm %d. Phím cách: chơi lại" % diem
	draw_string(ThemeDB.fallback_font, Vector2(20, 40), chu, HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color.BLACK)
`,goi:'Hai câu <code>if</code>, mỗi câu kết thúc bằng <code>return true</code>, và <code>return false</code> ở cuối.',
kiem:`if k.co_ham(n, "xet"):
	n.set_process(false)
	n.gio = Vector2(320, 360)
	k.dat(n.xet(Vector2(100, 100)) == false and n.diem == 0, "Sao còn trên cao: chưa có gì xảy ra", "xet phải trả về false.")
	k.dat(n.xet(Vector2(330, 350)) == true and n.diem == 1, "Sao chạm giỏ: được 1 điểm và bị xóa", "Điểm đang là %d." % n.diem)
	k.dat(n.xet(Vector2(50, 410)) == true and n.mang == 2, "Sao rơi mất: trừ 1 mạng và bị xóa", "Mạng đang là %d." % n.mang)
	n.xet(Vector2(50, 410))
	k.dat(n.thua == false, "Còn 1 mạng thì chưa thua")
	n.xet(Vector2(50, 410))
	k.dat(n.thua == true, "Hết mạng thì thua", "Biến thua vẫn là false.")`},

{id:'tu-do',nh:'Tự do',t:'Sân tự do',phim:1,de:`<p>Không chấm điểm. Viết gì cũng được, chạy bằng Godot thật. Màn hình rộng 640, cao 400. Đoạn có sẵn là một chùm hạt nổ theo chuột.</p>`,
ma:`extends Node2D

var hat: Array = []

func _process(delta: float) -> void:
	for i in 3:
		hat.append({
			"p": get_global_mouse_position(),
			"v": Vector2.from_angle(randf() * TAU) * randf_range(40, 200),
			"doi": 1.0,
		})
	for h in hat:
		h.v.y += 300 * delta
		h.p += h.v * delta
		h.doi -= delta
	hat = hat.filter(func(h): return h.doi > 0)
	queue_redraw()

func _draw() -> void:
	for h in hat:
		draw_circle(h.p, 8 * h.doi, Color.from_hsv(h.doi, 0.8, 0.9))
`}];
if(typeof module==='object')module.exports=TAP;
