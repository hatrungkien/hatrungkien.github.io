// Bài 1–9: chuẩn bị và học máy. Mỗi bài: id, c (chặng), t (tên), p (phút đọc), hoi (câu hỏi mở đầu), html, nham, q, lam, src.
// src: [trường, tên bài giảng, link, loại, đã đọc nội dung hay chưa (1/0)]
self.BAI = [
{id:1,c:1,t:'Bản đồ AI: các mảnh ghép nằm ở đâu',p:7,
hoi:'AI, học máy, học sâu, LLM và agent khác nhau thế nào?',
html:`<p>Bốn từ đầu lồng vào nhau như búp bê Nga. Hiểu được thứ tự lồng này, bạn sẽ biết mỗi bài sau đang nói về lớp nào.</p>
<ul><li><b>AI</b> là mục tiêu: làm cho máy xử lý được việc vốn cần trí tuệ con người.</li>
<li><b>Học máy</b> là một cách đạt mục tiêu đó: thay vì viết luật, ta đưa ví dụ để máy tự tìm ra luật.</li>
<li><b>Học sâu</b> là học máy dùng mạng nơ-ron nhiều lớp, tự học luôn cả cách biểu diễn dữ liệu.</li>
<li><b>LLM</b> (mô hình ngôn ngữ lớn) là mạng nơ-ron rất lớn được huấn luyện để đoán mẩu chữ tiếp theo.</li></ul>
<p><b>Agent</b> không phải lớp nhỏ hơn nữa. Đó là một <em>hệ thống</em> bọc quanh LLM: thêm công cụ, bộ nhớ và một vòng lặp để mô hình tự quyết định bước kế tiếp.</p>
<h3>Bản chất: đảo ngược cách lập trình</h3>
<p>Lập trình thường: bạn viết luật, máy nhận dữ liệu và cho ra kết quả. Học máy: bạn đưa dữ liệu kèm kết quả đúng, máy cho ra luật. Luật ấy không phải dòng lệnh đọc được mà là một dãy số, gọi là <b>tham số</b>.</p>
<p>Thử với việc lọc thư rác. Viết luật tay thì bạn liệt kê “trúng thưởng”, “miễn phí”, rồi kẻ gửi đổi cách viết và luật hỏng. Với học máy, bạn đưa hàng nghìn thư đã gắn nhãn; khi kẻ gửi đổi chiêu, bạn thêm ví dụ mới và huấn luyện lại.</p>
<h3>Mọi hệ thống học đều có bốn phần</h3>
<ol><li><b>Dữ liệu</b>: ví dụ để học.</li><li><b>Mô hình</b>: một hàm có các con số chỉnh được.</li><li><b>Hàm mất mát</b>: con số đo mức sai.</li><li><b>Thuật toán tối ưu</b>: cách chỉnh các con số để bớt sai.</li></ol>
<p>Từ đường thẳng ở bài 6 đến LLM ở bài 16, bốn phần này không đổi. Chỉ có kích thước và hình dạng đổi. Khi gặp một mô hình lạ, hãy hỏi bốn câu tương ứng.</p>`,
nham:'“AI hiểu như người.” Mô hình chỉ được tối ưu cho hàm mất mát của nó. Nó làm tốt điều được đo, và có thể sai rất tự tin ở điều không được đo.',
q:[['Vì sao lọc thư rác hợp với học máy hơn là viết luật tay?','Vì luật quá nhiều, khó diễn đạt và thay đổi liên tục, trong khi ví dụ có nhãn thì dễ thu thập.'],['Agent khác LLM ở điểm nào?','LLM là mô hình đoán chữ. Agent là hệ thống dùng LLM trong một vòng lặp, có công cụ và bộ nhớ để hành động.']],
lam:'Chọn ba ứng dụng bạn dùng hằng ngày. Với mỗi cái, viết ra dữ liệu, thứ cần đoán, và “sai” nghĩa là gì.',
src:[['MIT','6.S191 bài 1: Intro to Deep Learning (2025)','https://introtodeeplearning.com/2025/slides/6S191_MIT_DeepLearning_L1.pdf','slide',0],['MIT','Video bài 1','https://www.youtube.com/watch?v=alfdI7S6wCY','video',0],['Harvard','CS50 AI with Python','https://cs50.harvard.edu/ai/','khóa học',0]]},

{id:2,c:1,t:'Python vừa đủ để học AI',p:8,
hoi:'Cần biết bao nhiêu lập trình thì bắt đầu được?',
html:`<p>Ít hơn bạn nghĩ. Để theo hết trang này, bạn cần đọc hiểu biến, danh sách, vòng lặp, hàm, và thư viện tính toán NumPy. Những phần khác học khi gặp.</p>
<h3>Năm thứ cần nắm trước</h3>
<pre><code># 1. biến và danh sách
gia = [2.1, 3.4, 5.0]

# 2. vòng lặp và điều kiện
for g in gia:
    if g > 3:
        print("trên 3 tỷ:", g)

# 3. hàm: nhận vào, trả ra
def trung_binh(ds):
    return sum(ds) / len(ds)

# 4. từ điển: tra theo tên
nha = {"dien_tich": 60, "gia": 3.4}
print(nha["gia"])

# 5. thư viện
import numpy as np
x = np.array(gia)
print(x * 2)        # nhân cả dãy cùng lúc</code></pre>
<h3>Bản chất: nghĩ theo mảng, không theo từng số</h3>
<p>Dòng cuối là bước chuyển tư duy quan trọng nhất. <code>x * 2</code> nhân mọi phần tử trong một lệnh. Cách viết này gọi là <b>vector hóa</b>. Nó nhanh vì phần tính chạy trong mã đã biên dịch và máy xử lý nhiều số cùng lúc. GPU đẩy đúng ý tưởng này lên quy mô hàng nghìn phép tính song song, và đó là lý do học sâu chạy trên GPU.</p>
<h3>Thói quen cứu bạn khỏi phần lớn lỗi: xem hình dạng</h3>
<pre><code>A = np.ones((32, 10))   # 32 mẫu, mỗi mẫu 10 đặc trưng
W = np.ones((10, 3))    # 10 đầu vào, 3 đầu ra
print((A @ W).shape)    # (32, 3)</code></pre>
<p><code>@</code> là phép nhân ma trận. Hai số nằm giữa phải bằng nhau (10 và 10) thì mới nhân được. Rất nhiều lỗi khi viết mạng nơ-ron là sai hình dạng, nên hãy in <code>.shape</code> mỗi khi nghi ngờ.</p>
<p>Bạn chưa cần cài gì: Google Colab cho chạy Python ngay trong trình duyệt, kể cả trên điện thoại.</p>`,
nham:'“Phải giỏi lập trình rồi mới học AI.” Bạn sẽ giỏi lên nhanh hơn nếu học lập trình bằng chính các bài AI nhỏ, vì mỗi dòng mã đều có mục đích.',
q:[['Ma trận (32, 10) nhân với (10, 3) ra hình dạng gì?','(32, 3). Hai số ở giữa khớp nhau rồi biến mất, hai số ngoài còn lại.'],['Vì sao x * 2 nhanh hơn vòng lặp for?','Phép tính chạy trong mã đã biên dịch và xử lý nhiều phần tử cùng lúc, không phải diễn giải từng dòng Python.']],
lam:'Mở Colab, gõ lại hai đoạn mã trên bằng tay. Sau đó viết hàm nhận danh sách giá nhà và trả về giá thấp nhất, cao nhất, trung bình.',
src:[['Harvard','CS50’s Introduction to Programming with Python','https://pll.harvard.edu/course/cs50s-introduction-programming-python','khóa học',1],['Google','Google Colab','https://colab.research.google.com/','công cụ',0]]},

{id:3,c:1,t:'Vectơ và ma trận: ngôn ngữ của dữ liệu',p:9,
hoi:'Làm sao biến một căn nhà, một câu văn hay một bức ảnh thành thứ máy tính được?',
html:`<p>Bằng cách ghi nó thành một dãy số. Dãy số đó là <b>vectơ</b>. Căn nhà có thể là [60 m², 3 phòng, 5 km tới trung tâm] = [60, 3, 5]. Ảnh là dãy độ sáng từng điểm. Ở bài 13 bạn sẽ thấy từ ngữ cũng thành vectơ.</p>
<h3>Tích vô hướng đo mức “hợp nhau”</h3>
<p>Nhân từng cặp số rồi cộng lại:</p>
<p class="ct">a · b = a₁b₁ + a₂b₂ + … + aₙbₙ</p>
<p>Giả sử sở thích phim của bạn là [hành động 2, tình cảm −1], và phim A là [3, 0], phim B là [0, 4]. Khi đó bạn · A = 6 và bạn · B = −4. Số lớn nghĩa là cùng hướng, số âm là ngược hướng. Phép tính nhỏ này là lõi của tìm kiếm ngữ nghĩa, của gợi ý phim và của cơ chế attention.</p>
<p>Muốn chỉ so hướng, không để độ dài ảnh hưởng, ta chia cho độ dài hai vectơ. Kết quả gọi là <b>độ tương đồng cosine</b>, nằm từ −1 đến 1.</p>
<div data-demo="vec"></div>
<h3>Bản chất: ma trận là một phép biến đổi</h3>
<p>Đừng nhìn ma trận như bảng số. Hãy nhìn nó như một cái máy: đưa vectơ vào, nhận vectơ khác ra. Mỗi hàng của ma trận đặt một câu hỏi, và tích vô hướng với hàng đó là câu trả lời.</p>
<p class="ct">[1 0; 0 2] × [3, 4] = [1·3 + 0·4, 0·3 + 2·4] = [3, 8]</p>
<p>Ma trận này giữ nguyên trục thứ nhất và kéo giãn trục thứ hai gấp đôi. Một lớp mạng nơ-ron chính là một ma trận mà các con số trong đó được học.</p>
<h3>Nhân hai ma trận là ghép hai cái máy</h3>
<p>Làm phép B rồi phép A tương đương với một phép duy nhất AB. Hệ quả quan trọng cho bài 10: chồng một trăm lớp chỉ nhân ma trận vẫn chỉ mạnh bằng một lớp. Muốn mạnh hơn, giữa các lớp phải có thứ gì đó không thẳng.</p>`,
nham:'“Phải học hết đại số tuyến tính trước.” Bạn cần tích vô hướng, nhân ma trận và cảm giác hình học. Trị riêng và phân rã SVD có thể để khi gặp PCA ở bài 9.',
q:[['Tích vô hướng của [1, 2] và [2, −1] bằng bao nhiêu, nghĩa là gì?','1·2 + 2·(−1) = 0. Hai vectơ vuông góc, tức không liên quan về hướng.'],['Vì sao chồng nhiều lớp tuyến tính không giúp mô hình mạnh hơn?','Vì tích của nhiều ma trận vẫn chỉ là một ma trận.']],
lam:'Mô tả năm món ăn bằng ba con số (cay, ngọt, giá). Tính cosine giữa món bạn thích và các món còn lại, xem kết quả có hợp cảm nhận không.',
src:[['MIT','18.06 Linear Algebra, Gilbert Strang: video bài giảng','https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/video_galleries/video-lectures/','video',0],['MIT','Bài 1: The geometry of linear equations','https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-1-the-geometry-of-linear-equations/','video',0]]},

{id:4,c:1,t:'Đạo hàm và gradient: biết phải chỉnh về hướng nào',p:9,demo:'gd',
hoi:'Có một triệu con số cần chỉnh, làm sao biết số nào tăng, số nào giảm?',
html:`<p>Đạo hàm trả lời câu hỏi: nếu nhích đầu vào một chút thì đầu ra đổi bao nhiêu? Với f(w) = w², tại w = 3 đạo hàm là 2w = 6. Nhích w lên 0,01 thì f tăng khoảng 0,06.</p>
<p>Khi hàm có nhiều biến, ta tính đạo hàm riêng theo từng biến rồi xếp thành một vectơ. Vectơ đó là <b>gradient</b>. Nó chỉ hướng làm hàm <em>tăng</em> nhanh nhất, nên muốn giảm sai số thì đi ngược lại.</p>
<h3>Bản chất: xuống núi trong sương mù</h3>
<p>Bạn không thấy thung lũng, chỉ cảm được độ dốc dưới chân. Bước một bước theo hướng dốc xuống, cảm lại, bước tiếp. Đó là <b>gradient descent</b>:</p>
<p class="ct">w ← w − η · f′(w)</p>
<p>η (đọc là “eta”) là <b>tốc độ học</b>, tức độ dài bước chân. Kéo thử ở hình bên dưới: quá nhỏ thì đi mãi không tới, quá lớn thì nhảy qua nhảy lại rồi văng ra ngoài.</p>
<div data-demo="gd"></div>
<h3>Quy tắc chuỗi: lỗi truyền ngược qua nhiều bước</h3>
<p>Nếu x làm đổi y, và y làm đổi z, thì ảnh hưởng của x lên z là tích hai ảnh hưởng:</p>
<p class="ct">dz/dx = dz/dy · dy/dx</p>
<p>Bánh răng thứ nhất quay một vòng làm bánh thứ hai quay 2 vòng, bánh thứ hai quay một vòng làm bánh thứ ba quay 3 vòng. Vậy một vòng đầu tạo ra 6 vòng cuối. Mạng nơ-ron là chuỗi bánh răng rất dài, và lan truyền ngược ở bài 10 chỉ là quy tắc này làm một cách có tổ chức.</p>`,
nham:'“Gradient chỉ tới đáy.” Nó chỉ cho biết độ dốc ngay tại chỗ đang đứng. Vì vậy phải đi nhiều bước nhỏ và tính lại sau mỗi bước.',
q:[['f(w) = (w − 3)². Tại w = 5, nên tăng hay giảm w?','Đạo hàm là 2(5 − 3) = 4, dương, nên giảm w.'],['Vì sao tốc độ học quá lớn làm sai số tăng?','Bước dài nhảy qua đáy sang sườn bên kia ở chỗ còn cao hơn, rồi lặp lại.']],
lam:'Dùng giấy: cho f(w) = (w − 3)², bắt đầu ở w = 0, η = 0,1. Tính tay ba bước. Đáp án: 0,6; 1,08; 1,464.',
src:[['MIT','18.01SC Single Variable Calculus','https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/','khóa học',0],['Stanford','CS231n ghi chú: Optimization','https://cs231n.github.io/optimization-1/','ghi chú',1]]},

{id:5,c:1,t:'Xác suất và cách đo mức sai',p:9,
hoi:'Mô hình nói “80% là mèo”. Con số đó nghĩa là gì, và chấm điểm nó thế nào?',
html:`<p>Mô hình hiếm khi chắc chắn, nên nó trả lời bằng <b>phân phối xác suất</b>: mỗi khả năng một con số không âm, tổng bằng 1. LLM cũng vậy: ở mỗi bước nó đưa ra xác suất cho mọi mẩu chữ có thể đến tiếp.</p>
<h3>Xác suất có điều kiện là trái tim của dự đoán</h3>
<p>P(A | B) đọc là “xác suất A khi đã biết B”. Mọi mô hình trong trang này đều ước lượng một dạng của nó: P(nhãn | ảnh), P(chữ tiếp theo | các chữ trước).</p>
<p>Đừng đảo hai vế. Lấy một bệnh có 1% dân số mắc, xét nghiệm phát hiện 90% người bệnh và báo nhầm 9% người khỏe. Trong 1.000 người có 10 người bệnh, 9 người dương tính đúng; 990 người khỏe có khoảng 89 người dương tính nhầm. Người vừa dương tính chỉ có xác suất bệnh 9 / 98, tức khoảng 9%. P(dương | bệnh) là 90%, còn P(bệnh | dương) là 9%.</p>
<div data-demo="bayes"></div>
<h3>Bản chất: phạt theo mức ngạc nhiên</h3>
<p>Muốn chấm một dự đoán xác suất, ta nhìn xem mô hình đã dành bao nhiêu xác suất cho đáp án <em>đúng</em>, rồi lấy trừ logarit:</p>
<p class="ct">mất mát = −ln p(đáp án đúng)</p>
<div class="scroll"><table><thead><tr><th>p cho đáp án đúng</th><th>Mất mát</th><th>Ý nghĩa</th></tr></thead><tbody><tr><td>1,0</td><td>0</td><td>Đúng và chắc chắn</td></tr><tr><td>0,5</td><td>0,69</td><td>Lưỡng lự</td></tr><tr><td>0,01</td><td>4,61</td><td>Sai mà rất tự tin</td></tr></tbody></table></div>
<p>Đây là <b>cross-entropy</b>, hàm mất mát dùng từ phân loại ảnh đến huấn luyện LLM. Dùng logarit vì hai lẽ: xác suất của nhiều sự kiện độc lập nhân với nhau, logarit biến tích thành tổng nên máy không bị tràn số; và nó phạt rất nặng kiểu sai mà tự tin.</p>
<h3>Vì sao lại là công thức này</h3>
<p>Tối thiểu hóa cross-entropy tương đương với chọn tham số khiến dữ liệu thật trở nên <em>dễ xảy ra nhất</em> theo mô hình. Nguyên lý đó tên là <b>hợp lý cực đại</b>. Không phải ai đó tùy hứng chọn ra công thức.</p>`,
nham:'“Mô hình nói 90% tức là đúng 90%.” Chỉ khi mô hình được <em>hiệu chỉnh</em> tốt. Nhiều mạng lớn tự tin quá mức, nên phải kiểm tra trên dữ liệu thật.',
q:[['Mô hình cho đáp án đúng xác suất 0,25. Mất mát là bao nhiêu?','−ln 0,25 ≈ 1,39.'],['Vì sao không chỉ đếm số câu đúng để huấn luyện?','Số câu đúng nhảy bậc, nhích tham số một chút thường không làm nó đổi, nên gradient bằng 0. Cross-entropy thay đổi mượt nên có hướng để đi.']],
lam:'Làm lại ví dụ xét nghiệm với bệnh có 20% dân số mắc. Bạn sẽ thấy cùng một xét nghiệm mà kết luận khác hẳn (đáp án: khoảng 71%).',
src:[['MIT','RES.6-012 Introduction to Probability: video','https://ocw.mit.edu/courses/res-6-012-introduction-to-probability-spring-2018/resources/lecture-videos/','video',0],['MIT','6.041SC Probabilistic Systems Analysis: video','https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/resources/lecture-videos/','video',0]]},

{id:6,c:2,t:'Hồi quy tuyến tính: toàn bộ học máy trong một đường thẳng',p:8,
hoi:'Máy “học” cụ thể là làm phép tính gì?',
html:`<p>Bài này nhỏ nhưng chứa đủ mọi thứ. Ta muốn đoán giá nhà y từ diện tích x bằng công thức ŷ = w·x + b. Học nghĩa là tìm w và b sao cho đoán gần đúng nhất.</p>
<h3>Ráp bốn phần lại</h3>
<ol><li><b>Dữ liệu</b>: các cặp (diện tích, giá).</li><li><b>Mô hình</b>: ŷ = w·x + b, có hai tham số.</li><li><b>Hàm mất mát</b>: trung bình của (ŷ − y)². Bình phương để lỗi âm và dương không triệt tiêu, và lỗi lớn bị phạt nặng.</li><li><b>Tối ưu</b>: gradient descent từ bài 4.</li></ol>
<h3>Tính tay một bước để thấy không có phép màu</h3>
<p>Bỏ b cho gọn. Một điểm dữ liệu x = 2, y = 6. Bắt đầu với w = 1, tốc độ học 0,05.</p>
<ul><li>Đoán: 1 × 2 = 2. Lệch: 2 − 6 = −4. Mất mát: 16.</li><li>Gradient theo w: 2 × (−4) × 2 = −16.</li><li>Cập nhật: w = 1 − 0,05 × (−16) = 1,8.</li><li>Đoán lại: 3,6. Mất mát: 5,76.</li></ul>
<p>Mất mát giảm từ 16 xuống 5,76 sau một bước. Lặp lại, w tiến về 3. Huấn luyện một LLM là đúng vòng lặp này với hàng tỷ tham số.</p>
<pre><code>import numpy as np
x = np.array([1., 2., 3., 4.])
y = np.array([3., 5., 7., 9.])   # luật thật: y = 2x + 1
w, b = 0., 0.
for _ in range(2000):
    lech = w * x + b - y
    w -= 0.05 * 2 * (lech * x).mean()
    b -= 0.05 * 2 * lech.mean()
print(w, b)                       # gần 2 và 1</code></pre>
<h3>Bản chất của gradient: lỗi × đầu vào</h3>
<p>Gradient của w là <em>lệch nhân x</em>. Đọc bằng lời: chỉnh mạnh khi sai nhiều, và chỉ quy trách nhiệm cho w khi đầu vào x thực sự lớn. Đầu vào bằng 0 thì w vô can. Cấu trúc “lỗi × đầu vào” này sẽ xuất hiện lại ở mọi lớp của mạng nơ-ron.</p>
<p>Bài toán này có thể giải thẳng bằng công thức, không cần lặp. Ta vẫn học cách lặp vì từ bài 10 trở đi không còn công thức giải thẳng nữa.</p>`,
nham:'“Mô hình thấy diện tích tăng thì giá tăng, vậy diện tích gây ra giá.” Mô hình học <em>tương quan</em>. Muốn kết luận nhân quả cần thí nghiệm hoặc giả định thêm.',
q:[['Vì sao bình phương sai số thay vì chỉ cộng lại?','Để lỗi âm và dương không triệt tiêu, để phạt nặng lỗi lớn, và để có đạo hàm mượt.'],['Nếu đầu vào x của một mẫu bằng 0, w có được cập nhật từ mẫu đó không?','Không, vì gradient bằng lệch × 0.']],
lam:'Chạy đoạn mã trên. Đổi tốc độ học thành 0,2 và quan sát w tăng vọt. Sau đó thêm nhiễu vào y xem w, b còn gần 2 và 1 không.',
src:[['Stanford','CS229 ghi chú 1: Supervised learning','http://cs229.stanford.edu/notes2021fall/cs229-notes1.pdf','ghi chú',1],['Stanford','CS229 lịch học đầy đủ (Fall 2021)','https://cs229.stanford.edu/syllabus-fall2021.html','lịch học',1]]},

{id:7,c:2,t:'Phân loại: từ điểm số đến xác suất',p:8,
hoi:'Đầu ra không phải con số mà là nhãn “mèo”, “chó”, “gà” thì làm thế nào?',
html:`<p>Mô hình vẫn tính ra các con số, gọi là <b>điểm thô</b> (logit), mỗi nhãn một điểm. Việc còn lại là đổi điểm thành xác suất.</p>
<h3>Hai nhãn: hàm sigmoid</h3>
<p class="ct">σ(z) = 1 / (1 + e^(−z))</p>
<p>Hàm này ép mọi số về khoảng 0 đến 1. Điểm 0 thành 0,5; điểm 2 thành khoảng 0,88; điểm −2 thành khoảng 0,12. Ghép với z = w·x + b, ta có <b>hồi quy logistic</b>. Tên gọi là hồi quy nhưng việc nó làm là phân loại.</p>
<h3>Nhiều nhãn: hàm softmax</h3>
<p class="ct">pᵢ = e^(zᵢ) / Σⱼ e^(zⱼ)</p>
<p>Điểm [2; 1; 0,1] cho ra mũ [7,39; 2,72; 1,11], tổng 11,21, xác suất [0,66; 0,24; 0,10]. Lũy thừa làm mọi số dương và phóng đại khoảng cách, phép chia làm tổng bằng 1. Hãy nhớ hàm này: nó nằm ở đầu ra của mọi LLM và trong lòng cơ chế attention.</p>
<div data-demo="sm"></div>
<h3>Bản chất: vạch một đường ranh giới</h3>
<p>Với hai đặc trưng, w·x + b = 0 là một đường thẳng chia mặt phẳng thành hai nửa. Vectơ w vuông góc với đường đó và chỉ về phía nhãn dương. Huấn luyện là xoay và dịch đường thẳng cho tới khi hai nhóm tách nhau.</p>
<p>Điểm mạnh và điểm yếu cùng nằm ở đây: ranh giới chỉ có thể thẳng. Nếu nhóm này nằm lọt trong lòng nhóm kia thì không đường thẳng nào tách được. Có hai lối ra: tự tay thêm đặc trưng mới, chẳng hạn khoảng cách tới tâm, hoặc để mạng nơ-ron tự học đặc trưng.</p>
<h3>Một sự trùng hợp đẹp</h3>
<p>Ghép softmax với cross-entropy, gradient theo điểm thô rút gọn thành <em>p − y</em>: xác suất đoán trừ đáp án. Vẫn là “lỗi”, y như bài 6. Vì vậy cùng một vòng lặp huấn luyện dùng được cho cả hai bài toán.</p>`,
nham:'“Ngưỡng luôn là 0,5.” Ngưỡng là quyết định của bạn, tùy cái giá của từng loại sai. Sàng lọc bệnh nặng thường đặt ngưỡng thấp để khỏi bỏ sót.',
q:[['Cộng 100 vào mọi điểm thô thì softmax đổi không?','Không. e^100 xuất hiện ở cả tử và mẫu nên triệt tiêu. Softmax chỉ quan tâm khoảng cách giữa các điểm.'],['Hồi quy logistic thất bại với kiểu dữ liệu nào?','Khi ranh giới đúng không thẳng, ví dụ một nhóm nằm vòng quanh nhóm kia.']],
lam:'Tính tay softmax của [0; 0; 0] và [10; 0; 0]. Nhận xét mô hình “lưỡng lự” và “chắc chắn” trông thế nào ở điểm thô.',
src:[['Stanford','CS231n bài 2: Linear Classifiers (2026)','https://cs231n.stanford.edu/slides/2026/lecture_2.pdf','slide',1],['Stanford','CS231n ghi chú: Linear classification','https://cs231n.github.io/linear-classify/','ghi chú',1],['Stanford','CS229 ghi chú 1','http://cs229.stanford.edu/notes2021fall/cs229-notes1.pdf','ghi chú',1]]},

{id:8,c:2,t:'Học hiểu hay học vẹt: khả năng tổng quát hóa',p:10,demo:'fit',
hoi:'Mô hình đúng 100% trên dữ liệu đã học. Vì sao đó có thể là tin xấu?',
html:`<p>Học sinh thuộc lòng đáp án đề cũ sẽ được điểm tối đa ở đề cũ và trượt đề mới. Mục tiêu của học máy là làm tốt trên dữ liệu <em>chưa từng thấy</em>. Mọi thứ khác chỉ là phương tiện.</p>
<h3>Hai kiểu hỏng ngược nhau</h3>
<ul><li><b>Học chưa tới</b> (underfit): mô hình quá đơn giản, sai cả trên dữ liệu đã học.</li><li><b>Học vẹt</b> (overfit): mô hình quá linh hoạt, học luôn cả nhiễu, sai trên dữ liệu mới.</li></ul>
<p>Kéo bậc của đa thức dưới đây. Sai số trên điểm học luôn giảm, còn sai số trên điểm mới giảm rồi tăng.</p>
<div data-demo="fit"></div>
<h3>Bản chất: đánh đổi giữa độ chệch và độ dao động</h3>
<p>Tưởng tượng bạn huấn luyện lại mô hình trên nhiều bộ dữ liệu khác nhau. <b>Độ chệch</b> cho biết trung bình các mô hình ấy lệch khỏi sự thật bao xa. <b>Độ dao động</b> cho biết chúng khác nhau nhiều thế nào. Mô hình đơn giản chệch nhiều nhưng ổn định, mô hình phức tạp thì ngược lại.</p>
<h3>Ba phần dữ liệu, ba nhiệm vụ</h3>
<p><b>Tập huấn luyện</b> để chỉnh tham số. <b>Tập kiểm định</b> để chọn giữa các mô hình. <b>Tập kiểm tra</b> chỉ dùng một lần cuối. Nếu bạn nhìn tập kiểm tra rồi sửa mô hình, nó đã trở thành tập kiểm định và điểm số không còn đáng tin. Khi dữ liệu ít, dùng <b>kiểm định chéo</b>: chia k phần, lần lượt giữ một phần để đo rồi lấy trung bình; k thường là 10.</p>
<h3>Cách chống học vẹt</h3>
<ul><li>Thêm dữ liệu. Thường hiệu quả nhất.</li><li><b>Điều chuẩn</b>: cộng λ·‖w‖² vào mất mát, buộc mô hình trả giá cho tham số lớn. Nhìn từ xác suất, đó là niềm tin trước rằng tham số nên nhỏ.</li><li>Dừng sớm khi sai số kiểm định bắt đầu tăng.</li></ul>
<h3>Chọn thước đo đúng</h3>
<p>Trong 1.000 người có 10 người bệnh, mô hình luôn nói “khỏe” đúng 99% mà vô dụng. Hãy dùng <b>precision</b> (trong số báo bệnh, bao nhiêu đúng) và <b>recall</b> (trong số người bệnh, tìm được bao nhiêu). Hạ ngưỡng thì recall tăng và precision thường giảm.</p>`,
nham:'“Mô hình càng to càng học vẹt.” Đúng với hình dung cổ điển, nhưng mạng rất lớn nhiều khi vẫn tổng quát tốt. Hiện tượng này còn đang được nghiên cứu, nên hãy tin tập kiểm định hơn là tin trực giác về kích thước.',
q:[['Sai số huấn luyện 1%, kiểm định 20%. Bệnh gì, làm gì?','Học vẹt. Thêm dữ liệu, điều chuẩn, giảm độ phức tạp hoặc dừng sớm.'],['Cả hai đều 20%, trong khi người làm chỉ sai 2%?','Học chưa tới. Dùng mô hình mạnh hơn, đặc trưng tốt hơn hoặc huấn luyện lâu hơn.'],['Lọc thư rác nên ưu tiên precision hay recall?','Thường là precision, vì đẩy nhầm thư quan trọng vào thùng rác tai hại hơn để lọt một thư rác.']],
lam:'Lấy một bài toán của bạn và viết ra: sai kiểu nào đắt hơn, nên đo bằng gì, và chia dữ liệu thế nào để tập kiểm tra không bị lộ.',
src:[['Stanford','CS229 ghi chú 5: Regularization and model selection','http://cs229.stanford.edu/notes2021fall/cs229-notes5.pdf','ghi chú',1],['Stanford','CS231n bài 3: Regularization and Optimization (2026)','https://cs231n.stanford.edu/slides/2026/lecture_3.pdf','slide',1]]},

{id:9,c:2,t:'Cây quyết định, phân cụm và giảm chiều',p:9,
hoi:'Dữ liệu dạng bảng, hoặc không có nhãn, thì dùng gì?',
html:`<p>Không phải bài toán nào cũng cần mạng nơ-ron. Với bảng số liệu cỡ vừa, nhóm phương pháp dựa trên cây vẫn là lựa chọn đầu tiên đáng thử vì nhanh, ít phải chuẩn hóa dữ liệu và dễ kiểm tra.</p>
<h3>Cây quyết định: trò chơi hai mươi câu hỏi</h3>
<p>Mỗi nút hỏi một câu như “diện tích trên 80 m²?”. Thuật toán thử các câu hỏi và chọn câu chia dữ liệu thành hai nhóm <em>thuần</em> nhất. Một cây sâu rất dễ học vẹt: nó có thể hỏi tới khi mỗi lá chỉ còn một mẫu.</p>
<h3>Bản chất của việc gộp nhiều mô hình</h3>
<ul><li><b>Rừng ngẫu nhiên</b>: trồng nhiều cây trên các mẫu dữ liệu khác nhau rồi lấy trung bình. Lỗi ngẫu nhiên của từng cây triệt tiêu bớt, tức là giảm <em>độ dao động</em>.</li><li><b>Boosting</b>: trồng các cây nhỏ nối tiếp, cây sau sửa phần cây trước còn sai, tức là giảm <em>độ chệch</em>.</li></ul>
<p>Hai kỹ thuật chữa đúng hai căn bệnh ở bài 8. Trung bình chỉ có ích khi các cây sai <em>khác nhau</em>; một trăm bản sao giống hệt vẫn sai như một.</p>
<h3>Không có nhãn: k-means</h3>
<ol><li>Đặt k tâm ngẫu nhiên.</li><li>Gán mỗi điểm vào tâm gần nhất.</li><li>Dời mỗi tâm về trung bình các điểm của nó.</li><li>Lặp bước 2 và 3 tới khi đứng yên.</li></ol>
<p>Mỗi bước đều làm tổng khoảng cách không tăng nên thuật toán chắc chắn dừng, nhưng có thể dừng ở lời giải chưa tốt. Vì vậy ta chạy nhiều lần với tâm ban đầu khác nhau.</p>
<div data-demo="km"></div>
<h3>Quá nhiều cột: PCA</h3>
<p>PCA tìm các hướng mà dữ liệu trải rộng nhất và chỉ giữ vài hướng đó. Giống như chọn góc chụp để cái bóng của vật thể giữ được nhiều hình dáng nhất. Các hướng ấy là vectơ riêng của ma trận hiệp phương sai. Hãy chuẩn hóa các cột trước, nếu không cột có đơn vị lớn sẽ lấn át.</p>
<p>Ý tưởng “nén dữ liệu xuống ít chiều mà giữ ý nghĩa” sẽ trở lại mạnh hơn nhiều ở bài 13 với tên embedding.</p>`,
nham:'“k-means tìm ra các nhóm có thật.” Nó luôn trả về đúng k nhóm, kể cả khi dữ liệu không có nhóm nào. Ý nghĩa của nhóm là do bạn kiểm chứng.',
q:[['Vì sao rừng ngẫu nhiên phải làm các cây khác nhau?','Trung bình chỉ khử được lỗi khi các lỗi không trùng nhau.'],['Khi nào nên thử cây trước mạng nơ-ron?','Khi dữ liệu dạng bảng, cỡ vừa, có các cột mang ý nghĩa rõ ràng.']],
lam:'Vẽ 12 điểm lên giấy thành ba cụm. Chạy k-means bằng tay với k = 3, rồi thử lại với tâm ban đầu đặt xấu và xem kết quả khác đi.',
src:[['Stanford','CS229 ghi chú 7a: k-means','http://cs229.stanford.edu/notes2021fall/cs229-notes7a.pdf','ghi chú',1],['Stanford','CS229 ghi chú 10: PCA','http://cs229.stanford.edu/notes2021fall/cs229-notes10.pdf','ghi chú',1],['Stanford','CS229 ghi chú: Decision trees','https://cs229.stanford.edu/notes_archive/cs229-notes-dt.pdf','ghi chú',1],['Stanford','CS229 ghi chú: Ensembling','https://cs229.stanford.edu/notes_archive/cs229-notes-ensemble.pdf','ghi chú',1]]}
];
