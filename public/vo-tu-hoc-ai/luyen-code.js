// Bài tập tự chấm. id giữ nguyên khi sửa. de: đề, mau: mã cho sẵn, kt: [biểu thức, kết quả mong đợi] viết bằng Python, sai lệch cho phép 0,0005.
self.LC=[
{id:'thong-ke',b:2,t:'Tóm tắt một dãy số',de:'<p>Viết hàm trả về ba số: nhỏ nhất, lớn nhất và trung bình. Danh sách rỗng thì trả về <code>None</code>.</p>',
mau:`def tom_tat(ds):
    # ds là danh sách số
    pass`,
goi:'Xử lý trường hợp rỗng trước bằng <code>if not ds:</code>. Python có sẵn <code>min</code>, <code>max</code>, <code>sum</code>, <code>len</code>.',
giai:`def tom_tat(ds):
    if not ds:
        return None
    return min(ds), max(ds), sum(ds) / len(ds)`,
kt:[['tom_tat([2, 4, 9])','(2, 9, 5)'],['tom_tat([-1])','(-1, -1, -1)'],['tom_tat([])','None']]},
{id:'cosine',b:3,t:'Cosine của hai vectơ',de:'<p>Viết hàm tính cosine giữa hai danh sách số cùng độ dài. Nếu một trong hai toàn số 0 thì trả về 0.</p>',
mau:`import math

def cosine(a, b):
    pass`,
goi:'Tích vô hướng: <code>sum(x * y for x, y in zip(a, b))</code>. Độ dài là căn của tích vô hướng với chính nó.',
giai:`import math

def tich(a, b):
    return sum(x * y for x, y in zip(a, b))

def cosine(a, b):
    m = math.sqrt(tich(a, a) * tich(b, b))
    return tich(a, b) / m if m else 0`,
kt:[['cosine([1, 0], [0, 5])','0'],['cosine([1, 2], [2, 4])','1'],['cosine([1, 0], [1, 1])','0.70711'],['cosine([0, 0], [1, 1])','0']]},
{id:'nhan-ma-tran',b:3,t:'Nhân hai ma trận',de:'<p>Ma trận là danh sách các hàng. Viết hàm nhân A cỡ n × k với B cỡ k × m. Nếu cỡ không khớp thì trả về <code>None</code>.</p>',
mau:`def nhan(A, B):
    pass`,
goi:'Ô ở hàng i, cột j là tích vô hướng của hàng i trong A với cột j trong B. <code>zip(*B)</code> cho bạn các cột của B.',
giai:`def nhan(A, B):
    if len(A[0]) != len(B):
        return None
    cot = list(zip(*B))
    return [[sum(x * y for x, y in zip(h, c)) for c in cot] for h in A]`,
kt:[['nhan([[1, 2], [3, 4]], [[1, 0], [0, 1]])','[[1, 2], [3, 4]]'],['nhan([[1, 2, 3]], [[1], [2], [3]])','[[14]]'],['nhan([[1, 2]], [[1, 2]])','None']]},
{id:'xuong-doc',b:4,t:'Đi xuống dốc',de:'<p>Viết gradient descent cho một biến. Nhận hàm đạo hàm <code>dh</code>, điểm đầu, tốc độ học và số bước. Trả về w cuối cùng.</p>',
mau:`def xuong_doc(dh, w, toc_do, so_buoc):
    pass`,
goi:'Lặp <code>so_buoc</code> lần: <code>w = w - toc_do * dh(w)</code>.',
giai:`def xuong_doc(dh, w, toc_do, so_buoc):
    for _ in range(so_buoc):
        w = w - toc_do * dh(w)
    return w`,
kt:[['xuong_doc(lambda w: 2 * (w - 3), 0, 0.1, 3)','1.464'],['xuong_doc(lambda w: 2 * (w - 3), 0, 0.1, 200)','3'],['xuong_doc(lambda w: 2 * (w - 3), 0, 1, 1)','6'],['xuong_doc(lambda w: 2 * w, 5, 0.1, 0)','5']]},
{id:'bayes',b:5,t:'Kết quả dương tính nghĩa là gì',de:'<p>Cho tỉ lệ bệnh trong dân số, độ nhạy (tỉ lệ người bệnh có kết quả dương tính) và tỉ lệ báo nhầm ở người khỏe. Tính xác suất có bệnh khi kết quả dương tính.</p>',
mau:`def sau_xet_nghiem(ti_le, do_nhay, bao_nham):
    pass`,
goi:'Tính phần dương tính đúng và phần dương tính nhầm, rồi lấy phần đúng chia cho tổng.',
giai:`def sau_xet_nghiem(ti_le, do_nhay, bao_nham):
    dung = ti_le * do_nhay
    nham = (1 - ti_le) * bao_nham
    return dung / (dung + nham)`,
kt:[['sau_xet_nghiem(0.01, 0.9, 0.09)','0.09174'],['sau_xet_nghiem(0.2, 0.9, 0.09)','0.71429'],['sau_xet_nghiem(0.5, 1, 0)','1']]},
{id:'hoi-quy',b:6,t:'Hồi quy tuyến tính từ con số 0',de:'<p>Tìm w và b để đường thẳng w·x + b khớp dữ liệu, bằng gradient descent trên trung bình bình phương sai số. Bắt đầu từ w = 0, b = 0. Trả về <code>(w, b)</code>.</p>',
mau:`def hoi_quy(xs, ys, toc_do=0.05, so_buoc=3000):
    w, b = 0.0, 0.0
    n = len(xs)
    # lặp: tính sai số từng điểm, tính hai gradient, cập nhật
    return w, b`,
goi:'Với sai số e = w·x + b − y: gradient theo w là trung bình của 2·e·x, theo b là trung bình của 2·e. Tính cả hai rồi mới cập nhật.',
giai:`def hoi_quy(xs, ys, toc_do=0.05, so_buoc=3000):
    w, b = 0.0, 0.0
    n = len(xs)
    for _ in range(so_buoc):
        gw = gb = 0
        for x, y in zip(xs, ys):
            e = w * x + b - y
            gw += 2 * e * x / n
            gb += 2 * e / n
        w -= toc_do * gw
        b -= toc_do * gb
    return w, b`,
kt:[['hoi_quy([0, 1, 2, 3], [1, 3, 5, 7])','(2, 1)'],['hoi_quy([1, 2, 3], [2, 2, 5])','(1.5, 0)'],['hoi_quy([1], [2], 0.1, 1)','(0.4, 0.4)']]},
{id:'softmax',b:7,t:'Softmax không tràn số',de:'<p>Viết softmax cho một danh sách điểm thô. Hàm phải chạy được cả với điểm 1000, nơi <code>math.exp</code> bị tràn.</p>',
mau:`import math

def softmax(z):
    pass`,
goi:'Trừ mọi điểm cho điểm lớn nhất trước khi lấy e mũ. Kết quả không đổi, vì chỉ hiệu giữa các điểm có ý nghĩa.',
giai:`import math

def softmax(z):
    m = max(z)
    e = [math.exp(v - m) for v in z]
    t = sum(e)
    return [v / t for v in e]`,
kt:[['softmax([0, 0])','[0.5, 0.5]'],['softmax([2, 1, 0])','[0.66524, 0.24473, 0.09003]'],['softmax([1000, 1000])','[0.5, 0.5]'],['softmax([1000, 0])','[1, 0]']]},
{id:'cross-entropy',b:7,t:'Mất mát và gradient của phân loại',de:'<p>Nhận điểm thô <code>z</code> và chỉ số lớp đúng <code>k</code>. Trả về <code>(mất mát, gradient)</code>, trong đó gradient là danh sách p − y.</p>',
mau:`import math

def mat_mat(z, k):
    # gợi nhớ: p = softmax(z), mất mát = -log(p[k])
    pass`,
goi:'Tính p bằng softmax như bài trước. Gradient chép lại p rồi trừ 1 ở vị trí k.',
giai:`import math

def mat_mat(z, k):
    m = max(z)
    e = [math.exp(v - m) for v in z]
    p = [v / sum(e) for v in e]
    g = [v - (1 if i == k else 0) for i, v in enumerate(p)]
    return -math.log(p[k]), g`,
kt:[['mat_mat([0, 0], 0)','(0.69315, [-0.5, 0.5])'],['mat_mat([2, 1, 0], 0)','(0.40761, [-0.33476, 0.24473, 0.09003])'],['mat_mat([2, 1, 0], 2)[0]','2.40761']]},
{id:'precision-recall',b:8,t:'Precision, recall và F1',de:'<p>Nhận hai danh sách 0 và 1: nhãn thật và nhãn đoán. Trả về <code>(precision, recall, f1)</code>. Mẫu số bằng 0 thì lấy kết quả 0.</p>',
mau:`def do_luong(that, doan):
    pass`,
goi:'Đếm số ca đoán 1 và đúng là 1. Precision chia cho số ca đoán 1, recall chia cho số ca thật là 1. F1 = 2PR / (P + R).',
giai:`def do_luong(that, doan):
    dung = sum(1 for t, d in zip(that, doan) if t == 1 and d == 1)
    p = dung / sum(doan) if sum(doan) else 0
    r = dung / sum(that) if sum(that) else 0
    f = 2 * p * r / (p + r) if p + r else 0
    return p, r, f`,
kt:[['do_luong([1, 1, 1, 0, 0], [1, 0, 0, 1, 0])','(0.5, 0.33333, 0.4)'],['do_luong([1, 0], [1, 0])','(1, 1, 1)'],['do_luong([1, 0], [0, 0])','(0, 0, 0)']]},
{id:'k-means',b:9,t:'Một vòng k-means',de:'<p>Dữ liệu là các số trên một trục. Gán mỗi điểm vào tâm gần nhất (bằng nhau thì chọn tâm đứng trước), rồi tính lại tâm. Cụm rỗng thì giữ tâm cũ. Trả về danh sách tâm mới.</p>',
mau:`def mot_vong(diem, tam):
    pass`,
goi:'Tạo một danh sách rỗng cho mỗi tâm. Với mỗi điểm, tìm chỉ số có <code>abs(x - tam[i])</code> nhỏ nhất: <code>min(range(len(tam)), key=lambda i: abs(x - tam[i]))</code>.',
giai:`def mot_vong(diem, tam):
    cum = [[] for _ in tam]
    for x in diem:
        i = min(range(len(tam)), key=lambda i: abs(x - tam[i]))
        cum[i].append(x)
    return [sum(c) / len(c) if c else t for c, t in zip(cum, tam)]`,
kt:[['mot_vong([1, 2, 8, 9], [0, 10])','[1.5, 8.5]'],['mot_vong([1, 2, 8, 9], [0, 1])','[0, 5]'],['mot_vong([1, 2], [1, 100])','[1.5, 100]']]},
{id:'lan-truyen-nguoc',b:10,t:'Lan truyền ngược qua một nơ-ron',de:'<p>Nơ-ron: z = w·x + b, a = ReLU(z), L = (a − y)². Trả về <code>(L, dL/dw, dL/db)</code>. Ở z ≤ 0, đạo hàm của ReLU coi như bằng 0.</p>',
mau:`def no_ron(w, b, x, y):
    # đi xuôi
    # đi ngược
    pass`,
goi:'Đi ngược: dL/da = 2(a − y). Nhân với đạo hàm ReLU để ra dL/dz. Nhân tiếp với x để ra dL/dw, còn dL/db bằng dL/dz.',
giai:`def no_ron(w, b, x, y):
    z = w * x + b
    a = max(0, z)
    L = (a - y) ** 2
    da = 2 * (a - y)
    dz = da if z > 0 else 0
    return L, dz * x, dz`,
kt:[['no_ron(3, 1, 2, 10)','(9, -12, -6)'],['no_ron(-1, 0, 2, 1)','(1, 0, 0)'],['no_ron(1, 0, 1, 0)','(1, 2, 2)']]},
{id:'momentum',b:11,t:'SGD có đà',de:'<p>Mỗi bước: v = β·v + gradient, rồi w = w − η·v. Bắt đầu với v = 0. Trả về danh sách w sau từng bước.</p>',
mau:`def co_da(dh, w, toc_do, beta, so_buoc):
    pass`,
goi:'Giữ một biến v bên ngoài vòng lặp. Cập nhật v trước, w sau, rồi thêm w vào danh sách.',
giai:`def co_da(dh, w, toc_do, beta, so_buoc):
    v, ra = 0, []
    for _ in range(so_buoc):
        v = beta * v + dh(w)
        w = w - toc_do * v
        ra.append(w)
    return ra`,
kt:[['co_da(lambda w: 2 * w, 1, 0.1, 0, 2)','[0.8, 0.64]'],['co_da(lambda w: 2 * w, 1, 0.1, 0.9, 3)','[0.8, 0.46, 0.062]'],['co_da(lambda w: 1, 0, 1, 0.5, 3)','[-1, -2.5, -4.25]']]},
{id:'tich-chap',b:12,t:'Trượt bộ lọc trên ảnh',de:'<p>Ảnh và bộ lọc là danh sách các hàng. Trượt bộ lọc với bước 1, không đệm, không lật bộ lọc. Trả về bản đồ kết quả.</p>',
mau:`def tich_chap(anh, loc):
    pass`,
goi:'Kết quả có <code>len(anh) - len(loc) + 1</code> hàng. Ở mỗi vị trí (i, j), cộng <code>anh[i+a][j+b] * loc[a][b]</code>.',
giai:`def tich_chap(anh, loc):
    h, w = len(loc), len(loc[0])
    ra = []
    for i in range(len(anh) - h + 1):
        hang = []
        for j in range(len(anh[0]) - w + 1):
            hang.append(sum(anh[i + a][j + b] * loc[a][b]
                            for a in range(h) for b in range(w)))
        ra.append(hang)
    return ra`,
kt:[['tich_chap([[0, 0, 1, 1]], [[-1, 1]])','[[0, 1, 0]]'],['tich_chap([[1, 2], [3, 4]], [[1, 0], [0, 1]])','[[5]]'],['tich_chap([[1, 1, 1], [1, 1, 1], [1, 1, 1]], [[1, 1], [1, 1]])','[[4, 4], [4, 4]]']]},
{id:'attention',b:14,t:'Attention cho một câu hỏi',de:'<p>Nhận một vectơ hỏi q, danh sách khóa K và danh sách giá trị V. Tính điểm q·k / √d, qua softmax, rồi trả về <code>(trọng số, trung bình có trọng số của V)</code>.</p>',
mau:`import math

def attention(q, K, V):
    pass`,
goi:'d là độ dài của q. Sau khi có trọng số p, chiều j của kết quả là tổng <code>p[i] * V[i][j]</code> theo i.',
giai:`import math

def attention(q, K, V):
    d = len(q)
    s = [sum(a * b for a, b in zip(q, k)) / math.sqrt(d) for k in K]
    m = max(s)
    e = [math.exp(v - m) for v in s]
    p = [v / sum(e) for v in e]
    ra = [sum(p[i] * V[i][j] for i in range(len(V))) for j in range(len(V[0]))]
    return p, ra`,
kt:[['attention([1, 0], [[1, 0], [1, 0]], [[2], [4]])','([0.5, 0.5], [3])'],['attention([1, 0, 0, 0], [[2, 0, 0, 0], [0, 1, 0, 0]], [[1, 0], [0, 1]])','([0.73106, 0.26894], [0.73106, 0.26894])'],['attention([9, 9], [[99, 99], [0, 0]], [[7], [1]])[1]','[7]']]},
{id:'bpe',b:15,t:'Một bước gộp của BPE',de:'<p>Tìm cặp token đứng cạnh nhau xuất hiện nhiều nhất (bằng nhau thì chọn cặp gặp trước), rồi gộp mọi chỗ có cặp đó, đi từ trái sang phải. Trả về danh sách mới.</p>',
mau:`def gop(token):
    pass`,
goi:'Đếm bằng từ điển, đi qua <code>zip(token, token[1:])</code> và ghi lại thứ tự gặp. Khi gộp, dùng vòng <code>while</code>: gặp cặp thì nhảy 2, không thì nhảy 1.',
giai:`def gop(token):
    dem, thu_tu = {}, []
    for c in zip(token, token[1:]):
        if c not in dem:
            dem[c] = 0
            thu_tu.append(c)
        dem[c] += 1
    if not dem:
        return token
    tot = thu_tu[0]
    for c in thu_tu:
        if dem[c] > dem[tot]:
            tot = c
    ra, i = [], 0
    while i < len(token):
        if i + 1 < len(token) and (token[i], token[i + 1]) == tot:
            ra.append(token[i] + token[i + 1])
            i += 2
        else:
            ra.append(token[i])
            i += 1
    return ra`,
kt:[['gop(list("banana"))',"['b', 'an', 'an', 'a']"],['gop(["b", "an", "an", "a"])',"['ban', 'an', 'a']"],['gop(["a"])',"['a']"],['gop(list("aaa"))',"['aa', 'a']"]]},
{id:'top-p',b:15,t:'Lọc top-p',de:'<p>Nhận danh sách xác suất. Giữ ít token nhất sao cho tổng xác suất đạt ít nhất p, lấy từ cao xuống thấp. Token bị loại thành 0, phần còn lại chia lại cho tổng bằng 1.</p>',
mau:`def top_p(xs, p):
    pass`,
goi:'Sắp các chỉ số theo xác suất giảm dần. Thêm từng cái vào nhóm giữ lại và dừng <em>sau khi</em> tổng đạt p.',
giai:`def top_p(xs, p):
    thu_tu = sorted(range(len(xs)), key=lambda i: -xs[i])
    giu, tong = [], 0
    for i in thu_tu:
        giu.append(i)
        tong += xs[i]
        if tong >= p - 1e-9:
            break
    return [xs[i] / tong if i in giu else 0 for i in range(len(xs))]`,
kt:[['top_p([0.5, 0.3, 0.2], 0.8)','[0.625, 0.375, 0]'],['top_p([0.1, 0.9], 0.5)','[0, 1]'],['top_p([0.25, 0.25, 0.5], 1)','[0.25, 0.25, 0.5]']]},
{id:'grpo',b:18,t:'Lợi thế trong nhóm của GRPO',de:'<p>Nhận phần thưởng của một nhóm lời giải. Trả về (thưởng − trung bình) / độ lệch chuẩn cho từng lời giải. Độ lệch chuẩn chia cho n. Nếu nó bằng 0 thì mọi lợi thế bằng 0.</p>',
mau:`import math

def loi_the(thuong):
    pass`,
goi:'Phương sai là trung bình của bình phương độ lệch. Kiểm tra bằng 0 trước khi chia.',
giai:`import math

def loi_the(thuong):
    n = len(thuong)
    tb = sum(thuong) / n
    lech = math.sqrt(sum((r - tb) ** 2 for r in thuong) / n)
    return [(r - tb) / lech if lech else 0 for r in thuong]`,
kt:[['loi_the([1, 0])','[1, -1]'],['loi_the([1, 0, 0, 0])','[1.73205, -0.57735, -0.57735, -0.57735]'],['loi_the([1, 1, 1])','[0, 0, 0]']]},
{id:'kv-cache',b:19,t:'KV cache nặng bao nhiêu',de:'<p>Tính số GB (1 GB = 10⁹ byte) của KV cache. Mỗi token lưu một khóa và một giá trị ở mỗi tầng, mỗi thứ gồm số đầu × chiều mỗi đầu con số.</p>',
mau:`def kv_gb(tang, dau, chieu, do_dai, so_nguoi, byte_moi_so=2):
    pass`,
goi:'Nhân tất cả lại, nhớ hệ số 2 cho khóa và giá trị, rồi chia 10⁹.',
giai:`def kv_gb(tang, dau, chieu, do_dai, so_nguoi, byte_moi_so=2):
    return 2 * tang * dau * chieu * do_dai * so_nguoi * byte_moi_so / 1e9`,
kt:[['kv_gb(32, 8, 128, 8192, 1)','1.07374'],['kv_gb(80, 8, 128, 128000, 10)','419.4304'],['kv_gb(1, 1, 1, 1, 1000000000, 1)','2']]},
{id:'rrf',b:22,t:'Gộp hai bảng xếp hạng bằng RRF',de:'<p>Nhận nhiều danh sách tài liệu đã xếp hạng. Mỗi tài liệu được cộng 1 / (60 + hạng) từ mỗi danh sách có nó, hạng tính từ 1. Trả về tên tài liệu theo điểm giảm dần.</p>',
mau:`def rrf(bang):
    # bang là danh sách các danh sách, ví dụ [["A", "B"], ["B", "C"]]
    pass`,
goi:'Dùng từ điển điểm với <code>diem.get(t, 0)</code>. <code>enumerate(ds, 1)</code> đếm từ 1.',
giai:`def rrf(bang):
    diem = {}
    for ds in bang:
        for hang, t in enumerate(ds, 1):
            diem[t] = diem.get(t, 0) + 1 / (60 + hang)
    return sorted(diem.keys(), key=lambda t: -diem[t])`,
kt:[['rrf([["A", "B"], ["B", "C"]])',"['B', 'A', 'C']"],['rrf([["A", "B", "C"], ["C", "A"]])',"['A', 'C', 'B']"],['rrf([["X"]])',"['X']"]]},
{id:'vong-lap-agent',b:24,t:'Vòng lặp của một agent',de:'<p><code>mo_hinh(lich_su)</code> trả về <code>("goi", tên công cụ, đối số)</code> hoặc <code>("xong", câu trả lời)</code>. Viết vòng lặp: gọi công cụ, thêm kết quả vào lịch sử, lặp tối đa <code>toi_da</code> lần gọi mô hình. Công cụ lạ thì thêm chuỗi <code>"không có công cụ này"</code>. Hết lượt thì trả về <code>"dừng"</code>.</p>',
mau:`def chay_agent(mo_hinh, cong_cu, viec, toi_da=5):
    lich_su = [viec]
    # cong_cu là từ điển: tên -> hàm một đối số
    pass

# Mô hình giả để thử: tra giá, tính tiền, rồi trả lời
def gia_lap(ls):
    if len(ls) == 1:
        return ("goi", "gia", "cam")
    if len(ls) == 2:
        return ("goi", "nhan3", ls[-1])
    return ("xong", ls[-1])

CC = {"gia": lambda x: {"cam": 20}[x], "nhan3": lambda x: x * 3}`,
goi:'Trong vòng <code>for</code>: gọi mô hình một lần, lưu vào biến. Nếu phần tử đầu là "xong" thì trả về ngay. Ngược lại tra <code>cong_cu</code> và <code>append</code> kết quả.',
giai:`def chay_agent(mo_hinh, cong_cu, viec, toi_da=5):
    lich_su = [viec]
    for _ in range(toi_da):
        r = mo_hinh(lich_su)
        if r[0] == "xong":
            return r[1]
        if r[1] in cong_cu:
            lich_su.append(cong_cu[r[1]](r[2]))
        else:
            lich_su.append("không có công cụ này")
    return "dừng"

def gia_lap(ls):
    if len(ls) == 1:
        return ("goi", "gia", "cam")
    if len(ls) == 2:
        return ("goi", "nhan3", ls[-1])
    return ("xong", ls[-1])

CC = {"gia": lambda x: {"cam": 20}[x], "nhan3": lambda x: x * 3}`,
kt:[['chay_agent(gia_lap, CC, "mua 3 cam")','60'],['chay_agent(gia_lap, CC, "mua 3 cam", 2)','"dừng"'],['chay_agent(lambda ls: ("goi", "bay", 1) if len(ls) == 1 else ("xong", ls[-1]), CC, "x")','"không có công cụ này"']]},
{id:'pass-k',b:26,t:'pass@k và pass^k',de:'<p>Nhận kết quả nhiều đề, mỗi đề là danh sách 0 và 1 của k lần thử. Trả về hai tỉ lệ đề: đạt ít nhất một lần, và đạt mọi lần.</p>',
mau:`def hai_ti_le(de):
    # ví dụ de = [[1, 1, 0], [1, 1, 1]]
    pass`,
goi:'<code>any(x)</code> đúng khi có ít nhất một số 1, <code>all(x)</code> đúng khi tất cả là 1.',
giai:`def hai_ti_le(de):
    n = len(de)
    mot = sum(1 for x in de if any(x)) / n
    het = sum(1 for x in de if all(x)) / n
    return mot, het`,
kt:[['hai_ti_le([[1, 1, 0], [1, 1, 1]])','(1, 0.5)'],['hai_ti_le([[0, 0], [1, 0], [1, 1], [0, 1]])','(0.75, 0.25)']]},
{id:'lap-gia-tri',b:32,t:'Lặp giá trị trên một hành lang',de:'<p>Có n ô thẳng hàng, ô cuối là đích với giá trị cố định 1. Ở ô khác, agent đi trái hoặc phải một ô (đụng tường thì đứng yên), không có thưởng dọc đường. Áp V(s) = γ · max(V trái, V phải) cho mọi ô <em>cùng lúc</em>, lặp <code>vong</code> lần từ V = 0.</p>',
mau:`def lap(n, gamma, vong):
    V = [0] * n
    V[n - 1] = 1
    pass`,
goi:'Tính cả danh sách mới từ danh sách cũ rồi mới thay. Ô trái của i là <code>max(0, i - 1)</code>.',
giai:`def lap(n, gamma, vong):
    V = [0] * n
    V[n - 1] = 1
    for _ in range(vong):
        V = [gamma * max(V[max(0, i - 1)], V[i + 1]) for i in range(n - 1)] + [1]
    return V`,
kt:[['lap(4, 0.9, 1)','[0, 0, 0.9, 1]'],['lap(4, 0.9, 3)','[0.729, 0.81, 0.9, 1]'],['lap(3, 0.5, 50)','[0.25, 0.5, 1]']]},
{id:'iou',b:34,t:'IoU của hai khung',de:'<p>Mỗi khung là <code>(x1, y1, x2, y2)</code>. Tính diện tích phần chung chia phần gộp. Hai khung rời nhau thì bằng 0.</p>',
mau:`def iou(a, b):
    pass`,
goi:'Phần chung bắt đầu ở max của hai cạnh trái và kết thúc ở min của hai cạnh phải. Bề rộng âm thì lấy 0.',
giai:`def iou(a, b):
    w = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    h = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    chung = w * h
    dt = lambda k: (k[2] - k[0]) * (k[3] - k[1])
    return chung / (dt(a) + dt(b) - chung)`,
kt:[['iou((0, 0, 10, 10), (5, 0, 15, 10))','0.33333'],['iou((0, 0, 10, 10), (0, 0, 10, 10))','1'],['iou((0, 0, 1, 1), (5, 5, 6, 6))','0']]},
{id:'ctc',b:35,t:'Rút gọn chuỗi CTC',de:'<p>Nhận chuỗi nhãn từng khung, dấu <code>_</code> là khung trống. Gộp ký tự giống nhau đứng liền rồi bỏ khung trống.</p>',
mau:`def rut_gon(s):
    pass`,
goi:'Đi qua từng ký tự, nhớ ký tự ngay trước. Chỉ thêm khi nó khác ký tự trước <em>và</em> không phải khung trống.',
giai:`def rut_gon(s):
    ra, truoc = "", None
    for c in s:
        if c != truoc and c != "_":
            ra += c
        truoc = c
    return ra`,
kt:[['rut_gon("hh_ii")','"hi"'],['rut_gon("b_baa")','"bba"'],['rut_gon("____")','""'],['rut_gon("aa_a_")','"aa"']]}
];
