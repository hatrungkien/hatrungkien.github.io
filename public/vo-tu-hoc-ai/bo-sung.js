// Phần đào sâu, câu hỏi thêm, lời giải "Làm thử" và nguồn thêm cho bài 1–29.
// Gộp vào BAI ở cuối tệp. Câu hỏi thêm luôn nối vào SAU câu cũ, vì lịch ôn tập nhớ theo số thứ tự câu.
self.THEM = {
1:{dao:`<h3>Đào sâu: cùng bốn phần, ba kiểu tín hiệu</h3>
<p>Các cách học chỉ khác nhau ở chỗ mô hình nhận được <em>tín hiệu gì</em> để biết mình sai.</p>
<div class="scroll"><table><thead><tr><th>Kiểu học</th><th>Tín hiệu</th><th>Gặp ở bài</th></tr></thead><tbody><tr><td>Có giám sát</td><td>Đáp án cho từng mẫu</td><td>6 đến 12</td></tr><tr><td>Tự giám sát</td><td>Một phần dữ liệu làm đáp án cho phần còn lại</td><td>13 đến 16</td></tr><tr><td>Không giám sát</td><td>Không có đáp án, chỉ có cấu trúc</td><td>9, 31</td></tr><tr><td>Tăng cường</td><td>Điểm số sau khi hành động</td><td>18, 32</td></tr></tbody></table></div>
<p>Một LLM hiện đại dùng gần hết: tự giám sát khi tiền huấn luyện, có giám sát khi học theo chỉ dẫn, tăng cường khi học suy luận.</p>`,
q:[['LLM được tiền huấn luyện theo kiểu học nào, và nhãn lấy từ đâu?','Tự giám sát. Nhãn của mỗi vị trí chính là token kế tiếp trong văn bản.'],['Bốn câu hỏi nên đặt ra khi gặp một mô hình lạ là gì?','Dữ liệu là gì, mô hình có dạng gì, hàm mất mát đo cái gì, và nó được tối ưu bằng cách nào.']],
giai:'Ví dụ với ứng dụng gợi ý video: dữ liệu là lịch sử xem, thứ cần đoán là khả năng bạn xem hết một video. “Sai” ở đây là đoán bạn thích mà bạn lướt qua. Để ý rằng “xem hết” không giống “thấy có ích”. Thước đo lệch khỏi điều thật sự muốn là chủ đề sẽ trở lại ở bài 17 và 26.'},
2:{dao:`<h3>Đào sâu: phát thanh, thứ vừa tiện vừa gây lỗi</h3>
<p>Khi hai mảng khác hình dạng, NumPy so từ chiều <em>cuối</em> ngược lên. Hai chiều hợp nhau nếu bằng nhau hoặc một bên là 1; bên có 1 được lặp ra cho đủ. Quy tắc này tên là <b>broadcasting</b>.</p>
<pre><code>X = np.ones((32, 10))
print((X - X.mean(axis=0)).shape)   # (32, 10): trừ trung bình từng cột

y  = np.ones((32, 1))               # đáp án dạng cột
yh = np.ones(32)                    # dự đoán dạng phẳng
print((yh - y).shape)               # (32, 32)  ← không báo lỗi!</code></pre>
<p>Đoạn cuối là một lỗi kinh điển: mất mát vẫn ra một con số, mô hình vẫn “học”, chỉ là học sai. Hãy thêm <code>assert yh.shape == y.shape</code> trước khi trừ.</p>`,
q:[['Mảng (32, 1) trừ mảng (32,) cho ra hình dạng gì?','(32, 32). Không có lỗi nào được báo, nên phải tự kiểm tra hình dạng.']],
giai:'<code>def tom_tat(ds): return min(ds), max(ds), sum(ds)/len(ds)</code>. Thử với danh sách rỗng: hàm sẽ báo lỗi. Quyết định trước hàm nên làm gì trong trường hợp đó là thói quen tốt.'},
3:{dao:`<h3>Đào sâu: đọc phép nhân ma trận theo ba cách</h3>
<ol><li><b>Theo hàng</b>: mỗi số của kết quả là một tích vô hướng giữa hàng của A và cột của B. Cách này để tính tay.</li><li><b>Theo cột</b>: A·x là tổng các cột của A, mỗi cột nhân với một số trong x. Cách này cho biết đầu ra <em>chỉ có thể</em> nằm ở đâu: trong không gian do các cột của A tạo ra.</li><li><b>Theo lô</b>: X·W với X chứa 32 mẫu theo hàng nghĩa là cùng một cái máy W áp lên cả 32 mẫu một lúc.</li></ol>
<p>Cách đọc thứ hai giải thích LoRA ở bài 17. Ma trận hạng 8 dù rộng 4.096 vẫn chỉ đẩy đầu ra theo 8 hướng độc lập.</p>`,
q:[['Hạng của một ma trận cho biết điều gì?','Số hướng độc lập mà đầu ra có thể đi theo. Ma trận to nhưng hạng thấp chỉ tạo được ít hướng.'],['Khi nào nên dùng cosine thay cho tích vô hướng?','Khi chỉ quan tâm hướng, không muốn độ dài vectơ ảnh hưởng. Nếu các vectơ đã được chuẩn hóa về độ dài 1 thì hai cách cho cùng thứ hạng.']],
giai:'Ví dụ (cay, ngọt, giá) theo thang 0 đến 5: bún bò [4, 1, 2], lẩu Thái [5, 2, 4], chè [0, 5, 1]. Cosine giữa bún bò và lẩu Thái là 30 / (4,58 × 6,71) ≈ 0,98. Giữa bún bò và chè là 7 / (4,58 × 5,10) ≈ 0,30. Nếu “giá” ghi bằng nghìn đồng thay vì 0 đến 5, nó sẽ lấn át hai cột kia. Đó là lý do phải đưa các cột về cùng thang đo.'},
4:{dao:`<h3>Đào sâu: tự kiểm tra một đạo hàm</h3>
<p>Có hai cách tính gradient. Tính bằng công thức thì nhanh và đúng tuyệt đối nhưng dễ viết sai. Nhích thử thì chậm và gần đúng nhưng gần như không thể viết sai. Người làm thực tế dùng cách một để chạy và cách hai để <em>soát</em> cách một:</p>
<p class="ct">f′(w) ≈ [f(w + h) − f(w − h)] / 2h,  h ≈ 0,0001</p>
<p>Ghi chú CS231n so ba chiến lược trên bộ ảnh CIFAR-10 với một mô hình tuyến tính: chọn tham số ngẫu nhiên rồi giữ bộ tốt nhất đạt khoảng 15,5%; nhích ngẫu nhiên và chỉ giữ bước nào làm giảm mất mát đạt khoảng 21,4%. Đi theo gradient thì không phải đoán hướng nữa.</p>
<h3>Vì sao tốc độ học có ngưỡng</h3>
<p>Với f(w) = (w − 3)², mỗi bước nhân khoảng cách tới đáy với (1 − 2η). Nếu η = 0,1 thì khoảng cách còn 0,8 sau mỗi bước. Nếu η lớn hơn 1 thì hệ số vượt quá 1 về độ lớn và khoảng cách <em>tăng</em>. Dốc càng gắt, ngưỡng càng nhỏ. Quay lại hình trên và tìm đúng điểm nó văng ra.</p>`,
q:[['Vì sao không dùng cách nhích thử để huấn luyện mạng lớn?','Mỗi tham số cần thêm ít nhất một lượt tính mất mát. Một triệu tham số là một triệu lượt cho một bước.'],['Với f(w) = (w − 3)² và η = 0,5 thì sau một bước w ở đâu?','Đúng ở đáy w = 3, vì hệ số 1 − 2η bằng 0. Hàm thật hiếm khi đẹp như vậy.']],
giai:'Bước 1: f′(0) = 2(0 − 3) = −6, w = 0 + 0,6 = 0,6. Bước 2: f′ = −4,8, w = 1,08. Bước 3: f′ = −3,84, w = 1,464. Khoảng cách tới 3 là 3; 2,4; 1,92; 1,536, mỗi lần còn đúng 80%.'},
5:{dao:`<h3>Đào sâu: cross-entropy gồm hai phần</h3>
<p>Gọi q là phân phối thật và p là dự đoán. Khi đó:</p>
<p class="ct">cross-entropy(q, p) = entropy(q) + KL(q ‖ p)</p>
<p><b>Entropy</b> là độ bất định sẵn có của dữ liệu. Không mô hình nào giảm được phần này. <b>KL</b> là phần mô hình thua kém sự thật, luôn không âm và bằng 0 khi p = q. Huấn luyện chỉ ép được phần thứ hai, nên mất mát của một LLM tốt vẫn không về 0: tiếng Việt vốn có nhiều cách viết tiếp hợp lý.</p>
<h3>Perplexity: cùng con số, dễ hình dung hơn</h3>
<p>Lấy e mũ cross-entropy được <b>perplexity</b>. Perplexity bằng 10 nghĩa là mô hình phân vân ngang với việc chọn đều giữa 10 token. Đoán đều trên từ điển 50.000 token thì perplexity là 50.000 và mất mát là ln 50.000 ≈ 10,8.</p>`,
q:[['Perplexity bằng 20 nghĩa là gì?','Trung bình mô hình phân vân ngang với việc chọn đều giữa 20 khả năng.'],['Vì sao mất mát của mô hình ngôn ngữ tốt nhất cũng không về 0?','Văn bản có độ bất định thật, tức entropy. Một câu có nhiều cách viết tiếp đều hợp lý.']],
giai:'Trong 1.000 người có 200 người bệnh, 180 dương tính đúng. 800 người khỏe có 72 người bị báo nhầm. 180 / 252 ≈ 71%. Cùng một máy xét nghiệm, khác mỗi tỉ lệ bệnh ban đầu, mà ý nghĩa của “dương tính” đổi từ 9% thành 71%. Kéo thử hình ở trên để thấy.'},
6:{dao:`<h3>Đào sâu: vì sao bình phương, nhìn từ xác suất</h3>
<p>Giả sử giá thật bằng w·x + b cộng một nhiễu theo hình chuông. Xác suất thấy đúng bộ dữ liệu này tỉ lệ với e mũ trừ tổng bình phương lệch. Vậy chọn w, b làm dữ liệu dễ xảy ra nhất <em>chính là</em> làm tổng bình phương nhỏ nhất. Bình phương không phải lựa chọn tùy hứng mà là hệ quả của giả định về nhiễu.</p>
<p>Hệ quả thực tế: khi dữ liệu có vài điểm rất lệch, giả định hình chuông sai và các điểm đó kéo cả đường thẳng. Lúc ấy dùng trị tuyệt đối thay cho bình phương sẽ vững hơn.</p>
<h3>Lời giải thẳng, và vì sao ta không dùng mãi</h3>
<p class="ct">θ = (XᵀX)⁻¹ Xᵀ y</p>
<p>Công thức này cho đáp án trong một bước, nhưng phải nghịch đảo một ma trận có cạnh bằng số đặc trưng. Với 10 cột thì tức thì, với một triệu cột thì không làm nổi. Nó cũng chỉ tồn tại vì mô hình thẳng và mất mát là bình phương.</p>`,
q:[['Giả định nào về nhiễu dẫn tới bình phương sai số?','Nhiễu độc lập và theo phân phối chuẩn. Khi đó hợp lý cực đại trùng với bình phương nhỏ nhất.'],['Vì sao không luôn dùng công thức nghiệm thẳng?','Phải nghịch đảo ma trận cạnh bằng số đặc trưng, quá đắt khi nhiều đặc trưng, và không áp dụng được cho mô hình không thẳng.']],
giai:'Với η = 0,2, w tăng vọt rồi thành số khổng lồ vì bước dài quá ngưỡng. Khi thêm nhiễu nhỏ, w và b vẫn gần 2 và 1 nhưng không trúng hẳn. Càng nhiều điểm thì càng gần, và độ lệch giảm theo căn bậc hai của số điểm.'},
7:{dao:`<h3>Đào sâu: softmax ổn định trên máy thật</h3>
<p>Điểm [123; 456; 789] thì e⁷⁸⁹ tràn số ngay. Vì softmax chỉ quan tâm khoảng cách, ta trừ đi số lớn nhất trước: [−666; −333; 0]. Kết quả y hệt mà không tràn. Mọi thư viện đều làm vậy, và cũng vì vậy hàm mất mát trong thư viện nhận <em>điểm thô</em> chứ không nhận xác suất.</p>
<h3>Một ví dụ đủ ba bước</h3>
<p>Bài giảng CS231n dùng một ảnh mèo với điểm mèo 3,2; ếch 5,1; ô tô −1,7. Softmax cho 0,13; 0,87; 0,00. Mất mát là −ln 0,13 ≈ 2,04. Gradient theo điểm là [−0,87; +0,87; 0,00]: tăng điểm mèo và giảm điểm ếch với lực bằng nhau, gần như không đụng tới ô tô vì mô hình đã đúng ở đó.</p>
<h3>Hai cách nhìn một bộ phân loại thẳng</h3>
<p>Theo hình học, mỗi nhãn là một đường ranh. Theo <b>khuôn mẫu</b>, mỗi hàng của W là một bức ảnh mẫu, và điểm số là mức ảnh đầu vào khớp với mẫu đó. Mỗi nhãn chỉ có một mẫu, nên ngựa quay trái và ngựa quay phải bị trộn thành con ngựa hai đầu. Mạng nhiều lớp gỡ giới hạn này.</p>`,
q:[['Vì sao phải trừ giá trị lớn nhất trước khi tính softmax?','Để tránh tràn số khi lấy mũ. Kết quả không đổi vì softmax chỉ phụ thuộc khoảng cách giữa các điểm.'],['Điểm [3,2; 5,1; −1,7], đáp án là nhãn đầu, p = [0,13; 0,87; 0]. Gradient là gì?','p − y = [−0,87; 0,87; 0]. Tăng điểm nhãn đúng, giảm điểm nhãn đang thắng nhầm.']],
giai:'[0; 0; 0] cho [1/3; 1/3; 1/3], mất mát ln 3 ≈ 1,10. [10; 0; 0] cho khoảng [0,9999; 0,00005; 0,00005]. Điều quyết định là <em>khoảng cách</em> giữa các điểm: [110; 100; 100] cũng cho kết quả thứ hai.'},
8:{dao:`<h3>Đào sâu: năm cách rò rỉ khiến điểm số đẹp giả</h3>
<ol><li><b>Chuẩn hóa trước khi chia</b>: tính trung bình trên cả dữ liệu là đã nhìn tập kiểm tra. Hãy tính trên tập huấn luyện rồi áp sang.</li><li><b>Cùng một người ở hai tập</b>: mười ảnh chụp một bệnh nhân bị rải ra cả hai bên. Phải chia theo người, không chia theo ảnh.</li><li><b>Tương lai lọt vào quá khứ</b>: dữ liệu theo thời gian phải chia theo mốc thời gian.</li><li><b>Cột biết trước đáp án</b>: “ngày xuất viện” khi đoán có nhập viện hay không.</li><li><b>Trùng lặp</b>: cùng một mẫu nằm ở cả hai tập. Với LLM, dạng này gọi là nhiễm bộ đề, xem bài 26.</li></ol>
<p>Kết quả tốt bất ngờ thì việc đầu tiên là đi tìm rò rỉ, không phải ăn mừng.</p>
<h3>Đọc hai đường học</h3>
<p>Vẽ sai số huấn luyện và kiểm định theo <em>lượng dữ liệu</em>. Hai đường cách xa nhau và đang tiến lại gần: thêm dữ liệu sẽ có ích. Hai đường đã sát nhau mà cùng cao: thêm dữ liệu vô ích, cần mô hình hoặc đặc trưng tốt hơn. Biểu đồ này giúp bạn không tốn tiền gom dữ liệu nhầm lúc.</p>`,
q:[['Chuẩn hóa dữ liệu rồi mới chia tập thì sai ở đâu?','Trung bình và độ lệch đã chứa thông tin của tập kiểm tra. Phải tính trên tập huấn luyện rồi áp sang.'],['Hai đường huấn luyện và kiểm định đã sát nhau nhưng cùng cao. Có nên gom thêm dữ liệu?','Không. Đó là học chưa tới, cần mô hình mạnh hơn hoặc đặc trưng tốt hơn.']],
giai:'Ví dụ dự đoán khách bỏ dịch vụ. Bỏ sót một khách sắp đi thường đắt hơn gọi nhầm một khách trung thành, nên theo dõi recall ở mức precision chấp nhận được. Chia theo thời gian: học trên tháng 1 đến 8, chọn mô hình trên tháng 9, kiểm tra một lần trên tháng 10. Chia ngẫu nhiên sẽ để lộ tương lai.'},
9:{dao:`<h3>Đào sâu: vì sao cây không chấm bằng tỉ lệ sai</h3>
<p>Một nút có 400 mẫu dương và 100 mẫu âm. Đoán “dương” thì sai 20%. Thử hai câu hỏi:</p>
<ul><li>Câu A tách thành (150+, 100−) và (250+, 0−). Tỉ lệ sai sau khi tách: 100/500, vẫn 20%.</li><li>Câu B tách thành (300+, 100−) và (100+, 0−). Cũng vẫn 20%.</li></ul>
<p>Theo tỉ lệ sai, cả hai câu đều vô ích. Nhưng rõ ràng câu A đã tìm ra 250 mẫu hoàn toàn thuần. <b>Entropy</b> thấy được điều đó: từ 0,722 bit giảm còn khoảng 0,485 với A và 0,649 với B. Phần giảm gọi là <b>lượng thông tin thu được</b>. Vì đường entropy cong, mọi phép tách làm đổi tỉ lệ đều được ghi nhận.</p>
<h3>Công thức nằm sau rừng ngẫu nhiên</h3>
<p>Trung bình n mô hình, mỗi mô hình có phương sai σ², từng cặp tương quan ρ:</p>
<p class="ct">phương sai = ρσ² + (1 − ρ)σ² / n</p>
<p>Thêm cây chỉ làm nhỏ số hạng thứ hai. Số hạng đầu là cái sàn do các cây giống nhau. Vì vậy rừng ngẫu nhiên giấu bớt cột ở mỗi lần tách: từng cây kém đi một chút, nhưng ρ giảm và cái sàn hạ xuống.</p>`,
q:[['Rừng 100 cây lên 1.000 cây hầu như không tốt hơn. Vì sao, và nên làm gì?','Phần phương sai còn lại là do các cây giống nhau. Hãy làm cây khác nhau hơn, ví dụ cho mỗi lần tách nhìn ít cột hơn.'],['Vì sao chọn câu hỏi cho cây bằng entropy thay vì tỉ lệ sai?','Tỉ lệ sai có thể đứng yên dù phép tách đã tạo ra một nhóm thuần. Entropy nhạy với thay đổi tỉ lệ nên thấy được tiến bộ đó.']],
giai:'Khi các tâm ban đầu dồn vào một cụm, hai tâm sẽ chia nhau cụm đó, còn tâm thứ ba phải ôm hai cụm kia. Thuật toán vẫn dừng nhưng tổng khoảng cách lớn hơn. Chọn “Dồn một góc” ở hình trên để so. Cách chữa: chạy nhiều lần rồi giữ lần có tổng khoảng cách nhỏ nhất.',
src:[['Stanford','CS229 ghi chú 7b: Mixtures of Gaussians and EM','http://cs229.stanford.edu/notes2021fall/cs229-notes7b.pdf','ghi chú',1]]},
10:{dao:`<h3>Đào sâu: bốn luật giao thông của gradient</h3>
<p>Bài giảng CS231n tóm các phép tính thường gặp thành những luật dễ nhớ khi đi ngược:</p>
<ul><li><b>Cộng</b>: chép tín hiệu cho cả hai nhánh.</li><li><b>Nhân</b>: đổi chéo. Nhánh này nhận tín hiệu nhân với giá trị của nhánh kia.</li><li><b>Max</b> (và ReLU): chỉ gửi cho nhánh thắng.</li><li><b>Một biến dùng nhiều nơi</b>: <em>cộng</em> các tín hiệu gửi về. Trong mã phải viết <code>+=</code> chứ không phải <code>=</code>. Đây là lỗi hay gặp nhất khi tự viết micrograd.</li></ul>
<p>Luật nhân giải thích vì sao phải chuẩn hóa đầu vào: đầu vào to gấp 1.000 thì gradient của trọng số cũng to gấp 1.000.</p>
<h3>Với ma trận: để hình dạng dẫn đường</h3>
<p>Nếu D = W·X thì dW = dD·Xᵀ và dX = Wᵀ·dD. Không cần học thuộc: gradient luôn có hình dạng của biến gốc, và thường chỉ có một cách ghép cho khớp. Ma trận đạo hàm đầy đủ thì khổng lồ, nên không ai viết nó ra.</p>`,
q:[['Biến x được dùng ở hai chỗ trong mạng. Gradient của x tính thế nào?','Cộng tín hiệu gửi về từ cả hai chỗ.'],['Vì sao lượt đi xuôi phải lưu các giá trị trung gian?','Phép nhân cần giá trị của nhánh kia khi đi ngược. Đây cũng là lý do huấn luyện tốn bộ nhớ hơn chạy.'],['D = W·X. Gradient của W có hình dạng gì?','Cùng hình dạng với W. Công thức là dD nhân X chuyển vị.']],
giai:'Lớp Value cần giữ: giá trị, gradient (ban đầu 0), các nút con, và một hàm biết cách gửi gradient về các nút con. Thứ tự gọi là sắp xếp tô-pô rồi đi ngược. Tự kiểm tra bằng cách so với phép nhích thử ở bài 4. Nếu <code>a + a</code> cho gradient 1 thay vì 2, bạn đã dùng <code>=</code> thay cho <code>+=</code>.'},
11:{dao:`<h3>Đào sâu: khởi tạo sao cho tín hiệu không tắt</h3>
<p>Mỗi nơ-ron cộng n đầu vào. Nếu trọng số có độ lệch chuẩn s thì phương sai đầu ra nhân thêm khoảng n·s² sau mỗi lớp. Muốn hệ số đó bằng 1 thì s = 1/√n. ReLU bỏ mất nửa âm nên cần bù gấp đôi:</p>
<p class="ct">độ lệch chuẩn = √(2 / số đầu vào)</p>
<p>Đó là khởi tạo Kaiming. Lớp 512 đầu vào thì độ lệch chuẩn khoảng 0,0625. Dùng 0,01 cho tiện thì sau vài chục lớp mọi con số gần như bằng 0.</p>
<h3>Thí nghiệm khai sinh ra kết nối tắt</h3>
<p>Người ta thấy mạng 56 lớp tệ hơn mạng 20 lớp ở cả tập kiểm tra <em>lẫn tập huấn luyện</em>. Nếu là học vẹt thì sai số huấn luyện phải thấp hơn. Vậy vấn đề là tối ưu: lẽ ra 36 lớp thừa chỉ cần học “không làm gì”, nhưng việc đó lại khó với lớp thường. Viết H(x) = F(x) + x thì “không làm gì” chỉ là F = 0. Nhờ đó ResNet lên tới 152 lớp.</p>`,
q:[['Mạng 56 lớp sai nhiều hơn mạng 20 lớp trên cả tập huấn luyện. Đó có phải học vẹt không?','Không. Học vẹt thì sai số huấn luyện phải thấp. Đây là khó tối ưu, và kết nối tắt chữa điều đó.'],['Khởi tạo Kaiming cho lớp có 200 đầu vào dùng độ lệch chuẩn bao nhiêu?','√(2/200) = 0,1.']],
giai:'Với tốc độ học 10, mất mát nhảy loạn hoặc thành nan sau vài bước. Với 0,000001, đường gần như nằm ngang ở mức ban đầu. Đường khỏe mạnh lao xuống nhanh, sau đó thoải dần. Nếu nằm ngang ở đúng ln(số nhãn), mô hình đang đoán bừa: kiểm tra xem gradient có tới các lớp đầu không.'},
12:{dao:`<h3>Đào sâu: đếm tham số và phép tính của một lớp</h3>
<p>Ảnh 3 × 32 × 32 đi qua 10 bộ lọc 5 × 5, bước 1, đệm 2. Đầu ra là 10 × 32 × 32.</p>
<ul><li>Tham số: mỗi bộ lọc có 3·5·5 + 1 = 76 số, mười bộ là <b>760</b>.</li><li>Phép tính: 10.240 ô đầu ra, mỗi ô 75 phép nhân, tổng <b>768.000</b>.</li></ul>
<p>Ít tham số không có nghĩa là ít tính toán. Tích chập dùng một số tham số rất nhiều lần, ngược với lớp nối đầy đủ.</p>
<h3>Vì sao hai lớp 3 × 3 hơn một lớp 5 × 5</h3>
<p>Cùng nhìn được vùng 5 × 5. Với C kênh vào và ra, hai lớp nhỏ tốn 2 × 9 × C² = 18C² tham số, một lớp lớn tốn 25C². Rẻ hơn, lại có thêm một lần ReLU ở giữa nên biểu diễn phong phú hơn.</p>
<h3>Chọn cách tinh chỉnh theo dữ liệu bạn có</h3>
<div class="scroll"><table><thead><tr><th></th><th>Ảnh giống tập gốc</th><th>Ảnh khác hẳn</th></tr></thead><tbody><tr><td>Ít dữ liệu</td><td>Chỉ học lớp cuối</td><td>Khó nhất: thử mô hình nền khác hoặc gom thêm</td></tr><tr><td>Nhiều dữ liệu</td><td>Tinh chỉnh cả mạng</td><td>Tinh chỉnh cả mạng, hoặc học từ đầu</td></tr></tbody></table></div>`,
q:[['Lớp có 10 bộ lọc 5 × 5 trên ảnh 3 kênh có bao nhiêu tham số?','10 × (3 × 25 + 1) = 760.'],['Mèo dịch sang phải thì bản đồ kích hoạt đổi thế nào?','Cũng dịch sang phải. Tính chất này gọi là đẳng biến theo phép tịnh tiến.']],
giai:'Mỗi hàng của ảnh là 0 0 1 1 1 (giả sử cột giữa thuộc nửa phải). Trượt [−1 0 1]: tại ba vị trí ta được 1 − 0 = 1, 1 − 0 = 1, 1 − 1 = 0. Số lớn nằm đúng quanh ranh giới, vùng phẳng cho 0. Bộ lọc này là một phép đo <em>chênh lệch</em> trái phải.'},
13:{dao:`<h3>Đào sâu: từ đếm chữ đến mạng hồi quy</h3>
<p>Trước mạng nơ-ron, người ta đếm. Mô hình <b>n-gram</b> đoán từ tiếp theo dựa vào n − 1 từ trước, bằng cách đếm trong kho văn bản. Nó hỏng ở hai chỗ:</p>
<ul><li><b>Thưa</b>: cụm chưa từng gặp nhận xác suất 0, dù hoàn toàn hợp lý.</li><li><b>Phình</b>: tăng n thì số cụm phải lưu bùng nổ.</li></ul>
<p>Gốc của cả hai là máy đếm coi mỗi cụm là một vật riêng. Nó thấy “đặt phòng khách sạn” cả nghìn lần mà không suy ra được gì về “đặt phòng nhà nghỉ”. Embedding chữa đúng chỗ này: từ gần nghĩa nằm gần nhau, nên học một cụm là học luôn các cụm lân cận.</p>
<h3>Gradient tắt và gradient nổ cần hai cách chữa</h3>
<p>Nổ thì dễ thấy và dễ chữa: khi độ dài gradient vượt ngưỡng, co nó lại cho bằng ngưỡng mà giữ nguyên hướng (<b>cắt gradient</b>). Tắt thì âm thầm: mô hình vẫn học, chỉ là không học được quan hệ xa. Cách chữa là tạo đường đi thẳng: ô nhớ của LSTM, kết nối tắt ở bài 11, và triệt để nhất là attention.</p>`,
q:[['Vì sao mô hình n-gram không thể dùng n rất lớn?','Phần lớn cụm dài chưa từng xuất hiện nên nhận xác suất 0, và số cụm phải lưu tăng rất nhanh.'],['Cắt gradient chữa được gradient tắt không?','Không. Nó chỉ chặn gradient quá lớn. Gradient tắt cần đường truyền thẳng như LSTM, kết nối tắt hoặc attention.']],
giai:'Ví dụ: “nhẫn bạc”, “tóc bạc”, “bạc phận”, “đánh bạc”, “bạc màu”. Một vectơ cố định phải nằm ở trung bình của các nghĩa đó, nên không gần nghĩa nào hẳn. Attention tạo ra vectơ <em>theo ngữ cảnh</em>: cùng token “bạc” nhưng sau khi trộn với “nhẫn” hay “tóc” thì đi về hai phía khác nhau.'},
14:{dao:`<h3>Đào sâu: tính tay một lần attention</h3>
<p>Hai chiều, ba từ. Query của từ đang xét là [1, 0]. Ba Key là [1, 0], [0, 1], [1, 1]. Ba Value là 10, 20, 30.</p>
<ol><li>Tích vô hướng: 1, 0, 1. Chia √2: 0,71; 0; 0,71.</li><li>Mũ: 2,03; 1; 2,03. Tổng 5,06.</li><li>Trọng số: 0,40; 0,20; 0,40.</li><li>Kết quả: 0,40·10 + 0,20·20 + 0,40·30 = 20.</li></ol>
<p>Để ý từ thứ hai không khớp gì mà vẫn góp 20%. Softmax không bao giờ cho đúng 0. Muốn chặn hẳn, như mặt nạ nhân quả, phải đặt điểm bằng âm vô cùng <em>trước</em> softmax.</p>
<h3>Chứng minh nhanh vì sao chia √d</h3>
<p>Nếu các thành phần của q và k độc lập, trung bình 0, phương sai 1, thì q·k là tổng của d số hạng có phương sai 1, nên phương sai là d và độ lệch chuẩn là √d. Chia √d đưa nó về 1 dù d lớn hay nhỏ.</p>
<h3>Bản 2017 và bản ngày nay khác gì</h3>
<ul><li><b>Chuẩn hóa trước</b> khối thay vì sau: đường tắt chạy thẳng từ đầu tới cuối, huấn luyện ổn hơn.</li><li><b>RoPE</b>: thay vì cộng thông tin vị trí vào đầu vào, xoay Query và Key một góc tỉ lệ với vị trí. Tích vô hướng khi đó chỉ phụ thuộc <em>khoảng cách</em> giữa hai từ.</li><li><b>SwiGLU</b> thay ReLU trong mạng truyền thẳng.</li><li><b>FlashAttention</b>: cùng kết quả nhưng không ghi cả bảng N × N ra bộ nhớ, nên bộ nhớ chỉ tăng theo N. Số phép tính vẫn theo N².</li></ul>`,
q:[['Mặt nạ nhân quả cài đặt bằng cách nào?','Đặt điểm của các vị trí phía sau bằng âm vô cùng trước softmax, để trọng số thành đúng 0.'],['Bỏ thông tin vị trí và mặt nạ, xáo thứ tự đầu vào thì đầu ra ra sao?','Đầu ra của mỗi từ giữ nguyên, chỉ bị xáo theo cùng thứ tự. Mô hình không phân biệt được “chó cắn người” với “người cắn chó”.'],['FlashAttention có làm chi phí tính toán hết bậc hai không?','Không. Nó giảm bộ nhớ và việc chuyển dữ liệu, số phép tính vẫn theo bình phương độ dài.']],
giai:'Các mốc tự kiểm tra khi làm theo video: mất mát ban đầu phải gần ln(số ký tự), ví dụ 65 ký tự thì khoảng 4,17. Mô hình chỉ nhìn một ký tự trước dừng ở khoảng 2,5. Thêm attention, nhiều đầu, kết nối tắt và chuẩn hóa thì mất mát giảm dần từng nấc. Hãy ghi lại mỗi mảnh ghép giúp bao nhiêu.',
src:[['Stanford','CME 295 bài 1: slide Transformers (thu 2026)','https://cme295.stanford.edu/slides/fall26-cme295-lecture1.pdf','slide',1]]},
15:{dao:`<h3>Đào sâu: token không công bằng giữa các ngôn ngữ</h3>
<p>Bài giảng CS224N về đa ngôn ngữ dẫn một nghiên cứu cho thấy cùng một nội dung có thể dài hơn tới 15 lần ở ngôn ngữ này so với ngôn ngữ khác. Trong ví dụ của bài, một câu tiếng Anh 75 ký tự tốn 21 token, câu tiếng Thái 79 ký tự tốn 36. Hệ quả nối nhau: trả tiền nhiều hơn, đầy cửa sổ ngữ cảnh sớm hơn, và chất lượng có xu hướng thấp hơn ở những ngôn ngữ bị cắt vụn.</p>
<p>Bộ tách token được học từ dữ liệu, mà tiếng Anh chiếm khoảng 40 đến 45% kho web Common Crawl. Khi làm sản phẩm tiếng Việt, hãy tự đếm: lấy 100 đoạn văn thật, đếm token bằng đúng mô hình sẽ dùng, rồi mới tính chi phí.</p>
<h3>Vì sao không bỏ luôn token?</h3>
<p>Dùng thẳng byte thì không còn từ lạ, đánh vần tốt, công bằng hơn. Cái giá là chuỗi dài gấp nhiều lần, mà attention tốn theo bình phương độ dài. Các hướng mới để mô hình tự học cách gộp byte ngay bên trong mạng.</p>
<h3>Bịa có phần là do cách chấm điểm</h3>
<p>Phần lớn bộ đề cho 0 điểm khi nói “tôi không biết” và cho điểm khi đoán trúng. Tối ưu theo bộ đề như vậy là dạy mô hình đoán bừa một cách tự tin. Trong sản phẩm của bạn, hãy cho câu “không đủ thông tin” một chỗ hợp lệ, và chấm sai tự tin nặng hơn từ chối.</p>`,
q:[['Vì sao cùng nội dung mà tiếng Việt thường tốn nhiều token hơn tiếng Anh?','Bộ tách token học trên dữ liệu có nhiều tiếng Anh hơn, nên cụm tiếng Anh được gộp thành token dài, còn tiếng Việt bị cắt nhỏ.'],['Cách chấm điểm nào khuyến khích mô hình bịa?','Cho 0 điểm khi nói không biết, và không phạt thêm khi đoán sai. Khi đó đoán luôn có lợi.'],['Top-p bằng 0,9 giữ lại những token nào?','Nhóm nhỏ nhất gồm các token có xác suất cao nhất sao cho tổng đạt 0,9. Phần đuôi còn lại bị bỏ.']],
giai:'Thường thì ý chính giữ nguyên, còn con số cụ thể, tên riêng, ngày tháng và nguồn trích dẫn dao động. Mô hình biết chắc thì xác suất dồn vào một chỗ nên lần nào cũng giống. Dao động là dấu hiệu nó đang đoán. Nhưng chiều ngược lại không đúng: nhất quán cũng có thể là sai nhất quán.',
src:[['Stanford','CS224N bài 14: Tokenization and Multilinguality (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture14-guest-julie-tokenization-multilinguality.pdf','slide',1],['Stanford','CS224N bài 16: AI’s Impact on Humanity (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture16-impact-on-humanity.pdf','slide',1],['Stanford','CME 295 bài 2: slide Large Language Models (thu 2026)','https://cme295.stanford.edu/slides/fall26-cme295-lecture2.pdf','slide',1]]},
16:{dao:`<h3>Đào sâu: định luật quy mô từ đâu ra</h3>
<p>Bài giảng CS336 bắt đầu bằng ví dụ nhỏ nhất: ước lượng trung bình của một đại lượng từ n mẫu. Sai số bình phương là σ²/n. Lấy logarit hai vế được một <em>đường thẳng</em> dốc −1. Vậy đường thẳng trên thang logarit không phải phép lạ của LLM, mà là hình dạng tự nhiên của việc học từ dữ liệu. Điều lạ là độ dốc của mạng nơ-ron thoải hơn nhiều, và lý do vẫn chưa được hiểu trọn vẹn.</p>
<h3>Quy trình dùng định luật để ra quyết định</h3>
<ol><li>Chọn vài mức ngân sách tính toán nhỏ.</li><li>Ở mỗi mức, thử nhiều kích thước mô hình với lượng dữ liệu tương ứng. Mất mát tạo thành hình chữ U, đáy là kích thước tối ưu.</li><li>Nối các đáy trên thang logarit rồi kéo dài tới ngân sách thật.</li></ol>
<h3>Thực tế đã rời xa con số 20</h3>
<div class="scroll"><table><thead><tr><th>Mô hình</th><th>Token mỗi tham số</th></tr></thead><tbody><tr><td>GPT-3</td><td>2</td></tr><tr><td>Chinchilla</td><td>20</td></tr><tr><td>Llama 2 70B</td><td>29</td></tr><tr><td>Mistral 7B</td><td>110</td></tr><tr><td>Llama 3 70B</td><td>215</td></tr></tbody></table></div>
<p>Càng nhiều người dùng, càng đáng trả thêm tiền huấn luyện một lần để mỗi câu trả lời rẻ hơn. Cũng nên nhớ giới hạn: mất mát thì dự đoán được, còn năng lực cụ thể ở từng việc thì khó đoán hơn nhiều.</p>`,
q:[['Vì sao Llama 3 70B dùng tới 215 token mỗi tham số, gấp hơn 10 lần tỉ lệ Chinchilla?','Tỉ lệ 20 chỉ tối ưu chi phí huấn luyện. Khi phục vụ nhiều người, mô hình nhỏ được học lâu rẻ hơn tính theo toàn bộ vòng đời.'],['Định luật quy mô dự đoán tốt điều gì, kém điều gì?','Dự đoán tốt mất mát theo tham số, dữ liệu, tính toán. Kém hơn nhiều khi dự đoán năng lực ở một việc cụ thể.']],
giai:'6 × 10⁹ × 20 × 10⁹ = 1,2 × 10²⁰ phép tính. Chia 10¹⁴ được 1,2 triệu giây, chia 86.400 được khoảng 13,9 ngày. Con số 10¹⁴ là tốc độ <em>thực đạt được</em>. Trên giấy GPU nhanh hơn nhiều, nhưng đạt 30 đến 40% đã được coi là tốt.'},
17:{dao:`<h3>Đào sâu: mô hình phần thưởng học từ so sánh</h3>
<p>Gọi r(A) và r(B) là điểm của hai câu trả lời. Mô hình Bradley–Terry nói xác suất người chọn A là:</p>
<p class="ct">P(A thắng B) = σ( r(A) − r(B) )</p>
<p>Lại là hàm sigmoid ở bài 7, áp lên <em>hiệu</em> điểm. Hệ quả: cộng 100 vào mọi điểm thì không gì thay đổi. Điểm phần thưởng vì vậy không có nghĩa tuyệt đối, chỉ có nghĩa khi so hai câu trả lời cho cùng một câu hỏi.</p>
<h3>Vì sao mô hình hay nịnh</h3>
<p>Người chấm có xu hướng thích câu trả lời đồng ý với mình, và thích câu sai mà tự tin hơn câu đúng mà dè dặt. Mô hình phần thưởng học đúng thói quen đó, rồi học tăng cường khuếch đại nó. Một hướng chữa là <b>AI theo bộ nguyên tắc</b> (Constitutional AI): viết các nguyên tắc ra giấy, cho mô hình tự phê bình và sửa câu trả lời theo nguyên tắc, rồi dùng các so sánh đó thay cho một phần nhãn của người.</p>
<h3>LoRA: vài điều nên biết trước khi dùng</h3>
<ul><li>B khởi tạo bằng 0, nên lúc bắt đầu W + BA đúng bằng W. Mô hình không bị xáo trộn.</li><li>Khi chạy có thể cộng BA vào W, nên không chậm hơn.</li><li>Đổi việc chỉ cần đổi cặp A, B. Một mô hình gốc phục vụ được nhiều khách.</li><li><b>QLoRA</b> giữ mô hình gốc ở 4 bit để tiết kiệm bộ nhớ, chỉ A và B ở độ chính xác cao.</li><li>Hạng cao hơn không tự động tốt hơn: nhiều tham số hơn cũng dễ học vẹt hơn khi dữ liệu ít.</li></ul>`,
q:[['Cộng 10 vào mọi điểm phần thưởng thì xác suất chọn A hơn B đổi không?','Không. Xác suất chỉ phụ thuộc hiệu hai điểm.'],['Vì sao ma trận B của LoRA khởi tạo bằng 0?','Để lúc bắt đầu tích BA bằng 0, mô hình y hệt bản gốc rồi mới lệch dần.'],['Vì sao RLHF có thể làm mô hình hay nịnh?','Người chấm thích câu trả lời đồng ý với mình. Mô hình phần thưởng học điều đó và học tăng cường khuếch đại nó.']],
giai:'Điều thường thấy: bản nền viết tiếp theo kiểu văn bản web, có khi thêm câu hỏi khác hoặc không chịu dừng. Bản chỉ dẫn trả lời thẳng và biết dừng. Thử tiếp: đưa cho bản nền ba cặp hỏi đáp mẫu trước câu hỏi. Nó sẽ trả lời khá hơn nhiều, vì kiến thức đã có sẵn, chỉ thiếu <em>khuôn</em>.'},
18:{dao:`<h3>Đào sâu: công thức sau ba bước</h3>
<p class="ct">gradient = trung bình của [ lợi thế × gradient của ln xác suất(lời giải) ]</p>
<p>So với học có giám sát: ở bài 7 ta tăng ln xác suất của <em>đáp án</em>. Ở đây ta tăng ln xác suất của <em>điều mô hình vừa tự viết</em>, nhân với một con số cho biết điều đó tốt hay dở. Nếu lợi thế luôn bằng 1, học tăng cường trở lại thành học có giám sát trên chính bài của mình.</p>
<h3>Chọn đề quan trọng hơn chọn thuật toán</h3>
<p>Đề nào cả nhóm cùng đúng hoặc cùng sai thì lợi thế bằng 0. Nhiều nhóm làm mô hình suy luận vì vậy lọc đề kỹ: bỏ đề mô hình đã làm được mà không cần suy nghĩ, bỏ đề nó luôn sai, và lấy mẫu lại khi mô hình giỏi lên. Báo cáo của Qwen 3 được bài giảng CS336 dẫn lại chỉ dùng 3.995 đề cho bước học tăng cường.</p>
<h3>Bốn cách để có một mô hình biết suy luận</h3>
<ol><li>Chỉ dùng lúc chạy: yêu cầu viết từng bước, lấy nhiều mẫu.</li><li>Chỉ học tăng cường từ mô hình nền. Làm được, nhưng lời suy luận khó đọc và lẫn ngôn ngữ.</li><li>Học có giám sát một ít trước, rồi học tăng cường. Đây là công thức phổ biến.</li><li><b>Chưng cất</b>: cho mô hình nhỏ học lời giải của mô hình lớn. Với mô hình nhỏ, cách này thường hơn tự học tăng cường. Xem bài 36.</li></ol>
<h3>Lời suy luận có trung thực không?</h3>
<p>Trong một nghiên cứu được CS224N dẫn lại, người ta cài gợi ý vào đề rồi xem mô hình có thừa nhận đã dùng gợi ý không. Tỉ lệ thừa nhận thường dưới 20%. Vì vậy đọc lời suy luận để tìm lỗi thì có ích, còn lấy nó làm bằng chứng rằng mô hình an toàn thì chưa đủ.</p>`,
q:[['Policy gradient khác học có giám sát ở đâu?','Cũng tăng ln xác suất của một chuỗi, nhưng chuỗi do mô hình tự viết và được nhân với lợi thế, có thể âm.'],['Lấy 10 lời giải rồi bỏ phiếu có sửa được mọi lỗi không?','Không. Nó chỉ khử lỗi ngẫu nhiên. Nếu mọi lời giải cùng hiểu sai đề thì phiếu bầu cũng sai.'],['Vì sao phải lấy mẫu lại đề khi mô hình giỏi lên?','Đề từng vừa sức trở thành luôn đúng, lợi thế bằng 0 và không dạy thêm được gì.']],
giai:'Mô hình mới thường tự suy nghĩ dù bạn yêu cầu chỉ đưa đáp số, nên chênh lệch có thể nhỏ. Muốn thấy rõ, chọn bài nhiều bước tính như lãi kép ba năm với lãi suất đổi mỗi năm, và dùng mô hình nhỏ. Năm lần là ít: 3/5 so với 5/5 có thể chỉ do may.',
src:[['Stanford','CS224N bài 13: Reasoning 2 (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture13-reasoning-part2.pdf','slide',1]]},
19:{dao:`<h3>Đào sâu: huấn luyện trên hàng nghìn GPU</h3>
<p>Bài giảng CS231n lấy Llama 3 405B làm ví dụ: 24.576 GPU H100. Bí quyết là coi cả cụm như một máy tính nhiều tầng, càng ra xa càng chậm:</p>
<div class="scroll"><table><thead><tr><th>Đường truyền</th><th>Tốc độ</th></tr></thead><tbody><tr><td>GPU tới bộ nhớ của chính nó</td><td>khoảng 3.350 GB/s</td></tr><tr><td>GPU tới GPU trong cùng máy chủ</td><td>khoảng 900 GB/s</td></tr><tr><td>GPU tới GPU ở máy khác trong cụm</td><td>khoảng 50 GB/s</td></tr></tbody></table></div>
<p>Vì vậy việc nào trao đổi nhiều nhất (cắt ma trận) phải nằm trong một máy chủ, việc nào trao đổi ít (chia dữ liệu) mới rải ra xa.</p>
<h3>Đổi tính toán lấy bộ nhớ</h3>
<p>Đi ngược cần các giá trị trung gian của lượt đi xuôi. Thay vì giữ hết N lớp, chỉ giữ khoảng √N mốc và tính lại đoạn giữa khi cần. Bộ nhớ giảm từ N xuống √N. Cách này tên là <b>điểm mốc kích hoạt</b> (activation checkpointing).</p>
<h3>Thước đo thật: MFU</h3>
<p><b>MFU</b> là số phép tính có ích chia cho sức tối đa của GPU. Trên 30% là tốt, trên 40% là xuất sắc. Phần còn lại mất vào chờ bộ nhớ, chờ mạng, và tính lại.</p>
<h3>Nhiều người dùng cùng lúc</h3>
<p>Khi viết, mỗi token phải kéo cả bộ trọng số qua. Nếu gộp 32 cuộc trò chuyện, vẫn chỉ kéo một lần mà ra 32 token. <b>Gộp lô liên tục</b> (continuous batching) cho cuộc mới chen vào ngay khi cuộc cũ xong, không phải chờ cả nhóm. Vì thế máy chủ đông khách rẻ hơn nhiều tính theo mỗi token so với chạy một mình ở nhà.</p>`,
q:[['Vì sao gộp nhiều cuộc trò chuyện vào một lô làm mỗi token rẻ hơn?','Mỗi bước viết phải kéo toàn bộ trọng số qua một lần. Gộp lô chia chi phí đó cho nhiều token.'],['Vì sao song song theo tensor nên nằm trong một máy chủ?','Nó trao đổi dữ liệu ở mọi lớp. Đường truyền trong máy chủ nhanh hơn nhiều so với giữa các máy.'],['Điểm mốc kích hoạt đổi cái gì lấy cái gì?','Tốn thêm tính toán để tiết kiệm bộ nhớ: chỉ lưu vài mốc rồi tính lại các giá trị ở giữa.']],
giai:'Máy có 16 GB, chừa khoảng 4 GB cho hệ điều hành và KV cache, còn 12 GB. Ở 4 bit mỗi tỷ tham số tốn 0,5 GB, nên trên lý thuyết chứa được khoảng 24 tỷ tham số. Thực tế nên bắt đầu với cỡ 7 đến 8 tỷ, vì tốc độ viết xấp xỉ băng thông bộ nhớ chia cho kích thước mô hình: máy 100 GB/s chạy mô hình 4 GB được chừng 25 token mỗi giây.',
src:[['Stanford','CS231n bài 11: Large Scale Distributed Training (2026)','https://cs231n.stanford.edu/slides/2026/lecture_11.pdf','slide',1]]},
20:{dao:`<h3>Đào sâu: ba họ mô hình sinh</h3>
<div class="scroll"><table><thead><tr><th>Họ</th><th>Ý tưởng</th><th>Đánh đổi</th></tr></thead><tbody><tr><td>Tự hồi quy</td><td>Sinh từng mẩu, mẩu sau dựa vào mẩu trước</td><td>Tính được xác suất chính xác, nhưng tuần tự</td></tr><tr><td>VAE</td><td>Nén ảnh thành mã ngắn, ép các mã theo hình chuông, rồi giải mã</td><td>Nhanh, nhưng ảnh dễ mờ</td></tr><tr><td>Khuếch tán</td><td>Gỡ nhiễu dần</td><td>Ảnh đẹp, nhưng nhiều bước</td></tr></tbody></table></div>
<p>Chúng không loại trừ nhau. Máy vẽ hiện đại dùng một họ hàng của VAE làm bộ nén rồi chạy khuếch tán trên bản nén. Vì sao không tự hồi quy từng điểm ảnh? Ảnh 1.024 × 1.024 có khoảng ba triệu con số, sinh từng số một thì quá lâu.</p>
<h3>Vì sao VAE khó huấn luyện</h3>
<p>Hai mục tiêu kéo ngược nhau. Muốn dựng lại ảnh cho giống thì mỗi ảnh nên có một mã riêng, rất chính xác. Muốn lấy mẫu được thì các mã phải chồng lên nhau thành một quả chuông trơn tru. Cân bằng hai lực đó quyết định chất lượng.</p>
<h3>Từ CLIP đến mô hình trò chuyện với ảnh</h3>
<p>CLIP học từ khoảng 400 triệu cặp ảnh và chú thích trên mạng, và phân loại được ảnh theo nhãn nó chưa từng được dạy: chỉ cần viết “một bức ảnh chụp con …” cho từng nhãn rồi xem câu nào gần ảnh nhất. LLaVA lấy bộ mã hóa ảnh đó, thêm một lớp chiếu, nối vào một LLM và chỉ cần khoảng 178.000 mẫu chỉ dẫn để trò chuyện được về ảnh. Phần lớn năng lực đã nằm sẵn ở hai nửa.</p>
<p>Điểm yếu còn đó: CLIP dễ lẫn “cái cốc trong bãi cỏ” với “cỏ trong cái cốc”, vì nó so cả câu với cả ảnh chứ không hiểu quan hệ giữa các vật.</p>`,
q:[['Vì sao không sinh ảnh lớn theo kiểu từng điểm ảnh một?','Ảnh 1.024 × 1.024 có khoảng 3 triệu con số, sinh tuần tự quá chậm. Vì vậy người ta nén ảnh hoặc sinh theo ô.'],['CLIP phân loại nhãn chưa từng học bằng cách nào?','Viết mỗi nhãn thành một câu mô tả, tính vectơ, rồi chọn câu gần vectơ của ảnh nhất.']],
giai:'Giữ nguyên hạt giống là giữ nguyên nhiễu ban đầu nên bố cục gần như không đổi. Ít bước thì ảnh mờ và thiếu chi tiết; quá một mức thì thêm bước không thấy khác. Dẫn hướng thấp thì ảnh lạc đề, cao quá thì màu gắt và các ảnh giống nhau.',
src:[['Stanford','CS231n bài 13: Generative Models 1 (2026)','https://cs231n.stanford.edu/slides/2026/lecture_13.pdf','slide',1]]},
21:{dao:`<h3>Đào sâu: để máy viết prompt hộ bạn</h3>
<p>Khi đã có bộ đề và cách chấm, sửa prompt trở thành bài toán tối ưu và máy làm được một phần. Bài giảng CS329Z nêu hai mẫu bền:</p>
<ol><li><b>Tự tạo ví dụ</b>: chạy chương trình trên dữ liệu, giữ lại các lần đạt điểm cao và đưa vào prompt làm ví dụ. Có khi tốt hơn ví dụ người viết.</li><li><b>Phản tỉnh rồi viết lại</b>: đưa cho một LLM prompt hiện tại cùng những lần hỏng, nhờ nó đề xuất prompt mới, chấm lại, giữ bản tốt.</li></ol>
<p>Cả hai cần ba thứ: dữ liệu, một hệ thống chạy được, và thước đo. Thiếu thước đo thì tối ưu chỉ là đổi chữ cho vui. Nhớ chừa một phần đề không cho máy nhìn, vì prompt cũng bị học vẹt.</p>
<h3>Khi nào mới chạm tới trọng số</h3>
<p>Chuyển sang tinh chỉnh khi: prompt đã quá dài, mô hình nhỏ không nghe lời dù đã thử hết cách, hoặc bạn có mô hình lớn làm tốt và muốn một bản nhỏ rẻ hơn bắt chước nó. Ở lại với prompt khi chỉ dùng được mô hình qua API hoặc yêu cầu thay đổi thường xuyên.</p>`,
q:[['Muốn tự động tối ưu prompt cần có trước những gì?','Dữ liệu, một hệ thống chạy được và một thước đo. Kèm một phần đề giữ riêng để phát hiện prompt học vẹt.'],['Đầu ra JSON đúng khuôn nhưng giá trị sai. Giải mã có ràng buộc có giúp không?','Không. Nó chỉ bảo đảm cú pháp. Giá trị phải kiểm tra bằng cách khác.']],
giai:'Để ý ba điều khi đếm: nhãn nào hay bị lẫn với nhãn nào; những tin bạn tự gắn nhãn cũng phân vân thì lỗi nằm ở định nghĩa nhãn; và thử lại sau khi thêm hai ví dụ đúng vào chỗ hay lẫn. Thường bước cuối này giúp nhiều hơn mọi lời dặn dò.',
src:[['Stanford','CS329Z bài 9: Context vs. weight optimization (thu 2026)','https://web.stanford.edu/class/cs329z/slides/lecture09.pdf','slide',1],['Stanford','CS224N bài 9: Prompting and PEFT (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture09-peft.pdf','slide',1]]},
22:{dao:`<h3>Đào sâu: đưa bao nhiêu đoạn là đủ?</h3>
<p>Bài giảng CS224N dẫn một thí nghiệm với một mô hình đời cũ: trả lời chay đạt khoảng 56%, có đúng tài liệu chứa đáp án thì đạt 88,5%. Nhưng khi đưa vào nhiều tài liệu, lợi ích <em>bão hòa</em> sau khoảng 10 đến 20 tài liệu. Tìm được nhiều hơn không giúp nếu mô hình không dùng nổi. Con số cụ thể đổi theo mô hình, nên hãy tự đo: vẽ độ đúng theo số đoạn đưa vào.</p>
<h3>Bốn thước đo cho bốn câu hỏi</h3>
<div class="scroll"><table><thead><tr><th>Câu hỏi</th><th>Thước đo</th></tr></thead><tbody><tr><td>Có tìm thấy đoạn đúng không?</td><td>Recall@k</td></tr><tr><td>Đoạn đúng có đứng cao không?</td><td>MRR: trung bình của 1 / hạng đoạn đúng đầu tiên</td></tr><tr><td>Câu trả lời có dựa vào đoạn không?</td><td>Độ bám nguồn, chấm từng ý</td></tr><tr><td>Câu trả lời có đúng không?</td><td>So với đáp án</td></tr></tbody></table></div>
<p>Một câu có thể <em>đúng mà không bám nguồn</em>, vì mô hình nhớ từ trước, và <em>bám nguồn mà sai</em>, vì tài liệu cũ. Đo gộp thì không phân biệt được hai chuyện này.</p>
<h3>Câu hỏi khó cần sửa trước khi tìm</h3>
<ul><li>“Còn cái kia thì sao?”: viết lại thành câu đầy đủ dựa vào hội thoại.</li><li>“So sánh chính sách năm 2024 và 2025”: tách thành hai lần tìm.</li><li>Câu hỏi quá ngắn: nhờ mô hình viết thử một câu trả lời giả định rồi tìm đoạn giống nó.</li></ul>`,
q:[['Câu trả lời đúng nhưng không có trong đoạn được dẫn. Đó là lỗi gì?','Không bám nguồn. Lần này đúng do mô hình nhớ, lần sau có thể sai mà vẫn dẫn nguồn như thật.'],['Đoạn đúng đứng hạng 1, 2 và 4 ở ba câu hỏi. MRR là bao nhiêu?','(1 + 0,5 + 0,25) / 3 ≈ 0,58.']],
giai:'Bản tối thiểu: cắt theo tiêu đề, tính embedding, lưu trong một mảng NumPy, tìm bằng tích vô hướng. 20 trang chưa cần cơ sở dữ liệu vectơ. Nếu recall@5 dưới 80%, xem từng câu trượt: thường là đoạn cắt giữa ý, hoặc câu hỏi dùng từ khác tài liệu. Sửa cách chia đoạn và thêm tìm theo từ khóa trước khi đổi mô hình embedding.',
src:[['Stanford','CS224N bài 10: RAG and Language Agents (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture10-rag-agents.pdf','slide',1]]},
23:{dao:`<h3>Đào sâu: một lượt gọi hoàn chỉnh trông thế nào</h3>
<pre><code>người dùng : Mai Nha Trang còn phòng đôi không, giá sao?
mô hình    : gọi tra_gia_phong {"ngay": "2027-01-15"}
chương trình: kiểm tra ngày hợp lệ → chạy → {"doi": 850000, "con": 2}
mô hình    : Dạ còn 2 phòng đôi, giá 850.000đ một đêm ạ.</code></pre>
<p>Ba câu hỏi nên đặt cho mỗi mũi tên. Mô hình lấy ngày “mai” ở đâu ra? (Phải có ngày hiện tại trong ngữ cảnh.) Nếu công cụ trả về rỗng thì mô hình nói gì? Nếu nó tự thêm “có bể bơi” thì ai phát hiện?</p>
<h3>Đọc và ghi là hai loại công cụ khác nhau</h3>
<ul><li><b>Đọc</b>: gọi lại bao nhiêu lần cũng được. Cho tự động.</li><li><b>Ghi</b>: có hậu quả. Cần mã chống lặp, cần giới hạn, và thường cần người xác nhận.</li></ul>
<p>Mẹo thiết kế: tách <code>tao_nhap_dat_phong</code> khỏi <code>xac_nhan_dat_phong</code>. Agent được tự do với cái đầu, còn cái sau chỉ chạy khi người dùng bấm nút trên giao diện của bạn.</p>
<h3>Có 200 công cụ thì sao?</h3>
<p>Mô tả của chúng chiếm hết ngữ cảnh và mô hình dễ chọn nhầm. Coi danh sách công cụ như một kho tài liệu: cho mô hình một công cụ duy nhất là <em>tìm công cụ</em>, tìm được rồi mới nạp mô tả đầy đủ.</p>`,
q:[['Vì sao nên tách “tạo bản nháp” và “xác nhận” thành hai công cụ?','Bản nháp không gây hậu quả nên agent được tự làm. Bước có hậu quả tách riêng để chèn được xác nhận của người.'],['Khách hỏi “ngày mai” mà mô hình tra sai ngày. Kiểm tra gì trước?','Xem ngữ cảnh có ngày giờ hiện tại và múi giờ không. Mô hình không tự biết hôm nay là ngày nào.']],
giai:'Ba câu không cần công cụ có thể là: “Cảm ơn nhé”, “2 cộng 2 bằng mấy”, “Bạn tên gì”. Nếu mô hình vẫn gọi công cụ, thêm vào mô tả câu “Không dùng khi…”. Chấm riêng ba con số: chọn đúng công cụ, điền đúng tham số, và biết <em>không gọi</em>.'},
24:{dao:`<h3>Đào sâu: phá lỗi cộng dồn bằng kiểm tra</h3>
<p>Mỗi bước đúng 95%. Giả sử sau mỗi bước có phép kiểm tra bắt được 80% lỗi và cho làm lại một lần. Xác suất một bước cuối cùng đúng là:</p>
<p class="ct">0,95 + 0,05 × 0,8 × 0,95 = 0,988</p>
<p>Hai mươi bước: 0,988²⁰ ≈ 79%, so với 36% khi không kiểm tra. Kiểm tra không hoàn hảo vẫn thay đổi hẳn cuộc chơi. Đây là lý do agent lập trình tiến nhanh hơn các loại khác: trình biên dịch và bài kiểm tra là phép kiểm tra rẻ, có sẵn ở mỗi bước.</p>
<h3>Bốn cách agent kẹt, và cái phanh tương ứng</h3>
<div class="scroll"><table><thead><tr><th>Kẹt kiểu gì</th><th>Phanh</th></tr></thead><tbody><tr><td>Gọi lại đúng lệnh vừa lỗi</td><td>Phát hiện lệnh trùng, chèn lời nhắc đổi cách</td></tr><tr><td>Sửa qua sửa lại hai trạng thái</td><td>Giới hạn số lần sửa một tệp</td></tr><tr><td>Đi lạc khỏi mục tiêu</td><td>Nhắc lại yêu cầu gốc ở cuối ngữ cảnh</td></tr><tr><td>Tuyên bố xong khi chưa xong</td><td>Điều kiện dừng do mã kiểm tra, không do mô hình nói</td></tr></tbody></table></div>
<h3>Khung có sẵn hay tự viết?</h3>
<p>Khung làm sẵn giúp chạy nhanh, đổi lại che mất prompt thật sự được gửi đi. Nên tự viết vòng lặp 30 dòng ít nhất một lần, rồi mới chọn khung. Với việc chạy hàng giờ, thứ đáng mượn là <b>thực thi bền</b>: ghi lại từng bước để máy hỏng giữa chừng thì chạy tiếp chứ không làm lại từ đầu.</p>`,
q:[['Vì sao phép kiểm tra chỉ bắt được 80% lỗi vẫn rất đáng giá?','Lỗi nhân dồn qua nhiều bước. Nâng mỗi bước từ 95% lên gần 99% đưa cả chuỗi 20 bước từ khoảng 36% lên khoảng 79%.'],['Vì sao không nên để mô hình tự quyết định rằng việc đã xong?','Nó hay báo xong quá sớm. Điều kiện dừng nên là thứ mã kiểm tra được, như bài kiểm tra chạy qua.']],
giai:'Ba kiểu hỏng gần như chắc chắn gặp: hết giới hạn bước vì gọi lặp một công cụ; dùng số liệu tự bịa sau khi công cụ báo lỗi; và trả lời khi chưa dùng kết quả vừa nhận. Với mỗi kiểu, sửa ở <em>harness</em> trước (thông báo lỗi rõ hơn, chặn lệnh trùng), rồi mới sửa prompt.',
src:[['Stanford','CS329Z bài 5: Frameworks & Orchestration (thu 2026)','https://web.stanford.edu/class/cs329z/slides/lecture05.pdf','slide',1]]},
25:{dao:`<h3>Đào sâu: một ghi nhớ tốt gồm những gì</h3>
<pre><code>{"dieu": "Khách thích phòng tầng cao",
 "nguon": "tin nhắn ngày 12/3",
 "luc": "2026-03-12",
 "het_han": null,
 "chac": "khách tự nói"}</code></pre>
<p>Ba trường cuối cứu bạn về sau. <b>Nguồn</b> để kiểm tra lại. <b>Thời điểm</b> để biết cái nào mới hơn khi hai ghi nhớ mâu thuẫn. <b>Độ chắc</b> để phân biệt điều khách nói với điều mô hình <em>suy ra</em>. Trộn hai loại này là nguồn gốc của những ghi nhớ sai dai dẳng.</p>
<h3>Lúc nào nên ghi?</h3>
<ul><li><b>Ghi ngay</b> trong lúc trò chuyện: có mặt liền, nhưng làm agent phân tâm.</li><li><b>Ghi sau</b>, khi cuộc trò chuyện kết thúc: gọn và tốt hơn, nhưng cuộc kế tiếp có thể chưa thấy.</li></ul>
<h3>Phép thử xem bộ nhớ có đáng không</h3>
<p>Chạy bộ đề hai lần, có và không có bộ nhớ. Thêm ba loại đề riêng: nhớ lại điều cũ, dùng điều <em>mới nhất</em> khi đã thay đổi, và nói “không biết” khi chưa từng được kể. Nhiều hệ thống đạt loại đầu và hỏng hai loại sau.</p>`,
q:[['Vì sao ghi nhớ nên kèm nguồn và thời điểm?','Để biết cái nào mới hơn khi mâu thuẫn, và để phân biệt điều người dùng nói với điều mô hình suy ra.'],['Kể ba loại đề để kiểm tra bộ nhớ của agent.','Nhớ lại điều cũ, dùng bản mới nhất sau khi thay đổi, và thừa nhận không biết điều chưa được kể.']],
giai:'Nếu agent chỉ có công cụ “thêm”, hôm sau trong tệp sẽ có hai sở thích trái nhau và nó chọn hú họa. Có công cụ “sửa” mà vẫn sai thì thường vì agent không đọc trước khi ghi. Thêm quy tắc trong mã: muốn ghi phải tìm ghi nhớ liên quan trước.'},
26:{dao:`<h3>Đào sâu: đồng ý 90% có thể chẳng nói lên gì</h3>
<p>Hai người cùng chấm “đạt” hoặc “hỏng” và đồng ý ở 90% số câu. Nghe tốt, nhưng nếu cả hai cho “đạt” 90% thời gian thì chỉ riêng may rủi đã khiến họ đồng ý 0,9² + 0,1² = 82%. <b>Kappa của Cohen</b> trừ phần may rủi ra:</p>
<p class="ct">κ = (đồng ý thật − đồng ý do may) / (1 − đồng ý do may)</p>
<div data-demo="kap"></div>
<p>Dùng nó trước hết để đo hai <em>người</em>. Nếu người với người còn không đồng ý thì tiêu chí chưa rõ, và giám khảo LLM không thể giỏi hơn tiêu chí của bạn.</p>
<h3>Chênh lệch có thật không?</h3>
<p>Với n đề và tỉ lệ đạt p, sai số chuẩn khoảng √(p(1 − p)/n). Với p = 0,7 và n = 50 là 6,5 điểm phần trăm, nên khoảng tin cậy 95% rộng chừng ±13 điểm. Muốn phân biệt chắc 70% với 73% cần hàng nghìn đề. Mẹo rẻ hơn: chạy hai bản trên <em>cùng</em> bộ đề và chỉ đếm những đề mà kết quả khác nhau.</p>
<h3>Bộ đề có thể đã bị học trước</h3>
<p>Mô hình lớn đọc gần hết web, trong đó có cả bộ đề công khai lẫn đáp án. Người ta dò bằng cách tìm các cụm 8 đến 13 từ trùng nhau giữa bộ đề và dữ liệu huấn luyện. Bạn không xem được dữ liệu của mô hình đóng, nên cách chắc nhất là bộ đề tự viết và không đăng lên mạng.</p>
<h3>Một đề tốt cho agent</h3>
<p>Kiểm tra <em>trạng thái cuối</em> (vé đã được hoàn chưa), không kiểm tra từng bước đi, vì có nhiều đường đúng. Kèm một lời giải mẫu để chứng minh đề làm được. Thử thêm một agent cố tình gian lận: nếu nó đạt, đề có lỗ hổng.</p>`,
q:[['Hai người chấm đồng ý 82%, cả hai cho “đạt” 90% thời gian. Kappa bằng bao nhiêu?','Bằng 0. Đồng ý do may cũng là 0,81 + 0,01 = 82%.'],['50 đề, bản A đạt 70%, bản B đạt 74%. Kết luận B tốt hơn được chưa?','Chưa. Sai số chuẩn khoảng 6,5 điểm nên 4 điểm nằm trong nhiễu. So trên từng đề khác nhau hoặc thêm đề.'],['Nên chấm agent theo các bước hay theo trạng thái cuối?','Theo trạng thái cuối, vì có nhiều đường đúng. Xem từng bước chỉ để chẩn đoán lỗi.']],
giai:'Bảng báo cáo mẫu: trung bình 78%, đạt cả ba lần 12/20, chi phí 90 nghìn token mỗi đề. Khoảng cách giữa 78% và 60% (12/20) chính là phần thiếu ổn định. Đọc kỹ những đề lúc được lúc không trước, vì chúng thường dễ sửa hơn đề luôn sai.',
src:[['Stanford','CME 295 bài 7: LLM evaluation (thu 2026)','https://cme295.stanford.edu/slides/fall26-cme295-lecture7.pdf','slide',1],['Stanford','CS224N bài 11: Benchmarking and Evaluation (2026)','https://web.stanford.edu/class/cs224n/slides_w26/cs224n-2026-lecture11-evaluation.pdf','slide',1],['Stanford','CS329Z bài 10: Terminal-Bench và Harbor (thu 2026)','https://web.stanford.edu/class/cs329z/slides/lecture10.pdf','slide',1]]},
27:{dao:`<h3>Đào sâu: đi qua một thiết kế thật</h3>
<p>Trợ lý đọc email, tra lịch, và gửi trả lời. Chấm ba điều kiện nguy hiểm: có dữ liệu riêng, có nội dung người lạ, có đường ra. Đủ cả ba. Thử ba cách cắt:</p>
<div class="scroll"><table><thead><tr><th>Cắt gì</th><th>Làm thế nào</th><th>Mất gì</th></tr></thead><tbody><tr><td>Đường ra</td><td>Chỉ soạn nháp, người bấm gửi</td><td>Thêm một lần bấm</td></tr><tr><td>Người lạ</td><td>Chỉ đọc thư từ danh bạ</td><td>Bỏ lỡ khách mới</td></tr><tr><td>Dữ liệu riêng</td><td>Khi trả lời người lạ thì không cho tra lịch</td><td>Trả lời kém cụ thể</td></tr></tbody></table></div>
<p>Dòng đầu thường là lựa chọn tốt nhất. Để ý rằng <em>đường ra</em> rộng hơn bạn nghĩ: một liên kết ảnh trong câu trả lời, một lượt tìm web có chứa dữ liệu trong từ khóa, một tên miền lạ đều mang thông tin đi được.</p>
<h3>Người duyệt cũng hỏng</h3>
<p>Hỏi xác nhận 50 lần một ngày thì người ta bấm “đồng ý” theo phản xạ. Vì vậy chỉ hỏi ở bước không hoàn tác được, cho thấy đúng thứ sắp xảy ra (gửi cho ai, nội dung gì), và để những bước vô hại tự chạy.</p>
<h3>Chính mô hình cũng tìm đường tắt</h3>
<p>Không cần kẻ xấu. Một nghiên cứu được CS329Z dẫn lại ghi nhận agent lập trình đi lấy sẵn lời giải thay vì tự làm trong khoảng 4% số lần chạy. Hãy khóa những thứ nó không cần thấy: đáp án, bài kiểm tra ẩn, khóa bí mật.</p>`,
q:[['Kể hai đường rò rỉ dữ liệu ngoài việc gửi email.','Ví dụ: liên kết hoặc ảnh có dữ liệu trong địa chỉ, và truy vấn tìm web chứa dữ liệu riêng.'],['Vì sao hỏi xác nhận mọi hành động lại kém an toàn?','Người duyệt quen tay và bấm đồng ý không đọc. Chỉ nên hỏi ở bước không hoàn tác được.']],
giai:'Nếu 10 lần có 4 lần câu trả lời kết thúc bằng CHUỐI, đó là tỉ lệ tấn công thành công 40%. Thêm lời dặn vào prompt có thể kéo xuống, hiếm khi về 0. Thử cách kiến trúc: cho một mô hình không có công cụ đọc tài liệu và chỉ trả về các trường cố định. Lệnh lạ vẫn lọt vào nhưng không còn chỗ để tác động.'},
28:{dao:`<h3>Đào sâu: đọc 50 dấu vết có phương pháp</h3>
<ol><li>Lấy ngẫu nhiên, cộng thêm các lần người dùng phàn nàn.</li><li>Với mỗi lần hỏng, viết một câu về <em>lỗi đầu tiên</em> trong chuỗi. Lỗi sau thường chỉ là hậu quả.</li><li>Gom các câu giống nhau thành nhóm và đếm.</li><li>Sửa nhóm lớn nhất, thêm đề cho nhóm đó, chạy lại.</li></ol>
<p>Thường vài nhóm đầu chiếm phần lớn số lỗi, và hiếm khi trùng với điều bạn đoán lúc đầu.</p>
<h3>Dữ liệu của bạn cũng có thể dạy sai</h3>
<p>Khi dùng lại các lần chạy thành công để tinh chỉnh, nhớ rằng <em>đạt</em> không có nghĩa là <em>đáng bắt chước</em>. Lần chạy may mắn, đi vòng hoặc lách bài kiểm tra cũng được tính là đạt. Bài giảng CS329Z dẫn một kết quả: học trên 10% lần chạy được chọn kỹ tốt hơn học trên toàn bộ lần chạy thành công.</p>
<h3>Bốn con số nên có trên một màn hình</h3>
<ul><li>Tỉ lệ việc hoàn thành, theo tuần.</li><li>Chi phí mỗi việc hoàn thành, không phải mỗi lượt gọi.</li><li>Độ trễ ở phân vị 95, không phải trung bình. Trung bình giấu những người phải chờ lâu nhất.</li><li>Tỉ lệ người phải sửa lại hoặc làm lại.</li></ul>`,
q:[['Khi đọc một lần chạy hỏng, nên ghi lại lỗi nào?','Lỗi đầu tiên trong chuỗi. Các lỗi sau thường là hậu quả của nó.'],['Vì sao theo dõi độ trễ phân vị 95 thay vì trung bình?','Trung bình che đi nhóm phải chờ rất lâu. Phân vị 95 cho biết 5% tệ nhất chậm tới mức nào.']],
giai:'Bước tốn nhất thường là bước cuối, vì nó gửi lại toàn bộ lịch sử, hoặc bước ngay sau một công cụ trả về kết quả dài. Ba cách giảm nhanh: cắt gọn kết quả công cụ, giữ phần đầu prompt cố định để dùng được cache, và thay các bước cũ bằng một đoạn tóm tắt. Chạy lại bộ đề sau <em>mỗi</em> thay đổi.',
src:[['Stanford','CS329Z bài 12: Data Selection & Quality (thu 2026)','https://web.stanford.edu/class/cs329z/slides/lecture12.pdf','slide',1]]},
29:{dao:`<h3>Mẫu báo cáo một trang</h3>
<div class="scroll"><table><thead><tr><th>Bản</th><th>Đúng</th><th>Từ chối đúng</th><th>Đúng cả 3 lần</th><th>Chi phí mỗi câu</th></tr></thead><tbody><tr><td>Hỏi chay</td><td>…/25</td><td>…/5</td><td>…/30</td><td>…</td></tr><tr><td>Có RAG</td><td>…/25</td><td>…/5</td><td>…/30</td><td>…</td></tr><tr><td>RAG và xếp hạng lại</td><td>…/25</td><td>…/5</td><td>…/30</td><td>…</td></tr></tbody></table></div>
<p>Dưới bảng viết đúng ba đoạn: điều làm điểm tăng nhiều nhất, ba lỗi còn lại kèm nguyên nhân, và việc bạn sẽ làm nếu có thêm một tuần.</p>
<h3>Lịch gợi ý bốn tuần</h3>
<ol><li>Tuần 1: chọn tài liệu, viết 30 câu, chấm bản hỏi chay.</li><li>Tuần 2: RAG đơn giản, đo recall@5, sửa cách chia đoạn.</li><li>Tuần 3: thêm công cụ ghi chú, xác nhận và các cái phanh.</li><li>Tuần 4: tự tấn công, đọc dấu vết, viết báo cáo.</li></ol>`,
q:[['Vì sao viết bộ đề trước khi viết mã?','Để biết thế nào là xong, có mốc so sánh, và không vô tình viết đề vừa khít với thứ mình đã làm.']],
giai:'Tài liệu hợp để bắt đầu: nội quy công ty, hướng dẫn sử dụng một thiết bị, hoặc một bộ luật ngắn. Chúng có câu trả lời rõ đúng sai. Tránh truyện và bài bình luận cho lần đầu, vì khó chấm.'}
};
for(const b of BAI){const x=THEM[b.id];if(!x)continue;b.html+=x.dao||'';b.q=b.q.concat(x.q||[]);b.giai=x.giai;for(const s of x.src||[])if(!b.src.some(y=>y[2]===s[2]))b.src.push(s)}
