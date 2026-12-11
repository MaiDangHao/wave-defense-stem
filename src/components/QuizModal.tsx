import { useState } from 'react';
import { QUIZ_QUESTIONS } from '../data/quiz';

interface QuizModalProps {
  onComplete: (isCorrect: boolean) => void;
  onClose: () => void;
}

export function QuizModal({ onComplete, onClose }: QuizModalProps) {
  const [question] = useState(
    () => QUIZ_QUESTIONS[Math.floor(Math.random() * QUIZ_QUESTIONS.length)]
  );

  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const isCorrect = picked === question.correctIndex;

  const handlePick = (idx: number) => {
    if (answered) return;
    setPicked(idx);
    onComplete(idx === question.correctIndex);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="panel-title-row">
          <span
            className={
              question.category === 'biology' ? 'badge-success' : 'badge-stem'
            }
          >
            MINI QUIZ · {question.category === 'biology' ? 'SINH HỌC' : 'TOÁN OXY'}
          </span>
          <span className="bonus-chip">Đúng thưởng +45 ATP</span>
        </div>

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
                ? 'Chính xác! Bạn nhận được +45 ATP.'
                : 'Chưa chính xác! Hãy ghi nhớ kiến thức này cho đợt sau.'}
            </strong>
            <p>{question.explanation}</p>
          </div>
        )}

        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {answered ? 'Tiếp tục chuẩn bị' : 'Để sau'}
          </button>
        </div>
      </div>
    </div>
  );
}
