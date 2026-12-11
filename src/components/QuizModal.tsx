import { useState } from 'react';
import { pickQuizQuestion, type QuizQuestion } from '../data/quiz';

interface QuizModalProps {
  onComplete: (isCorrect: boolean, rewardAtp: number) => void;
  onClose: () => void;
}

type QuizFilter = 'all' | 'biology' | 'math';

export function QuizModal({ onComplete, onClose }: QuizModalProps) {
  const [filter, setFilter] = useState<QuizFilter>('all');
  const [question, setQuestion] = useState<QuizQuestion>(() =>
    pickQuizQuestion('all')
  );

  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const isCorrect = picked === question.correctIndex;

  const handleSwitchFilter = (next: QuizFilter) => {
    if (answered) return;
    setFilter(next);
    setQuestion(pickQuizQuestion(next));
  };

  const handlePick = (idx: number) => {
    if (answered) return;
    setPicked(idx);
    onComplete(idx === question.correctIndex, question.rewardAtp);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="panel-title-row">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span
              className={
                question.category === 'biology' ? 'badge-success' : 'badge-stem'
              }
            >
              {question.category === 'biology' ? '🧬 SINH HỌC' : '📐 TOÁN OXY'} · {question.topic}
            </span>
            <span className="coord-chip">Độ khó: {question.difficulty}</span>
          </div>
          <span className="bonus-chip">+{question.rewardAtp} ATP</span>
        </div>

        {!answered && (
          <div className="tab-strip" style={{ marginTop: 8, marginBottom: 10 }}>
            <button
              type="button"
              className={`tab-btn ${filter === 'all' ? 'is-active' : ''}`}
              onClick={() => handleSwitchFilter('all')}
            >
              🎲 Tổng hợp
            </button>
            <button
              type="button"
              className={`tab-btn ${filter === 'biology' ? 'is-active' : ''}`}
              onClick={() => handleSwitchFilter('biology')}
            >
              🧬 Chọn Sinh học
            </button>
            <button
              type="button"
              className={`tab-btn ${filter === 'math' ? 'is-active' : ''}`}
              onClick={() => handleSwitchFilter('math')}
            >
              📐 Chọn Toán Oxy
            </button>
          </div>
        )}

        <h2 className="modal-title" style={{ fontSize: 18 }}>
          {question.question}
        </h2>

        <div className="quiz-options">
          {question.options.map((opt, idx) => {
            let cls = 'quiz-option';
            if (answered) {
              if (idx === question.correctIndex) cls += ' is-correct';
              else if (idx === picked) cls += ' is-wrong';
            }
            const letter = ['A', 'B', 'C', 'D'][idx];
            return (
              <button
                key={idx}
                type="button"
                className={cls}
                onClick={() => handlePick(idx)}
                disabled={answered}
              >
                <span className="quiz-letter">{letter}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {answered && (
          <div className={`quiz-feedback ${isCorrect ? 'is-ok' : 'is-bad'}`}>
            <strong>
              {isCorrect
                ? `Chính xác! Bạn nhận được +${question.rewardAtp} ATP (cứ 4 câu đúng tặng thêm +1★ Công nghệ!).`
                : 'Chưa chính xác! Hãy đọc giải thích bên dưới để ghi nhớ cho đợt sau.'}
            </strong>
            <p>{question.explanation}</p>
          </div>
        )}

        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {answered ? 'Tiếp tục trận đấu' : 'Để sau'}
          </button>
        </div>
      </div>
    </div>
  );
}
