export interface QuizQuestion {
  id: string;
  category: 'biology' | 'math';
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'bio_1',
    category: 'biology',
    question: 'Tế bào miễn dịch nào có khả năng "nuốt" (thực bào) vi khuẩn ở tuyến phòng thủ đầu tiên?',
    options: ['Đại thực bào', 'Hồng cầu', 'Tiểu cầu', 'Tế bào thần kinh'],
    correctIndex: 0,
    explanation: 'Đại thực bào thuộc miễn dịch bẩm sinh, chuyên bao vây và thực bào vi khuẩn xâm nhập.',
  },
  {
    id: 'bio_2',
    category: 'biology',
    question: 'Vai trò chính của kháng thể do Tế bào B tiết ra là gì?',
    options: [
      'Vận chuyển oxy trong máu',
      'Trung hòa độc tố và đánh dấu mầm bệnh (opsonin hóa)',
      'Tạo nhịp đập cho tim',
      'Tiêu hóa tinh bột',
    ],
    correctIndex: 1,
    explanation: 'Kháng thể trung hòa độc tố và gắn cờ bề mặt mầm bệnh giúp các tế bào miễn dịch khác tiêu diệt dễ hơn.',
  },
  {
    id: 'bio_3',
    category: 'biology',
    question: 'Vì sao Virus nguy hiểm nếu không có Tế bào T ngăn chặn kịp thời?',
    options: [
      'Virus tự quang hợp tạo năng lượng',
      'Virus di chuyển nhanh và tự nhân bản tạo nhiều bản sao mới',
      'Virus làm đông máu ngay lập tức',
      'Virus chỉ tấn công xương',
    ],
    correctIndex: 1,
    explanation: 'Virus xâm nhập tế bào chủ để nhân bản nhanh; Tế bào T gây độc giúp cắt đứt chu kỳ nhân bản này.',
  },
  {
    id: 'bio_4',
    category: 'biology',
    question: 'Cơ chế "Trí nhớ miễn dịch" giúp cơ thể điều gì khi gặp lại mầm bệnh cũ?',
    options: [
      'Không còn cần năng lượng ATP',
      'Đáp ứng miễn dịch nhanh hơn và mạnh hơn lần đầu',
      'Ngăn hoàn toàn mọi vết thương cơ học',
      'Biến vi khuẩn thành tế bào máu',
    ],
    correctIndex: 1,
    explanation: 'Tế bào nhớ lưu thông tin kháng nguyên cũ, giúp lần tái nhiễm sau phản ứng nhanh và mạnh hơn rõ rệt.',
  },
  {
    id: 'bio_5',
    category: 'biology',
    question: 'Trong cơ thể, ATP đóng vai trò gì tương tự tài nguyên xây tháp trong game?',
    options: [
      'Đồng tiền năng lượng cung cấp cho mọi hoạt động sống của tế bào',
      'Một loại vi khuẩn có lợi',
      'Chất tạo màu đỏ cho máu',
      'Kháng sinh tổng hợp',
    ],
    correctIndex: 0,
    explanation: 'ATP (Adenosine Triphosphate) là phân tử mang năng lượng trực tiếp cho hoạt động của tế bào.',
  },
  {
    id: 'bio_6',
    category: 'biology',
    question: 'Miễn dịch thích ứng (đặc hiệu) chủ yếu do hai nhóm tế bào nào đảm nhận?',
    options: [
      'Hồng cầu và Tiểu cầu',
      'Tế bào B và Tế bào T',
      'Tế bào cơ và Tế bào mỡ',
      'Biểu mô da và Lông mao',
    ],
    correctIndex: 1,
    explanation: 'Lympho B (miễn dịch thể dịch) và Lympho T (miễn dịch tế bào) là hai trụ cột của miễn dịch đặc hiệu.',
  },
  {
    id: 'math_1',
    category: 'math',
    question: 'Đại thực bào đặt tại tâm I(2, −1) có bán kính R = 3. Điểm nào nằm TRONG tầm bắn?',
    options: ['A(5, 3)', 'B(4, 0)', 'C(−3, −1)', 'D(2, 4)'],
    correctIndex: 1,
    explanation: 'Khoảng cách IB = √((4−2)² + (0+1)²) = √5 ≈ 2.24 ≤ 3 nên B nằm trong hình tròn.',
  },
  {
    id: 'math_2',
    category: 'math',
    question: 'Khoảng cách Euclidean giữa hai điểm A(−3, 1) và B(1, 4) trên mặt phẳng Oxy bằng bao nhiêu?',
    options: ['3', '4', '5', '7'],
    correctIndex: 2,
    explanation: 'd(A, B) = √((1 − (−3))² + (4 − 1)²) = √(16 + 9) = √25 = 5.',
  },
  {
    id: 'math_3',
    category: 'math',
    question: 'Bất phương trình (x + 2)² + (y − 3)² ≤ 4 biểu diễn hình gì trên mặt phẳng Oxy?',
    options: [
      'Hình tròn tâm (−2, 3), bán kính R = 2',
      'Hình tròn tâm (2, −3), bán kính R = 4',
      'Đường thẳng đi qua (−2, 3)',
      'Parabol đỉnh (−2, 3)',
    ],
    correctIndex: 0,
    explanation: 'Dạng chuẩn (x − a)² + (y − b)² ≤ R² cho tâm I(−2, 3) và bán kính R = √4 = 2.',
  },
  {
    id: 'math_4',
    category: 'math',
    question: 'Nếu bán kính tầm bắn R của Đại thực bào tăng gấp đôi (2R), diện tích vùng phủ tăng mấy lần?',
    options: ['2 lần', '3 lần', '4 lần', '8 lần'],
    correctIndex: 2,
    explanation: 'Diện tích hình tròn S = πR², nên khi R tăng 2 lần thì S tăng 2² = 4 lần.',
  },
  {
    id: 'math_5',
    category: 'math',
    question: 'Trên hệ trục Oxy, điểm M(−4, 3) nằm ở góc phần tư nào?',
    options: ['Góc phần tư thứ I', 'Góc phần tư thứ II', 'Góc phần tư thứ III', 'Góc phần tư thứ IV'],
    correctIndex: 1,
    explanation: 'Vì x = −4 < 0 và y = 3 > 0 nên điểm M nằm ở góc phần tư thứ II.',
  },
  {
    id: 'math_6',
    category: 'math',
    question: 'Với Tế bào B có quỹ đạo v(u) = k·u(u − L), khi đặt độ cong k = 0 thì quỹ đạo kháng thể có dạng gì?',
    options: ['Đường tròn khép kín', 'Tia thẳng theo góc hướng α', 'Đường hyperbol', 'Hình vuông'],
    correctIndex: 1,
    explanation: 'Khi k = 0 thì v(u) = 0 với mọi u, nên kháng thể bay thẳng dọc theo hướng α.',
  },
];
