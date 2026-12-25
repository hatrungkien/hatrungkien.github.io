// Mỗi dòng: từ | loại từ (n v a d p) | nghĩa | paraphrase kiểu TOEIC | câu ví dụ, *từ* là chỗ trống
const FLOORS = [
{name:'Phòng nhân sự', topic:'Tuyển dụng và nhân sự', words:`
applicant|n|ứng viên, người nộp đơn|candidate|Each *applicant* must submit a résumé and two letters of reference.
recruit|v|tuyển dụng|hire|We plan to *recruit* ten new engineers at the campus job fair.
qualified|a|đủ trình độ, đủ tiêu chuẩn|competent|Only *qualified* candidates with a nursing license will be interviewed.
résumé|n|sơ yếu lý lịch, CV|curriculum vitae|Please attach your *résumé* and cover letter to the online application.
vacancy|n|vị trí còn trống|job opening|There is a *vacancy* in accounting now that Mr. Lee has retired.
probation|n|thời gian thử việc|trial period|New hires serve three months of *probation* before becoming permanent staff.
eligible|a|đủ điều kiện (được hưởng)|entitled|Employees become *eligible* for paid leave after six months of service.
compensation|n|thù lao, tiền bồi thường|pay|The *compensation* package includes a base salary and an annual bonus.
benefits|n|phúc lợi|perks|The job offers excellent *benefits*, including health insurance and a pension.
promote|v|thăng chức; quảng bá|advance|The board decided to *promote* Ms. Tran to regional manager.
resign|v|từ chức|step down|Mr. Ortiz will *resign* from his post to start his own company.
retire|v|nghỉ hưu|leave the workforce|After thirty-five years at the bank, she will *retire* at age sixty-five.
colleague|n|đồng nghiệp|coworker|I would like to introduce my *colleague* from the Osaka office.
supervisor|n|người giám sát, cấp trên trực tiếp|manager|Ask your immediate *supervisor* to sign the time sheet.
personnel|n|nhân sự, toàn bộ nhân viên|staff|Only authorized *personnel* may enter the laboratory.
credentials|n|bằng cấp, chứng chỉ chứng minh năng lực|qualifications|Her academic *credentials* include a doctorate in chemistry.
proficiency|n|sự thành thạo|skill|The position requires *proficiency* in spreadsheet software.
prospective|a|tiềm năng, tương lai|potential|The tour gives *prospective* employees a chance to see our workplace.
evaluate|v|đánh giá|assess|Managers *evaluate* staff performance every December.
appoint|v|bổ nhiệm|name|The directors will *appoint* a new chief executive next week.
dedicated|a|tận tụy, tận tâm|committed|The award honors *dedicated* employees who have served for over twenty years.
turnover|n|tỷ lệ nghỉ việc; doanh thu|staff departures|High staff *turnover* has forced the restaurant to hire constantly.
orientation|n|buổi định hướng cho nhân viên mới|introductory session|All new employees must attend *orientation* on their first day.
reference|n|thư giới thiệu, người giới thiệu|recommendation|My former boss agreed to write a *reference* for my job application.
temporary|a|tạm thời|short-term|We need *temporary* workers for the holiday season only.
overtime|n|giờ làm thêm|extra hours|Staff who work *overtime* on weekends receive double pay.
aptitude|n|năng khiếu, năng lực|natural ability|She shows a remarkable *aptitude* for learning languages.
delegate|v|giao phó, ủy quyền|assign|A good manager knows how to *delegate* routine tasks to others.
workforce|n|lực lượng lao động|employees|Nearly half of the company's *workforce* now works from home.
dismiss|v|sa thải; bác bỏ|let go|The firm had to *dismiss* an employee for breaking safety rules.
incentive|n|sự khích lệ, ưu đãi thúc đẩy|motivation|A cash bonus is an effective *incentive* for sales staff to meet targets.
mentor|n|người cố vấn, hướng dẫn|adviser|Each trainee is paired with an experienced *mentor* for guidance.
transfer|v|thuyên chuyển; chuyển khoản|relocate|He asked to *transfer* to the Berlin branch to be near his family.
commensurate|a|tương xứng|proportionate|Salary will be *commensurate* with experience.
tenure|n|nhiệm kỳ, thời gian tại chức|time in office|During her ten-year *tenure* as president, profits tripled.
absenteeism|n|tình trạng hay vắng mặt|frequent absence|Flexible hours have reduced *absenteeism*, so fewer shifts go unfilled.
`},
{name:'Văn phòng', topic:'Công việc hành chính hằng ngày', words:`
submit|v|nộp, trình|turn in|Please *submit* your expense report by Friday.
deadline|n|hạn chót|due date|The *deadline* for entries is midnight on March 31.
document|n|tài liệu, văn bản|paper|Please sign the last page of the *document* and return it to me.
stationery|n|văn phòng phẩm|office supplies|The cabinet holds *stationery* such as envelopes, pens, and notepads.
photocopier|n|máy photocopy|copy machine|The *photocopier* is out of toner again.
attach|v|đính kèm|enclose|Remember to *attach* the file before you send the e-mail.
notify|v|thông báo cho|inform|Please *notify* the front desk if you are expecting a visitor.
memorandum|n|bản ghi nhớ nội bộ|internal notice|An internal *memorandum* about the dress code was sent to all staff.
assistance|n|sự hỗ trợ|help|If you need *assistance* with your computer, call the help desk.
confidential|a|bảo mật|private|Medical records are *confidential* and must be kept locked away.
correspondence|n|thư từ trao đổi|letters|The secretary handles all *correspondence*, including letters and e-mails.
filing cabinet|n|tủ hồ sơ|document storage|The paper records are kept in a *filing cabinet* by the door.
procedure|n|quy trình, thủ tục|process|Follow the standard *procedure* for requesting time off, step by step.
organize|v|sắp xếp, tổ chức|arrange|I need to *organize* these files in alphabetical order.
retrieve|v|lấy lại, truy xuất|recover|The technician was able to *retrieve* the deleted files.
revise|v|chỉnh sửa, sửa đổi|modify|The editor asked me to *revise* the second paragraph.
draft|n|bản nháp|preliminary version|This is only a first *draft*, so expect some errors.
duplicate|a|trùng lặp, bản sao|identical|Keep a *duplicate* copy of the receipt in case the original is lost.
urgent|a|khẩn cấp|pressing|This message is *urgent*, so please reply immediately.
postpone|v|hoãn lại|put off|Because of the storm, we must *postpone* the picnic until next week.
reminder|n|lời nhắc|prompt|This e-mail is a *reminder* that your subscription ends tomorrow.
adjacent|a|liền kề|next to|The copy room is *adjacent* to the reception area.
equipment|n|trang thiết bị|devices|The gym purchased new exercise *equipment*, including treadmills.
maintain|v|duy trì, bảo trì|keep up|It is important to *maintain* accurate records of every sale.
prioritize|v|ưu tiên|rank by importance|With so many tasks, you must *prioritize* the most important ones.
designated|a|được chỉ định|assigned|Visitors must park only in the *designated* spaces.
accessible|a|dễ tiếp cận, truy cập được|reachable|The building is *accessible* to people in wheelchairs.
compile|v|tổng hợp, biên soạn|gather|She will *compile* the survey responses into a single report.
discard|v|vứt bỏ|throw away|Please *discard* any food left in the refrigerator on Fridays.
punctual|a|đúng giờ|on time|He is always *punctual* and has never arrived late for a shift.
efficient|a|hiệu quả, năng suất|productive|The new software is more *efficient* and saves two hours a day.
errand|n|việc vặt|small task|I have to run an *errand* at the post office during lunch.
workload|n|khối lượng công việc|amount of work|Hiring an assistant will lighten my *workload* considerably.
clerical|a|thuộc văn thư, hành chính|administrative|Her *clerical* duties include typing and filing.
cumbersome|a|cồng kềnh, rườm rà|unwieldy|The old paper forms were *cumbersome* and took hours to complete.
meticulous|a|tỉ mỉ, kỹ lưỡng|very careful|The accountant is *meticulous* and checks every figure twice.
`},
{name:'Phòng họp', topic:'Họp, thuyết trình, hội nghị', words:`
agenda|n|chương trình họp|meeting schedule|The first item on the *agenda* is the office relocation.
attendee|n|người tham dự|participant|Each conference *attendee* will receive a name badge.
minutes|n|biên bản cuộc họp|meeting record|Who will take the *minutes* of today's meeting?
consensus|n|sự đồng thuận|general agreement|After hours of debate, the committee finally reached a *consensus*.
propose|v|đề xuất|suggest|I would like to *propose* a change to the schedule.
adjourn|v|kết thúc hoặc tạm hoãn (cuộc họp)|end for now|Let's *adjourn* the meeting and continue after lunch.
convene|v|triệu tập, nhóm họp|assemble|The panel will *convene* at nine in the main conference room.
keynote speaker|n|diễn giả chính|main presenter|The *keynote speaker* will give the opening address at the convention.
venue|n|địa điểm tổ chức|location|The hotel ballroom is an ideal *venue* for the banquet.
participate|v|tham gia|take part|More than fifty firms will *participate* in the trade fair.
unanimous|a|nhất trí hoàn toàn|agreed by all|The vote was *unanimous*, with all twelve members in favor.
objection|n|sự phản đối|opposition|If no one has an *objection*, we will approve the plan.
clarify|v|làm rõ|make clear|Could you *clarify* the last point? I did not understand it.
summarize|v|tóm tắt|recap|Let me *summarize* the main points in one minute.
projector|n|máy chiếu|display device|The *projector* is not showing my slides on the screen.
handout|n|tài liệu phát tay|printed material|A printed *handout* will be passed around before the lecture.
persuasive|a|có sức thuyết phục|convincing|Her *persuasive* speech won over even the skeptical investors.
feedback|n|ý kiến phản hồi|comments|We welcome *feedback* from participants after each workshop.
brainstorm|v|động não, cùng nghĩ ý tưởng|generate ideas|The team gathered to *brainstorm* names for the new soft drink.
moderator|n|người điều phối|discussion leader|The *moderator* introduced the panelists and took questions from the audience.
register|v|đăng ký|sign up|You must *register* online before attending the seminar.
colloquium|n|hội thảo học thuật|academic seminar|The university will host a *colloquium* where scholars discuss climate research.
adhere|v|tuân thủ, bám sát|stick|Speakers must *adhere* to the twenty-minute time limit.
tentative|a|dự kiến, chưa chắc chắn|not final|This is a *tentative* schedule and may still change.
interrupt|v|ngắt lời, làm gián đoạn|break in on|Sorry to *interrupt* your presentation, but there is an urgent call.
elaborate|v|nói chi tiết hơn|explain further|Could you *elaborate* on that idea and give us more details?
concise|a|ngắn gọn, súc tích|brief|Keep your talk *concise*: no more than five minutes.
relevant|a|có liên quan|related|Please bring all *relevant* documents to the hearing.
coordinate|v|phối hợp, điều phối|arrange together|An event planner will *coordinate* the caterers, florists, and musicians.
controversial|a|gây tranh cãi|widely disputed|The *controversial* proposal divided the committee.
compromise|n|sự thỏa hiệp|middle ground|Both sides gave up something to reach a *compromise*.
deliberate|v|cân nhắc, bàn bạc kỹ|discuss carefully|The jury will *deliberate* for several hours before giving a decision.
reschedule|v|dời lịch|change the time of|May I *reschedule* my appointment for Thursday instead?
preside|v|chủ trì|chair|The vice president will *preside* over the meeting in her absence.
succinct|a|cô đọng, súc tích|short and clear|Her *succinct* summary covered the whole report in two sentences.
digress|v|lạc đề|get off topic|Let me not *digress*; back to the main subject.
`},
{name:'Phòng mua hàng', topic:'Đặt hàng, vận chuyển, nhà cung cấp', words:`
invoice|n|hóa đơn (yêu cầu thanh toán)|bill|The supplier sent an *invoice* for the goods we ordered in May.
shipment|n|lô hàng, chuyến hàng|consignment|The *shipment* of furniture left the port yesterday.
inventory|n|hàng tồn kho, bảng kiểm kê|stock|The store checks its *inventory* monthly to see what must be reordered.
supplier|n|nhà cung cấp|vendor|Our paper *supplier* delivers every Monday.
warehouse|n|nhà kho|storage facility|The goods are stored in a *warehouse* near the airport.
bulk|n|số lượng lớn|large quantity|Buying in *bulk* lowers the price per unit.
fragile|a|dễ vỡ|easily broken|Glassware is *fragile*, so wrap it carefully.
expedite|v|đẩy nhanh|speed up|For an extra fee, we can *expedite* delivery to one day.
courier|n|người, dịch vụ chuyển phát nhanh|messenger|A *courier* on a motorcycle delivered the package.
estimate|n|bản báo giá, ước tính|quote|The mechanic gave me an *estimate* of the repair cost.
defective|a|bị lỗi|faulty|Return any *defective* item for a free replacement.
refund|n|tiền hoàn lại|money back|Customers with a receipt can get a full *refund* within thirty days.
receipt|n|biên lai; sự nhận được|proof of purchase|Keep your *receipt* as proof of purchase.
bargain|n|món hời|good deal|At half price, this coat is a real *bargain*.
wholesale|a|bán buôn, giá sỉ|sold in bulk|Retailers buy at *wholesale* prices and then add their margin.
merchandise|n|hàng hóa|goods|The shop window displays seasonal *merchandise* such as scarves and gloves.
procurement|n|việc thu mua|purchasing|The *procurement* department buys all raw materials for the factory.
freight|n|hàng hóa vận chuyển, cước phí|cargo|The train carries *freight*, not passengers.
backorder|n|đơn hàng chờ (hết hàng)|delayed order|The item is out of stock and currently on *backorder*.
sufficient|a|đủ|enough|We have *sufficient* stock to last until June.
shortage|n|sự thiếu hụt|lack|A *shortage* of computer chips has delayed car production.
replenish|v|bổ sung, làm đầy lại|restock|Clerks *replenish* the empty shelves every night.
quantity|n|số lượng|amount|Enter the *quantity* you want, such as two or three boxes.
delivery|n|việc giao hàng|drop-off|Free *delivery* to your home is offered on orders over $50.
customs|n|hải quan|border inspection|The package was held at *customs* because of missing import papers.
track|v|theo dõi (đơn hàng)|monitor|Use this number to *track* your package online.
damaged|a|bị hư hại|broken|The box arrived *damaged*, with a large hole in one side.
compatible|a|tương thích|able to work together|This cable is not *compatible* with older phones.
durable|a|bền|long-lasting|The suitcase is made of *durable* material that lasts for years.
exempt|a|được miễn|excused|Orders sent overseas are *exempt* from sales tax.
itemized|a|được liệt kê từng khoản|listed in detail|Please send an *itemized* bill showing the cost of each part.
reimburse|v|hoàn trả (chi phí)|pay back|The company will *reimburse* you for your taxi fare.
surplus|n|phần dư thừa|excess|The *surplus* of unsold coats was donated to charity.
perishable|a|dễ hỏng, mau ôi thiu|quick to spoil|Ship *perishable* goods such as fish in refrigerated trucks.
discrepancy|n|sự chênh lệch, không khớp|mismatch|There is a *discrepancy* between the order and what we received.
discontinue|v|ngừng sản xuất|stop making|The maker will *discontinue* this model because of poor sales.
`},
{name:'Phòng marketing', topic:'Marketing, bán hàng, khách hàng', words:`
launch|v|ra mắt, tung ra|introduce|The firm will *launch* its new smartphone in September.
campaign|n|chiến dịch|promotional effort|The advertising *campaign* includes television and radio spots.
consumer|n|người tiêu dùng|buyer|The survey studied *consumer* habits in supermarkets.
advertise|v|quảng cáo|publicize|It is expensive to *advertise* on national television.
brochure|n|tờ rơi, sách giới thiệu|pamphlet|The travel agency's *brochure* shows photos of each resort.
brand awareness|n|độ nhận diện thương hiệu|name recognition|Sponsoring the marathon increased *brand awareness* among runners.
loyalty|n|lòng trung thành|faithfulness|Frequent shoppers earn points through our customer *loyalty* program.
competitor|n|đối thủ cạnh tranh|rival|Our main *competitor* has just cut its prices.
demand|n|nhu cầu|customer need|Higher *demand* for umbrellas during the rainy season raised sales.
discount|n|sự giảm giá|price reduction|Students receive a ten percent *discount* on all tickets.
endorse|v|quảng bá, chứng thực, tán thành|publicly support|A famous athlete agreed to *endorse* our running shoes.
survey|n|cuộc khảo sát|questionnaire|Please take a short *survey* about your shopping experience.
target|v|nhắm đến|aim at|These ads *target* young parents with small children.
trend|n|xu hướng|tendency|The current *trend* is toward healthier snacks.
attract|v|thu hút|draw|Bright window displays *attract* shoppers walking by.
appealing|a|hấp dẫn|attractive|The new package design is more *appealing* to teenagers.
complaint|n|lời phàn nàn, khiếu nại|expression of dissatisfaction|A guest made a *complaint* about the noise next door.
satisfaction|n|sự hài lòng|contentment|Customer *satisfaction* rose after we improved our service.
exclusive|a|độc quyền, dành riêng|limited to a few|Members get *exclusive* access to sales not open to the public.
retail|a|bán lẻ|direct to consumers|The chain operates forty *retail* stores in shopping malls.
publicity|n|sự chú ý của công chúng|media attention|The television interview gave the author free *publicity*.
effective|a|hiệu quả; có hiệu lực|successful|The coupon was *effective*: sales doubled in a week.
complimentary|a|miễn phí, tặng kèm|free|Hotel guests enjoy a *complimentary* breakfast at no extra charge.
patron|n|khách quen|regular customer|The library asks every *patron* to speak quietly.
voucher|n|phiếu quà tặng, phiếu giảm giá|coupon|Use this *voucher* for a free coffee at any branch.
prominent|a|nổi bật, dễ thấy|noticeable|The logo has a *prominent* position on the front of the box.
testimonial|n|lời chứng thực của khách hàng|customer statement|Our website features a *testimonial* from a satisfied client.
inquiry|n|câu hỏi, yêu cầu thông tin|request for information|Thank you for your *inquiry* about our room rates.
redeem|v|đổi, sử dụng (phiếu, điểm)|exchange|You can *redeem* your points for free flights.
strive|v|nỗ lực, phấn đấu|try hard|We *strive* to answer every call within one minute.
premium|a|cao cấp|high-end|Customers pay more for *premium* coffee beans.
saturated|a|bão hòa|completely full|The market is *saturated*, with too many similar products.
lucrative|a|sinh lợi, béo bở|profitable|The *lucrative* contract earned the agency millions.
versatile|a|đa năng|multipurpose|This *versatile* tool can cut, sand, and polish.
niche|n|thị trường ngách|specialized market|The small firm found its *niche* selling shoes for left-footed golfers.
unveil|v|công bố, hé lộ|reveal|The carmaker will *unveil* its secret new model at the show.
`},
{name:'Phòng tài chính', topic:'Tài chính, kế toán, ngân hàng', words:`
budget|n|ngân sách|spending plan|The project went over *budget* by ten thousand dollars.
revenue|n|doanh thu|income|Ticket sales are the theater's main source of *revenue*.
expenditure|n|khoản chi tiêu|spending|The city plans to cut public *expenditure* on road repairs.
profit|n|lợi nhuận|financial gain|After paying all its costs, the shop made a small *profit*.
audit|n|cuộc kiểm toán|financial inspection|An outside firm conducts an *audit* of our accounts each year.
fiscal|a|thuộc tài chính, tài khóa|financial|The company's *fiscal* year ends on June 30.
loan|n|khoản vay|borrowed money|The couple applied to the bank for a *loan* to buy a house.
interest rate|n|lãi suất|cost of borrowing|The central bank raised the *interest rate* by half a percent.
deposit|n|tiền gửi; tiền đặt cọc|down payment|You must pay a *deposit* to hold the apartment.
withdraw|v|rút (tiền); rút lui|take out|You can *withdraw* cash from any of our machines.
transaction|n|giao dịch|business deal|Each credit card *transaction* appears on your monthly statement.
balance|n|số dư|remaining amount|Check your account *balance* before writing a check.
debt|n|khoản nợ|money owed|The company borrowed too much and is now in *debt*.
investment|n|khoản đầu tư|money put in|Buying property is a long-term *investment*.
asset|n|tài sản|valuable property|The firm's most valuable *asset* is its downtown building.
shareholder|n|cổ đông|stockholder|Each *shareholder* may vote at the annual meeting.
dividend|n|cổ tức|shareholder payment|The corporation pays a *dividend* on its stock every quarter.
overdue|a|quá hạn|past due|Your payment is *overdue* by two weeks, so a late fee applies.
allocate|v|phân bổ|set aside|The board will *allocate* more funds to research.
accountant|n|kế toán viên|bookkeeper|Our *accountant* prepares the company's tax returns.
expense|n|chi phí|cost|Rent is our largest monthly *expense*.
payroll|n|bảng lương|wage list|The firm has two hundred workers on its *payroll*.
deduct|v|khấu trừ|subtract|Employers *deduct* taxes from each paycheck.
quarterly|a|hằng quý|every three months|The *quarterly* report covers January through March.
bankrupt|a|phá sản|insolvent|The airline went *bankrupt* and could not pay its creditors.
outstanding|a|chưa thanh toán; xuất sắc|unpaid|Please pay the *outstanding* balance by the end of the month.
currency|n|tiền tệ|money|Travelers can exchange foreign *currency* at the airport.
fluctuate|v|dao động|rise and fall|Oil prices *fluctuate* from day to day.
decline|v|giảm sút; từ chối|decrease|Sales usually *decline* after the holidays.
substantial|a|đáng kể|considerable|A *substantial* rise in costs wiped out our profits.
collateral|n|tài sản thế chấp|loan security|The bank asked for his house as *collateral* for the loan.
depreciation|n|sự khấu hao, mất giá|loss of value|New cars suffer rapid *depreciation* in their first year.
solvent|a|có khả năng thanh toán nợ|able to pay debts|The firm remained *solvent* and paid all its bills on time.
liability|n|khoản nợ phải trả; trách nhiệm pháp lý|legal responsibility|The owner has no personal *liability* for the company's debts.
curtail|v|cắt giảm, hạn chế|cut back|To save money, we must *curtail* business travel.
lump sum|n|khoản tiền trả một lần|single payment|You may take your pension as a *lump sum* or in monthly payments.
`},
{name:'Phòng công tác', topic:'Du lịch, khách sạn, đi lại', words:`
itinerary|n|lịch trình chuyến đi|travel plan|The *itinerary* lists all flights and hotels for your trip.
accommodate|v|đủ chỗ cho; đáp ứng|have room for|The ballroom can *accommodate* up to three hundred guests.
reservation|n|sự đặt chỗ trước|booking|I would like to make a dinner *reservation* for four at seven.
departure|n|sự khởi hành|leaving|Please be at the gate thirty minutes before *departure*.
destination|n|điểm đến|place to go|Paris is a popular tourist *destination*.
boarding pass|n|thẻ lên máy bay|flight document|Show your passport and *boarding pass* at the gate.
baggage claim|n|khu nhận hành lý|luggage pickup area|Collect your suitcases at *baggage claim* on the lower level.
delay|n|sự chậm trễ|holdup|Fog caused a two-hour *delay* at the airport.
aisle|n|lối đi giữa các hàng ghế, kệ|walkway|Would you like a window or an *aisle* seat?
fare|n|giá vé, tiền xe|ticket price|The bus *fare* is two dollars each way.
layover|n|thời gian quá cảnh|stopover|We have a three-hour *layover* in Dubai between flights.
amenities|n|tiện nghi|facilities|The hotel's *amenities* include a pool, a gym, and a spa.
vacate|v|trả (phòng), dọn khỏi|leave empty|Guests must *vacate* their rooms by eleven o'clock.
commute|v|đi làm hằng ngày|travel to work|Many workers *commute* by train from the suburbs each morning.
congestion|n|sự tắc nghẽn|heavy traffic|Traffic *congestion* is worst at rush hour.
detour|n|đường vòng|alternative route|The bridge is closed, so drivers must take a *detour*.
pedestrian|n|người đi bộ|person on foot|A *pedestrian* was crossing the street at the light.
vehicle|n|phương tiện, xe cộ|car or truck|Do not leave your *vehicle* parked in front of the exit.
passenger|n|hành khách|traveler|Every *passenger* must fasten a seat belt before takeoff.
excursion|n|chuyến tham quan ngắn|short trip|The cruise includes a half-day *excursion* to the old town.
scenic|a|có cảnh đẹp|picturesque|We took the *scenic* road along the coast to enjoy the view.
cuisine|n|ẩm thực|style of cooking|The restaurant serves traditional Thai *cuisine*.
beverage|n|đồ uống|drink|Choose a *beverage*, such as tea or juice, with your meal.
confirm|v|xác nhận|verify|Please call to *confirm* your appointment the day before.
cancel|v|hủy|call off|We had to *cancel* the concert because the singer was ill.
domestic|a|nội địa, trong nước|within the country|Terminal 1 is for *domestic* flights, not international ones.
valid|a|còn hiệu lực|acceptable|Your passport must be *valid* for at least six months.
souvenir|n|quà lưu niệm|keepsake|I bought a small *souvenir* to remember the trip.
luggage|n|hành lý|bags|Put your heavy *luggage* in the trunk of the taxi.
hospitality|n|lòng hiếu khách; ngành khách sạn|warm welcome|Thank you for your kind *hospitality* during our stay.
round-trip|a|khứ hồi|there and back|A *round-trip* ticket costs less than two one-way tickets.
surcharge|n|phụ phí|additional fee|The airline adds a fuel *surcharge* to the ticket price.
stranded|a|bị mắc kẹt|stuck|Hundreds of travelers were *stranded* when the airline went on strike.
inclement|a|xấu, khắc nghiệt (thời tiết)|stormy|The flight was delayed by *inclement* weather.
embark|v|lên tàu; bắt đầu (việc lớn)|set out|The team will *embark* on a tour of six countries.
secluded|a|hẻo lánh, tách biệt|private and remote|The resort sits on a *secluded* beach far from the crowds.
`},
{name:'Nhà máy', topic:'Sản xuất, kỹ thuật, an toàn', words:`
manufacture|v|sản xuất|make|The plant can *manufacture* two hundred cars a day.
assembly line|n|dây chuyền lắp ráp|production line|Workers on the *assembly line* attach the doors to each car.
machinery|n|máy móc|mechanical equipment|Heavy *machinery* such as cranes requires a trained operator.
inspect|v|kiểm tra, thanh tra|examine|Officials *inspect* the kitchen twice a year for cleanliness.
malfunction|n|sự trục trặc|breakdown|A *malfunction* in the cooling system shut down the plant.
maintenance|n|sự bảo trì|upkeep|The elevator is closed for routine *maintenance* today.
operate|v|vận hành|run|You need a license to *operate* a forklift.
output|n|sản lượng|production|The factory doubled its daily *output* to two thousand units.
raw material|n|nguyên liệu thô|basic substance|Cotton is the main *raw material* used in our shirts.
prototype|n|nguyên mẫu|early model|Engineers tested a *prototype* before starting mass production.
component|n|linh kiện, thành phần|part|The battery is the most expensive *component* of the phone.
hazardous|a|nguy hiểm|dangerous|Wear gloves when handling *hazardous* chemicals.
precaution|n|biện pháp phòng ngừa|safety measure|As a *precaution*, turn off the power before repairs.
protective|a|bảo hộ, bảo vệ|shielding|All visitors must wear *protective* helmets and goggles.
capacity|n|công suất, sức chứa|maximum amount|The factory is running at full *capacity* and cannot produce more.
automate|v|tự động hóa|mechanize|Robots will *automate* the packing process.
install|v|lắp đặt|set up|A technician will *install* the new air conditioner tomorrow.
replace|v|thay thế|substitute|It is time to *replace* the worn-out tires.
technician|n|kỹ thuật viên|repair specialist|A *technician* will come to fix the server.
power outage|n|sự cố mất điện|loss of electricity|The storm caused a *power outage*, and the lights went out.
specification|n|thông số kỹ thuật|technical requirement|Every part must meet the exact *specification* in the drawing.
innovative|a|đổi mới, sáng tạo|groundbreaking|The *innovative* design won a prize for new ideas.
patent|n|bằng sáng chế|invention rights|The inventor applied for a *patent* on her new engine.
laboratory|n|phòng thí nghiệm|research facility|Samples are tested in a *laboratory* by our chemists.
reliable|a|đáng tin cậy|dependable|The old truck is still *reliable* and never breaks down.
upgrade|v|nâng cấp|improve|We need to *upgrade* our computers to the latest version.
contaminated|a|bị nhiễm bẩn, ô nhiễm|polluted|Do not drink the water; it may be *contaminated*.
warranty|n|bảo hành|guarantee|The washing machine comes with a two-year *warranty* on parts.
flammable|a|dễ cháy|easily set on fire|Keep *flammable* liquids away from open flames.
obsolete|a|lỗi thời|out of date|Smartphones have made pocket cameras nearly *obsolete*.
streamline|v|tinh giản, hợp lý hóa|simplify|Combining two steps will *streamline* the process.
downtime|n|thời gian ngừng máy|inactive period|Regular checks reduce machine *downtime* and keep production moving.
calibrate|v|hiệu chuẩn|adjust precisely|Technicians *calibrate* the scales weekly so the weights are exact.
dismantle|v|tháo dỡ|take apart|Workers will *dismantle* the stage after the concert.
rigorous|a|nghiêm ngặt, khắt khe|strict and thorough|Every toy passes *rigorous* safety tests before sale.
deteriorate|v|xuống cấp, xấu đi|get worse|Without care, wooden bridges *deteriorate* quickly.
`},
{name:'Bất động sản', topic:'Nhà đất, xây dựng, đô thị', words:`
tenant|n|người thuê nhà|renter|The *tenant* pays rent to the landlord on the first of the month.
landlord|n|chủ nhà cho thuê|property owner|The *landlord* agreed to repair the apartment's heating.
lease|n|hợp đồng thuê|rental agreement|We signed a two-year *lease* on the office space.
property|n|bất động sản, tài sản|real estate|The agent showed us a *property* with three bedrooms.
renovate|v|cải tạo, sửa sang|remodel|They plan to *renovate* the old hotel and modernize its rooms.
construction|n|việc xây dựng|building work|The road is closed during *construction* of the new bridge.
architect|n|kiến trúc sư|building designer|The *architect* drew plans for the new museum.
contractor|n|nhà thầu|hired builder|We hired a *contractor* to rebuild the kitchen.
blueprint|n|bản vẽ thiết kế|building plan|According to the *blueprint*, the stairs are on the left side.
residential|a|thuộc khu dân cư|for housing|This quiet *residential* area has no shops or offices.
commercial|a|thuộc thương mại|business|The building has *commercial* space for shops on the ground floor.
utilities|n|dịch vụ điện, nước, ga|water and power|The rent includes *utilities* such as water and electricity.
furnished|a|có sẵn nội thất|equipped with furniture|The apartment is fully *furnished*, with beds, sofas, and tables.
spacious|a|rộng rãi|roomy|The *spacious* living room easily holds forty people.
mortgage|n|khoản vay thế chấp mua nhà|home loan|They will pay off the *mortgage* on their home in twenty years.
neighborhood|n|khu phố, vùng lân cận|local area|There are good schools in this *neighborhood*.
convenient|a|tiện lợi|handy|The location is *convenient*, just steps from the subway.
relocate|v|chuyển địa điểm|move|The company will *relocate* its headquarters to Dallas.
premises|n|cơ sở, khuôn viên|building and grounds|Smoking is not allowed anywhere on the *premises*.
plumber|n|thợ sửa ống nước|pipe repairer|Call a *plumber* to fix the leaking pipe.
elevator|n|thang máy|lift|Take the *elevator* to the ninth floor.
demolish|v|phá hủy, phá dỡ|tear down|The city will *demolish* the unsafe building next month.
inhabitant|n|cư dân|resident|Every *inhabitant* of the island knows the old lighthouse.
infrastructure|n|cơ sở hạ tầng|roads and public systems|The government is investing in *infrastructure* such as roads and railways.
permit|n|giấy phép|license|You need a building *permit* from the city before you add a garage.
zoning|n|quy hoạch phân khu|land-use rules|Local *zoning* laws prohibit factories near schools.
landscape|v|làm cảnh quan, thiết kế sân vườn|design the grounds of|A gardener was hired to *landscape* the grounds with trees and flowers.
insulation|n|vật liệu cách nhiệt|heat-loss barrier|Good *insulation* in the walls keeps the house warm in winter.
vicinity|n|vùng lân cận|nearby area|There are several restaurants in the *vicinity* of the hotel.
appraisal|n|sự định giá, đánh giá|valuation|The bank ordered an *appraisal* to learn the value of the house.
occupancy|n|tỷ lệ lấp đầy, sự cư ngụ|use of space|The hotel reached ninety percent *occupancy* in July.
evacuate|v|sơ tán|clear people out of|When the fire alarm sounds, *evacuate* the building at once.
restore|v|khôi phục, phục chế|bring back|Experts worked to *restore* the painting to its original colors.
sturdy|a|chắc chắn, vững chãi|strongly built|The *sturdy* shelves can hold hundreds of heavy books.
dilapidated|a|đổ nát, xập xệ|run-down|The *dilapidated* barn had holes in its roof and broken walls.
encroach|v|lấn chiếm, xâm phạm|intrude|The new fence must not *encroach* on the neighbor's land.
`},
{name:'Phòng pháp chế', topic:'Hợp đồng, luật, bảo hiểm, y tế', words:`
contract|n|hợp đồng|written agreement|Both parties signed the *contract* in front of a lawyer.
negotiate|v|đàm phán|bargain over|The union will *negotiate* higher wages with management.
comply|v|tuân theo|conform|All restaurants must *comply* with health regulations.
regulation|n|quy định|rule|A new safety *regulation* requires smoke alarms in every room.
clause|n|điều khoản|contract section|A *clause* in the contract allows either side to cancel.
terminate|v|chấm dứt|end|Either party may *terminate* the agreement with thirty days' notice.
renew|v|gia hạn|extend|Remember to *renew* your driver's license before it expires.
expire|v|hết hạn|run out|The coupon will *expire* at the end of the month.
binding|a|có tính ràng buộc|legally enforceable|Once signed, the agreement is legally *binding* on both sides.
attorney|n|luật sư|lawyer|Her *attorney* represented her in court.
lawsuit|n|vụ kiện|legal action|The customer filed a *lawsuit* against the company in court.
dispute|n|tranh chấp|disagreement|The two neighbors settled their *dispute* over the fence.
violate|v|vi phạm|break|Drivers who *violate* the speed limit will be fined.
penalty|n|hình phạt, tiền phạt|fine|There is a *penalty* of fifty dollars for late payment.
mandatory|a|bắt buộc|required|Attendance is *mandatory*; no one may be absent.
obligation|n|nghĩa vụ|duty|You are under no *obligation* to buy anything.
consent|n|sự đồng ý|permission|Doctors need the patient's written *consent* before surgery.
insurance|n|bảo hiểm|financial coverage|Car *insurance* paid for the damage from the accident.
claim|n|yêu cầu bồi thường|request for payment|He filed an insurance *claim* after the flood ruined his house.
policy|n|chính sách; hợp đồng bảo hiểm|official rule|It is company *policy* not to share client data.
prescription|n|đơn thuốc|doctor's order|The pharmacist filled my *prescription* for antibiotics.
physician|n|bác sĩ|doctor|Ask your *physician* before taking this medicine.
symptom|n|triệu chứng|sign of illness|A high fever is a common *symptom* of the flu.
authorize|v|cho phép, ủy quyền|give permission for|Only the director can *authorize* payments above ten thousand dollars.
amend|v|sửa đổi (văn bản)|alter|Lawmakers voted to *amend* the law and change two sections.
prohibit|v|cấm|ban|The rules *prohibit* taking photographs inside the museum.
stipulate|v|quy định rõ|specify|The terms *stipulate* that rent is due on the first.
void|a|vô hiệu|not valid|The warranty becomes *void* if you open the case yourself.
legitimate|a|hợp pháp, chính đáng|lawful|Make sure the website is *legitimate* and not a fraud.
breach|n|sự vi phạm (hợp đồng)|violation|Failing to deliver on time is a *breach* of contract.
waive|v|miễn, từ bỏ (quyền, phí)|give up|The bank agreed to *waive* the annual fee for students.
disclose|v|tiết lộ|make known|The company refused to *disclose* the names of its clients.
confiscate|v|tịch thu|seize|Airport security will *confiscate* any sharp objects in your bag.
infringement|n|sự xâm phạm (bản quyền)|unauthorized use|Copying the software is an *infringement* of copyright.
stringent|a|nghiêm ngặt|very strict|The country has *stringent* laws against pollution.
retroactive|a|có hiệu lực hồi tố|effective from a past date|The raise is *retroactive* to January, so you will receive back pay.
`},
{name:'Phòng chiến lược', topic:'Quản trị, chiến lược, kinh tế', words:`
merger|n|sự sáp nhập|union of companies|The *merger* of the two banks created the nation's largest lender.
acquisition|n|sự mua lại, thâu tóm|takeover|The *acquisition* of a smaller rival cost the firm two billion dollars.
subsidiary|n|công ty con|company owned by another|The parent company owns a *subsidiary* in Singapore.
headquarters|n|trụ sở chính|main office|The company's *headquarters* are in Seoul, with branches worldwide.
executive|n|giám đốc điều hành, lãnh đạo|senior manager|A senior *executive* flew in to sign the deal.
expand|v|mở rộng|grow|The chain hopes to *expand* into three new countries.
implement|v|triển khai, thực hiện|put into practice|We will *implement* the new policy starting Monday.
objective|n|mục tiêu|goal|Our main *objective* this year is to double exports.
strategy|n|chiến lược|plan of action|The new sales *strategy* focuses on online customers.
initiative|n|sáng kiến, thế chủ động|new program|The recycling *initiative* has cut office waste by half.
collaborate|v|hợp tác|work together|The two universities will *collaborate* on cancer research.
enhance|v|nâng cao, cải thiện|make better|Good lighting can *enhance* the look of a room.
anticipate|v|dự đoán, lường trước|expect|We *anticipate* heavy traffic, so please leave early.
forecast|n|dự báo|prediction|The sales *forecast* predicts growth of five percent next year.
sustainable|a|bền vững|environmentally sound|The furniture is made from *sustainable* wood that is replanted.
milestone|n|cột mốc quan trọng|important event|Our one-millionth sale was a major *milestone* for the company.
oversee|v|giám sát|supervise|Ms. Park will *oversee* the project from start to finish.
restructure|v|tái cơ cấu|reorganize|The struggling firm must *restructure* by merging several departments.
assess|v|đánh giá, thẩm định|judge|Experts came to *assess* the damage after the flood.
feasible|a|khả thi|workable|The plan is not *feasible* because we lack the money.
outsource|v|thuê ngoài|contract out|Many firms *outsource* their call centers to other countries.
stakeholder|n|bên liên quan|interested party|Every *stakeholder*, from workers to investors, was consulted.
corporate|a|thuộc doanh nghiệp|company-wide|A lawyer who specializes in *corporate* law advises the business.
entrepreneur|n|doanh nhân khởi nghiệp|business founder|The young *entrepreneur* started her first company at twenty.
prosperous|a|thịnh vượng|wealthy|Trade turned the fishing village into a *prosperous* city.
downturn|n|sự suy thoái|economic slump|Many shops closed during the economic *downturn*.
contingency|n|tình huống dự phòng|possible emergency|We have a *contingency* plan in case the supplier fails.
benchmark|n|tiêu chuẩn so sánh|standard|This model is the *benchmark* against which others are measured.
consolidate|v|hợp nhất, củng cố|combine|The firm will *consolidate* its five offices into one.
diversify|v|đa dạng hóa|add variety to|Investors should *diversify* rather than buy just one stock.
bolster|v|củng cố, thúc đẩy|strengthen|A tax cut may *bolster* the weak economy.
alleviate|v|làm giảm bớt|ease|A new subway line will *alleviate* traffic problems.
spearhead|v|dẫn đầu, tiên phong|lead|Ms. Cho was chosen to *spearhead* the campaign as its leader.
viable|a|có thể tồn tại, khả thi|capable of succeeding|Without more customers, the shop is not a *viable* business.
leverage|v|tận dụng|use to advantage|We can *leverage* our strong reputation to win new clients.
mitigate|v|giảm thiểu|lessen|Flood walls help *mitigate* the damage from storms.
`},
{name:'Phòng tổng giám đốc', topic:'Từ khó cho mục tiêu 900+', words:`
notwithstanding|p|mặc dù, bất kể|despite|*Notwithstanding* the heavy rain, the parade took place as planned.
in lieu of|p|thay cho|instead of|Employees may take a day off *in lieu of* overtime pay.
on behalf of|p|thay mặt cho|as a representative of|I am writing *on behalf of* my client, who is unable to attend.
regardless of|p|bất kể|without considering|Everyone pays the same fee, *regardless of* age.
in accordance with|p|theo đúng|in compliance with|The food was stored *in accordance with* official safety standards.
prior to|p|trước khi|before|Please switch off your phone *prior to* entering the theater.
provided that|p|miễn là|as long as|You may borrow the car *provided that* you return it by six.
with regard to|p|về việc, liên quan đến|concerning|I am calling *with regard to* the job you advertised.
nevertheless|d|tuy nhiên, dù vậy|even so|The hotel was expensive; *nevertheless*, all its rooms were taken.
accordingly|d|do đó, theo đó|consequently|Costs have risen, and prices have been raised *accordingly*.
approximately|d|xấp xỉ|roughly|The flight takes *approximately* four hours.
simultaneously|d|đồng thời|at the same time|The speech was broadcast *simultaneously* on radio and television.
consistently|d|một cách nhất quán, luôn luôn|always|She has *consistently* been our top seller for ten years.
exclusively|d|chỉ dành riêng|solely|This lounge is reserved *exclusively* for first-class passengers.
promptly|d|ngay lập tức, đúng giờ|without delay|The meeting will begin *promptly* at nine, so do not be late.
thoroughly|d|kỹ lưỡng|completely|Wash the vegetables *thoroughly* before cooking.
inadvertently|d|vô tình|by mistake|I *inadvertently* deleted the file while cleaning my desktop.
markedly|d|một cách rõ rệt|noticeably|Air quality has improved *markedly* since the factory closed.
seldom|d|hiếm khi|rarely|He lives far away, so we *seldom* see him.
drastically|d|một cách mạnh mẽ, quyết liệt|dramatically|The store cut prices *drastically*, by as much as eighty percent.
comprehensive|a|toàn diện|complete|The *comprehensive* guide covers every hotel in the city.
subsequent|a|tiếp theo sau|following|The first edition had errors that were fixed in *subsequent* editions.
preliminary|a|sơ bộ|initial|These are only *preliminary* results; final figures come next month.
imperative|a|cấp thiết, bắt buộc|essential|It is *imperative* that you lock the door every night.
ambiguous|a|mơ hồ, nhiều nghĩa|unclear|The instructions were *ambiguous* and could be read in two ways.
plausible|a|hợp lý, đáng tin|believable|His excuse sounded *plausible*, so we believed him.
unprecedented|a|chưa từng có|never seen before|Sales reached an *unprecedented* level, the highest in our history.
exemplary|a|gương mẫu|worthy of imitation|She received an award for *exemplary* service that others should copy.
discretion|n|sự tự quyết; sự kín đáo|freedom to decide|Tipping is left to the *discretion* of the customer.
scrutiny|n|sự xem xét kỹ lưỡng|close examination|The company's accounts are under *scrutiny* by tax officials.
caveat|n|lời cảnh báo, điều cần lưu ý|warning|The offer has one *caveat*: it cannot be used on weekends.
repercussion|n|hậu quả, tác động về sau|lasting consequence|A serious *repercussion* of the scandal was the loss of public trust.
exacerbate|v|làm trầm trọng thêm|make worse|Scratching will only *exacerbate* the itching.
circumvent|v|lách, né tránh|get around|Some firms try to *circumvent* the tax law through foreign accounts.
corroborate|v|chứng thực, xác nhận thêm|back up with evidence|Two witnesses were able to *corroborate* his story.
relinquish|v|từ bỏ (quyền, chức vụ)|surrender|He was forced to *relinquish* control of the company to his son.
`}];

// Part 5: câu | đáp án đúng | 3 lựa chọn sai | giải thích
const PART5 = `
The new manager handled the complaint very ___.|professionally|professional|profession|professionalism|Bổ nghĩa cho động từ "handled" nên cần trạng từ đuôi -ly.
Ms. Rivera is responsible for the ___ of new staff.|recruitment|recruit|recruited|recruits|Sau "the" và trước "of" cần danh từ chỉ hoạt động.
The results of the study were quite ___.|surprising|surprised|surprise|surprisingly|Kết quả gây ngạc nhiên nên dùng tính từ đuôi -ing.
All employees are required ___ their badges at work.|to wear|wearing|wear|wore|Cấu trúc be required to + động từ nguyên mẫu.
The factory has increased its ___ by twenty percent.|productivity|productive|produce|productively|Sau tính từ sở hữu "its" cần danh từ.
Mr. Kim ___ for the company since 2015.|has worked|works|worked|is working|"Since + mốc thời gian" đi với hiện tại hoàn thành.
Please contact us if you have ___ questions.|any|much|every|a little|"Questions" là danh từ đếm được số nhiều; "any" dùng trong câu điều kiện.
The report must be finished ___ Friday at the latest.|by|until|since|during|"By" chỉ hạn chót hoàn thành; "until" chỉ hành động kéo dài.
The store will remain open ___ 10 P.M. during the holidays.|until|by|within|since|"Remain open" là trạng thái kéo dài nên dùng "until".
___ the bad weather, the flight arrived on time.|Despite|Although|Because|However|Sau chỗ trống là cụm danh từ nên dùng "despite", không dùng "although".
___ the train was late, she still made the meeting.|Although|Despite|Due to|In spite of|Sau chỗ trống là mệnh đề có chủ ngữ và động từ nên dùng "although".
The meeting was canceled ___ a lack of interest.|due to|because|although|so that|"Due to" + cụm danh từ; "because" + mệnh đề.
The price increase will ___ thousands of customers.|affect|effect|effective|effectively|"Affect" là động từ ảnh hưởng; "effect" thường là danh từ.
Neither the manager nor the assistants ___ available today.|are|is|was|has been|Với neither...nor, động từ chia theo chủ ngữ gần nhất: "assistants".
The company is looking for someone ___ can speak Korean.|who|which|whose|whom|Đại từ quan hệ chỉ người, làm chủ ngữ của "can speak".
Customers ___ orders arrive late may request a refund.|whose|who|which|that|Quan hệ sở hữu: đơn hàng của khách nên dùng "whose".
The contract was signed by ___ parties last night.|both|either|each|every|"Parties" số nhiều nên dùng "both"; các từ còn lại đi với số ít.
Of the three designs, the second is the ___ expensive.|most|more|much|very|So sánh ba đối tượng trở lên dùng so sánh nhất.
This printer is considerably ___ than the old one.|faster|fast|fastest|as fast|"Than" báo hiệu so sánh hơn; "considerably" nhấn mạnh mức chênh.
If the shipment ___ tomorrow, we will call you.|arrives|will arrive|arrived|arriving|Điều kiện loại 1: mệnh đề "if" dùng hiện tại đơn.
If I ___ about the delay, I would have left later.|had known|knew|know|have known|Điều kiện loại 3: if + had + quá khứ phân từ.
Ms. Adams suggested that he ___ a lawyer.|consult|consults|consulted|consulting|Sau "suggest that" dùng động từ nguyên mẫu (thể giả định).
We look forward to ___ you at the conference.|seeing|see|seen|saw|"Look forward to" + V-ing vì "to" là giới từ.
The seminar is ___ to be the best one this year.|expected|expecting|expect|expectation|Bị động: be expected to do.
The CEO wrote the speech ___ without any help.|himself|him|his|he|Đại từ phản thân nhấn mạnh chủ ngữ tự làm.
The proposal submitted by Ms. Lee is better than ___.|ours|our|us|we|Thay cho "our proposal" nên dùng đại từ sở hữu.
The bank is located directly ___ from the station.|across|opposite|next|along|Cụm cố định "across from"; "opposite" không đi với "from".
Our sales have risen steadily ___ the past three years.|over|by|at|to|"Over the past + khoảng thời gian" đi với hiện tại hoàn thành.
The museum is open every day ___ Mondays.|except|without|unless|besides|Loại trừ một phần trong tổng thể: "every day except".
You cannot enter the building ___ you have a pass.|unless|if|without|except|"Unless" = "if not" và đi với mệnh đề.
Tickets are ___ available online and at the box office.|both|either|neither|also|Cặp liên từ both...and.
The software is easy to use, ___ for beginners.|even|ever|yet|still|"Even for beginners": ngay cả với người mới.
The ___ of the new bridge took two years.|construction|construct|constructive|constructed|Sau "the" và trước "of" cần danh từ.
The team worked ___ to meet the deadline.|hard|hardly|harder than|hardness|"Hard" vừa là tính từ vừa là trạng từ; "hardly" nghĩa là hầu như không.
Sales figures for May were ___ higher than expected.|slightly|slight|slightest|slightness|Bổ nghĩa cho tính từ so sánh "higher" cần trạng từ.
She made a very ___ argument for expanding the store.|convincing|convinced|convince|convincingly|Lập luận có sức thuyết phục: tính từ -ing trước danh từ.
Interested candidates should send ___ résumés by e-mail.|their|theirs|them|they|Trước danh từ "résumés" cần tính từ sở hữu.
The guests ___ to the reception have already arrived.|invited|inviting|invite|invitation|Mệnh đề quan hệ rút gọn dạng bị động: who were invited.
___ in 1920, the hotel is a local landmark.|Built|Building|Build|To building|Phân từ quá khứ rút gọn nghĩa bị động: khách sạn được xây.
By the time we arrived, the show ___.|had started|has started|starts|will start|Hành động xảy ra trước một mốc quá khứ dùng quá khứ hoàn thành.
By next June, she ___ here for ten years.|will have worked|works|has worked|worked|"By + mốc tương lai" đi với tương lai hoàn thành.
The company offers a wide ___ of services.|range|rank|rate|row|Cụm cố định "a wide range of".
Please ___ the enclosed form and mail it back.|fill out|fill up to|look after|run into|"Fill out a form": điền vào mẫu đơn.
The new law will take ___ on January 1.|effect|affect|effort|part|"Take effect": bắt đầu có hiệu lực.
Mr. Sato is in charge ___ the marketing team.|of|for|with|to|Cụm cố định "in charge of".
Hardly any ___ was available about the accident.|information|informations|informative|informed|"Information" là danh từ không đếm được, không thêm -s.
The hotel is well known ___ its excellent service.|for|by|with|as|"Known for + đặc điểm"; "known as + tên gọi, vai trò".
Rarely ___ such a talented designer.|have we met|we have met|we met|we do meet|"Rarely" đứng đầu câu kéo theo đảo ngữ.
`;

// Part 2: câu hỏi | câu đáp đúng | 2 bẫy | mẹo
const PART2 = `
Where did you put the sales report?|It's on your desk.|At three o'clock.|Yes, he reported it.|"Where" hỏi nơi chốn; đáp án lặp từ "report" là bẫy âm.
When is the shipment due?|Not until Thursday.|To the warehouse.|It was a big ship.|"When" hỏi thời gian; "ship" gần âm với "shipment".
Who's leading the workshop tomorrow?|I believe it's Ms. Grant.|In room twelve.|She works at a shop.|"Who" cần tên người hoặc chức danh.
Why was the meeting canceled?|The director is out sick.|No, it's on Monday.|I'd like to sell it.|"Why" cần lý do và không trả lời bằng yes, no.
Would you like tea or coffee?|Either is fine with me.|Yes, I would.|He's in the coffee shop.|Câu hỏi lựa chọn không trả lời yes, no; "either is fine" là đáp án quen thuộc.
Haven't you finished the budget yet?|I just need one more hour.|At the finish line.|It's a small bucket.|Câu trả lời gián tiếp: cần thêm một giờ nghĩa là chưa xong.
How long will the renovation take?|About six weeks.|It's ten meters long.|By the contractor.|"How long" ở đây hỏi thời gian, không phải chiều dài.
Could you help me move this table?|Sure, where do you want it?|A table for four, please.|He moved to Boston.|Lời nhờ vả: đồng ý rồi hỏi lại là đáp án tự nhiên.
Isn't the bank open on Saturdays?|Only until noon.|A savings account.|Please close the door.|Đáp án bỏ chữ "yes" nhưng vẫn trả lời đúng trọng tâm.
Which printer is out of paper?|The one by the window.|I printed it already.|Newspapers, mostly.|"Which" thường được trả lời bằng "the one...".
You've met our new accountant, haven't you?|Yes, we had lunch together.|She opened an account.|The meeting's at two.|Câu hỏi đuôi trả lời như câu yes, no; "account" là bẫy cùng gốc.
How do I get to the conference center?|I'm heading there myself. Follow me.|Every two years.|It was very informative.|"How do I get to" hỏi đường; đáp án mời đi cùng là gián tiếp.
Do you know who ordered these chairs?|You should ask Marcus.|They're very comfortable.|In alphabetical order.|"Hãy hỏi Marcus" là dạng né tránh rất hay đúng.
What's the fare to the airport?|It depends on the time of day.|The weather is fair.|Terminal two.|"Fare" và "fair" đồng âm; "it depends" rất hay đúng.
Why don't we hire a caterer for the party?|That's a good idea.|Because it was higher.|About fifty guests.|"Why don't we" là lời đề nghị, không hỏi lý do.
Has the client signed the contract?|She's still reviewing it.|Contact me by e-mail.|The sign is over there.|Trả lời gián tiếp: vẫn đang xem nghĩa là chưa ký.
When will the results be announced?|They were posted this morning.|An important announcement.|In the main lobby.|Câu hỏi về tương lai nhưng việc đã xong rồi.
Should I send the package today or tomorrow?|The sooner, the better.|Yes, please.|A package of cookies.|Câu hỏi lựa chọn: chọn gián tiếp phương án sớm hơn.
Where's the nearest pharmacy?|I'm new to this area, too.|Twice a day after meals.|The farmer lives nearby.|"Tôi cũng mới đến" nghĩa là không biết.
The air conditioner isn't working again.|I'll call maintenance.|He works nearby.|Yes, my hair's too short.|Câu trần thuật nêu vấn đề: đáp án đưa ra cách xử lý.
Who's going to pick up Mr. Chen from the airport?|Hasn't he rented a car?|I picked the blue one.|At gate fifteen.|Hỏi ngược lại là đáp án khó nhưng tự nhiên.
How many people signed up for the training?|More than we expected.|On the second floor.|A train leaves at six.|"How many" có thể trả lời không cần con số cụ thể.
Do you mind if I open the window?|Not at all. Go ahead.|Yes, I made up my mind.|It opens at nine.|"Do you mind": "not at all" nghĩa là đồng ý.
What did you think of the presentation?|It could have been shorter.|I think it's in the drawer.|A gift for my sister.|Hỏi ý kiến; "present" là bẫy nghĩa món quà.
Are you going to the trade show this year?|I haven't decided yet.|It showed a profit.|We traded offices.|"Chưa quyết định" là đáp án né tránh phổ biến.
This invoice has the wrong date on it.|Sorry, I'll send you a new one.|In a loud voice.|No, on the right side.|Câu trần thuật nêu lỗi: xin lỗi và sửa. "Voice" là bẫy âm.
Whose turn is it to clean the break room?|There's a schedule on the wall.|Turn left at the corner.|It broke yesterday.|"Whose turn" được trả lời gián tiếp: xem lịch trên tường.
Can we still get tickets for tonight's concert?|I heard they're sold out.|It's concerning.|I bought a tie.|Trả lời gián tiếp nghĩa là không.
How often do you update the website?|Whenever we have news.|Since last April.|It's a great site.|"How often" hỏi tần suất; "whenever" là một cách trả lời.
Why is Lena working late tonight?|Didn't you hear about the deadline?|Until about eight.|Yes, it's too late.|Lý do được đưa ra dưới dạng câu hỏi ngược.
`;
