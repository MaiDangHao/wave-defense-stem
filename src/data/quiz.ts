export type QuizDifficulty = 'Dễ' | 'Trung bình' | 'Khó';

export interface QuizQuestion {
  id: string;
  category: 'biology' | 'math';
  topic: string;
  difficulty: QuizDifficulty;
  rewardAtp: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  isDynamic?: boolean;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // ================= SINH HỌC (10 câu đa dạng) =================
  {
    id: 'bio_1',
    category: 'biology',
    topic: 'Miễn dịch Bẩm sinh',
    difficulty: 'Dễ',
    rewardAtp: 45,
    question:
      'Tế bào miễn dịch nào có khả năng "nuốt" (thực bào) vi khuẩn ở tuyến phòng thủ đầu tiên?',
    options: ['Đại thực bào', 'Hồng cầu', 'Tiểu cầu', 'Tế bào thần kinh'],
    correctIndex: 0,
    explanation:
      'Đại thực bào thuộc miễn dịch bẩm sinh, chuyên bao vây, thực bào vi khuẩn và trình diện kháng nguyên.',
  },
  {
    id: 'bio_2',
    category: 'biology',
    topic: 'Miễn dịch Thể dịch',
    difficulty: 'Dễ',
    rewardAtp: 45,
    question: 'Vai trò chính của kháng thể (Immunoglobulin) do Tế bào B tiết ra là gì?',
    options: [
      'Vận chuyển oxy trong máu',
      'Trung hòa độc tố và đánh dấu mầm bệnh (Opsonin hóa)',
      'Tạo nhịp đập cho tim',
      'Tiêu hóa tinh bột ở ruột non',
    ],
    correctIndex: 1,
    explanation:
      'Kháng thể gắn đặc hiệu lên kháng nguyên, trung hòa độc tố và gắn cờ Opsonin hóa giúp đại thực bào tiêu diệt nhanh hơn.',
  },
  {
    id: 'bio_3',
    category: 'biology',
    topic: 'Virus & Nhân bản',
    difficulty: 'Dễ',
    rewardAtp: 45,
    question: 'Vì sao Virus nguy hiểm nếu không có Tế bào T ngăn chặn kịp thời?',
    options: [
      'Virus tự quang hợp tạo năng lượng',
      'Virus xâm nhập tế bào chủ và tự nhân bản tạo hàng loạt bản sao mới',
      'Virus làm đông máu ngay lập tức',
      'Virus chỉ tấn công mô xương',
    ],
    correctIndex: 1,
    explanation:
      'Virus là ký sinh nội bào bắt buộc, chiếm quyền điều khiển tế bào chủ để nhân bản nhanh; Tế bào T gây độc cắt đứt chu kỳ này.',
  },
  {
    id: 'bio_4',
    category: 'biology',
    topic: 'Trí nhớ Miễn dịch',
    difficulty: 'Trung bình',
    rewardAtp: 55,
    question:
      'Nguyên lý hoạt động của Vắc-xin liên quan trực tiếp đến cơ chế nào trong game?',
    options: [
      'Đáp ứng viêm cấp tính làm tăng nhiệt độ',
      'Trí nhớ miễn dịch — tạo tế bào nhớ để lần tái nhiễm sau phản ứng nhanh & mạnh hơn',
      'Phá hủy hoàn toàn hồng cầu',
      'Ngăn cơ thể sản xuất ATP',
    ],
    correctIndex: 1,
    explanation:
      'Vắc-xin đưa kháng nguyên đã làm yếu/bất hoạt vào cơ thể để tạo Tế bào B & T nhớ, giúp đáp ứng thứ phát cực nhanh khi gặp mầm bệnh thật.',
  },
  {
    id: 'bio_5',
    category: 'biology',
    topic: 'Chuyển hóa Tế bào',
    difficulty: 'Dễ',
    rewardAtp: 45,
    question:
      'Trong cơ thể, phân tử ATP (được tạo ra chủ yếu ở Ti thể) đóng vai trò gì?',
    options: [
      'Đồng tiền năng lượng cung cấp cho mọi hoạt động sống của tế bào',
      'Một loại vi khuẩn cộng sinh ở đường ruột',
      'Sắc tố tạo màu đỏ cho máu',
      'Kháng sinh tổng hợp từ nấm mốc',
    ],
    correctIndex: 0,
    explanation:
      'ATP (Adenosine Triphosphate) lưu trữ năng lượng ở các liên kết cao năng giữa nhóm phosphate, cấp năng lượng cho miễn dịch và vận động.',
  },
  {
    id: 'bio_6',
    category: 'biology',
    topic: 'Miễn dịch Thích ứng',
    difficulty: 'Trung bình',
    rewardAtp: 55,
    question:
      'Miễn dịch thích ứng (đặc hiệu) gồm hai nhánh chính do hai nhóm tế bào nào đảm nhận?',
    options: [
      'Hồng cầu và Tiểu cầu',
      'Lympho B (miễn dịch thể dịch) và Lympho T (miễn dịch tế bào)',
      'Tế bào cơ và Tế bào mỡ',
      'Biểu mô da và Lông mao đường hô hấp',
    ],
    correctIndex: 1,
    explanation:
      'Lympho B tiết kháng thể bảo vệ dịch thể, còn Lympho T (CD8+/CD4+) tiêu diệt tế bào nhiễm virus và điều phối toàn hệ miễn dịch.',
  },
  {
    id: 'bio_7',
    category: 'biology',
    topic: 'Tế bào T Gây Độc',
    difficulty: 'Trung bình',
    rewardAtp: 55,
    question:
      'Anh hùng Đại Tướng T-Cyto trong game mô phỏng tế bào miễn dịch thật nào của con người?',
    options: [
      'Tế bào T gây độc (Cytotoxic T-cell / CD8+)',
      'Tế bào hồng cầu không nhân',
      'Tế bào biểu bì sừng hóa',
      'Tế bào tuyến tụy tiết insulin',
    ],
    correctIndex: 0,
    explanation:
      'Tế bào T gây độc CD8+ tiết perforin và granzyme để tiêu diệt chính xác tế bào nhiễm virus hoặc tế bào đột biến.',
  },
  {
    id: 'bio_8',
    category: 'biology',
    topic: 'Hệ Bạch Huyết',
    difficulty: 'Trung bình',
    rewardAtp: 55,
    question:
      'Vì sao hạch bạch huyết (như bản đồ Ngã Tư Bạch Huyết) thường sưng nhẹ khi cơ thể bị nhiễm trùng?',
    options: [
      'Do xương bị gãy gần đó',
      'Do các tế bào miễn dịch (B, T, Đại thực bào) tập trung và tăng sinh mạnh để chống mầm bệnh',
      'Do máu ngừng lưu thông hoàn toàn',
      'Do cơ thể thiếu nước uống',
    ],
    correctIndex: 1,
    explanation:
      'Hạch bạch huyết là "trạm kiểm soát" nơi kháng nguyên được trình diện và tế bào lympho tăng sinh ồ ạt.',
  },
  {
    id: 'bio_9',
    category: 'biology',
    topic: 'Đột biến Kháng nguyên',
    difficulty: 'Khó',
    rewardAtp: 65,
    question:
      'Vì sao Siêu mầm bệnh (Boss) hoặc Virus cúm thường khó bị tiêu diệt hoàn toàn chỉ bằng một đợt kháng thể cũ?',
    options: [
      'Vì chúng có tốc độ quang hợp rất cao',
      'Vì đột biến kháng nguyên bề mặt làm kháng thể cũ giảm khả năng nhận diện',
      'Vì chúng không chứa vật chất di truyền',
      'Vì chúng chỉ sống ở nhiệt độ 0°C',
    ],
    correctIndex: 1,
    explanation:
      'Đột biến làm thay đổi cấu trúc protein bề mặt (kháng nguyên), khiến kháng thể đặc hiệu cũ khó gắn khớp — cần phối hợp đa tuyến phòng thủ.',
  },
  {
    id: 'bio_10',
    category: 'biology',
    topic: 'Kháng sinh & Vi khuẩn',
    difficulty: 'Khó',
    rewardAtp: 65,
    question:
      'Tại sao thuốc kháng sinh thông thường tiêu diệt được Vi khuẩn nhưng KHÔNG có tác dụng với Virus?',
    options: [
      'Vì Virus quá to để thuốc tiếp cận',
      'Vì kháng sinh nhắm vào thành tế bào/ribosome của Vi khuẩn, còn Virus không có cấu tạo tế bào',
      'Vì Virus sống ở ngoài cơ thể',
      'Vì Vi khuẩn không có ADN',
    ],
    correctIndex: 1,
    explanation:
      'Vi khuẩn là sinh vật đơn bào có thành tế bào peptidoglycan; Virus chỉ gồm lõi axit nucleic và vỏ protein nên kháng sinh không tác động lên chúng.',
  },

  // ================= TOÁN HỌC OXY (10 câu đa dạng) =================
  {
    id: 'math_1',
    category: 'math',
    topic: 'Hình tròn Oxy',
    difficulty: 'Dễ',
    rewardAtp: 45,
    question:
      'Đại thực bào đặt tại tâm I(2, −1) có bán kính R = 3. Điểm nào nằm TRONG tầm bắn?',
    options: ['A(5, 3)', 'B(4, 0)', 'C(−3, −1)', 'D(2, 4)'],
    correctIndex: 1,
    explanation:
      'Khoảng cách IB = √((4−2)² + (0+1)²) = √5 ≈ 2.24 ≤ 3 nên B nằm trong miền hình tròn.',
  },
  {
    id: 'math_2',
    category: 'math',
    topic: 'Khoảng cách Euclidean',
    difficulty: 'Dễ',
    rewardAtp: 45,
    question:
      'Khoảng cách Euclidean giữa hai điểm A(−3, 1) và B(1, 4) trên mặt phẳng Oxy bằng bao nhiêu?',
    options: ['3', '4', '5', '7'],
    correctIndex: 2,
    explanation: 'd(A, B) = √((1 − (−3))² + (4 − 1)²) = √(16 + 9) = √25 = 5.',
  },
  {
    id: 'math_3',
    category: 'math',
    topic: 'Phương trình Đường tròn',
    difficulty: 'Trung bình',
    rewardAtp: 55,
    question:
      'Bất phương trình (x + 2)² + (y − 3)² ≤ 4 biểu diễn miền hình học nào trên mặt phẳng Oxy?',
    options: [
      'Hình tròn tâm (−2, 3), bán kính R = 2',
      'Hình tròn tâm (2, −3), bán kính R = 4',
      'Đường thẳng đi qua (−2, 3)',
      'Parabol có đỉnh (−2, 3)',
    ],
    correctIndex: 0,
    explanation:
      'Dạng chuẩn (x − a)² + (y − b)² ≤ R² suy ra tâm I(−2, 3) và bán kính R = √4 = 2.',
  },
  {
    id: 'math_4',
    category: 'math',
    topic: 'Tỉ lệ Diện tích',
    difficulty: 'Trung bình',
    rewardAtp: 55,
    question:
      'Nếu bán kính tầm bắn R của Đại thực bào tăng gấp đôi (2R), diện tích vùng phủ tăng mấy lần?',
    options: ['2 lần', '3 lần', '4 lần', '8 lần'],
    correctIndex: 2,
    explanation:
      'Diện tích hình tròn S = πR². Khi R tăng 2 lần thì S′ = π(2R)² = 4πR² (tăng 4 lần).',
  },
  {
    id: 'math_5',
    category: 'math',
    topic: '4 Góc phần tư Oxy',
    difficulty: 'Dễ',
    rewardAtp: 45,
    question: 'Trên hệ trục Oxy, điểm M(−4, 3) nằm ở góc phần tư nào?',
    options: [
      'Góc phần tư thứ I',
      'Góc phần tư thứ II',
      'Góc phần tư thứ III',
      'Góc phần tư thứ IV',
    ],
    correctIndex: 1,
    explanation: 'Vì hoành độ x = −4 < 0 và tung độ y = 3 > 0 nên M thuộc góc phần tư thứ II.',
  },
  {
    id: 'math_6',
    category: 'math',
    topic: 'Hàm số Parabol',
    difficulty: 'Trung bình',
    rewardAtp: 55,
    question:
      'Với Tế bào B có quỹ đạo v(u) = k·u(u − L), khi đặt độ cong k = 0 thì quỹ đạo kháng thể có dạng gì?',
    options: [
      'Đường tròn khép kín',
      'Tia thẳng theo góc hướng α',
      'Đường hyperbol',
      'Hình vuông',
    ],
    correctIndex: 1,
    explanation:
      'Khi k = 0 thì v(u) = 0 với mọi u ∈ [0, L], nên kháng thể bay thẳng dọc theo hướng α.',
  },
  {
    id: 'math_7',
    category: 'math',
    topic: 'Hình quạt tròn',
    difficulty: 'Trung bình',
    rewardAtp: 55,
    question:
      'Tế bào T có tầm bắn hình quạt bán kính R = 6 và góc mở θ = 60°. Diện tích vùng quét bằng bao nhiêu?',
    options: ['3π', '6π', '12π', '36π'],
    correctIndex: 1,
    explanation:
      'Diện tích hình quạt S = πR² · (θ / 360°) = π · 36 · (60 / 360) = 6π.',
  },
  {
    id: 'math_8',
    category: 'math',
    topic: 'Vectơ & Góc hướng α',
    difficulty: 'Trung bình',
    rewardAtp: 55,
    question:
      'Tế bào T đặt tại O(0, 0) muốn ngắm thẳng vào Virus tại V(0, −5). Góc hướng α (đo từ tia +Ox) bằng bao nhiêu?',
    options: ['0°', '90°', '180°', '−90° (hoặc 270°)'],
    correctIndex: 3,
    explanation:
      'Điểm V(0, −5) nằm trên tia âm trục Oy, tức xoay −90° (hoặc 270°) so với chiều dương trục Ox.',
  },
  {
    id: 'math_9',
    category: 'math',
    topic: 'Cực trị Parabol',
    difficulty: 'Khó',
    rewardAtp: 65,
    question:
      'Trên quỹ đạo Parabol v(u) = k·u(u − L) với u ∈ [0, L] và k ≠ 0, độ lệch ngang |v(u)| đạt giá trị LỚN NHẤT tại đâu?',
    options: ['Tại u = 0', 'Tại điểm giữa u = L / 2', 'Tại u = L', 'Tại u = L / 4'],
    correctIndex: 1,
    explanation:
      'Hàm bậc hai u(u − L) có hai nghiệm u = 0 và u = L nên đỉnh (cực trị) nằm đúng ở trung điểm u = L / 2.',
  },
  {
    id: 'math_10',
    category: 'math',
    topic: 'Đối xứng Tọa độ',
    difficulty: 'Khó',
    rewardAtp: 65,
    question:
      'Nếu đặt một tháp tại A(−3, 4) và muốn đặt tháp thứ hai đối xứng với A qua gốc tọa độ O(0, 0), tọa độ tháp thứ hai là gì?',
    options: ['(3, 4)', '(−3, −4)', '(3, −4)', '(4, −3)'],
    correctIndex: 2,
    explanation:
      'Phép đối xứng qua gốc O(0, 0) đổi dấu cả hai tọa độ: (x, y) → (−x, −y), nên A(−3, 4) → (3, −4).',
  },
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates a fresh randomized Oxy math question each time so academic practice never repeats.
 */
export function generateDynamicOxyQuestion(): QuizQuestion {
  const variant = randInt(0, 2);

  if (variant === 0) {
    // Dynamic Pythagorean Euclidean distance
    const triples: [number, number, number][] = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
    ];
    const [dxBase, dyBase, distAns] = triples[randInt(0, triples.length - 1)];
    const sx = Math.random() < 0.5 ? 1 : -1;
    const sy = Math.random() < 0.5 ? 1 : -1;
    const x1 = randInt(-4, 3);
    const y1 = randInt(-3, 2);
    const x2 = x1 + sx * dxBase;
    const y2 = y1 + sy * dyBase;

    const wrongSet = new Set<number>([distAns]);
    const candidates = [distAns - 2, distAns - 1, distAns + 1, distAns + 2, dxBase + dyBase];
    const distractors: number[] = [];
    for (const c of candidates) {
      if (c > 0 && !wrongSet.has(c)) {
        wrongSet.add(c);
        distractors.push(c);
      }
      if (distractors.length === 3) break;
    }

    const allNums = [distAns, ...distractors];
    // Shuffle deterministically-enough for UI
    for (let i = allNums.length - 1; i > 0; i--) {
      const j = randInt(0, i);
      [allNums[i], allNums[j]] = [allNums[j], allNums[i]];
    }
    const correctIndex = allNums.indexOf(distAns) as 0 | 1 | 2 | 3;

    return {
      id: `dyn_dist_${Date.now()}_${randInt(1, 999)}`,
      category: 'math',
      topic: 'Bài Toán Oxy Động · Khoảng cách',
      difficulty: 'Trung bình',
      rewardAtp: 55,
      isDynamic: true,
      question: `Một tế bào đặt tại A(${x1}, ${y1}) và mầm bệnh đang ở B(${x2}, ${y2}). Khoảng cách Euclidean d(A, B) bằng bao nhiêu?`,
      options: [
        `${allNums[0]} đơn vị`,
        `${allNums[1]} đơn vị`,
        `${allNums[2]} đơn vị`,
        `${allNums[3]} đơn vị`,
      ],
      correctIndex,
      explanation: `d(A, B) = √((${x2} − (${x1}))² + (${y2} − (${y1}))²) = √(${dxBase * dxBase} + ${dyBase * dyBase}) = √${distAns * distAns} = ${distAns}.`,
    };
  }

  if (variant === 1) {
    // Dynamic circle range membership
    const a = randInt(-3, 3);
    const b = randInt(-2, 2);
    const R = randInt(3, 4);
    const dx = randInt(-R, R);
    const dy = randInt(-R, R);
    const mx = a + dx;
    const my = b + dy;
    const d2 = dx * dx + dy * dy;
    const r2 = R * R;
    const inside = d2 < r2;
    const onBorder = d2 === r2;
    const correctIndex: 0 | 1 | 2 | 3 = inside ? 0 : onBorder ? 1 : 2;

    return {
      id: `dyn_circle_${Date.now()}_${randInt(1, 999)}`,
      category: 'math',
      topic: 'Bài Toán Oxy Động · Hình tròn',
      difficulty: 'Trung bình',
      rewardAtp: 55,
      isDynamic: true,
      question: `Đại thực bào tâm I(${a}, ${b}), bán kính R = ${R}. Mầm bệnh tại M(${mx}, ${my}) có vị trí thế nào so với vùng bắn?`,
      options: [
        'Nằm hẳn BÊN TRONG tầm bắn (d < R)',
        'Nằm đúng TRÊN ĐƯỜNG BIÊN tầm bắn (d = R)',
        'Nằm NGOÀI tầm bắn (d > R)',
        'Không xác định được vì thiếu góc α',
      ],
      correctIndex,
      explanation: `IM² = (${mx} − (${a}))² + (${my} − (${b}))² = ${dx * dx} + ${dy * dy} = ${d2}, so với R² = ${r2} → ${inside ? 'IM < R (trong vùng bắn)' : onBorder ? 'IM = R (đúng biên)' : 'IM > R (ngoài tầm bắn)'}.`,
    };
  }

  // Dynamic quadrant & midpoint
  const x = randInt(1, 6) * (Math.random() < 0.5 ? 1 : -1);
  const y = randInt(1, 5) * (Math.random() < 0.5 ? 1 : -1);
  const correctIndex: 0 | 1 | 2 | 3 =
    x > 0 && y > 0 ? 0 : x < 0 && y > 0 ? 1 : x < 0 && y < 0 ? 2 : 3;

  return {
    id: `dyn_quad_${Date.now()}_${randInt(1, 999)}`,
    category: 'math',
    topic: 'Bài Toán Oxy Động · Tọa độ',
    difficulty: 'Dễ',
    rewardAtp: 45,
    isDynamic: true,
    question: `Siêu mầm bệnh vừa xuất hiện tại tọa độ P(${x}, ${y}) trên bản đồ Oxy. Điểm P thuộc góc phần tư nào?`,
    options: [
      'Góc phần tư thứ I (x > 0, y > 0)',
      'Góc phần tư thứ II (x < 0, y > 0)',
      'Góc phần tư thứ III (x < 0, y < 0)',
      'Góc phần tư thứ IV (x > 0, y < 0)',
    ],
    correctIndex,
    explanation: `Ta có x = ${x} ${x > 0 ? '> 0' : '< 0'} và y = ${y} ${y > 0 ? '> 0' : '< 0'}, nên P thuộc Góc phần tư thứ ${['I', 'II', 'III', 'IV'][correctIndex]}.`,
  };
}

export function pickQuizQuestion(
  filter: 'all' | 'biology' | 'math' = 'all'
): QuizQuestion {
  // 35% chance of dynamic Oxy problem when math or all is selected
  if ((filter === 'math' && Math.random() < 0.45) || (filter === 'all' && Math.random() < 0.28)) {
    return generateDynamicOxyQuestion();
  }
  const pool =
    filter === 'all'
      ? QUIZ_QUESTIONS
      : QUIZ_QUESTIONS.filter((q) => q.category === filter);
  return pool[Math.floor(Math.random() * pool.length)];
}
