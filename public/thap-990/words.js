// Kho từ nằm ở words.json (mỗi dòng một từ), tranh ở pics.json (Fluent Emoji, Microsoft, giấy phép MIT)
const FLOORS=[
{"name":"Phòng nhân sự","topic":"Tuyển dụng và nhân sự"},
{"name":"Văn phòng","topic":"Công việc hành chính hằng ngày"},
{"name":"Phòng họp","topic":"Họp, thuyết trình, hội nghị"},
{"name":"Phòng mua hàng","topic":"Đặt hàng, vận chuyển, nhà cung cấp"},
{"name":"Phòng marketing","topic":"Marketing, bán hàng, khách hàng"},
{"name":"Phòng tài chính","topic":"Tài chính, kế toán, ngân hàng"},
{"name":"Phòng công tác","topic":"Du lịch, khách sạn, đi lại"},
{"name":"Nhà máy","topic":"Sản xuất, kỹ thuật, an toàn"},
{"name":"Bất động sản","topic":"Nhà đất, xây dựng, đô thị"},
{"name":"Phòng pháp chế","topic":"Hợp đồng, luật, bảo hiểm, y tế"},
{"name":"Phòng chiến lược","topic":"Quản trị, chiến lược, kinh tế"},
{"name":"Phòng tổng giám đốc","topic":"Từ khó cho mục tiêu 900+"},
{"name":"Nhà hàng","topic":"Ẩm thực, tiệc và sự kiện"},
{"name":"Tòa soạn","topic":"Truyền thông, báo chí, xuất bản"},
{"name":"Phòng công nghệ","topic":"Máy tính, mạng, bảo mật"},
{"name":"Vườn sinh thái","topic":"Môi trường và năng lượng"},
{"name":"Phòng khám","topic":"Sức khỏe và y tế"},
{"name":"Học viện","topic":"Đào tạo, văn hóa, giải trí"},
{"name":"Trung tâm khách hàng","topic":"Dịch vụ và chăm sóc khách hàng"},
{"name":"Phòng dự án","topic":"Cụm động từ hay gặp trong đề"},
{"name":"Phòng chủ tịch","topic":"Từ khó cho mục tiêu 950+"}
];

// Part 5: câu | đáp án đúng | 3 lựa chọn sai | giải thích
const PART5=`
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
const PART2=`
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

// Bài kiểm tra sau mỗi 3 tầng: [tiêu đề, đoạn văn], mỗi đoạn có đúng 10 chỗ trống
const PASSAGES=[
 [
  [
   "A job opening",
   "We have a *vacancy* in our sales office. Each *applicant* must *submit* a one-page *résumé* by the *deadline*, which is May 31. Please *attach* two letters of reference to your e-mail. Our manager will *notify* the best candidates by phone and explain the *benefits*, such as health insurance. The new employee will serve three months of *probation* and must attend *orientation* on the first day."
  ],
  [
   "Notes from Monday",
   "Ms. Lee will *preside* over Monday's meeting. The first item on the *agenda* is the new dress code. Tom will take the *minutes* and send them to everyone. If you have an *objection* to the plan, please speak up. We hope to reach a *consensus* before lunch. The *projector* is broken, so I will give each person a printed *handout*. Please keep your comments *concise*, and do not *interrupt* other speakers. If time runs out, we will *adjourn* until Tuesday."
  ],
  [
   "A busy assistant",
   "Mia works for the vice president. She likes to *organize* files in the tall *filing cabinet* and is so *meticulous* that she never makes a mistake. Her boss's letters are *confidential*, so she keeps them locked away. Last week the *photocopier* broke, and an *urgent* report was late. Because her *workload* is heavy, the company will *recruit* a *temporary* helper for the summer. Mia hopes that one day her boss will *promote* her to office manager."
  ]
 ],
 [
  [
   "A damaged order",
   "Last week we ordered office chairs in *bulk*. The *shipment* arrived on Monday, but two chairs were *defective*. I called the *supplier* to make a *complaint*. The clerk was helpful and asked me to e-mail a photo of the *receipt*. She offered a full *refund* or a ten percent *discount* on our next order. A *courier* will pick up the broken chairs tomorrow, and we can *track* them online."
  ],
  [
   "The new juice",
   "Our company will *launch* a new fruit juice in June. The advertising *campaign* has a *budget* of two million dollars. First, we did a *survey* of one thousand shoppers. The results show that the bright bottle is *appealing* to teenagers. A famous singer has agreed to *endorse* the drink. Shoppers can *redeem* a *voucher* for a free bottle. Our main *competitor* sells a similar juice, but we expect a strong *profit* by December."
  ],
  [
   "Year-end accounts",
   "The *fiscal* year ends on June 30, so the *accountant* is very busy. She must check each *transaction* and *compile* the figures into one report. Any *invoice* that is still *overdue* must be paid this week. An outside firm will do an *audit* in July. If they find a *discrepancy* between our records and the bank's, we must explain it. If all goes well, every *shareholder* will receive a *dividend* in August."
  ]
 ],
 [
  [
   "A trip to Rome",
   "Please check your *itinerary* before you leave. You need a *valid* passport and a *boarding pass* to enter the gate. There is a three-hour *layover* in Dubai. After landing, collect your bags at *baggage claim*. Your hotel *reservation* is under the company's name, and breakfast is *complimentary*. The hotel's *amenities* include a pool and a gym. Guests must *vacate* their rooms by noon. Keep every receipt, and we will *reimburse* you for taxi rides."
  ],
  [
   "Safety at the plant",
   "Welcome to our factory. You must wear a *protective* helmet near the heavy *machinery*. Some of the chemicals here are *hazardous*, and others are *flammable*, so smoking is not allowed on the *premises*. Only a trained *technician* may repair a machine. If you see a *malfunction*, tell your *supervisor* at once. If the alarm rings, *evacuate* the building by the stairs. Do not use the *elevator*."
  ],
  [
   "A new home for the office",
   "Our *lease* ends in May, so we plan to *relocate* to a larger building. The new office is *spacious* and has a *convenient* location near the subway. The *landlord* will pay for the paint, and we have hired a *contractor* to *renovate* the kitchen. An *architect* drew the *blueprint* last week. We still need a building *permit* from the city before the work can begin."
  ]
 ],
 [
  [
   "Signing the deal",
   "After weeks of talks, the two companies were able to *negotiate* a *contract*. Our *attorney* read every *clause* carefully. Once it is signed, the agreement is legally *binding*. If either side fails to *comply* with the terms, it must pay a *penalty*. The agreement will *expire* in two years, but we can *renew* it. Please keep the price secret and do not *disclose* it to anyone."
  ],
  [
   "Two banks become one",
   "Last month's *merger* created the country's largest bank. Its *headquarters* will be in Hanoi. The new chief *executive* wants to *expand* into three more countries. To save money, she will *restructure* several departments and *outsource* the call center. Some workers may lose their jobs, so she asked for a *comprehensive* report *prior to* the final decision. The *forecast* for next year is good. *Nevertheless*, many employees are worried."
  ],
  [
   "A letter to customers",
   "I am writing *on behalf of* Green Power. A storm caused a *power outage* on Friday that lasted *approximately* six hours. Our crews worked all night to *restore* electricity and to *inspect* the lines *thoroughly*. We will not charge a late fee this month, *regardless of* the date you pay. If the storm damaged your house, please file a *claim* with your *insurance* company. We hope this will *alleviate* some of your worries."
  ]
 ],
 [
  [
   "The company party",
   "The company will *celebrate* its tenth birthday on Friday. Each *invitation* has a map to the *venue*. A *caterer* will serve dinner, and there will be *vegetarian* dishes for people who do not eat meat. Light *refreshments* will be offered at five. Volunteers will *decorate* the hall with balloons. The president will *announce* the winner of the staff prize, and the *audience* will vote for the best song. A *journalist* from the local paper will write about the event."
  ],
  [
   "A safer network",
   "Yesterday an *unauthorized* person tried to enter our computer system. To improve *security*, please change your *password* today. *Encrypt* any file with private data so that no one else can read it. Keep a *backup* of your work on a separate drive. Do not *download* programs from strange Web sites. The help desk can *troubleshoot* problems from nine to five. People who work from *remote* locations should call our night line. The new login page is *user-friendly*, and a small *glitch* on the screen has been fixed."
  ],
  [
   "From writer to reader",
   "It took the *author* five years to finish her *manuscript*. Her *editor* asked her to *revise* the last chapter. The company will *publish* the book in May. A magazine printed an *excerpt* from chapter one, and one *article* called it the best novel of the year. The *headline* read \"A Star Is Born.\" The second *edition* will have a new cover. Readers with a paid *subscription* to the magazine will get a signed copy."
  ]
 ],
 [
  [
   "A green city",
   "Our city wants to protect the environment. Homes with *solar* panels on the roof will pay less tax. Residents are asked to *recycle* paper and glass and to *conserve* water during the *drought*. The *reservoir* that supplies our water is half empty. Buses that burn less *fuel* will reduce air *pollution*. A new park will be a safe *habitat* for birds and other *wildlife*. Factories that pour *toxic* waste into the river will be fined."
  ],
  [
   "At the clinic",
   "Welcome to our *clinic*. Before the doctor sees you, tell the nurse if you are *allergic* to any medicine. After an exam, the doctor will make a *diagnosis* and choose the right *treatment*. You can buy your medicine at the *pharmacy* next door. Never take more than the *dosage* on the label. The flu is *contagious*, so wash your hands to stop the *infection* from spreading. A yearly *vaccine* can protect you. Most people *recover* within a week."
  ],
  [
   "A course for you",
   "Would you like to *enroll* in our photography course? *Tuition* is two hundred dollars, and one *scholarship* is available for a student who cannot pay. The course is *hands-on*, so bring your own camera. Your *instructor* is a *renowned* artist who has won many prizes. There is no *prerequisite*, so beginners are welcome. At the end, we will hold an *exhibition* of students' photos. *Admission* is free for families. Everyone who finishes will receive a *certificate*."
  ]
 ],
 [
  [
   "How to help a caller",
   "A good agent is always *courteous*, even when a caller is angry. First, *apologize* for the *inconvenience*. Show *empathy* by saying that you understand how the person feels. Then *look into* the cause of the problem and try to *resolve* it quickly. If you need more time, *guarantee* a reply within one day. Do not *hesitate* to ask your manager for help. Finally, thank the caller for his or her *patronage*. We want to *exceed* every customer's hopes."
  ],
  [
   "A change of leaders",
   "Mr. Ota will retire in June, and Ms. Diaz will *take over* as director. She has great *expertise* in finance and is *adept* at leading large teams. The past year was *arduous*, but her *unwavering* support helped everyone. Before he leaves, Mr. Ota will *hand over* his files and *go over* the budget with her one last time. The board must still *sign off on* her contract. *In the event of* a delay, his assistant will *stand in for* him."
  ],
  [
   "A project in trouble",
   "The project began to *fall behind* in March, *albeit* only by a few days. Then the team started to *run out of* money. The boss asked us to *come up with* a cheaper design. We had to *narrow down* ten ideas to two. We were able to *rule out* the first one because it was unsafe. The second was *pragmatic* and easy to build. To *make up for* lost time, we worked on Saturdays. We hope to *wrap up* the work by June. The extra cost was *negligible*, less than one percent."
  ]
 ]
];
