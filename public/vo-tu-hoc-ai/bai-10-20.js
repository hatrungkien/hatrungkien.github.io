// Bài 10–20: học sâu và mô hình ngôn ngữ lớn.
BAI.push(
{id:10,c:3,t:'Mạng nơ-ron và lan truyền ngược',p:11,
hoi:'Làm sao một hàm gồm hàng triệu số tự biết số nào gây ra lỗi?',
html:`<p>Bài 7 dừng ở chỗ ranh giới chỉ có thể thẳng. Mạng nơ-ron vượt qua bằng cách xếp nhiều lớp, mỗi lớp là một phép nhân ma trận rồi đi qua một hàm <em>không thẳng</em>:</p>
<p class="ct">h = ReLU(W₁x + b₁),  ŷ = W₂h + b₂</p>
<p><b>ReLU</b> đơn giản tới bất ngờ: giữ số dương, đổi số âm thành 0. Nhưng thiếu nó, hai lớp gộp lại thành một ma trận như đã thấy ở bài 3. Mỗi nơ-ron ReLU tạo ra một nếp gấp, nhiều nếp gấp ghép lại xấp xỉ được đường cong phức tạp.</p>
<h3>Bản chất: học luôn cả đặc trưng</h3>
<p>Ở bài 7 bạn phải tự nghĩ ra đặc trưng hay. Ở đây lớp giữa tự học đặc trưng sao cho lớp cuối chỉ cần vạch một đường thẳng. Đó là khác biệt cốt lõi giữa học sâu và học máy cổ điển.</p>
<h3>Lan truyền ngược, tính tay</h3>
<p>Một nơ-ron: x = 2, w = 3, b = 1, đáp án 10.</p>
<ul><li><b>Đi xuôi</b>: z = 3·2 + 1 = 7. a = ReLU(7) = 7. L = (7 − 10)² = 9.</li><li><b>Đi ngược</b>: dL/da = 2(7 − 10) = −6. ReLU đang mở nên dL/dz = −6. Rồi dL/dw = −6 · x = −12 và dL/db = −6.</li></ul>
<p>Cả hai đều âm, nên phải tăng w và b để L giảm. Đúng, vì ta đang đoán thấp.</p>
<p>Mỗi phép tính chỉ cần biết hai thứ: đạo hàm của riêng nó và tín hiệu lỗi từ phía sau gửi về. Nhân hai thứ rồi chuyển tiếp. Không nơi nào cần nhìn toàn cảnh, và vì thế nó mở rộng được tới hàng tỷ tham số.</p>
<div data-demo="bp"></div>
<h3>Vì sao phải đi ngược</h3>
<p>Ta có hàng triệu đầu vào (tham số) nhưng chỉ một đầu ra (mất mát). Đi từ đầu ra về, một lượt là có gradient của <em>tất cả</em>, tốn cỡ vài lần một lượt đi xuôi. Nếu nhích thử từng tham số thì cần hàng triệu lượt.</p>
<pre><code>import torch
w = torch.tensor(3., requires_grad=True)
b = torch.tensor(1., requires_grad=True)
L = (torch.relu(w * 2 + b) - 10) ** 2
L.backward()
print(w.grad, b.grad)   # -12 và -6</code></pre>`,
nham:'“Lan truyền ngược là thuật toán học.” Nó chỉ <em>tính gradient</em>. Việc cập nhật tham số là của thuật toán tối ưu ở bài 11.',
q:[['Nếu z âm thì w nhận gradient bao nhiêu?','Bằng 0, vì ReLU phẳng ở phía âm. Nơ-ron luôn âm với mọi mẫu sẽ không học được nữa, gọi là nơ-ron chết.'],['Vì sao không gán mọi trọng số ban đầu bằng 0?','Các nơ-ron trong một lớp sẽ giống hệt nhau, nhận gradient giống nhau và mãi giống nhau. Cần khởi tạo ngẫu nhiên để phá đối xứng.']],
lam:'Xem bài micrograd của Karpathy và tự viết lại lớp Value khoảng 100 dòng. Đây là bài thực hành đáng công nhất của cả chặng này.',
src:[['Karpathy','Neural Networks: Zero to Hero, bài 1: micrograd','https://youtu.be/VMj-3S1tku0','video',0],['Stanford','CS231n bài 4: Neural Networks and Backpropagation (2026)','https://cs231n.stanford.edu/slides/2026/lecture_4.pdf','slide',1],['Stanford','CS224N bài 3: Neural nets (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture03-neuralnets.pdf','slide',1],['Stanford','CS231n ghi chú: Backpropagation','http://cs231n.github.io/optimization-2','ghi chú',1]]},

{id:11,c:3,t:'Huấn luyện mạng sâu cho chạy được',p:10,
hoi:'Lý thuyết đúng rồi, sao mạng vẫn không học?',
html:`<p>Mạng sâu nhân hàng chục lần liên tiếp. Nhân mãi với số nhỏ hơn 1 thì tín hiệu tắt, lớn hơn 1 thì bùng nổ. 0,9 mũ 50 còn khoảng 0,005; 1,1 mũ 50 là khoảng 117. Hầu hết kỹ thuật dưới đây đều nhằm giữ tín hiệu ở cỡ vừa phải.</p>
<h3>Từ gradient descent đến AdamW</h3>
<ul><li><b>SGD</b>: tính gradient trên một nhóm nhỏ, thường 32 đến 128 mẫu, thay vì toàn bộ dữ liệu. Hướng đi nhiễu hơn nhưng mỗi bước rẻ hơn nhiều.</li><li><b>Momentum</b>: cộng dồn vận tốc như hòn bi lăn. Các hướng lắc qua lắc lại triệt tiêu, hướng nhất quán được tích lũy.</li><li><b>Adam</b>: thêm việc chia bước đi của từng tham số cho độ lớn gradient gần đây của nó, nên mỗi tham số có bước riêng.</li><li><b>AdamW</b>: tách phần kéo trọng số về 0 ra khỏi phần tính gradient. Đây là lựa chọn mặc định tốt. Thử bắt đầu với tốc độ học 0,001 hoặc 0,0005.</li></ul>
<div data-demo="opt"></div>
<h3>Tốc độ học nên thay đổi theo thời gian</h3>
<p>Lúc đầu tăng dần từ 0 (<b>khởi động</b>) để tránh nổ khi tham số còn ngẫu nhiên. Về sau giảm dần, chẳng hạn theo đường cosin, để đáp xuống êm.</p>
<h3>Bản chất của hai mảnh ghép xuất hiện khắp nơi</h3>
<ul><li><b>Kết nối tắt</b> (residual): đầu ra = x + F(x). Lớp chỉ cần học phần <em>chênh lệch</em>. Khi đi ngược, số 1 trong đạo hàm mở một đường cao tốc cho gradient chạy thẳng về các lớp đầu.</li><li><b>Chuẩn hóa</b> (batch norm, layer norm): đưa các số trong lớp về trung bình 0, độ lệch 1, rồi cho mạng tự học lại tỉ lệ. Các lớp sau khỏi phải đuổi theo thang đo luôn đổi. Transformer dùng layer norm vì nó tính riêng cho từng vị trí, không phụ thuộc các mẫu khác trong nhóm.</li></ul>
<p><b>Dropout</b> tắt ngẫu nhiên một số nơ-ron khi huấn luyện để mạng không dựa hẳn vào vài đường đi.</p>
<h3>Quy trình gỡ lỗi</h3>
<ol><li>Kiểm tra mất mát ban đầu. Phân loại 10 nhãn phải ở gần ln 10 ≈ 2,30.</li><li>Cho mạng học vẹt đúng một nhóm nhỏ. Không về gần 0 là mã có lỗi.</li><li>Tìm tốc độ học trên thang 0,1; 0,01; 0,001.</li><li>Lúc đó mới chạy đầy đủ và theo dõi cả hai đường huấn luyện, kiểm định.</li></ol>`,
nham:'“Mất mát không giảm thì phải đổi kiến trúc.” Thường thủ phạm là tốc độ học, dữ liệu sai nhãn hoặc lỗi mã. Kiểm tra những thứ rẻ trước.',
q:[['Mô hình 100 nhãn, mất mát lúc bắt đầu nên khoảng bao nhiêu?','ln 100 ≈ 4,61, vì đoán bừa đều nhau.'],['Vì sao kết nối tắt giúp mạng sâu?','Đạo hàm của x + F(x) luôn có số hạng 1 nên gradient không bị tắt dần qua nhiều lớp.']],
lam:'Lấy mạng nhỏ bất kỳ, cho nó học vẹt 10 mẫu. Sau đó cố ý đặt tốc độ học bằng 10 và 0,000001 để nhớ mặt hai đường mất mát hỏng.',
src:[['Stanford','CS231n bài 3: Regularization and Optimization (2026)','https://cs231n.stanford.edu/slides/2026/lecture_3.pdf','slide',1],['Stanford','CS231n bài 6: CNN Architectures (2026)','https://cs231n.stanford.edu/slides/2026/lecture_6.pdf','slide',1],['Karpathy','Zero to Hero, bài 4: Activations, Gradients, BatchNorm','https://youtu.be/P6sfmUTpUmc','video',0]]},

{id:12,c:3,t:'Mạng tích chập: dạy máy nhìn',p:8,
hoi:'Con mèo ở góc trái hay góc phải vẫn là con mèo. Làm sao đưa điều đó vào mô hình?',
html:`<p>Ảnh màu 200 × 200 có 120.000 con số. Nối hết vào một lớp 1.000 nơ-ron là 120 triệu tham số, và mạng phải học lại hình con mèo ở từng vị trí. Tích chập giải quyết cả hai chuyện.</p>
<h3>Một bộ lọc trượt khắp ảnh</h3>
<p>Bộ lọc là một ô nhỏ, ví dụ 3 × 3 số. Đặt nó lên một vùng ảnh, tính tích vô hướng, ghi lại một số, rồi trượt sang bên. Kết quả là bản đồ cho biết hoa văn đó xuất hiện mạnh ở đâu. Một bộ lọc có thể bắt cạnh dọc, bộ khác bắt cạnh ngang; các con số được học chứ không ai viết tay.</p>
<div data-demo="cnn"></div>
<h3>Bản chất: đưa hiểu biết về thế giới vào cấu trúc</h3>
<ul><li><b>Tính cục bộ</b>: các điểm gần nhau liên quan nhiều hơn các điểm xa.</li><li><b>Dùng chung trọng số</b>: hoa văn có ích ở đây thì cũng có ích ở kia.</li></ul>
<p>Tác dụng rất lớn. Trong ghi chú CS231n, lớp đầu của một mạng kiểu AlexNet cần khoảng 105,7 triệu tham số nếu không dùng chung, và chỉ 34.944 khi dùng chung. Giả định đúng về dữ liệu thay thế được rất nhiều dữ liệu.</p>
<h3>Tính kích thước đầu ra</h3>
<p class="ct">(W − F + 2P) / S + 1</p>
<p>W là cạnh ảnh, F cạnh bộ lọc, P phần đệm viền, S bước trượt. Ảnh 7, bộ lọc 3, không đệm, bước 1 cho ra 5. Đệm 1 thì giữ nguyên 7.</p>
<h3>Xếp chồng để nhìn rộng hơn</h3>
<p>Hai lớp 3 × 3 nối nhau nhìn được vùng 5 × 5, ba lớp nhìn được 7 × 7. Lớp đầu thấy cạnh, lớp giữa thấy hoa văn, lớp cuối thấy bộ phận và vật thể. <b>Gộp</b> (pooling) 2 × 2 giảm nửa mỗi cạnh để tiết kiệm tính toán.</p>
<h3>Trong thực tế: học chuyển giao</h3>
<p>Hiếm khi cần huấn luyện từ đầu. Lấy mạng đã học trên tập ảnh lớn, thay lớp cuối, huấn luyện lại trên vài trăm đến vài nghìn ảnh của bạn. Các lớp đầu đã biết cạnh và hoa văn nên dùng lại được. Ngày nay Vision Transformer cắt ảnh thành ô và xử lý như chuỗi từ, bạn sẽ hiểu sau bài 14.</p>`,
nham:'“Mạng nhìn thấy như người.” Nó có thể dựa vào nền ảnh thay vì vật thể. Hãy thử với ảnh ngoài bối cảnh quen thuộc trước khi tin.',
q:[['Ảnh 32 × 32, bộ lọc 5 × 5, đệm 2, bước 1 cho ra cạnh bao nhiêu?','(32 − 5 + 4) / 1 + 1 = 32.'],['Vì sao dùng chung trọng số giúp ít dữ liệu vẫn học được?','Ít tham số hơn, và mỗi vị trí trong ảnh đều góp thêm ví dụ cho cùng một bộ lọc.']],
lam:'Lấy ma trận 5 × 5 có nửa trái là 0, nửa phải là 1. Trượt bộ lọc [−1 0 1] theo hàng ngang và xem con số lớn xuất hiện đúng ở đâu.',
src:[['Stanford','CS231n ghi chú: Convolutional Networks','https://cs231n.github.io/convolutional-networks','ghi chú',1],['Stanford','CS231n bài 5: CNNs (2026)','https://cs231n.stanford.edu/slides/2026/lecture_5.pdf','slide',1],['MIT','6.S191 bài 3: Deep Computer Vision (2025)','https://www.youtube.com/watch?v=oGpzWAlP5p0','video',0]]},

{id:13,c:3,t:'Embedding và chuỗi: biến từ ngữ thành vị trí trong không gian',p:9,
hoi:'Làm sao máy biết “khách sạn” gần nghĩa với “nhà nghỉ”?',
html:`<p>Cách ghi đơn giản nhất là cho mỗi từ một ô riêng: “khách sạn” là [0, 1, 0, …], “nhà nghỉ” là [0, 0, 1, …]. Hai vectơ này vuông góc, tích vô hướng bằng 0, nên máy thấy chúng chẳng liên quan gì.</p>
<h3>Bản chất: nghĩa của từ nằm ở bạn bè của nó</h3>
<p>Ý tưởng của nhà ngôn ngữ học Firth: muốn hiểu một từ, hãy xem nó hay đi cùng những từ nào. “Đặt phòng ___ gần biển” nhận cả “khách sạn” lẫn “nhà nghỉ”, nên hai từ nên có vectơ gần nhau.</p>
<p><b>Word2vec</b> biến ý đó thành bài toán học. Trượt một cửa sổ qua văn bản, dùng từ ở giữa để đoán các từ xung quanh bằng softmax của tích vô hướng. Hai từ hay xuất hiện trong cùng bối cảnh bị kéo về cùng hướng. Không ai gắn nhãn nghĩa cả; nhãn chính là văn bản. Kiểu học này gọi là <b>tự giám sát</b>, và LLM dùng đúng mẹo đó.</p>
<p>Kết quả là <b>embedding</b>: vectơ vài trăm chiều mà khoảng cách mang ý nghĩa. Ngày nay cả câu, ảnh, sản phẩm đều có embedding. Tìm kiếm theo nghĩa ở bài 22 chỉ là tìm vectơ gần nhất.</p>
<h3>Từ một từ đến cả chuỗi: mạng hồi quy</h3>
<p>Thứ tự có nghĩa: “chó cắn người” khác “người cắn chó”. <b>RNN</b> đọc từng từ và giữ một trạng thái nhớ:</p>
<p class="ct">hₜ = tanh(W·hₜ₋₁ + U·xₜ)</p>
<p>Cùng một bộ trọng số dùng cho mọi bước, giống tích chập nhưng theo thời gian.</p>
<h3>Hai giới hạn mở đường cho Transformer</h3>
<ol><li><b>Quên xa</b>: gradient đi ngược qua nhiều bước là nhân nhiều lần, nên tắt dần như ở bài 11. LSTM thêm cổng để đỡ hơn nhưng không hết.</li><li><b>Phải tuần tự</b>: muốn tính bước 100 phải xong bước 99, nên không tận dụng được GPU.</li></ol>
<p>Thêm một nút cổ chai: khi dịch, cả câu nguồn bị ép vào đúng một vectơ. Giá mà mô hình được nhìn lại bất kỳ từ nào nó cần. Đó chính là attention.</p>`,
nham:'“Embedding hiểu nghĩa trung lập.” Nó học từ văn bản của con người nên mang theo cả định kiến trong đó. Hai từ trái nghĩa cũng có thể nằm gần nhau vì hay xuất hiện cùng bối cảnh.',
q:[['Vì sao gọi word2vec là tự giám sát?','Nhãn (các từ xung quanh) lấy thẳng từ văn bản, không cần người gắn.'],['Hai điểm yếu của RNN mà Transformer giải quyết?','Khó nhớ xa do gradient tắt dần, và phải tính tuần tự nên chậm trên GPU.']],
lam:'Viết năm câu có từ “bạc” với nghĩa khác nhau (kim loại, tóc, số phận). Một vectơ cố định cho mỗi từ sẽ gặp khó gì? Bài 14 có lời giải.',
src:[['Stanford','CS224N bài 2: Word Vectors (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture02-wordvecs.pdf','slide',1],['Stanford','CS224N bài 4: Language Models and RNNs (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture04-rnnlm.pdf','slide',1],['Karpathy','Zero to Hero, bài 2: makemore','https://youtu.be/PaCmpygFfXo','video',0]]},

{id:14,c:3,t:'Attention và Transformer',p:12,demo:'att',
hoi:'Kiến trúc đứng sau gần như mọi mô hình AI nổi tiếng hiện nay hoạt động ra sao?',
html:`<p>Trong câu “Con mèo không qua đường vì nó mệt”, để hiểu “nó” bạn liếc lại “con mèo”. <b>Attention</b> cho mỗi từ khả năng liếc lại đó, và để mô hình tự học nên liếc vào đâu.</p>
<h3>Ba vai: câu hỏi, nhãn, nội dung</h3>
<p>Mỗi từ sinh ra ba vectơ bằng ba ma trận học được:</p>
<ul><li><b>Query</b>: tôi đang tìm gì?</li><li><b>Key</b>: tôi có thể được tìm bằng gì?</li><li><b>Value</b>: nếu được chọn, tôi đưa ra thông tin gì?</li></ul>
<p class="ct">Attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V</p>
<p>Đọc từ trong ra: tích vô hướng đo mức hợp giữa câu hỏi và nhãn (bài 3), softmax biến thành tỉ lệ có tổng bằng 1 (bài 7), rồi lấy trung bình có trọng số của nội dung. Bạn đã biết từng mảnh.</p>
<div data-demo="att"></div>
<h3>Bản chất: tra cứu mềm</h3>
<p>Từ điển Python trả đúng một giá trị khi khóa khớp. Attention là từ điển <em>mềm</em>: mọi khóa đều khớp một phần, và kết quả là pha trộn theo mức khớp. Vì mềm nên có đạo hàm, vì có đạo hàm nên học được. Cũng nhờ vậy, vectơ của “bạc” sau attention đổi theo câu chứa nó.</p>
<p>Chia cho √d vì d càng lớn, tích vô hướng càng dễ lớn, softmax dồn hết vào một chỗ và gradient gần bằng 0.</p>
<h3>Ráp thành một khối Transformer</h3>
<ol><li><b>Attention nhiều đầu</b>: chạy song song vài bộ Q, K, V nhỏ. Mỗi đầu có thể chú ý một kiểu quan hệ.</li><li><b>Kết nối tắt và chuẩn hóa</b> từ bài 11.</li><li><b>Mạng truyền thẳng</b>: hai lớp áp dụng riêng cho từng vị trí. Attention trộn thông tin <em>giữa</em> các từ, phần này xử lý thông tin <em>trong</em> từng từ.</li><li>Lại kết nối tắt và chuẩn hóa. Chồng khối này nhiều lần.</li></ol>
<h3>Hai chi tiết không thể thiếu</h3>
<ul><li><b>Vị trí</b>: attention không biết thứ tự, xáo câu vẫn ra cùng kết quả. Phải đưa thông tin vị trí vào.</li><li><b>Mặt nạ nhân quả</b>: khi học đoán chữ tiếp theo, mỗi vị trí chỉ được nhìn về trước. Nếu không, mô hình chép đáp án.</li></ul>
<h3>Cái giá phải trả</h3>
<p>Mỗi từ so với mọi từ, nên chi phí tăng theo bình phương độ dài. 1.000 token là một triệu cặp, 10.000 token là một trăm triệu. Đổi lại, mọi vị trí tính cùng lúc được, rất hợp GPU.</p>`,
nham:'“Trọng số attention cho biết vì sao mô hình trả lời vậy.” Nó cho biết thông tin chảy đi đâu trong một đầu của một lớp, chưa phải lời giải thích cho cả quyết định.',
q:[['Bỏ mặt nạ nhân quả khi huấn luyện mô hình đoán chữ thì sao?','Mất mát xuống rất thấp vì mô hình nhìn thấy đáp án, nhưng khi sinh văn bản thật thì vô dụng.'],['Phần nào trộn thông tin giữa các từ, phần nào không?','Attention trộn giữa các vị trí. Mạng truyền thẳng xử lý từng vị trí riêng.'],['Văn bản dài gấp 3 thì số cặp attention tăng mấy lần?','9 lần.']],
lam:'Làm theo video “Let’s build GPT” của Karpathy, gần hai giờ. Bạn sẽ có một GPT nhỏ tự viết. Nếu chỉ làm một bài thực hành trong cả trang, hãy chọn bài này.',
src:[['Karpathy','Zero to Hero, bài 7: Let’s build GPT','https://www.youtube.com/watch?v=kCc8FmEb1nY','video',0],['Stanford','CS224N bài 5: Transformers (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture05-transformers.pdf','slide',1],['Stanford','CME 295 bài 1: Transformers (thu 2026)','https://www.youtube.com/watch?v=114i2Kz-LZA','video',0],['Stanford','CS231n bài 8: Attention and Transformers (2026)','https://cs231n.stanford.edu/slides/2026/lecture_8.pdf','slide',1]]},

{id:15,c:4,t:'Mô hình ngôn ngữ: token, đoán tiếp và lấy mẫu',p:9,demo:'temp',
hoi:'ChatGPT hay Claude viết ra câu trả lời bằng cách nào?',
html:`<p>Bằng cách đoán một mẩu chữ, ghép vào, rồi đoán mẩu tiếp. Về mặt toán, mô hình ngôn ngữ gán xác suất cho cả chuỗi bằng quy tắc nhân:</p>
<p class="ct">P(x₁ … xₙ) = Π P(xᵢ | x₁ … xᵢ₋₁)</p>
<h3>Token: mẩu chữ, không phải chữ</h3>
<p>Dùng cả từ thì từ điển phình ra và gặp từ lạ là bí. Dùng từng ký tự thì chuỗi quá dài. <b>BPE</b> chọn đường giữa: bắt đầu từ các byte, liên tục gộp cặp hay đi cùng nhau nhất. Từ phổ biến thành một token, từ hiếm bị cắt nhỏ.</p>
<div data-demo="bpe"></div>
<p>Nhiều tật của LLM bắt nguồn ở đây. Nó đếm chữ cái kém vì không nhìn thấy chữ cái. Tiếng Việt thường tốn nhiều token hơn tiếng Anh cho cùng nội dung, nên tốn tiền và chỗ hơn; mức chênh tùy bộ tách token.</p>
<h3>Bản chất: vì sao đoán chữ lại sinh ra năng lực</h3>
<p>Để đoán tốt chữ cuối trong “Thủ đô của Pháp là ___” phải nhớ sự kiện. Để đoán chữ cuối của một truyện trinh thám, “hung thủ là ___”, phải theo được lập luận. Nhiệm vụ thì đơn giản, nhưng làm nó <em>thật tốt</em> đòi hỏi mô hình nén được nhiều cấu trúc của thế giới vào tham số.</p>
<h3>Chọn token nào từ bảng xác suất</h3>
<ul><li><b>Tham lam</b>: luôn lấy cái cao nhất. Ổn định, dễ lặp.</li><li><b>Nhiệt độ T</b>: chia điểm thô cho T trước softmax. T nhỏ làm phân phối nhọn, hợp toán và mã. T lớn làm phẳng, hợp sáng tạo.</li><li><b>Top-p</b>: chỉ lấy mẫu trong nhóm nhỏ nhất có tổng xác suất đạt p, cắt bỏ phần đuôi vô nghĩa.</li></ul>
<div data-demo="temp"></div>
<h3>Hệ quả cần nhớ</h3>
<p>Mô hình sinh ra điều <em>có khả năng cao</em>, không phải điều <em>đã kiểm chứng</em>. Khi không biết, nó vẫn phải chọn một token, và câu trôi chảy nghe như thật. Đó là gốc của hiện tượng <b>bịa</b> (hallucination). Hạ nhiệt độ chỉ làm nó bịa ổn định hơn. Cách chữa ở bài 22: đưa nguồn vào.</p>`,
nham:'“Nhiệt độ 0 thì luôn đúng và luôn giống nhau.” Nó chỉ chọn khả năng cao nhất, vẫn có thể sai. Trong hệ thống thật, kết quả giữa các lần chạy cũng có thể hơi khác.',
q:[['Vì sao LLM hay đếm sai số chữ cái trong một từ?','Nó nhận token, tức mẩu nhiều chữ cái gộp lại, chứ không nhận từng chữ.'],['Tăng nhiệt độ làm gì với phân phối?','Làm phẳng, token ít khả năng hơn có thêm cơ hội được chọn.']],
lam:'Hỏi một LLM cùng câu hỏi năm lần. Ghi lại phần nào giữ nguyên và phần nào đổi. Phần hay đổi là nơi nên kiểm chứng.',
src:[['Stanford','CS329Z bài 2: LLMs for Builders (thu 2026)','https://web.stanford.edu/class/cs329z/slides/lecture02.pdf','slide',1],['Stanford','CS336 bài 1: Overview and tokenization (2026)','https://cs336.stanford.edu/lectures/?trace=lecture_01','bài giảng',0],['Stanford','CME 295 bài 2: Large Language Models (thu 2026)','https://www.youtube.com/watch?v=GaIeu3npx04','video',0],['Karpathy','Zero to Hero, bài 8: GPT Tokenizer','https://youtu.be/zduSFxRajkE','video',0]]},

{id:16,c:4,t:'Tiền huấn luyện: dữ liệu và định luật quy mô',p:9,
hoi:'Có một khoản tiền tính toán cố định, nên làm mô hình to hơn hay cho đọc nhiều hơn?',
html:`<p><b>Tiền huấn luyện</b> là giai đoạn đắt nhất: cho mô hình đoán token tiếp theo trên hàng nghìn tỷ token. Kết quả là <b>mô hình nền</b>, biết rất nhiều nhưng chưa biết trả lời câu hỏi, vì nó chỉ quen viết tiếp văn bản.</p>
<h3>Dữ liệu là một dây chuyền lọc</h3>
<p>Văn bản web thô rất bẩn. Quy trình quen thuộc: tách chữ khỏi HTML, lọc theo luật, lọc theo chất lượng, nhận diện ngôn ngữ, <b>khử trùng lặp</b>, rồi pha trộn các nguồn theo tỉ lệ. Khử trùng lặp quan trọng hơn vẻ ngoài: đoạn lặp nhiều lần vừa phí tính toán vừa khiến mô hình thuộc lòng, kể cả thông tin riêng tư. Dữ liệu cũng kéo theo câu hỏi bản quyền còn chưa ngã ngũ.</p>
<h3>Định luật quy mô</h3>
<p>Khi tăng tham số, dữ liệu và tính toán cùng nhau, mất mát giảm theo một đường rất đều trên thang logarit. Nhờ đó người ta chạy vài mô hình nhỏ rồi ngoại suy mô hình lớn, thay vì đánh cược.</p>
<p>Ước lượng nhanh chi phí huấn luyện:</p>
<p class="ct">số phép tính ≈ 6 × số tham số × số token</p>
<h3>Bản chất: cân bằng giữa não to và đọc nhiều</h3>
<div class="scroll"><table><thead><tr><th>Mô hình</th><th>Tham số</th><th>Token</th><th>Token mỗi tham số</th></tr></thead><tbody><tr><td>GPT-3</td><td>175 tỷ</td><td>300 tỷ</td><td>khoảng 1,7</td></tr><tr><td>Chinchilla</td><td>70 tỷ</td><td>1.400 tỷ</td><td>20</td></tr></tbody></table></div>
<p>Chinchilla nhỏ hơn mà tốt hơn, vì các mô hình trước đó quá to so với lượng dữ liệu được đọc. Tỉ lệ 20 tối ưu cho <em>chi phí huấn luyện</em>. Nếu mô hình sẽ phục vụ rất nhiều người, làm nhỏ hơn và cho đọc nhiều hơn mức đó lại có lợi, vì mỗi lần chạy rẻ hơn.</p>
<div data-demo="sca"></div>
<h3>Bên trong mô hình hiện đại</h3>
<p><b>Mixture of experts</b> (MoE) chia phần truyền thẳng thành nhiều “chuyên gia” và mỗi token chỉ đi qua vài chuyên gia. Tổng tham số lớn nhưng chi phí mỗi token nhỏ. Cái giá là hệ thống phân tán phức tạp hơn.</p>`,
nham:'“Cứ to hơn là thông minh hơn.” Quy mô chỉ có ích khi dữ liệu và tính toán tăng tương xứng, và mất mát thấp hơn không tự động thành hữu ích hơn trong việc cụ thể.',
q:[['Mô hình 7 tỷ tham số theo tỉ lệ 20 nên đọc bao nhiêu token?','Khoảng 140 tỷ.'],['Vì sao nhiều nhóm cố ý huấn luyện quá tỉ lệ 20?','Tổng chi phí gồm cả phục vụ. Mô hình nhỏ đọc nhiều tốn thêm lúc huấn luyện nhưng rẻ mỗi lần dùng.']],
lam:'Dùng công thức trên, tính số phép tính cho mô hình 1 tỷ tham số đọc 20 tỷ token (đáp án: 1,2 × 10²⁰). Nếu GPU làm được 10¹⁴ phép mỗi giây thì mất bao nhiêu ngày? (Khoảng 14 ngày.)',
src:[['Stanford','CS224N bài 7: Pretraining (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture07-pretraining.pdf','slide',1],['Stanford','CS336 bài 9: Scaling laws (2026)','https://github.com/stanford-cs336/lectures/blob/main/lecture_09.pdf','slide',1],['Stanford','CS336 bài 14: Data filtering, deduplication (2026)','https://cs336.stanford.edu/lectures/?trace=lecture_14','bài giảng',0],['Bài báo','Training Compute-Optimal LLMs (Chinchilla)','https://arxiv.org/abs/2203.15556','bài báo',1]]},

{id:17,c:4,t:'Hậu huấn luyện: từ mô hình nền đến trợ lý',p:10,
hoi:'Điều gì biến máy viết tiếp văn bản thành trợ lý biết nghe lời?',
html:`<p>Hỏi mô hình nền “Thủ đô Pháp là gì?”, nó có thể viết tiếp “Thủ đô Đức là gì?”, vì trên mạng các câu hỏi hay đi thành danh sách. Hậu huấn luyện sửa điều đó qua hai bước.</p>
<h3>Bước 1: tinh chỉnh theo chỉ dẫn (SFT)</h3>
<p>Cho mô hình học các cặp (yêu cầu, câu trả lời tốt), vẫn bằng cross-entropy. Nó học được <em>hình dạng</em> của một câu trả lời. Giới hạn: viết mẫu rất tốn công, và với câu hỏi mở thì không có một đáp án đúng duy nhất.</p>
<h3>Bước 2: học theo sở thích của con người</h3>
<p>So sánh dễ hơn viết. Cho người xem hai câu trả lời và chọn câu tốt hơn.</p>
<ul><li><b>RLHF</b>: dùng các lựa chọn đó huấn luyện một <b>mô hình phần thưởng</b>, rồi dùng học tăng cường để LLM đạt điểm cao. Luôn kèm một khoản phạt nếu đi quá xa mô hình ban đầu.</li><li><b>DPO</b>: chứng minh được rằng có thể bỏ mô hình phần thưởng. Chỉ cần tăng xác suất câu được chọn và giảm câu bị loại, so với mô hình gốc:</li></ul>
<p class="ct">L = −ln σ( β · [ ln π(tốt)/π₀(tốt) − ln π(kém)/π₀(kém) ] )</p>
<p>Nhìn kỹ, đây là hồi quy logistic của bài 7, với điểm số là mức mô hình mới thích câu tốt hơn mô hình cũ. DPO đơn giản và ổn định hơn nên được dùng rộng rãi trong giới mã nguồn mở.</p>
<h3>Bản chất: tối ưu thước đo thay vì mục tiêu</h3>
<p>Mô hình phần thưởng chỉ là bản sao gần đúng của ý muốn con người. Ép quá mạnh, LLM sẽ tìm kẽ hở: nói dài, nói chắc nịch, nịnh người hỏi. Đó là <b>khai thác phần thưởng</b>. Khoản phạt đi xa tồn tại chính vì lý do này.</p>
<h3>Tinh chỉnh rẻ: LoRA</h3>
<p>Thay vì sửa cả ma trận W, giữ nguyên W và học thêm hai ma trận mỏng: W + B·A. Với cạnh 4.096 và hạng 8, số tham số cần học giảm từ 16,8 triệu xuống 65.536, tức khoảng 0,4%. Giả định phía sau là thay đổi cần thiết khi tinh chỉnh nằm trong một không gian ít chiều.</p>
<div data-demo="lora"></div>`,
nham:'“Muốn mô hình biết tài liệu công ty thì tinh chỉnh.” Tinh chỉnh dạy <em>cách cư xử</em> tốt hơn dạy <em>sự kiện</em>. Kiến thức hay thay đổi nên đưa vào bằng RAG ở bài 22.',
q:[['Vì sao hỏi “câu nào tốt hơn” thay vì chấm điểm 1 đến 10?','So sánh cặp nhất quán hơn. Thang điểm mỗi người hiểu một kiểu.'],['Vì sao cần phạt khi mô hình đi xa bản gốc?','Để nó không khai thác lỗ hổng của mô hình phần thưởng và không quên năng lực đã có.']],
lam:'Tìm một mô hình có cả bản nền và bản chỉ dẫn (tên thường có chữ “instruct”). Đưa cùng một câu hỏi cho cả hai và so sánh.',
src:[['Stanford','CS224N bài 8: Post-training (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture08-posttraining.pdf','slide',1],['Stanford','CS224N bài 9: Prompting and PEFT (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture09-peft.pdf','slide',1],['Stanford','CME 295 bài 3: LLM training (thu 2026)','https://www.youtube.com/watch?v=S3bCDcJhz4s','video',0]]},

{id:18,c:4,t:'Học tăng cường và mô hình biết suy luận',p:11,
hoi:'Các mô hình “suy nghĩ” trước khi trả lời được dạy bằng cách nào?',
html:`<h3>Học tăng cường trong ba câu</h3>
<p>Một <b>tác tử</b> ở một <b>trạng thái</b>, chọn <b>hành động</b>, nhận <b>phần thưởng</b>. Không ai chỉ đáp án, chỉ có điểm. Mục tiêu là tìm <b>chính sách</b>, tức cách chọn hành động, cho tổng điểm cao nhất.</p>
<p>Với LLM: trạng thái là chữ đã có, hành động là token tiếp theo, chính sách chính là mô hình.</p>
<h3>Bản chất của policy gradient: làm nhiều hơn điều đã thành công</h3>
<ol><li>Cho mô hình tự viết nhiều lời giải.</li><li>Chấm điểm từng lời giải.</li><li>Tăng xác suất lời giải điểm cao, giảm lời giải điểm thấp.</li></ol>
<p>Điểm tuyệt đối gây nhiễu, vì nếu bài nào cũng được 9 điểm thì mọi thứ đều được khuyến khích. Nên ta trừ một mốc so sánh. Điểm sau khi trừ gọi là <b>lợi thế</b>: tốt hơn mức thường bao nhiêu.</p>
<h3>PPO và GRPO</h3>
<ul><li><b>PPO</b> huấn luyện thêm một mạng để đoán mốc so sánh, và <em>cắt</em> mức thay đổi mỗi lần cập nhật. Mô hình ban đầu vốn đã giỏi nên một bước quá dài có thể phá hỏng nó.</li><li><b>GRPO</b> bỏ mạng phụ đó. Với mỗi đề, sinh một nhóm lời giải và lấy trung bình nhóm làm mốc.</li></ul>
<p>Ví dụ bốn lời giải được điểm [1, 0, 0, 1]. Trung bình 0,5, độ lệch chuẩn 0,5, lợi thế là [+1, −1, −1, +1]. Hai lời giải đúng được khuyến khích, hai lời giải sai bị giảm. Hạn chế: mọi token trong một lời giải nhận cùng lợi thế, kể cả bước sai trong bài may mắn ra đáp số đúng.</p>
<div data-demo="grpo"></div>
<h3>Phần thưởng kiểm chứng được mở ra mô hình suy luận</h3>
<p>Sở thích con người thì mơ hồ, nhưng đáp số toán hay bài kiểm tra mã thì đúng sai rõ ràng. Học với loại điểm này (<b>RLVR</b>) khó bị lừa hơn và mở rộng được. Mô hình tự phát hiện rằng viết dài ra, kiểm tra lại, thử hướng khác thì đúng nhiều hơn.</p>
<p>Vì sao viết ra lại giúp? Mỗi token chỉ được một lượng tính toán cố định. Viết các bước trung gian vừa cho thêm lượt tính, vừa cho chỗ ghi kết quả tạm để các bước sau đọc lại.</p>
<h3>Đổi tính toán lúc trả lời lấy chất lượng</h3>
<ul><li><b>Tự nhất quán</b>: giải nhiều lần rồi lấy đáp số xuất hiện nhiều nhất.</li><li><b>Lấy nhiều mẫu và kiểm tra</b>: nếu có máy chấm, chỉ cần một mẫu đúng.</li></ul>`,
nham:'“Phần suy nghĩ in ra chính là suy nghĩ thật.” Nó hữu ích và có ảnh hưởng tới đáp án, nhưng không bảo đảm phản ánh đầy đủ điều diễn ra bên trong.',
q:[['Nhóm điểm [1, 1, 1, 1] dạy mô hình điều gì trong GRPO?','Không gì cả, lợi thế đều bằng 0. Đề quá dễ. Đề có lời giải lúc đúng lúc sai mới dạy được nhiều.'],['Vì sao RLVR hợp với toán và mã hơn với thơ?','Toán và mã có cách chấm tự động, rõ ràng. Thơ thì không.']],
lam:'Lấy một bài toán đố khó vừa. Yêu cầu LLM chỉ đưa đáp số, rồi yêu cầu giải từng bước. Lặp mỗi kiểu năm lần và so tỉ lệ đúng.',
src:[['Stanford','CME 295 bài 4: Reinforcement learning with LLMs (thu 2026)','https://cme295.stanford.edu/slides/fall26-cme295-lecture4.pdf','slide',1],['Stanford','Video CME 295 bài 4','https://www.youtube.com/watch?v=3Vaj0Oka_t4','video',0],['Stanford','CS336 bài 16: Post-training, RLVR (2026)','https://github.com/stanford-cs336/lectures/blob/main/lecture_16.pdf','slide',1],['MIT','6.S191 bài 5: Deep Reinforcement Learning (2025)','https://www.youtube.com/watch?v=to-lHJfK4pw','video',0],['Stanford','CS224N bài 12: Reasoning 1 (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture12-reasoning-part1.pdf','slide',1]]},

{id:19,c:4,t:'Hệ thống: GPU, bộ nhớ và tốc độ',p:11,demo:'mem',
hoi:'Vì sao chạy mô hình lớn lại đắt, và người ta làm nó rẻ đi thế nào?',
html:`<p>Bắt đầu bằng một phép nhân: <b>bộ nhớ = số tham số × số byte mỗi tham số</b>. Mô hình 100 tỷ tham số ở 2 byte cần 200 GB chỉ để chứa trọng số. Lúc huấn luyện còn phải giữ gradient, trạng thái của Adam và các giá trị trung gian.</p>
<div data-demo="mem"></div>
<h3>Bản chất: nút cổ chai thường là chuyển dữ liệu, không phải tính</h3>
<p>GPU tính nhanh hơn nhiều so với tốc độ lấy số từ bộ nhớ. Sinh văn bản có hai pha:</p>
<ul><li><b>Đọc đề</b> (prefill): xử lý mọi token đầu vào cùng lúc, bị giới hạn bởi sức tính.</li><li><b>Viết</b> (decode): mỗi lần một token, phải kéo toàn bộ trọng số qua chỉ để ra một token, bị giới hạn bởi bộ nhớ.</li></ul>
<p>Vì thế người ta đo riêng <b>thời gian tới token đầu</b> và <b>thời gian mỗi token sau</b>.</p>
<h3>KV cache: đừng tính lại quá khứ</h3>
<p>Key và Value của token cũ không đổi, nên lưu lại. Mỗi token mới chỉ cần tính phần của nó. Cái giá là bộ nhớ:</p>
<p class="ct">2 × số lớp × số đầu KV × chiều mỗi đầu × số token × byte</p>
<p>Với 32 lớp, 32 đầu, 128 chiều, 2 byte: mỗi token tốn 0,5 MB, và 8.192 token tốn 4 GB cho <em>một</em> cuộc trò chuyện. Cho các đầu Query dùng chung ít đầu KV hơn (GQA), ví dụ 8 thay vì 32, thì còn 1 GB. PagedAttention chia cache thành khối nhỏ để khỏi lãng phí chỗ trống.</p>
<h3>Lượng tử hóa: ghi số bằng ít bit hơn</h3>
<p>Ánh xạ số thực sang số nguyên: r ≈ S × (q − Z), với S là bước chia và Z là điểm ứng với 0. Mô hình 7 tỷ tham số cần 14 GB ở 16 bit, 7 GB ở 8 bit, 3,5 GB ở 4 bit. Nhờ đó mô hình chạy được trên máy cá nhân, đổi lấy chút độ chính xác.</p>
<div data-demo="lt"></div>
<h3>Giải mã suy đoán: để mô hình nhỏ đoán trước</h3>
<p>Mô hình nhỏ viết nháp vài token, mô hình lớn kiểm tra tất cả trong một lượt. Token được nhận với xác suất min(1, p/q), trong đó p là xác suất của mô hình lớn và q của mô hình nhỏ. Luật này bảo đảm kết quả có đúng phân phối của mô hình lớn, chỉ nhanh hơn.</p>
<h3>Khi một GPU không đủ</h3>
<ul><li><b>Song song dữ liệu</b>: mỗi GPU một phần dữ liệu, rồi gộp gradient. ZeRO chia nhỏ các bản sao thừa.</li><li><b>Song song mô hình</b>: cắt từng ma trận (tensor) hoặc chia theo lớp (pipeline).</li></ul>
<p>Cắt càng nhỏ, thời gian các GPU nói chuyện với nhau càng chiếm phần lớn.</p>`,
nham:'“GPU báo bận 100% là đã dùng hết sức.” Nó có thể chỉ đang chờ bộ nhớ. Hãy so tốc độ thật với tốc độ lý thuyết.',
q:[['Mô hình 13 tỷ tham số ở 4 bit cần bao nhiêu bộ nhớ cho trọng số?','13 × 0,5 = 6,5 GB, chưa kể KV cache.'],['Giải mã suy đoán có làm giảm chất lượng không?','Không, nếu dùng đúng luật chấp nhận. Mô hình nháp kém chỉ làm nó chậm hơn.']],
lam:'Xem máy bạn có bao nhiêu bộ nhớ, dùng công cụ trên để ước lượng mô hình lớn nhất chạy được ở 4 bit, rồi thử chạy một mô hình mở cỡ nhỏ.',
src:[['Stanford','CME 295 bài 5: LLM systems (thu 2026)','https://cme295.stanford.edu/slides/fall26-cme295-lecture5.pdf','slide',1],['MIT','6.5940 bài 5: Quantization I (thu 2026)','https://www.youtube.com/watch?v=Qg_3N8pdK9s','video',0],['MIT','6.5940 bài 13: LLM Quantization and Deployment (thu 2026)','https://www.youtube.com/watch?v=8TbTEyeQd8I','video',0],['Stanford','CS336 bài 10: Inference (2026)','https://cs336.stanford.edu/lectures/?trace=lecture_10','bài giảng',0],['CMU','15-779 ML Systems, LLM Edition: tài liệu','https://www.cs.cmu.edu/~zhihaoj2/15-779/materials.html','tài liệu',0]]},

{id:20,c:4,t:'Mô hình sinh ảnh và đa phương thức',p:9,
hoi:'Từ một màn hình nhiễu, làm sao ra được bức ảnh theo lời mô tả?',
html:`<p>Phá thì dễ, xây thì khó. Thêm nhiễu vào ảnh cho tới khi thành cát bụi là việc ai cũng làm được. <b>Mô hình khuếch tán</b> học chiều ngược lại, mỗi lần gỡ một chút nhiễu.</p>
<h3>Công thức gọn của rectified flow</h3>
<p>Lấy ảnh thật x, nhiễu z và thời điểm t từ 0 đến 1. Pha trộn chúng, rồi bắt mạng đoán hướng đi từ ảnh sang nhiễu:</p>
<p class="ct">xₜ = (1 − t)·x + t·z,  mục tiêu v = z − x</p>
<p>Mất mát là bình phương sai lệch, y như bài 6. Lúc tạo ảnh, bắt đầu từ nhiễu thuần ở t = 1 và đi ngược v từng bước nhỏ, khoảng vài chục bước, về t = 0.</p>
<div data-demo="kt"></div>
<h3>Bản chất: chia một việc bất khả thi thành nhiều việc dễ</h3>
<p>Nhảy thẳng từ nhiễu ra ảnh thì có vô số ảnh hợp lệ, mạng sẽ đoán trung bình của chúng, tức một vệt mờ. Đi từng bước nhỏ thì mỗi bước chỉ cần quyết định một chút, và các quyết định sớm thu hẹp khả năng cho bước sau. LLM viết từng token cũng vì lẽ đó.</p>
<h3>Ba mảnh ghép làm nên máy vẽ hiện đại</h3>
<ul><li><b>Không gian nén</b>: một bộ mã hóa thu ảnh thành bản nhỏ, khuếch tán chạy trên bản nhỏ, rồi giải mã ra ảnh lớn. Rẻ hơn nhiều.</li><li><b>Điều kiện bằng chữ</b>: embedding của câu mô tả đi vào mạng qua attention.</li><li><b>Dẫn hướng</b> (CFG): đoán hai lần, có và không có mô tả, rồi đi quá đà về phía mô tả: v = v₀ + w·(v₁ − v₀). w lớn thì bám lời hơn nhưng kém đa dạng, và tốn gấp đôi tính toán.</li></ul>
<p>Mạng bên trong ngày nay thường là Transformer, xử lý các ô ảnh như token.</p>
<h3>Mô hình vừa đọc vừa nhìn</h3>
<p>Cắt ảnh thành ô, biến mỗi ô thành vectơ, chiếu sang cùng không gian với token chữ rồi đưa cả hai vào Transformer. Với mô hình, ảnh chỉ là một đoạn token nữa. <b>CLIP</b> học không gian chung này bằng cách kéo ảnh và chú thích đúng lại gần nhau, đẩy cặp sai ra xa.</p>`,
nham:'“Máy ghép các mảnh ảnh có sẵn.” Nó không lưu kho ảnh để cắt dán mà học hướng gỡ nhiễu. Dù vậy nó vẫn có thể nhớ và tái tạo gần nguyên ảnh lặp nhiều trong dữ liệu, nên câu hỏi bản quyền là có thật.',
q:[['Vì sao không cho mạng nhảy một bước từ nhiễu ra ảnh?','Có quá nhiều ảnh hợp lệ nên dự đoán tốt nhất theo bình phương sai số là trung bình của chúng, một ảnh mờ. Có thể rút còn ít bước bằng kỹ thuật chưng cất riêng.'],['Tăng trọng số dẫn hướng w thì sao?','Ảnh bám mô tả hơn nhưng kém đa dạng, quá tay thì trông giả.']],
lam:'Trong một công cụ tạo ảnh cho chỉnh số bước và mức dẫn hướng, giữ nguyên hạt giống rồi thay từng thông số. Ghi lại điều bạn thấy.',
src:[['Stanford','CS231n bài 14: Generative Models 2 (2026)','https://cs231n.stanford.edu/slides/2026/lecture_14.pdf','slide',1],['Stanford','CS231n bài 16: Vision and Language (2026)','https://cs231n.stanford.edu/slides/2026/lecture_16.pdf','slide',1],['MIT','6.S191 bài 4: Deep Generative Modeling (2025)','https://www.youtube.com/watch?v=SdTZAMDKrNY','video',0],['MIT','6.5940 bài 17: Diffusion Model I (thu 2026)','https://www.youtube.com/watch?v=Vpztdp3O0cg','video',0]]}
);
