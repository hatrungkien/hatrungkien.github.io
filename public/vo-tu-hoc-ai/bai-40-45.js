// Chặng 6, đợt hai.
BAI.push(
{id:40,c:6,t:'Hệ gợi ý: đoán gu từ hành vi',p:12,
hoi:'Bạn chưa từng nói mình thích gì. Vì sao ứng dụng vẫn đoán trúng?',
html:`<p>Kẻ một bảng lớn: mỗi hàng là một người, mỗi cột là một phim, mỗi ô là số sao. Gần 99% ô còn trống. Hệ gợi ý là việc đoán các ô trống, rồi đưa ra những ô có điểm cao.</p>
<h3>Hai hướng cơ bản</h3>
<ul><li><b>Theo nội dung</b>: bạn thích phim hài thì gợi ý phim hài khác. Gợi ý được cả món mới tinh và giải thích được, nhưng dễ quanh quẩn một chỗ.</li><li><b>Lọc cộng tác</b>: không cần biết phim nói về gì. Những người chấm giống bạn đã thích phim này, vậy có lẽ bạn cũng thích. Áp dụng cho mọi loại món, nhưng chịu thua khi chưa có dữ liệu.</li></ul>
<h3>So hai người cho đúng</h3>
<p>Có người dễ tính chấm toàn 4 và 5, có người khó tính chấm 2 và 3. So điểm thô thì họ khác nhau dù cùng gu. Cách chữa là trừ đi trung bình của từng người trước khi tính cosine. Lúc đó số 0 nghĩa là “bình thường” hoặc “không biết”, và chấm ngược nhau cho cosine âm.</p>
<p>Thực tế, so món với món thường tốt hơn so người với người. Một phim có ít tính cách hơn một con người.</p>
<h3>Bản chất: mỗi người và mỗi món là một vectơ trong cùng không gian</h3>
<p><b>Mô hình nhân tố ẩn</b> cho mỗi người một vectơ p, mỗi món một vectơ q, và đoán điểm bằng tích vô hướng, cộng thêm vài độ lệch đơn giản:</p>
<div class="ct">điểm đoán = μ + b<sub>người</sub> + b<sub>món</sub> + p · q</div>
<div data-demo="mf"></div>
<p>Không ai đặt tên cho các trục. Gradient descent tự tìm ra chúng từ những ô có sẵn, cộng điều chuẩn để người chấm ít không bị học vẹt. Đây chính là embedding ở bài 13, chỉ khác là học từ lượt xem thay vì từ câu chữ.</p>
<h3>Bài học từ giải Netflix</h3>
<p>Năm 2006, Netflix treo 1 triệu đô cho ai giảm được 10% sai số so với hệ thống của họ, trên khoảng 100 triệu lượt chấm. Bảng dưới lấy từ bài giảng CS246:</p>
<div class="scroll"><table><thead><tr><th>Cách làm</th><th>RMSE</th></tr></thead><tbody><tr><td>Lấy trung bình chung</td><td>1,130</td></tr><tr><td>Lấy trung bình của phim</td><td>1,053</td></tr><tr><td>Hệ thống Netflix lúc đó</td><td>0,951</td></tr><tr><td>Lọc cộng tác cơ bản</td><td>0,94</td></tr><tr><td>Nhân tố ẩn có độ lệch</td><td>0,89</td></tr><tr><td>Thêm yếu tố thời gian</td><td>0,876</td></tr><tr><td>Mốc nhận giải</td><td>0,856</td></tr></tbody></table></div>
<p>Hai điều đáng nhớ: những độ lệch đơn giản đem lại rất nhiều, và bước cuối cùng đến từ việc trộn nhiều mô hình.</p>
<h3>Hệ thống thật có hai tầng</h3>
<p>Không thể chấm điểm hàng triệu món cho mỗi lần mở ứng dụng. <b>Tầng lấy ứng viên</b> dùng tìm vectơ gần để lọc còn vài trăm. <b>Tầng xếp hạng</b> dùng mô hình nặng hơn để chấm kỹ. Cấu trúc này giống hệt RAG ở bài 22.</p>
<h3>Những cái bẫy</h3>
<ul><li><b>Khởi đầu lạnh</b>: người mới, món mới chưa có gì. Hỏi vài câu lúc đầu, dùng nội dung, hoặc cho món mới một lượng hiển thị thử.</li><li><b>Vòng tự củng cố</b>: hệ thống chỉ học từ thứ nó đã đưa ra. Món đứng đầu được bấm nhiều hơn vì đứng đầu, rồi lại càng đứng đầu.</li><li><b>Đo sai mục tiêu</b>: đoán số sao giỏi chưa chắc giúp ai hài lòng hơn, và tối ưu số phút xem có thể đẩy người ta tới nội dung gây nghiện. Hãy thử A/B và nhìn cả chỉ số dài hạn.</li></ul>`,
nham:'“Ô trống nghĩa là không thích.” Phần lớn ô trống là chưa từng thấy. Coi chúng là điểm 0 sẽ kéo mọi dự đoán xuống và phạt các món ít người biết.',
q:[['Vì sao trừ trung bình từng người trước khi so?','Để bỏ khác biệt dễ tính hay khó tính, chỉ giữ lại gu.'],['Món mới chưa ai chấm thì lọc cộng tác làm được gì?','Gần như không gì. Phải dựa vào nội dung của món hoặc cho nó hiển thị thử.'],['Vì sao hệ thống lớn chia hai tầng?','Vì mô hình chính xác thì đắt, chỉ chạy nổi trên vài trăm ứng viên đã lọc nhanh.']],
lam:'Trung bình chung 3,5. Phim X được chấm cao hơn trung bình 0,4. Người A thường chấm thấp hơn 0,3. Vectơ gu của A là (1; −0,5), của phim là (0,2; 0,6). Đoán điểm.',
giai:'Phần gu: 1 × 0,2 + (−0,5) × 0,6 = −0,1. Điểm đoán = 3,5 + 0,4 − 0,3 − 0,1 = 3,5. Phim hay hơn trung bình, nhưng người khó tính và gu hơi lệch nên cuối cùng về đúng mức trung bình.',
src:[['Stanford','CS124: Recommender systems and collaborative filtering (2026)','https://web.stanford.edu/class/cs124/lec/collaborativefiltering26.pdf','slide',1],['Stanford','CS246 bài 8: Latent factor models (2025)','https://snap.stanford.edu/class/cs246-2025/WWW/slides/08-recsys2.pdf','slide',1]]},

{id:41,c:6,t:'Mạng nơ-ron trên đồ thị',p:11,
hoi:'Phân tử, mạng bạn bè, giao dịch ngân hàng: không có trái phải, không có thứ tự. Đưa vào mạng thế nào?',
html:`<p>Ảnh là lưới đều, câu là hàng thẳng. <b>Đồ thị</b> chỉ có các nút và những đường nối. Bạn có thể đánh số lại các nút tùy thích mà đồ thị vẫn là nó.</p>
<h3>Vì sao không trải thẳng ra được</h3>
<p>Ý đầu tiên là ghép bảng kề với bảng đặc trưng rồi đưa vào mạng thường. Cách đó hỏng ở bốn chỗ: số tham số tăng theo số nút; thêm một nút là phải học lại; hai đồ thị khác cỡ không dùng chung được mạng; và đánh số lại nút thì kết quả đổi, dù chẳng có gì đổi.</p>
<h3>Bản chất: hỏi hàng xóm rồi cập nhật mình</h3>
<p>Mỗi nút giữ một vectơ. Ở mỗi tầng, nó lấy trung bình vectơ của hàng xóm, trộn với vectơ của chính mình:</p>
<div class="ct">h<sub>v</sub> mới = σ( W · trung bình(h của hàng xóm) + B · h<sub>v</sub> cũ )</div>
<p>W và B dùng chung cho mọi nút, giống bộ lọc của CNN dùng chung cho mọi vị trí. Vì vậy số tham số không phụ thuộc cỡ đồ thị, và mạng áp dụng được cho nút chưa từng thấy. Phép trung bình không quan tâm thứ tự, nên đánh số lại không ảnh hưởng.</p>
<div data-demo="gn"></div>
<h3>Số tầng nghĩa là tầm nhìn</h3>
<p>Một tầng thấy hàng xóm, hai tầng thấy hàng xóm của hàng xóm. Khác với CNN, thêm tầng ở đây nhanh chóng có hại: chỉ vài bước là mỗi nút đã trộn gần hết đồ thị, và mọi vectơ trở nên giống nhau. Hiện tượng này gọi là <b>làm mịn quá mức</b>. Vì vậy mạng đồ thị thường chỉ có hai đến bốn tầng.</p>
<h3>Ba biến thể nên biết tên</h3>
<ul><li><b>GCN</b>: mọi hàng xóm có trọng số như nhau, tính theo số đường nối.</li><li><b>GraphSAGE</b>: gộp hàng xóm, ghép riêng với vectơ của mình, và chỉ lấy mẫu vài hàng xóm mỗi bước để chạy được trên đồ thị khổng lồ.</li><li><b>GAT</b>: để mạng tự học hàng xóm nào đáng nghe hơn, bằng attention.</li></ul>
<h3>Transformer cũng là mạng đồ thị</h3>
<p>Coi mỗi token là một nút và nối mọi nút với nhau, thì attention chính là hỏi hàng xóm với trọng số học được. Mạng đồ thị là trường hợp ta <em>đã biết</em> ai nên nói chuyện với ai, và đưa hiểu biết đó vào cấu trúc. Khi có nhiều dữ liệu, để mạng tự tìm lại thường thắng. Khi ít dữ liệu, cấu trúc có sẵn rất quý.</p>
<h3>Dùng để làm gì</h3>
<div class="scroll"><table><thead><tr><th>Đoán cho</th><th>Ví dụ</th></tr></thead><tbody><tr><td>Từng nút</td><td>Tài khoản này có gian lận không, khách này có sắp bỏ đi không</td></tr><tr><td>Từng đường nối</td><td>Hai người này có quen nhau, món này có hợp người kia</td></tr><tr><td>Cả đồ thị</td><td>Phân tử này có độc không</td></tr></tbody></table></div>
<p>Trước khi dùng mạng đồ thị, hãy thử một mốc đơn giản: thêm vài đặc trưng kiểu “số hàng xóm”, “tỉ lệ hàng xóm gian lận” rồi chạy cây tăng cường ở bài 9. Mốc này nhiều khi khó thắng.</p>`,
nham:'“Càng nhiều tầng càng hiểu sâu.” Trên đồ thị, nhiều tầng nghĩa là nghe quá nhiều người cùng lúc, và mọi nút dần trở nên giống nhau.',
q:[['Vì sao phép gộp hàng xóm phải không phụ thuộc thứ tự?','Vì đồ thị không có thứ tự. Đánh số lại nút không được làm đổi kết quả. Tổng, trung bình và max đều thỏa.'],['Mạng ba tầng cho mỗi nút biết tới đâu?','Tới các nút cách nó nhiều nhất ba đường nối.'],['Attention trong GAT khác attention trong Transformer ở đâu?','GAT chỉ nhìn các nút có đường nối. Transformer nhìn mọi vị trí.']],
lam:'Ba người A, B, C, trong đó A nối với B và B nối với C. Đặc trưng ban đầu là 1, 0, 5. Một tầng: giá trị mới = trung bình của hàng xóm cộng giá trị của mình. Tính hai tầng.',
giai:'Tầng 1: A = 0 + 1 = 1; B = (1 + 5)/2 + 0 = 3; C = 0 + 5 = 5. Tầng 2: A = 3 + 1 = 4; B = (1 + 5)/2 + 3 = 6; C = 3 + 5 = 8. Sau tầng 2, giá trị của A đã chịu ảnh hưởng của C, dù hai người không nối trực tiếp.',
src:[['Stanford','CS246 bài 14: Graph neural networks','https://web.stanford.edu/class/cs246/slides/14-gnn.pdf','slide',1],['Stanford','CS224W: Machine learning with graphs','https://web.stanford.edu/class/cs224w','khóa học',0]]},

{id:42,c:6,t:'Dữ liệu trôi và công bằng: khi mô hình gặp đời thật',p:13,
hoi:'Hôm ra mắt điểm rất cao. Ba tháng sau vẫn mô hình đó, sao tệ hẳn?',
html:`<p>Mọi lời hứa ở bài 8 dựa trên một giả định: dữ liệu ngoài đời giống dữ liệu đã học. Giả định này sai dần theo thời gian, và sai không đều giữa các nhóm người.</p>
<h3>Ba kiểu trôi</h3>
<ul><li><b>Đầu vào đổi</b> (covariate shift): học bằng ảnh chụp ở phòng khám, dùng bằng ảnh chụp điện thoại. Quy luật vẫn vậy, nhưng mô hình gặp vùng nó ít thấy.</li><li><b>Tỉ lệ nhãn đổi</b> (label shift): dịch bùng lên, số ca bệnh tăng gấp mười. Triệu chứng của người bệnh vẫn thế, nhưng xác suất trước đã khác, đúng như quy tắc Bayes ở bài 5.</li><li><b>Quy luật đổi</b> (concept drift): cùng một căn hộ, cùng đặc điểm, giá trước và trong đại dịch chênh nhau rất xa. Đây là kiểu khó nhất, vì nhìn đầu vào không thấy gì lạ.</li></ul>
<h3>Nghi lỗi của mình trước</h3>
<p>Phần lớn cái gọi là trôi dữ liệu thực ra là lỗi đường ống. Người đứng đầu kỹ thuật của một công ty giám sát ước tính khoảng 80% ca họ bắt được là do con người: đổi đơn vị tuổi từ năm sang tháng, một cột bỗng rỗng, đặc trưng lúc học và lúc dùng tính bằng hai đoạn mã khác nhau.</p>
<h3>Phát hiện khi chưa có nhãn</h3>
<p>Nhãn thật thường đến muộn; gian lận thẻ có khi một đến ba tháng sau mới biết. Trong lúc chờ, hãy theo dõi theo thứ tự dễ đến khó: số lượng và tỉ lệ ô trống, phân phối của <em>dự đoán</em>, rồi phân phối của vài đặc trưng quan trọng. So tuần này với tuần trước, đừng so hôm nay với hôm qua, vì cuối tuần luôn khác ngày thường. Khi có nhãn, xem điểm theo từng nhóm, không chỉ điểm chung.</p>
<h3>Vòng tự củng cố</h3>
<p>Mô hình tuyển dụng thích hồ sơ có đặc điểm X. Công ty chỉ phỏng vấn người có X, nên chỉ tuyển người có X. Dữ liệu năm sau “chứng minh” X là quan trọng. Muốn thoát ra, phải cố ý giữ một phần nhỏ quyết định ngẫu nhiên hoặc do người quyết, để luôn có dữ liệu về lựa chọn khác.</p>
<h3>Bản chất của công bằng: có nhiều định nghĩa, và chúng mâu thuẫn</h3>
<ul><li><b>Độc lập</b>: tỉ lệ được duyệt bằng nhau giữa các nhóm.</li><li><b>Tách biệt</b>: trong những người thật sự trả được nợ, tỉ lệ được duyệt bằng nhau.</li><li><b>Đầy đủ</b>: trong những người được duyệt, tỉ lệ trả được nợ bằng nhau.</li></ul>
<p>Cả ba nghe đều hợp lý. Nhưng khi hai nhóm có tỉ lệ trả nợ thật khác nhau và mô hình không hoàn hảo, bạn không thể thỏa hai điều cùng lúc. Đây là một định lý, không phải do kém kỹ thuật. Thử chỉnh:</p>
<div data-demo="cb"></div>
<p>Vì vậy, chọn định nghĩa nào là quyết định về giá trị và luật pháp, không phải việc riêng của người viết mã.</p>
<h3>Bỏ cột nhạy cảm là chưa đủ</h3>
<p>Xóa cột giới tính hay dân tộc không xóa được thông tin đó. Mã bưu chính, tên trường, cách viết tên đều có thể đóng vai thay thế. Tệ hơn, khi đã xóa cột thì bạn cũng không đo được chênh lệch nữa.</p>
<h3>Việc nên làm</h3>
<ol><li>Ghi lại dữ liệu đến từ đâu, thiếu ai.</li><li>Báo điểm theo nhóm, kèm số mẫu của từng nhóm.</li><li>Chọn định nghĩa công bằng trước khi xem kết quả, và viết ra lý do.</li><li>Cho người bị ảnh hưởng một đường khiếu nại tới con người.</li></ol>`,
nham:'“Có nhiều dữ liệu hơn thì hết thiên lệch.” Nếu dữ liệu ghi lại quyết định thiên lệch của quá khứ, nhiều hơn chỉ giúp mô hình học nó chính xác hơn.',
q:[['Trôi đầu vào khác trôi quy luật ở đâu?','Trôi đầu vào: loại trường hợp gặp phải thay đổi, còn quy luật giữ nguyên. Trôi quy luật: cùng đầu vào nhưng đáp án đúng đã khác.'],['Chưa có nhãn thì theo dõi gì trước?','Ô trống, số lượng, và phân phối của dự đoán. Chúng rẻ và bắt được phần lớn lỗi đường ống.'],['Vì sao không thỏa mọi định nghĩa công bằng?','Khi tỉ lệ nền của hai nhóm khác nhau và mô hình có sai số, các định nghĩa loại trừ nhau về mặt toán học.']],
lam:'Mô hình duyệt vay: nhóm A có 100 người trả được nợ, duyệt 90. Nhóm B có 50 người trả được nợ, duyệt 30. Theo tiêu chí tách biệt, có công bằng không? Bạn làm gì tiếp?',
giai:'Người trả được nợ ở nhóm A được duyệt 90%, ở nhóm B 60%. Lệch 30 điểm phần trăm nên không đạt. Trước khi sửa, hãy kiểm: nhóm B có ít dữ liệu huấn luyện không, đặc trưng nào hay bị trống ở nhóm B, 20 người bị từ chối nhầm có điểm chung gì. Với 50 người, khoảng tin cậy rộng chừng ±14 điểm, nên lệch 30 điểm khó là ngẫu nhiên. Sau đó mới chọn cách sửa: thêm dữ liệu, thêm đặc trưng tốt hơn cho nhóm B, hoặc chỉnh ngưỡng nếu luật cho phép.',
src:[['Stanford','CS229: Fairness (2022)','https://cs229.stanford.edu/notes2022fall/fairness.pdf','slide',1],['Stanford','CS329S bài 10: Data distribution shifts and monitoring','https://mycourses.aalto.fi/pluginfile.php/1982634/mod_label/intro/CS%20329S.%20Lecture%2010.%20Data%20Distribution%20Shifts%20and%20Monitoring.pdf','ghi chú',1]]},

{id:43,c:6,t:'Chuỗi thời gian: dự báo mà không tự lừa mình',p:11,
hoi:'Mô hình dự báo doanh số đúng 95%. So với cái gì?',
html:`<p>Doanh số, lượng điện, số cuộc gọi: dữ liệu có thứ tự thời gian, và bạn chỉ được dùng quá khứ để đoán tương lai. Câu này nghe hiển nhiên, nhưng phần lớn kết quả đẹp bất thường đều vi phạm nó.</p>
<h3>Mốc ngớ ngẩn khó thắng</h3>
<p>Trước mọi mô hình, hãy thử hai mốc: lặp lại giá trị gần nhất, và lặp lại giá trị cùng kỳ (thứ Bảy tuần này bằng thứ Bảy tuần trước).</p>
<div data-demo="ts"></div>
<h3>Chuỗi thường gồm ba phần</h3>
<ul><li><b>Xu hướng</b>: tăng hay giảm trong thời gian dài.</li><li><b>Mùa vụ</b>: lặp theo ngày, tuần, năm. Ở Việt Nam còn có Tết, trôi theo lịch âm nên không trùng ngày dương.</li><li><b>Phần dư</b>: những gì còn lại. Nếu phần dư vẫn có quy luật, mô hình còn bỏ sót.</li></ul>
<h3>Bản chất: chia dữ liệu theo thời gian, không xáo trộn</h3>
<p>Trộn ngẫu nhiên các ngày rồi chia tập là để mô hình nhìn thấy ngày mai khi đoán hôm nay. Cách đúng là <b>kiểm định trượt</b>: học tới tháng 6 rồi đoán tháng 7, học tới tháng 7 rồi đoán tháng 8, và lấy trung bình. Đoán xa bao nhiêu ngày khi dùng thật thì đo xa bấy nhiêu ngày.</p>
<p>Rò rỉ còn vào bằng cửa phụ: chuẩn hóa bằng trung bình của cả chuỗi, hoặc dùng cột chỉ được điền sau khi sự việc xảy ra.</p>
<h3>Chọn thước đo</h3>
<ul><li><b>MAE</b>: sai lệch tuyệt đối trung bình, dễ hiểu, cùng đơn vị với dữ liệu.</li><li><b>RMSE</b>: phạt nặng lần sai lớn.</li><li><b>MAPE</b>: tính theo phần trăm, dễ báo cáo, nhưng nổ tung khi giá trị thật gần 0.</li><li><b>MASE</b>: chia sai lệch cho sai lệch của mốc ngây thơ. Dưới 1 là thắng mốc. Đây là câu trả lời cho “so với cái gì”.</li></ul>
<h3>Chọn mô hình</h3>
<p>Với một vài chuỗi, làm trơn hàm mũ và ARIMA vẫn rất tốt, nhanh và giải thích được. Với hàng nghìn chuỗi liên quan, một mô hình chung (cây tăng cường với đặc trưng trễ, hoặc mạng nơ-ron) học được điều các chuỗi có chung.</p>
<p>Gần đây có <b>mô hình nền cho chuỗi thời gian</b>: huấn luyện trước trên hàng tỉ quan sát từ nhiều lĩnh vực, rồi dự báo ngay chuỗi mới mà không cần học lại. Cách làm quen thuộc: cắt chuỗi thành từng mảnh, coi mỗi mảnh như một token, đưa vào Transformer. Chúng là mốc tiện để thử nhanh, nhưng vẫn phải thắng mốc cùng kỳ trên chính dữ liệu của bạn.</p>
<h3>Đưa ra khoảng, đừng đưa một con số</h3>
<p>Người đặt hàng cần biết “khoảng 80 đến 130 cái” hơn là “103 cái”. Dự báo phân vị 10% và 90% giúp họ cân giữa thiếu hàng và tồn kho. Kiểm lại: khoảng 80% phải chứa giá trị thật trong chừng 80% số ngày.</p>`,
nham:'“Đường dự báo bám rất sát đường thật.” Hãy nhìn kỹ xem nó có trễ đúng một nhịp không. Nếu có, mô hình chỉ đang chép lại giá trị hôm qua.',
q:[['Vì sao không xáo trộn khi chia tập?','Vì mô hình sẽ thấy tương lai lúc huấn luyện, và điểm số cao giả tạo.'],['MASE bằng 1,2 nghĩa là gì?','Sai nhiều hơn mốc ngây thơ 20%. Nên dùng luôn mốc đó.'],['Khi nào MAPE gây hiểu lầm?','Khi giá trị thật gần 0 hoặc bằng 0, vì chia cho số rất nhỏ.']],
lam:'Doanh số ba tuần theo thứ Bảy: 120, 130, 140. Đoán thứ Bảy tới bằng ba cách: lặp cùng kỳ, trung bình, cùng kỳ cộng xu hướng. Doanh số thật là 148. Cách nào tốt nhất, và một lần đúng đã đủ kết luận chưa?',
giai:'Lặp cùng kỳ: 140, sai 8. Trung bình: 130, sai 18. Cùng kỳ cộng xu hướng: 150, sai 2. Cách ba tốt nhất ở lần này, nhưng một điểm không đủ. Cần kiểm định trượt trên nhiều tuần, vì cộng xu hướng có thể sai nặng khi xu hướng đảo chiều.',
src:[['Hyndman và Athanasopoulos','Forecasting: Principles and Practice, mục 3.4: đánh giá dự báo','https://f0nzie.github.io/hyndman-bookdown-rsuite/accuracy.html','sách',1],['Romain Tavenard','Deep Learning for Time Series, buổi 4b: mô hình nền','https://rtavenar.github.io/x-dl4ts/slides/04b.pdf','slide',1]]},

{id:44,c:6,t:'Học không cần nhãn: tự đặt đề cho mình',p:11,
hoi:'Trẻ con nhận ra con mèo sau vài lần chỉ. Trước đó nó đã học gì?',
html:`<p>Nhãn thì đắt, còn dữ liệu trần thì vô tận. <b>Học tự giám sát</b> biến dữ liệu trần thành bài tập có đáp án sẵn. Bạn đã gặp ý này ở LLM: che từ kế tiếp rồi đoán. Ở đây ta xem cách làm với ảnh và với cặp ảnh chữ.</p>
<h3>Cách một: che rồi vẽ lại</h3>
<p><b>MAE</b> cắt ảnh thành mảnh nhỏ, che khoảng 75%, và bắt mạng vẽ lại phần bị che. Vì sao che nhiều đến vậy? Ảnh có rất nhiều chi tiết lặp lại. Che 15% như với chữ thì chỉ cần chép màu từ mảnh bên cạnh. Che 75% thì buộc phải hiểu đó là con chó thì mới vẽ được cái chân.</p>
<p>Còn một cái lợi về tốc độ: bộ mã hóa chỉ xử lý 25% mảnh còn lại, nên huấn luyện nhanh hơn nhiều.</p>
<h3>Cách hai: hai bản của cùng một thứ phải giống nhau</h3>
<p><b>Học tương phản</b> lấy một ảnh, tạo hai bản khác nhau bằng cắt, đổi màu, làm mờ. Hai bản này phải có vectơ gần nhau, và xa vectơ của mọi ảnh khác trong nhóm:</p>
<div class="ct">mất mát = −log [ e^(giống(a, a′)/τ) / Σ e^(giống(a, k)/τ) ]</div>
<p>Nhìn kỹ thì đây chính là softmax và cross-entropy ở bài 7: một bài trắc nghiệm “trong đám này, đâu là bản kia của tôi?”. τ là nhiệt độ. Nhóm càng lớn thì đề càng khó và vectơ càng tốt, nên SimCLR cần nhóm rất lớn. MoCo giữ sẵn một hàng đợi vectơ cũ để khỏi cần nhóm to.</p>
<h3>Bản chất: bạn chọn mô hình được phép quên gì</h3>
<p>Bảo hai bản đổi màu phải giống nhau tức là dạy mạng “màu không quan trọng”. Điều đó hợp để nhận ra con chó, và tai hại nếu bạn cần phân biệt các loài hoa. Cách làm méo ảnh chính là nơi hiểu biết của bạn đi vào mô hình.</p>
<h3>Nguy cơ sụp đổ</h3>
<p>Nếu chỉ yêu cầu hai bản giống nhau, có một lời giải lười: cho mọi ảnh cùng một vectơ. Các ảnh khác trong nhóm ngăn điều đó bằng lực đẩy. Nhóm phương pháp như DINO bỏ hẳn lực đẩy: một mạng trò học theo mạng thầy, thầy là trung bình trượt của trò, kèm vài mẹo giữ cho đầu ra không dồn về một chỗ. Điều thú vị là attention của DINO tự khoanh được vật thể dù chưa ai chỉ cho nó vật là gì.</p>
<h3>CLIP: để chữ làm nhãn</h3>
<p><b>CLIP</b> dùng 400 triệu cặp ảnh và chú thích từ mạng. Bài tập: trong nhóm này, chú thích nào của ảnh nào. Kết quả là ảnh và chữ nằm chung một không gian. Muốn phân loại, chỉ cần viết “ảnh chụp một con mèo”, “ảnh chụp một con chó” rồi xem câu nào gần nhất. Không cần một ảnh có nhãn nào, nó đạt mức của ResNet-50 vốn được học 1,28 triệu ảnh có nhãn.</p>
<h3>Dùng thế nào</h3>
<ol><li>Lấy một mô hình đã học sẵn như DINO hoặc CLIP.</li><li>Đóng băng nó, chỉ học một tầng tuyến tính trên vectơ đầu ra với vài trăm ảnh có nhãn.</li><li>Nếu chưa đủ tốt mới tinh chỉnh cả mạng, với tốc độ học nhỏ.</li></ol>
<p>Thứ tự này thường thắng việc huấn luyện từ đầu khi bạn có dưới vài chục nghìn ảnh.</p>`,
nham:'“Tự giám sát nghĩa là không cần nhãn nào.” Bạn vẫn cần một ít nhãn để dùng và để chấm. Cái giảm đi là số lượng, từ hàng triệu xuống hàng trăm.',
q:[['Vì sao che 75% ảnh mà chỉ che 15% chữ?','Ảnh dư thừa nhiều, che ít thì chép mảnh bên cạnh là xong. Chữ cô đọng hơn, che nhiều thì không đoán nổi.'],['Các ảnh khác trong nhóm có vai trò gì?','Chúng là đáp án nhiễu, ngăn mạng gán cùng một vectơ cho mọi ảnh.'],['CLIP phân loại một lớp chưa từng được dạy bằng cách nào?','Viết tên lớp thành câu, mã hóa câu đó, rồi chọn câu gần vectơ ảnh nhất.']],
lam:'Bạn có 300 ảnh lỗi sản phẩm có nhãn và 50.000 ảnh chưa có nhãn. Lập kế hoạch, và chọn cách làm méo ảnh nào nên tránh nếu lỗi là vết xước nhỏ.',
giai:'Bước 1: giữ riêng 100 ảnh có nhãn để chấm. Bước 2: lấy mô hình học sẵn, đóng băng, học tầng tuyến tính trên 200 ảnh, ghi điểm mốc. Bước 3: học tiếp tự giám sát trên 50.000 ảnh rồi lặp bước 2, xem có hơn mốc không. Nên tránh làm mờ mạnh và cắt quá nhỏ, vì chúng xóa đúng vết xước và dạy mạng rằng vết xước không quan trọng.',
src:[['Stanford','CS231n bài 12: Self-supervised learning (2026)','https://cs231n.stanford.edu/slides/2026/lecture_12.pdf','slide',1],['OpenAI','CLIP: Learning transferable visual models (2021)','https://arxiv.org/abs/2103.00020','bài báo',1]]},

{id:45,c:6,t:'Đọc một bài báo AI cho hiệu quả',p:10,
hoi:'Mỗi ngày có hàng trăm bài báo mới. Đọc bài nào, và đọc tới đâu?',
html:`<p>Sau bài này bạn không còn phụ thuộc vào người tóm tắt, kể cả trang này. Đọc bài báo là một kỹ năng riêng, và người đọc giỏi bỏ dở phần lớn bài mình mở ra.</p>
<h3>Ba lượt đọc</h3>
<p>Cách này do S. Keshav đề xuất và được nhiều trường dùng để dạy:</p>
<ol><li><b>Lượt một, 5 đến 10 phút.</b> Đọc tựa đề, tóm tắt, mở đầu, các đề mục, kết luận. Lướt hình. Xong thì trả lời năm câu: bài thuộc loại gì, nối tiếp công trình nào, giả định có ổn không, đóng góp chính là gì, viết có rõ không. Phần lớn bài dừng ở đây.</li><li><b>Lượt hai, khoảng một giờ.</b> Đọc kỹ, bỏ qua chứng minh. Soi hình và bảng: trục có ghi tên không, có thanh sai số không. Xong thì kể lại được ý chính kèm bằng chứng cho người khác.</li><li><b>Lượt ba, vài giờ.</b> Dựng lại bài trong đầu hoặc bằng mã, với cùng giả định. So với bài gốc để thấy chỗ hay và chỗ giấu. Chỉ dành cho bài bạn sẽ xây tiếp.</li></ol>
<h3>Bản chất: tìm một khẳng định và một bằng chứng</h3>
<p>Bóc hết lớp vỏ, bài báo AI thường nói: “thêm A vào B thì C tăng”. Hãy viết ra đúng câu đó. Sau đó tìm bảng chứng minh nó. Nếu không viết được câu ấy sau lượt một, có thể bài chưa rõ chứ không phải bạn kém.</p>
<h3>Sáu câu hỏi khi xem bảng kết quả</h3>
<ol><li><b>Mốc so sánh có được chăm như nhau không?</b> Phương pháp mới được chỉnh kỹ, mốc cũ dùng cấu hình mặc định là chuyện thường gặp.</li><li><b>Chênh bao nhiêu so với dao động giữa các lần chạy?</b> Hơn 0,3 điểm từ một lần chạy thì chưa nói được gì (bài 26).</li><li><b>Có thí nghiệm bỏ từng phần không?</b> Nếu thêm ba thứ cùng lúc mà không tách ra, bạn không biết thứ nào có ích.</li><li><b>Tổng chi phí có bằng nhau không?</b> Gấp đôi phép tính thì điểm tăng là điều dễ hiểu.</li><li><b>Dữ liệu kiểm tra có thể đã lọt vào dữ liệu huấn luyện không?</b></li><li><b>Tác giả có nói chỗ nó thất bại không?</b> Mục hạn chế viết thật lòng là dấu hiệu tốt.</li></ol>
<h3>Từ công thức tới hiểu</h3>
<p>Gặp công thức lạ, làm ba việc: ghi hình dạng của từng ký hiệu; thay bằng số nhỏ nhất có thể, ví dụ hai chiều; và hỏi điều gì xảy ra khi một đại lượng về 0 hoặc ra vô cùng. Đa số công thức trong AI là một softmax, một trung bình có trọng số hoặc một tỉ số xác suất đã gặp ở các bài trước.</p>
<h3>Tìm bài đáng đọc</h3>
<p>Bắt đầu từ ba tới năm bài mới được trích dẫn nhiều, đọc phần công trình liên quan, và ghi những bài mà bài nào cũng nhắc. Đó là các bài gốc của lĩnh vực. Trang <a href="#bai-bao">Bài báo nền tảng</a> đã chọn sẵn cho bạn những bài gắn với từng bài học ở đây.</p>
<h3>Dùng LLM để đọc cùng</h3>
<p>Rất hợp để giải nghĩa ký hiệu, kiểm tra cách bạn hiểu, hoặc nhờ nó phản biện. Đừng dùng thay cho lượt một, và luôn mở lại bảng gốc khi nó đưa ra con số. Cách tốt nhất: tự viết ba câu tóm tắt trước, rồi nhờ nó chỉ chỗ bạn hiểu sai.</p>`,
nham:'“Phải hiểu từng dòng mới được sang bài khác.” Ngay cả người làm nghiên cứu cũng dừng ở lượt một với phần lớn bài họ mở.',
q:[['Sau lượt một cần trả lời được gì?','Loại bài, bối cảnh, độ hợp lý của giả định, đóng góp chính, độ rõ ràng.'],['Thí nghiệm bỏ từng phần cho biết điều gì?','Thành phần nào thật sự tạo ra cải thiện, thay vì chỉ đi kèm.'],['Vì sao phải hỏi về tổng chi phí tính toán?','Vì nhiều phép tính hơn thường tự cho điểm cao hơn, dù ý tưởng chính không đóng góp gì.']],
lam:'Mở bài “Attention Is All You Need”, làm lượt một trong 10 phút, rồi viết một câu theo mẫu “thêm hoặc thay A thì C đổi thế nào”.',
giai:'Một đáp án: thay hoàn toàn mạng hồi quy bằng attention thì chất lượng dịch Anh sang Đức đạt 28,4 điểm BLEU, hơn kết quả tốt nhất trước đó trên 2 điểm, và huấn luyện nhanh hơn vì chạy song song được. Loại bài: đề xuất kiến trúc. Bằng chứng: bảng so sánh trên dịch máy. Câu nên hỏi tiếp: kiến trúc này có tốt ngoài dịch máy không? Bài có một thử nghiệm nhỏ về phân tích cú pháp; phần còn lại do nhiều năm sau trả lời.',
src:[['Harvard, bản lưu cho môn CS161','S. Keshav: How to read a paper','https://www.read.seas.harvard.edu/cs161/2019/pdf/keshav16how.pdf','bài viết',1]]}
);
