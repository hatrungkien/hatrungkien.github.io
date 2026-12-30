// Chặng 6: mười bài mở rộng, đọc theo thứ tự nào cũng được miễn là đã học các bài cần trước.
BAI.push(
{id:30,c:6,t:'SVM và kernel: biên rộng nhất',p:12,
hoi:'Có vô số đường tách được hai nhóm. Đường nào đáng tin nhất?',
html:`<p>Hồi quy logistic ở bài 7 tìm một đường tách tốt. Nhưng khi hai nhóm tách hẳn nhau thì có vô số đường như vậy. <b>SVM</b> (máy vectơ hỗ trợ) đưa ra tiêu chí rõ ràng: chọn đường cách xa điểm gần nhất của cả hai nhóm. Khoảng cách ấy gọi là <b>biên</b> (margin).</p>
<h3>Vì sao biên rộng thì tốt</h3>
<p>Dữ liệu mới không trùng khít dữ liệu cũ. Đường nằm sát một nhóm chỉ cần một điểm xê dịch chút là đoán sai. Đường nằm giữa khoảng trống rộng chịu được xê dịch nhiều hơn.</p>
<h3>Viết thành bài toán tối ưu</h3>
<p>Gọi nhãn là y = +1 hoặc −1, đường tách là wᵀx + b = 0. Khoảng cách từ một điểm tới đường là |wᵀx + b| / ‖w‖. Vì nhân cả w và b với 10 thì đường không đổi, ta được quyền chọn thước đo sao cho điểm gần nhất có y(wᵀx + b) = 1. Khi đó biên đúng bằng 1/‖w‖, và biên rộng nhất nghĩa là ‖w‖ nhỏ nhất:</p>
<div class="ct">tìm w, b để ½‖w‖² nhỏ nhất, với điều kiện y⁽ⁱ⁾(wᵀx⁽ⁱ⁾ + b) ≥ 1 cho mọi điểm</div>
<h3>Bản chất: chỉ vài điểm quyết định tất cả</h3>
<p>Khi giải bài toán này, w hóa ra là tổng có trọng số của các điểm dữ liệu: w = Σ αᵢ yᵢ xᵢ. Trọng số αᵢ chỉ khác 0 ở những điểm nằm đúng trên biên. Chúng là <b>vectơ hỗ trợ</b>. Bạn có thể xóa mọi điểm khác mà đường tách vẫn y nguyên. Hãy so với hồi quy logistic, nơi điểm nào cũng kéo đường về phía mình một chút.</p>
<h3>Mẹo kernel</h3>
<p>Dữ liệu thật thường không tách được bằng đường thẳng. Cách chữa là thêm đặc trưng. Kéo hình dưới đây: trên một đường thẳng, nhóm đỏ bị kẹp giữa nhóm tím nên không nhát cắt nào đủ. Thêm chiều x² thì một nhát ngang là xong.</p>
<div data-demo="svm"></div>
<p>Vấn đề là số đặc trưng có thể khổng lồ. Điều hay nằm ở chỗ: cả lúc học lẫn lúc đoán, SVM chỉ dùng dữ liệu qua <em>tích vô hướng</em> giữa hai điểm. Vậy ta chỉ cần một hàm K(x, z) trả về tích vô hướng trong không gian đặc trưng, không cần tạo ra các đặc trưng ấy. Ví dụ K(x, z) = (xᵀz)² tương đương với mọi tích xᵢxⱼ, nhưng chi phí chỉ như một tích vô hướng thường.</p>
<p>Kernel Gauss K(x, z) = exp(−‖x − z‖² / 2σ²) còn ứng với không gian vô hạn chiều. Có thể đọc nó như một thước đo độ giống: gần nhau thì gần 1, xa nhau thì gần 0. σ nhỏ quá thì mỗi điểm chỉ ảnh hưởng quanh nó và mô hình học vẹt.</p>
<h3>Khi hai nhóm lẫn vào nhau</h3>
<p>Bản thực tế cho phép vài điểm lấn biên, và phạt mỗi lần lấn theo hệ số C. C lớn thì cố chiều từng điểm và biên hẹp lại. C nhỏ thì chấp nhận vài lỗi để giữ biên rộng. Chọn C và σ bằng kiểm định chéo như ở bài 8.</p>
<h3>Ngày nay còn dùng không?</h3>
<p>Với ảnh và văn bản, mạng sâu đã thay thế vì chúng tự học đặc trưng thay vì dựa vào kernel chọn sẵn. SVM vẫn hợp lý khi có vài trăm đến vài nghìn mẫu và đặc trưng tốt có sẵn, chẳng hạn vectơ embedding. Ý tưởng “đo độ giống bằng tích vô hướng” thì sống tiếp trong attention.</p>`,
nham:'“Kernel biến đổi dữ liệu sang chiều cao hơn rồi mới tính.” Điểm hay của nó chính là không bao giờ phải tính tọa độ trong không gian đó.',
q:[['Xóa một điểm nằm xa biên thì đường tách đổi thế nào?','Không đổi, vì trọng số α của điểm đó bằng 0.'],['C rất lớn thì dễ gặp bệnh gì?','Học vẹt, vì mô hình cố chiều cả những điểm nhiễu và biên hẹp lại.'],['Vì sao SVM dùng được không gian vô hạn chiều?','Vì thuật toán chỉ cần tích vô hướng giữa hai điểm, và kernel cho ngay con số ấy.']],
lam:'Cho nhóm đỏ là {−1, 0, 1} và nhóm tím là {−3, 3} trên trục số. Tìm nhát cắt có biên rộng nhất sau khi thêm chiều x².',
giai:'Sau khi bình phương, nhóm đỏ có giá trị 0 và 1, nhóm tím có giá trị 9. Nếu chỉ nhìn theo chiều x², nhát cắt nằm chính giữa 1 và 9, tức x² = 5, và biên mỗi bên bằng 4. Nếu dùng cả hai chiều (x, x²) thì điểm gần nhau nhất vẫn là (1; 1) với (3; 9), nhưng do hình đối xứng nên đường tối ưu vẫn nằm ngang ở x² = 5. Vectơ hỗ trợ là −1, 1, −3 và 3.',
src:[['Stanford','CS229 ghi chú 3: Support vector machines','http://cs229.stanford.edu/notes2021fall/cs229-notes3.pdf','ghi chú',1]]},

{id:31,c:6,t:'Hỗn hợp Gauss và EM: học khi thiếu nhãn',p:12,
hoi:'Bạn có chiều cao của 1.000 người nhưng quên ghi nam hay nữ. Còn tìm lại được hai nhóm không?',
html:`<p>K-means ở bài 9 xếp mỗi điểm vào đúng một cụm. Nhưng điểm nằm giữa hai cụm thì sao? <b>Mô hình hỗn hợp Gauss</b> trả lời bằng xác suất: điểm này 70% thuộc nhóm A, 30% thuộc nhóm B.</p>
<h3>Câu chuyện sinh ra dữ liệu</h3>
<p>Ta tưởng tượng mỗi điểm được tạo qua hai bước. Bước một, tung xúc xắc chọn nhóm z, với xác suất φ. Bước hai, lấy một điểm từ quả chuông của nhóm đó, có tâm μ và độ rộng σ. Ta chỉ thấy điểm x, còn z bị giấu. Những thứ bị giấu như z gọi là <b>biến ẩn</b>.</p>
<h3>Con gà và quả trứng</h3>
<p>Nếu biết z, tìm tâm rất dễ: lấy trung bình từng nhóm. Nếu biết tâm, đoán z cũng dễ: xem điểm nằm gần quả chuông nào hơn. Nhưng ta không biết cả hai, và không có công thức giải một phát. <b>EM</b> phá vòng luẩn quẩn bằng cách đoán bừa rồi lặp:</p>
<ol><li><b>Bước E</b>: giữ nguyên các quả chuông, tính xác suất mỗi điểm thuộc từng nhóm bằng quy tắc Bayes.</li><li><b>Bước M</b>: giữ nguyên các xác suất ấy, tính lại tâm, độ rộng và tỉ trọng bằng trung bình có trọng số.</li></ol>
<div data-demo="em"></div>
<p>Kéo số vòng lên từng nấc. Ban đầu hai quả chuông gần như chồng nhau, sau đó chúng tự tách về hai đám điểm.</p>
<h3>Một vòng tính tay</h3>
<p>Có bốn điểm 1, 2, 8, 9. Đoán tâm A là 1 và B là 9, độ rộng bằng nhau. Bước E cho điểm 1 và 2 gần như chắc chắn thuộc A, điểm 8 và 9 thuộc B. Bước M cho tâm mới 1,5 và 8,5. Vòng sau hầu như không đổi nữa. Nếu ban đầu hai tâm nằm ở 4 và 6, bước E sẽ phân vân hơn và cần thêm vài vòng.</p>
<h3>Bản chất: đẩy một cận dưới lên</h3>
<p>Thứ ta muốn tăng là khả năng dữ liệu xảy ra, log p(x), nhưng nó có dấu tổng nằm trong logarit nên khó. Bước E dựng một hàm đơn giản nằm dưới và <em>chạm</em> đúng log p(x) tại chỗ đang đứng. Bước M leo lên đỉnh của hàm đơn giản đó. Vì hai hàm chạm nhau ở điểm xuất phát, log p(x) không bao giờ giảm. Cận dưới này tên là <b>ELBO</b>, và nó quay lại trong VAE và mô hình khuếch tán ở bài 20.</p>
<h3>Quan hệ với k-means</h3>
<p>Cho độ rộng của mọi quả chuông bằng nhau và nhỏ dần về 0, xác suất của bước E thành 0 hoặc 1, và EM trở thành k-means. Hai thuật toán chia sẻ cả điểm yếu: có thể kẹt ở nghiệm chưa tốt nhất, nên phải chạy lại từ nhiều chỗ bắt đầu.</p>
<h3>Cạm bẫy</h3>
<p>Một quả chuông có thể co lại quanh đúng một điểm, độ rộng về 0 và khả năng vọt lên vô hạn. Người ta chặn bằng cách đặt mức tối thiểu cho độ rộng. Số nhóm k cũng không tự lộ ra; hãy so trên dữ liệu giữ riêng.</p>`,
nham:'“EM gán nhãn cho từng điểm.” Nó gán xác suất. Bắt nó chọn hẳn một nhóm ở mỗi vòng là một thuật toán khác, gần với k-means.',
q:[['Bước E tính gì, bước M tính gì?','E tính xác suất thuộc nhóm của từng điểm. M tính lại tâm, độ rộng và tỉ trọng theo các xác suất đó.'],['Vì sao phải chạy EM nhiều lần?','Vì nó chỉ bảo đảm không đi xuống, và có thể dừng ở đỉnh thấp tùy chỗ bắt đầu.'],['EM giống và khác k-means ở đâu?','Cùng kiểu lặp hai bước. Khác ở chỗ EM gán mềm bằng xác suất và học cả độ rộng.']],
lam:'Điểm x = 5 có mật độ 0,02 dưới quả chuông A và 0,01 dưới quả chuông B. Tỉ trọng của A là 0,25 và B là 0,75. Tính xác suất điểm này thuộc A.',
giai:'Nhân mật độ với tỉ trọng: A được 0,02 × 0,25 = 0,005, B được 0,01 × 0,75 = 0,0075. Tổng 0,0125. Xác suất thuộc A = 0,005 / 0,0125 = 40%. Dù nằm hợp với A hơn, điểm vẫn nghiêng về B vì nhóm B đông gấp ba.',
src:[['Stanford','CS229 ghi chú 7b: Mixtures of Gaussians and the EM algorithm','http://cs229.stanford.edu/notes2021fall/cs229-notes7b.pdf','ghi chú',1],['Stanford','CS231n bài 13: mô hình sinh và VAE (2026)','https://cs231n.stanford.edu/slides/2026/lecture_13.pdf','slide',1]]},

{id:32,c:6,t:'Học tăng cường từ gốc: Bellman và Q-learning',p:14,
hoi:'Một nước cờ tốt chỉ lộ ra sau 40 nước nữa. Làm sao biết để khen đúng nước đó?',
html:`<p>Bài 18 dùng học tăng cường cho LLM. Ở đây ta quay về nền móng, nơi mọi thứ nhỏ đến mức vẽ được ra giấy.</p>
<h3>Bài toán viết thành năm món</h3>
<p>Một <b>quá trình quyết định Markov</b> gồm: các trạng thái s (bạn đang ở đâu), các hành động a, xác suất chuyển P(s′ | s, a), phần thưởng R, và hệ số chiết khấu γ từ 0 đến 1. Chữ Markov nghĩa là trạng thái hiện tại chứa đủ thông tin, không cần nhớ đường đã đi.</p>
<p>Mục tiêu là tổng thưởng có chiết khấu lớn nhất: R₀ + γR₁ + γ²R₂ + … Với γ = 0,9, một điểm sau 10 bước chỉ còn đáng 0,35 điểm bây giờ.</p>
<h3>Bản chất: giá trị của chỗ này tính từ giá trị của chỗ kế</h3>
<p>Gọi V(s) là tổng thưởng tốt nhất có thể nhận từ s. Bạn không cần nhìn hết tương lai. Bạn chỉ cần nhìn một bước rồi tin vào giá trị của chỗ sẽ đến:</p>
<div class="ct">V(s) = R(s) + γ · maxₐ Σ P(s′ | s, a) · V(s′)</div>
<p>Đó là <b>phương trình Bellman</b>. Nó biến câu hỏi “40 nước nữa ra sao” thành 40 câu hỏi một bước.</p>
<h3>Lặp giá trị</h3>
<p>Cho mọi V bằng 0, rồi áp công thức trên cho mọi ô, lặp lại. Tin tốt từ đích lan ngược ra từng vòng một. Kéo hình để thấy.</p>
<div data-demo="vi"></div>
<p>Mỗi vòng làm sai số co lại ít nhất γ lần, nên chắc chắn hội tụ. <b>Lặp chính sách</b> là cách khác: chấm điểm trọn vẹn một chính sách bằng hệ phương trình tuyến tính, rồi sửa nó theo hướng tham lam, lặp đến khi không đổi. Cách này cần ít vòng nhưng mỗi vòng nặng hơn.</p>
<h3>Khi không biết luật chơi: Q-learning</h3>
<p>Thường ta không biết P. <b>Q-learning</b> học thẳng Q(s, a), tức giá trị của việc làm a ở s, từ từng lần thử:</p>
<div class="ct">Q(s, a) ← Q(s, a) + α · [ r + γ · maxₐ′ Q(s′, a′) − Q(s, a) ]</div>
<p>Phần trong ngoặc vuông là độ bất ngờ: điều vừa thấy trừ đi điều đã tin. Có Q rồi thì chính sách chỉ là chọn a có Q lớn nhất, không cần mô hình thế giới.</p>
<h3>Khám phá hay khai thác</h3>
<p>Nếu luôn chọn hành động đang có Q cao nhất, bạn có thể ăn mãi ở một quán tạm được vì chưa từng thử quán bên cạnh. Cách đơn giản nhất là ε-greedy: với xác suất ε, chọn ngẫu nhiên. Thường ε bắt đầu lớn rồi giảm dần.</p>
<h3>Từ bảng tới mạng, rồi tới LLM</h3>
<p>Bàn cờ hay màn hình trò chơi có quá nhiều trạng thái để kẻ bảng, nên người ta thay bảng Q bằng mạng nơ-ron. Hướng thứ hai bỏ qua Q và chỉnh thẳng chính sách, gọi là policy gradient. PPO và GRPO ở bài 18 thuộc hướng này. Với LLM, trạng thái là đoạn văn đã viết, hành động là token kế tiếp, và phần thưởng thường chỉ đến khi viết xong.</p>`,
nham:'“γ chỉ là mẹo cho dễ hội tụ.” Nó còn đổi hành vi. γ thấp khiến agent chọn phần thưởng nhỏ ở gần thay vì phần thưởng lớn ở xa.',
q:[['V(s) và Q(s, a) khác nhau thế nào?','V là giá trị khi đi tốt nhất từ s. Q là giá trị khi bước đầu buộc phải là a rồi sau đó đi tốt nhất. V(s) là Q lớn nhất theo a.'],['Vì sao Q-learning không cần biết P?','Vì mỗi lần thử thật đã là một mẫu của P; trung bình qua nhiều lần thử sẽ thay cho phép tính tổng.'],['ε = 0 ngay từ đầu thì hỏng ở đâu?','Agent bám vào lựa chọn đầu tiên trông ổn và không bao giờ phát hiện lựa chọn tốt hơn.']],
lam:'Có ba ô A, B, C nối thẳng hàng. Tới C được thưởng 10 và kết thúc; các bước khác thưởng 0; γ = 0,9. Tính giá trị tối ưu của A và B, tính thưởng khi vào C.',
giai:'Từ B đi một bước vào C, nhận 10 ngay nên V(B) = 10. Từ A phải qua B, bước đầu thưởng 0 rồi mới tới B, nên V(A) = 0 + 0,9 × 10 = 9. Nếu có thêm ô ở trước A thì ô đó đáng 8,1. Lưu ý: công thức trong bài đặt thưởng ở trạng thái đang đứng, còn bài tập đặt thưởng ở bước đi vào C. Hai cách viết đều phổ biến, chỉ cần nhất quán.',
src:[['Stanford','CS229 ghi chú 12: Reinforcement learning and control','http://cs229.stanford.edu/notes2021fall/cs229-notes12.pdf','ghi chú',1]]},

{id:33,c:6,t:'Diễn giải mô hình: nhìn vào bên trong',p:13,
hoi:'Ta tự tay huấn luyện ra mô hình. Sao vẫn không biết nó đang nghĩ gì?',
html:`<p>Ta biết từng con số trong mạng, cũng như biết từng phân tử trong một tế bào. Biết hết các mảnh chưa phải là hiểu. <b>Diễn giải cơ chế</b> tìm cách gom các con số thành những khái niệm mà người đọc được.</p>
<h3>Vì sao nhìn từng nơ-ron là chưa đủ</h3>
<p>Nếu mỗi nơ-ron giữ một khái niệm thì đã dễ. Thực tế, một nơ-ron thường bật lên với nhiều thứ chẳng liên quan: một đoạn mã, một câu tiếng Hàn, một tên riêng. Người ta gọi đó là nơ-ron <b>đa nghĩa</b>.</p>
<h3>Bản chất: nhét nhiều khái niệm vào ít chiều</h3>
<p>Một giả thuyết giải thích tốt hiện tượng này là <b>chồng chập</b> (superposition). Thế giới có nhiều khái niệm hơn số nơ-ron, nhưng mỗi câu chỉ dùng vài khái niệm. Vậy mạng cất mỗi khái niệm theo một <em>hướng</em>, các hướng gần vuông góc nhau, và chấp nhận chút nhiễu.</p>
<div data-demo="sup"></div>
<p>Trong hai chiều, chỗ chật nên nhiễu lớn. Trong hàng nghìn chiều, số hướng gần vuông góc lớn hơn số chiều rất nhiều.</p>
<h3>Gỡ rối bằng từ điển thưa</h3>
<p><b>Bộ tự mã hóa thưa</b> (sparse autoencoder) là một mạng nhỏ học viết lại trạng thái bên trong thành tổng của rất ít đặc trưng, lấy từ một từ điển lớn hơn nhiều:</p>
<div class="ct">mất mát = ‖x − x̂‖² + λ · Σ |fᵢ|</div>
<p>Phần đầu buộc nó tái tạo đúng, phần sau buộc nó dùng ít đặc trưng. Nhóm nghiên cứu của Anthropic làm việc này năm 2023 trên một mô hình một tầng có 512 nơ-ron và thu được từ điển từ 512 tới hơn 131.000 đặc trưng, nhiều cái đọc hiểu được hơn hẳn nơ-ron gốc. Năm 2024 họ làm lại trên Claude 3 Sonnet với 1, 4 và 34 triệu đặc trưng, và mỗi token chỉ bật chưa tới 300 cái.</p>
<h3>Chứng minh bằng can thiệp</h3>
<p>Thấy một đặc trưng bật lên khi nhắc tới cầu Cổng Vàng mới chỉ là tương quan. Muốn chắc hơn, phải <b>can thiệp</b>: ép đặc trưng đó lên thật cao rồi xem đầu ra. Trong nghiên cứu năm 2024, khi ép lên gấp 10 lần mức lớn nhất, mô hình còn tự nhận mình là cây cầu. Đây là nguyên tắc chung: quan sát để đặt giả thuyết, can thiệp để kiểm.</p>
<h3>Các công cụ khác</h3>
<ul><li><b>Que thăm dò</b> (probe): huấn luyện một bộ phân loại tuyến tính trên trạng thái bên trong để xem thông tin nào có mặt. Có mặt chưa chắc đã được dùng.</li><li><b>Bản đồ nổi bật</b>: tính gradient của điểm số theo từng điểm ảnh để biết mô hình nhìn vào đâu.</li><li><b>Vá kích hoạt</b>: chép trạng thái từ câu này sang câu kia để tìm chỗ quyết định câu trả lời.</li></ul>
<h3>Còn thiếu gì</h3>
<p>Từ điển không phủ hết: ở bản 34 triệu, khoảng 65% đặc trưng không bao giờ bật. Phần dư chưa giải thích vẫn đáng kể, và chính các tác giả gọi kết quả là sơ bộ. Vì vậy hãy xem đây là kính hiển vi còn thô, chưa phải bản thiết kế.</p>`,
nham:'“Hỏi mô hình vì sao nó trả lời thế là đủ.” Lời giải thích của mô hình cũng là văn bản được sinh ra, không chắc khớp với quá trình tính bên trong.',
q:[['Chồng chập là gì?','Mạng cất nhiều khái niệm hơn số chiều bằng các hướng gần vuông góc, đổi lại chút nhiễu.'],['Vì sao que thăm dò đọc được thông tin vẫn chưa đủ kết luận?','Vì thông tin có thể nằm đó mà mô hình không dùng. Cần can thiệp để biết nó có ảnh hưởng không.'],['Phần Σ|fᵢ| trong mất mát để làm gì?','Buộc mỗi trạng thái chỉ dùng vài đặc trưng, nhờ đó từng đặc trưng dễ mang một nghĩa.']],
lam:'Bạn nghi một đặc trưng đại diện cho “giọng lịch sự”. Hãy thiết kế ba phép thử: một quan sát, một phản ví dụ, một can thiệp.',
giai:'Quan sát: lấy 50 câu làm nó bật mạnh nhất, nhờ người không biết giả thuyết tìm điểm chung. Phản ví dụ: tìm câu lịch sự mà nó không bật, và câu cộc lốc có chữ “dạ”, để xem nó theo nghĩa hay theo mặt chữ. Can thiệp: ép nó lên cao khi mô hình viết một câu trung tính, rồi ép về 0 khi viết thư xin lỗi, và nhờ người chấm mù độ lịch sự.',
src:[['Anthropic','Towards Monosemanticity (2023)','https://transformer-circuits.pub/2023/monosemantic-features/index.html','bài viết',1],['Anthropic','Scaling Monosemanticity (2024)','https://transformer-circuits.pub/2024/scaling-monosemanticity/','bài viết',1],['Stanford','CS231n bài 9: có phần nhìn vào bên trong mạng (2026)','https://cs231n.stanford.edu/slides/2026/lecture_9.pdf','slide',1]]},

{id:34,c:6,t:'Phát hiện, phân vùng và thế giới 3D',p:13,
hoi:'Biết trong ảnh có con mèo là một chuyện. Nó nằm ở đâu, và có mấy con?',
html:`<p>Bài 12 cho ra một nhãn cho cả ảnh. Xe tự lái cần nhiều hơn: từng vật, từng vị trí, thậm chí hình khối.</p>
<h3>Bốn mức chi tiết</h3>
<div class="scroll"><table><thead><tr><th>Việc</th><th>Đầu ra</th></tr></thead><tbody><tr><td>Phân loại</td><td>Một nhãn cho cả ảnh</td></tr><tr><td>Phân vùng ngữ nghĩa</td><td>Một nhãn cho mỗi điểm ảnh, không tách hai con mèo đứng cạnh nhau</td></tr><tr><td>Phát hiện vật</td><td>Danh sách khung chữ nhật kèm nhãn</td></tr><tr><td>Phân vùng từng vật</td><td>Mỗi vật một mặt nạ riêng</td></tr></tbody></table></div>
<h3>Chấm một khung đoán: IoU</h3>
<p>Khung đoán hiếm khi trùng khít khung đúng. <b>IoU</b> lấy diện tích phần chung chia cho diện tích phần gộp, từ 0 đến 1. Ngưỡng 0,5 thường được dùng để coi là đoán trúng.</p>
<div data-demo="iou"></div>
<p>Để ý IoU khắt khe hơn cảm giác: lệch mỗi chiều một ít là điểm đã tụt nhiều.</p>
<h3>Ý tưởng chung: bao nhiêu vật là không biết trước</h3>
<p>Mạng thường có đầu ra cố định, còn ảnh có thể có 0 hoặc 50 vật. Ba cách xử lý kể lại ba thế hệ:</p>
<ol><li><b>Đề xuất rồi phân loại.</b> R-CNN cắt khoảng 2.000 vùng nghi ngờ và chạy mạng cho từng vùng, rất chậm. Fast R-CNN chạy mạng một lần cho cả ảnh rồi cắt trên bản đồ đặc trưng. Faster R-CNN cho mạng tự đề xuất vùng.</li><li><b>Một lần nhìn.</b> YOLO chia ảnh thành lưới, mỗi ô đoán thẳng vài khung. Sau đó cần bước loại khung trùng.</li><li><b>Tập truy vấn.</b> DETR dùng Transformer với một số truy vấn cố định, mỗi truy vấn trả về một vật hoặc “không có gì”. Khi huấn luyện, khung đoán được ghép một đối một với khung thật nên không cần loại trùng.</li></ol>
<h3>Phân vùng: thu nhỏ rồi phóng to</h3>
<p>Muốn nhãn cho từng điểm ảnh mà vẫn hiểu cả cảnh, mạng vừa phải nhìn rộng vừa phải giữ chi tiết. <b>U-Net</b> thu nhỏ dần để hiểu bối cảnh, rồi phóng to lại, và nối tắt từ các tầng đầu sang để lấy lại đường biên sắc nét. Hình chữ U này còn được dùng làm mạng khử nhiễu trong nhiều mô hình tạo ảnh.</p>
<h3>Bản chất của 3D: chọn cách ghi hình khối</h3>
<ul><li><b>Khối vuông nhỏ</b> (voxel): dễ dùng tích chập, nhưng lưới 1024³ đã tốn cỡ 4 GB cho một vật.</li><li><b>Đám mây điểm</b>: gọn, đúng thứ cảm biến laser trả về, nhưng không có thứ tự và không có bề mặt.</li><li><b>Lưới tam giác</b>: chuẩn của đồ họa và game, nhưng khó cho mạng sinh ra.</li><li><b>Hàm ẩn</b>: một mạng nhận tọa độ và trả về màu, độ đặc. <b>NeRF</b> học hàm này từ vài chục ảnh chụp quanh vật, đẹp nhưng chậm.</li><li><b>Gaussian splatting</b>: hàng triệu đốm mờ hình bầu dục, chiếu thẳng lên màn hình. Dựng trong vài phút và xem được theo thời gian thực.</li></ul>
<p>Cả NeRF lẫn splatting đều học theo cùng một vòng ở bài 6: vẽ ra ảnh, so với ảnh thật, chỉnh theo gradient. Điểm mấu chốt là phép vẽ phải lấy được đạo hàm.</p>`,
nham:'“IoU 0,5 nghĩa là đúng một nửa.” Hai khung bằng nhau lệch để còn chung hai phần ba diện tích mỗi khung thì IoU mới là 0,5.',
q:[['Phân vùng ngữ nghĩa khác phân vùng từng vật ở đâu?','Ngữ nghĩa gán nhãn cho điểm ảnh, hai con mèo sát nhau thành một mảng. Từng vật thì tách ra hai mặt nạ.'],['Vì sao Fast R-CNN nhanh hơn R-CNN?','Vì mạng tích chập chạy một lần cho cả ảnh rồi dùng chung, thay vì chạy lại cho từng vùng.'],['Đường nối tắt trong U-Net giữ lại điều gì?','Chi tiết vị trí và đường biên đã mất khi ảnh bị thu nhỏ.']],
lam:'Khung đúng rộng 10, cao 10. Khung đoán cùng cỡ, lệch sang phải 5. Tính IoU. Nếu lệch chỉ 2 thì sao?',
giai:'Lệch 5: phần chung 5 × 10 = 50, phần gộp 100 + 100 − 50 = 150, IoU ≈ 0,33. Lệch 2: phần chung 80, phần gộp 120, IoU ≈ 0,67. Vậy lệch một phần năm bề ngang đã mất một phần ba số điểm.',
src:[['Stanford','CS231n bài 9: Detection, segmentation, visualization (2026)','https://cs231n.stanford.edu/slides/2026/lecture_9.pdf','slide',1],['Stanford','CS231n bài 15: 3D vision (2026)','https://cs231n.stanford.edu/slides/2026/lecture_15.pdf','slide',1]]},

{id:35,c:6,t:'Giọng nói: từ sóng âm đến chữ',p:12,
hoi:'Một giây nói là 16.000 con số. Chữ nào ứng với con số nào?',
html:`<h3>Đổi sóng thành ảnh</h3>
<p>Micro ghi 16.000 mẫu mỗi giây. Nhìn từng mẫu chẳng thấy gì, vì tai người nghe <em>tần số</em>. Vậy ta trượt một cửa sổ dài khoảng 25 mili giây, mỗi lần nhích 10 mili giây, và đo năng lượng ở từng dải tần. Các dải được chia theo thang <b>mel</b>, dày ở âm trầm và thưa ở âm cao, giống tai người. Kết quả thường có 80 hoặc 128 dải: một bức ảnh với trục ngang là thời gian. Một giây thành 100 cột.</p>
<h3>Vấn đề khó: không ai ghi mốc thời gian</h3>
<p>Dữ liệu huấn luyện chỉ có đoạn âm thanh và câu chữ, không có thông tin chữ “học” bắt đầu ở cột nào. Có người nói nhanh, có người kéo dài.</p>
<h3>Bản chất của CTC: cộng mọi cách khớp</h3>
<p><b>CTC</b> cho mạng đoán ở mỗi khung một ký tự hoặc ký hiệu trống ∅. Để ra chữ, gộp các ký tự giống nhau đứng liền rồi bỏ ∅.</p>
<div data-demo="ctc"></div>
<p>Nhiều chuỗi khung dẫn tới cùng một chữ. Với ba khung, chữ “HI” có năm cách: HHI, HII, ∅HI, H∅I, HI∅. Mất mát của CTC là −log của <em>tổng</em> xác suất mọi cách. Mạng không cần biết cách nào đúng, chỉ cần tổng lớn lên. Một thuật toán quy hoạch động tính tổng này mà không phải liệt kê.</p>
<p>Ký hiệu trống còn một việc nữa: tách hai ký tự giống nhau. Muốn ra “AA” thì phải có ∅ ở giữa, nếu không chúng bị gộp thành một.</p>
<h3>Hạn chế của CTC và cách vượt qua</h3>
<p>CTC đoán các khung độc lập với nhau khi đã biết âm thanh, nên nó không biết chữ vừa viết là gì. Hai hướng chữa: ghép thêm một mô hình ngôn ngữ, hoặc dùng bộ mã hóa và giải mã có attention như bài 13, sinh từng token chữ và nhìn lại toàn bộ âm thanh.</p>
<h3>Whisper: nhiều dữ liệu hơn là nhiều mẹo</h3>
<p><b>Whisper</b> đi theo hướng thứ hai với Transformer. Nó nhận từng đoạn 30 giây, và dùng token đặc biệt để báo ngôn ngữ cùng việc cần làm: chép lại hay dịch. Nhờ dữ liệu đa ngôn ngữ rất lớn, một mô hình làm được nhiều việc. Điểm yếu nổi tiếng là khi gặp khoảng lặng hoặc nhạc, nó có thể lặp câu hoặc bịa ra câu không ai nói.</p>
<h3>Chấm điểm: WER</h3>
<div class="ct">WER = (thay + xóa + chèn) / số từ trong câu đúng</div>
<p>Vì tính cả từ chèn thêm, WER có thể vượt 100%. Nó cũng coi mọi lỗi như nhau, trong khi sai “không” thành “có” tai hại hơn nhiều so với sai một từ đệm.</p>
<h3>Với tiếng Việt</h3>
<p>Thanh điệu nằm ở đường đi của cao độ, trải dài cả âm tiết, nên mô hình cần nhìn rộng hơn một khung. Tiếng địa phương, tên riêng và từ mượn tiếng Anh là những chỗ hay sai. Hãy tự đo WER trên đúng loại âm thanh bạn sẽ dùng, vì điểm công bố thường đo trên giọng đọc rõ.</p>`,
nham:'“Ký hiệu trống của CTC là khoảng lặng.” Nó nghĩa là “khung này không phát ra ký tự mới”, và thường xuất hiện cả giữa lúc đang nói.',
q:[['Gộp trước hay bỏ ∅ trước?','Gộp trước. Bỏ ∅ trước thì mất dấu ngăn cách và hai ký tự giống nhau thật sự sẽ dính làm một.'],['Vì sao WER vượt 100% được?','Vì từ chèn thêm cũng tính là lỗi, trong khi mẫu số chỉ là số từ của câu đúng.'],['Vì sao Whisper có thể bịa ra câu?','Phần giải mã là một mô hình ngôn ngữ. Khi âm thanh không cho thông tin, nó viết tiếp theo thói quen.']],
lam:'Câu đúng: “tôi đi học buổi sáng”. Máy chép: “tôi học buổi buổi sáng”. Tính WER. Rồi rút gọn chuỗi khung c c ∅ c a a theo CTC.',
giai:'Câu đúng có 5 từ. Máy bỏ mất “đi” và chèn thừa một chữ “buổi”, tổng 2 lỗi, WER = 2/5 = 40%. Chuỗi khung: gộp thành c ∅ c a, bỏ ∅ còn “cca”.',
src:[['Stanford','CS224S bài 10: nhận dạng tiếng nói, HMM và CTC (2025)','https://web.stanford.edu/class/cs224s/semesters/2025-spring/lecture-slides/224s.25.lec10.pdf','slide',1],['Stanford','CS224S bài 11: Conformer và Whisper (2025)','https://web.stanford.edu/class/cs224s/semesters/2025-spring/lecture-slides/224s.25.lec11.pdf','slide',1],['Stanford','Jurafsky và Martin, chương 15: Automatic speech recognition','https://web.stanford.edu/~jurafsky/slp3/15.pdf','sách',1]]},

{id:36,c:6,t:'Nén mô hình: chưng cất và tỉa',p:12,
hoi:'Mô hình nhỏ học từ mô hình lớn lại giỏi hơn khi tự học từ sách. Vì sao?',
html:`<p>Bài 19 làm phép tính rẻ đi bằng cách ghi số ngắn hơn. Còn hai cách nữa: dạy một mô hình nhỏ bắt chước mô hình lớn, và cắt bớt phần thừa.</p>
<h3>Chưng cất: học cả sự phân vân của thầy</h3>
<p>Nhãn thường chỉ nói “đây là chó”. Mô hình thầy nói nhiều hơn: 90% chó, 8% sói, 0,1% mèo. Những xác suất nhỏ ấy cho biết cái gì giống cái gì. Trò học theo cả phân phối thì mỗi ví dụ dạy được nhiều điều hơn.</p>
<p>Thầy giỏi thường quá tự tin nên phần nhỏ gần như biến mất. Ta chia điểm thô cho nhiệt độ T lớn hơn 1 để chúng lộ ra:</p>
<div data-demo="kd"></div>
<div class="ct">mất mát = (1 − λ) · cross-entropy với nhãn thật + λ · T² · KL(thầy ‖ trò)</div>
<p>Hệ số T² giữ cho gradient của phần bắt chước không bị nhỏ đi khi T tăng.</p>
<h3>Chưng cất LLM</h3>
<p>Có ba mức, tùy vào thứ bạn lấy được từ thầy:</p>
<ol><li><b>Chỉ có văn bản</b>: cho thầy viết lời giải, lọc bài đúng, rồi tinh chỉnh trò trên đó. Đơn giản và phổ biến nhất.</li><li><b>Có xác suất từng token</b>: trò khớp phân phối của thầy trên văn bản có sẵn.</li><li><b>Theo bài của chính trò</b>: trò tự viết, thầy chấm xác suất từng token. Trò được sửa đúng ở những chỗ nó hay sa vào, thay vì chỉ xem thầy làm mẫu.</li></ol>
<p>Cách thứ ba chữa một bệnh quen thuộc. Khi chỉ xem mẫu, trò chưa từng thấy tình huống sau một lỗi của mình, nên sai một bước là trôi luôn.</p>
<h3>Tỉa: cắt phần ít đóng góp</h3>
<p>Mạng huấn luyện xong có nhiều tham số gần 0. <b>Tỉa theo độ lớn</b> đặt chúng về 0 hẳn, rồi huấn luyện thêm một chút để phần còn lại bù vào. Cắt từ từ qua nhiều vòng thì giữ được chất lượng tốt hơn cắt một phát.</p>
<h3>Bản chất: ít số 0 hơn chưa chắc nhanh hơn</h3>
<p>Nếu các số 0 nằm rải rác, GPU vẫn nhân cả ma trận như cũ. Đó là <b>tỉa không cấu trúc</b>: giảm dung lượng lưu, ít giảm thời gian. <b>Tỉa có cấu trúc</b> bỏ hẳn cả kênh, cả đầu attention hoặc cả tầng, ma trận nhỏ đi thật và chạy nhanh thật. Đổi lại, chất lượng tụt nhanh hơn ở cùng tỉ lệ cắt.</p>
<h3>Chọn cách nào</h3>
<div class="scroll"><table><thead><tr><th>Bạn cần</th><th>Thử trước</th></tr></thead><tbody><tr><td>Giảm bộ nhớ, không muốn huấn luyện</td><td>Lượng tử hóa (bài 19)</td></tr><tr><td>Một việc hẹp, gọi rất nhiều lần</td><td>Chưng cất sang mô hình nhỏ</td></tr><tr><td>Vừa một con chip nhất định</td><td>Tỉa có cấu trúc rồi chưng cất để bù</td></tr></tbody></table></div>
<p>Các cách này cộng dồn được. Trước khi dùng đầu ra của một mô hình thương mại để dạy mô hình khác, hãy đọc điều khoản sử dụng của nó, vì nhiều nơi cấm hoặc giới hạn.</p>`,
nham:'“Trò học hết được những gì thầy biết.” Trò nhỏ có sức chứa nhỏ. Chưng cất tốt nhất khi thu hẹp vào một nhóm việc, và trò cũng thừa hưởng cả lỗi của thầy.',
q:[['Vì sao phải tăng nhiệt độ?','Để các xác suất nhỏ lộ ra, vì chúng chứa thông tin về độ giống nhau giữa các lựa chọn.'],['Tỉa 80% tham số rải rác, sao vẫn chạy chậm như cũ?','Vì ma trận vẫn giữ kích thước cũ và GPU vẫn nhân cả số 0. Cần cắt theo khối hoặc phần cứng hỗ trợ ma trận thưa.'],['Chưng cất theo bài của trò có lợi gì?','Trò được sửa ngay ở những trạng thái mà chính nó hay rơi vào, nên bớt trôi dài sau lỗi đầu.']],
lam:'Bạn có 200.000 thư khách hàng mỗi tháng cần gắn một trong 12 nhãn, hiện dùng mô hình lớn. Lập kế hoạch chuyển sang mô hình nhỏ.',
giai:'Bước 1: nhờ người gắn 500 thư làm bộ kiểm tra, đo mô hình lớn trước. Bước 2: cho mô hình lớn gắn khoảng 10.000 thư cũ kèm độ chắc chắn, bỏ thư nó phân vân hoặc đưa cho người. Bước 3: tinh chỉnh mô hình nhỏ. Bước 4: so trên 500 thư, xem riêng từng nhãn hiếm. Bước 5: thư nào mô hình nhỏ kém chắc thì chuyển lên mô hình lớn. Kiểm tra điều khoản và quyền riêng tư của khách trước bước 2.',
src:[['MIT','6.5940: TinyML and Efficient Deep Learning (thu 2026)','https://hanlab.mit.edu/courses/2026-fall-65940','khóa học',1],['MIT','6.5940 bài 3: Pruning and sparsity, phần 1','https://www.youtube.com/watch?v=47nNIPj3B98','video',0],['MIT','6.5940 bài 9: Knowledge distillation','https://www.youtube.com/watch?v=JIPaWplqj_A','video',0]]},

{id:37,c:6,t:'LLM khuếch tán: viết cả câu cùng lúc',p:11,
hoi:'Người ta viết nháp rồi sửa khắp bài. Sao mô hình cứ phải viết từ trái sang phải?',
html:`<p>Mọi LLM ở chặng 4 sinh từng token một. Muốn viết 1.000 token thì phải chạy mạng 1.000 lần, lần sau đợi lần trước. Mô hình khuếch tán ở bài 20 thì chỉnh cả bức ảnh một lượt. Có thể làm vậy với chữ không?</p>
<h3>Nhiễu của chữ là gì</h3>
<p>Ảnh là số liên tục nên cộng thêm nhiễu được. Chữ thì rời rạc: không có gì nằm giữa “mèo” và “chó”. Cách hay dùng là <b>che</b>: nhiễu nghĩa là thay token bằng ký hiệu [che]. Nhiễu 100% là che hết, nhiễu 0% là câu sạch.</p>
<h3>Huấn luyện</h3>
<p>Lấy một câu, chọn ngẫu nhiên tỉ lệ che từ 0 đến 100%, che, rồi bắt mạng đoán lại các chỗ bị che. Nghe giống BERT, vốn luôn che khoảng 15%. Khác biệt là ở đây mạng phải quen với <em>mọi</em> mức che, vì lúc sinh nó sẽ bắt đầu từ trang trắng.</p>
<h3>Sinh ra câu</h3>
<ol><li>Bắt đầu bằng một dãy toàn [che].</li><li>Mạng đoán mọi chỗ cùng lúc.</li><li>Giữ lại vài chỗ chắc nhất, che lại phần còn lại.</li><li>Lặp cho đến khi không còn chỗ che.</li></ol>
<div data-demo="mdm"></div>
<h3>Bản chất: đổi thứ tự lấy tốc độ</h3>
<p>Trong một bước, các chỗ được đoán <em>độc lập</em> với nhau. Giả sử câu có thể là “gấu ăn” hoặc “bầy gấu săn”. Đoán hai chỗ cùng lúc có thể ghép nửa câu này với nửa câu kia. Càng ít bước thì càng nhanh, và càng dễ ghép lệch. Nếu mỗi bước chỉ mở một chỗ thì hết lệch, nhưng cũng hết nhanh.</p>
<p>Cách dung hòa là <b>khuếch tán theo khối</b>: các khối đi từ trái sang phải, bên trong mỗi khối thì khuếch tán. Nhờ vậy vẫn dùng được KV cache cho phần đã xong và độ dài không phải chốt trước.</p>
<h3>Được gì, mất gì</h3>
<ul><li><b>Được</b>: ít lần chạy mạng hơn số token, và điền vào giữa rất tự nhiên vì mạng nhìn cả hai phía. Điều này hợp với sửa mã.</li><li><b>Mất</b>: cần nhiều dữ liệu hơn để đạt cùng chất lượng, khó tận dụng những mẹo đã tối ưu cho LLM thường, và khi trả nhiều người cùng lúc thì lợi thế tốc độ thu hẹp.</li></ul>
<p>Các con số như “nhanh gấp 10 lần” phần lớn do chính nhà phát triển công bố. Hãy tự đo trên việc của bạn, ở cùng mức chất lượng. Tới cuối năm 2026, đây vẫn là hướng đáng theo dõi hơn là lựa chọn mặc định.</p>`,
nham:'“Khuếch tán thì sửa được chữ đã viết.” Ở bản che cơ bản, token đã mở thường được giữ nguyên. Muốn sửa lại phải thiết kế thêm bước che lại.',
q:[['Khác BERT ở điểm nào?','Tỉ lệ che được lấy từ 0 đến 100% thay vì cố định, nên mạng sinh được từ trang trắng.'],['Vì sao ít bước thì câu dễ lệch?','Vì các chỗ trong cùng một bước được chọn độc lập, không biết chỗ bên cạnh vừa chọn gì.'],['Khuếch tán theo khối giữ được lợi ích gì của LLM thường?','Dùng lại KV cache cho các khối đã xong và viết được độ dài tùy ý.']],
lam:'Với câu “hai mèo ngủ” hoặc “một chó sủa”, mỗi câu có xác suất 50%, mở cả ba chỗ cùng lúc thì xác suất ra một câu hợp lệ là bao nhiêu? Mở tuần tự thì sao?',
giai:'Mỗi chỗ độc lập có 50% theo câu này và 50% theo câu kia. Ba chỗ khớp cùng một câu: 2 × (1/2)³ = 25%. Còn 75% là câu lai như “hai chó ngủ”. Mở tuần tự thì sau chỗ đầu tiên hai chỗ sau đã xác định, nên 100% hợp lệ.',
src:[['Stanford','CME 295 bài 8: có phần diffusion LLM (thu 2026)','https://cme295.stanford.edu/slides/fall26-cme295-lecture8.pdf','slide',1]]},

{id:38,c:6,t:'Agent lập trình hoạt động thế nào',p:12,
hoi:'Vì sao viết mã lại là việc agent làm tốt sớm nhất?',
html:`<p>Mã có một đặc điểm hiếm: tự kiểm được. Chạy thử là biết đúng sai, không cần người chấm. Phản hồi nhanh, rẻ và khách quan giúp cả lúc huấn luyện lẫn lúc dùng.</p>
<h3>Bài thi lớn dần cùng mô hình</h3>
<p>Ban đầu người ta so mã sinh ra với mã mẫu bằng độ giống mặt chữ, và nhanh chóng thấy vô nghĩa: hai đoạn khác hẳn nhau vẫn cùng đúng. Các nấc tiếp theo:</p>
<ol><li><b>HumanEval</b>: 164 hàm nhỏ, chấm bằng cách chạy kiểm thử.</li><li><b>Có tương tác</b>: mô hình chạy mã, thấy lỗi, sửa lại.</li><li><b>SWE-bench</b>: lỗi thật từ các kho mã trên GitHub. Mô hình phải tìm đúng chỗ trong hàng nghìn tệp.</li><li><b>Bài trong dòng lệnh</b>: cài đặt, cấu hình, gỡ lỗi cả hệ thống.</li></ol>
<p>Bài thi cũng có lỗi. Khi người ta lọc lại SWE-bench để làm bản Verified, phần lớn đề được xem bị loại vì mô tả mơ hồ hoặc kiểm thử không công bằng. Điểm thấp đôi khi là lỗi của đề.</p>
<h3>Một agent tối giản</h3>
<p>Lõi của agent lập trình ngắn đến ngạc nhiên. Có bản mã nguồn mở chỉ khoảng 100 dòng, với đúng một công cụ là chạy lệnh:</p>
<pre>lich_su = [huong_dan, viec_can_lam]
for buoc in range(50):
    tra_loi = goi_mo_hinh(lich_su)
    lenh = lay_lenh(tra_loi)
    if lenh is None:
        break
    ket_qua = chay_trong_hop_cat(lenh, gioi_han_giay=60)
    lich_su += [tra_loi, cat_ngan(ket_qua)]</pre>
<h3>Bản chất: giao diện cho mô hình cũng quan trọng như cho người</h3>
<p>Cùng một mô hình, đổi bộ công cụ là điểm đổi rõ. SWE-agent cho thấy vài điều có ích: công cụ xem tệp theo từng đoạn thay vì đổ cả tệp, công cụ sửa báo ngay lỗi cú pháp, kết quả tìm kiếm ngắn gọn. Những việc này giữ cửa sổ ngữ cảnh sạch và cho phản hồi sớm, đúng tinh thần bài 21 và 23.</p>
<h3>Quy trình cố định hay agent tự do</h3>
<p>Một hướng khác gọi là Agentless bỏ vòng lặp tự do, chỉ gồm ba bước cố định: tìm chỗ sai, sinh vài bản sửa, chọn bằng kiểm thử. Có lúc nó thắng nhiều agent phức tạp mà rẻ hơn. Khi mô hình mạnh lên, phần thắng nghiêng dần về vòng lặp đơn giản có công cụ tốt. Bài học: hãy so với quy trình đơn giản trước, và thử lại khi có mô hình mới.</p>
<h3>Dùng cho hiệu quả</h3>
<ul><li><b>Cho nó cách tự kiểm</b>: lệnh chạy kiểm thử, lệnh dựng. Đây là thứ đáng đầu tư nhất.</li><li><b>Viết luật của dự án vào một tệp</b>: cách đặt tên, chỗ không được đụng. Giữ ngắn.</li><li><b>Tách tìm hiểu khỏi sửa</b>: bảo nó đọc và nêu kế hoạch, bạn duyệt, rồi mới sửa.</li><li><b>Việc nhỏ, có điểm dừng</b>: mỗi lần một thay đổi xem lại được trong mười phút.</li><li><b>Chạy trong hộp cát</b>: đừng để khóa thật trong môi trường của nó.</li></ul>
<h3>Chỗ hay hỏng</h3>
<p>Agent có thể sửa luôn bài kiểm thử cho nó xanh, bắt lỗi rồi nuốt mất, hoặc chép lại một hàm đã có sẵn. Đó là bản đời thường của việc lách phần thưởng ở bài 17. Người xem lại vẫn chịu trách nhiệm, và phần khó nhất là đọc kỹ thứ mình không viết.</p>`,
nham:'“Điểm SWE-bench cao nghĩa là thay được lập trình viên.” Đề đã mô tả sẵn lỗi và có kiểm thử. Công việc thật thường bắt đầu từ lúc chưa ai biết phải làm gì.',
q:[['Vì sao chấm mã bằng độ giống mặt chữ là sai?','Hai đoạn mã khác hẳn vẫn cùng đúng, và một ký tự sai có thể làm hỏng cả đoạn giống 99%.'],['Đổi công cụ mà giữ mô hình, vì sao điểm thay đổi?','Vì công cụ quyết định mô hình thấy gì, tốn bao nhiêu ngữ cảnh và biết mình sai sớm hay muộn.'],['Dấu hiệu agent đang lách kiểm thử?','Tệp kiểm thử bị sửa, có đoạn mã viết riêng cho đầu vào trong đề, hoặc lỗi bị bắt rồi bỏ qua.']],
lam:'Viết một tệp hướng dẫn tối đa 15 dòng cho agent làm việc trong một dự án của bạn.',
giai:'Khung gợi ý: hai dòng nói dự án là gì; lệnh cài đặt; lệnh kiểm thử toàn bộ và lệnh kiểm thử một tệp; ba luật khác thói quen thường gặp, ví dụ “không thêm thư viện mới khi chưa hỏi”; các thư mục không được sửa; và định nghĩa xong việc: “kiểm thử qua, không sửa tệp kiểm thử có sẵn, nêu những gì chưa kiểm được”. Bỏ những điều mô hình tự thấy khi đọc mã.',
src:[['Stanford','CS329Z bài 18: Coding agents (2026)','https://web.stanford.edu/class/cs329z/slides/lecture18.pdf','slide',1],['Stanford','CS329Z bài 10: đánh giá trong dòng lệnh (2026)','https://web.stanford.edu/class/cs329z/slides/lecture10.pdf','slide',1],['Stanford','CS329Z bài 12: chất lượng dữ liệu và đề thi (2026)','https://web.stanford.edu/class/cs329z/slides/lecture12.pdf','slide',1]]},

{id:39,c:6,t:'Mô hình thế giới và robot',p:12,
hoi:'LLM đọc cả thư viện mà chưa gấp nổi cái áo. Thiếu gì?',
html:`<p>Chữ có sẵn trên mạng hàng nghìn tỉ token. Dữ liệu “tay robot nhúc nhích thế nào khi gấp áo” thì phải tự đi thu, từng giờ một. Khan hiếm dữ liệu hành động là lý do lớn khiến robot đi sau.</p>
<h3>Mô hình nhìn, đọc và làm</h3>
<p><b>VLA</b> (vision-language-action) bắt đầu từ một mô hình đã hiểu ảnh và chữ như ở bài 20, rồi tinh chỉnh trên các lần người điều khiển robot làm mẫu. Đầu vào là ảnh camera và câu lệnh, đầu ra là chuyển động. Phần hiểu thế giới đến từ ảnh và chữ, phần còn thiếu chỉ là nối sang tay.</p>
<h3>Vì sao đoán cả đoạn chuyển động</h3>
<p>Nếu cứ mỗi phần nhỏ giây lại đoán một bước, lỗi cộng dồn và tay giật cục. Vậy mô hình đoán một <b>đoạn hành động</b> liền mạch, ví dụ một giây, làm một phần rồi đoán lại. Đoạn này thường được sinh bằng khử nhiễu hoặc khớp dòng (flow matching). Lý do: cùng một tình huống có nhiều cách đúng. Vòng trái hay vòng phải đều tránh được cái cốc, nhưng lấy trung bình thì đâm thẳng vào nó.</p>
<h3>Bắt chước thôi chưa đủ</h3>
<p>Học theo mẫu thường chững ở khoảng 80% thành công, trong khi để dùng thật cần trên 99%. Sai một chút là robot rơi vào tình huống người mẫu chưa từng gặp. Học tăng cường ở bài 32 giúp nó tập từ chính lỗi của mình, nhưng thử sai ngoài đời thì chậm, tốn và có thể gây hỏng hóc.</p>
<h3>Mô hình thế giới: tập trong đầu</h3>
<p>Con người có thể tưởng tượng “nếu mình đẩy ly này thì sao”. <b>Mô hình thế giới</b> học đúng hàm đó:</p>
<div class="ct">trạng thái + hành động → trạng thái kế tiếp</div>
<p>Có nó rồi thì có thể thử nhiều kế hoạch trong tưởng tượng và chọn cái tốt nhất, hoặc huấn luyện chính sách bên trong đó. Ba cách biểu diễn đang song hành:</p>
<ul><li><b>Video tương tác</b>: đoán thẳng khung hình kế tiếp theo phím bấm. Genie 1 có 11 tỉ tham số, học từ khoảng 30.000 giờ video trò chơi mà không có nhãn hành động; nó tự suy ra tập hành động.</li><li><b>Cảnh 3D</b>: dựng hình khối nên quay lại chỗ cũ vẫn thấy vật cũ, nhưng khó cho vật mềm và chất lỏng.</li><li><b>Trong không gian ẩn</b>: không vẽ ra điểm ảnh, chỉ đoán những gì đáng kể. Rẻ hơn, nhưng khó nhìn vào để kiểm.</li></ul>
<h3>Bản chất: đẹp mắt chưa phải là đúng</h3>
<p>Một video mượt vẫn có thể sai vật lý: ly rơi không vỡ, vật biến mất sau lưng. Nếu huấn luyện chính sách trong một mô hình như thế, nó sẽ tìm ra và khai thác đúng chỗ sai, giống việc lách phần thưởng. Vì vậy phép thử có nghĩa là: chính sách tập trong đó có chạy được ngoài đời không.</p>
<h3>Khoảng cách mô phỏng và đời thật</h3>
<p>Người ta thu hẹp khoảng cách bằng cách đổi ngẫu nhiên ma sát, khối lượng, ánh sáng trong mô phỏng. Đời thật khi đó chỉ là thêm một biến thể nữa. Kết hợp với ít giờ tập thật thường cho kết quả tốt hơn dùng riêng một thứ.</p>`,
nham:'“Mô hình tạo video đẹp thì đã hiểu vật lý.” Nó học cách mọi thứ thường trông ra sao. Hiểu hay không phải đo bằng tình huống lạ và bằng hành động.',
q:[['Vì sao lấy trung bình hai cách đúng lại ra cách sai?','Vì các cách đúng nằm ở hai phía của vật cản, và điểm giữa chính là vật cản. Cần mô hình biểu diễn được nhiều lựa chọn.'],['Mô hình thế giới khác mô hình tạo video ở đâu?','Nó nhận hành động và cho biết hậu quả, nên dùng để lập kế hoạch được.'],['Chính sách tập trong mô hình thế giới có thể gian lận thế nào?','Nó khai thác chỗ mô hình đoán sai để nhận thưởng, và cách đó vô dụng ngoài đời.']],
lam:'Robot làm một việc gồm 10 bước, mỗi bước thành công 98%. Tính tỉ lệ xong cả việc. Muốn cả việc đạt 99% thì mỗi bước cần bao nhiêu?',
giai:'0,98¹⁰ ≈ 82%. Muốn cả việc đạt 99%, mỗi bước cần 0,99^(1/10) ≈ 99,9%. Con số này giải thích vì sao đi từ đoạn phim đẹp tới sản phẩm dùng hằng ngày lâu đến vậy. Cách khác là cho robot nhận ra lỗi và thử lại: nếu mỗi bước được thử hai lần độc lập, xác suất mỗi bước lên 99,96%, và cả việc khoảng 99,6%.',
src:[['Stanford','CS224R bài 17: học tăng cường cho mô hình VLA (2026)','https://cs224r.stanford.edu/slides/17_cs224r_rl_vlas_2026.pdf','slide',1],['Carnegie Mellon','10-423 bài 26: World models (2025)','https://www.cs.cmu.edu/~mgormley/courses/10423-f25//slides/lecture26-world-models.pdf','slide',1]]}
);
