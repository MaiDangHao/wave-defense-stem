import { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { pickQuizQuestion, type QuizQuestion } from '../data/quiz';
import { SPRITE_PATHS } from '../scene/spriteTextures';

interface QuizModalProps {
  mode?: 'normal' | 'boss';
  onComplete: (isCorrect: boolean, rewardAtp: number) => void;
  onClose: () => void;
}

type QuizFilter = 'all' | 'biology' | 'math';

export function QuizModal({
  mode = 'normal',
  onComplete,
  onClose,
}: QuizModalProps) {
  const isBoss = mode === 'boss';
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
    const ok = idx === question.correctIndex;
    if (isBoss) {
      // Play immediate feedback sound; resolve Boss death/buff when user clicks Continue
      soundEngine.playQuizResult(ok);
    } else {
      onComplete(ok, question.rewardAtp);
    }
  };

  const handleContinue = () => {
    if (isBoss) {
      onComplete(answered ? isCorrect : false, 0);
    }
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div
        className="modal-card"
        style={
          isBoss
            ? {
                borderColor: 'rgba(244, 63, 94, 0.75)',
                boxShadow: '0 0 36px rgba(225, 29, 72, 0.35)',
              }
            : undefined
        }
      >
        {isBoss && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 12px',
              marginBottom: 12,
              borderRadius: 10,
              background: 'rgba(159, 18, 57, 0.28)',
              border: '1px solid rgba(251, 113, 133, 0.5)',
            }}
          >
            <img
              src={SPRITE_PATHS.boss}
              alt="Siêu Mầm Bệnh Boss"
              style={{ width: 52, height: 52, objectFit: 'contain' }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, color: '#fda4af', fontSize: 13.5 }}>
                ⚠ SIÊU MẦM BỆNH (BOSS) ĐÃ XUẤT HIỆN!
              </div>
              <div style={{ fontSize: 12, color: '#e2e8f0', marginTop: 2 }}>
                <strong style={{ color: '#4ade80' }}>Trả lời ĐÚNG:</strong> Tiêu diệt Boss ngay lập
                tức! · <strong style={{ color: '#fb7185' }}>SAI / Bỏ qua:</strong> Boss đột biến
                +35% HP, hồi đầy máu &amp; +20% tốc độ!
              </div>
            </div>
          </div>
        )}

        <div className="panel-title-row">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span
              className={
                isBoss
                  ? 'badge-danger'
                  : question.category === 'biology'
                    ? 'badge-success'
                    : 'badge-stem'
              }
            >
              {question.category === 'biology' ? '🧬 SINH HỌC' : '📐 TOÁN OXY'} · {question.topic}
            </span>
            <span className="coord-chip">Độ khó: {question.difficulty}</span>
          </div>
          <span className="bonus-chip">
            {isBoss ? '⚡ Đúng = Hạ gục Boss!' : `+${question.rewardAtp} ATP`}
          </span>
        </div>

        {!answered && !isBoss && (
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
              {isBoss
                ? isCorrect
                  ? '⚡ CHÍNH XÁC! Siêu Mầm Bệnh Boss bị tri thức tiêu diệt ngay lập tức!'
                  : '🔥 CHƯA CHÍNH XÁC! Boss đã đột biến (+35% HP, hồi đầy máu & tăng +20% tốc độ)!'
                : isCorrect
                  ? `Chính xác! Bạn nhận được +${question.rewardAtp} ATP (cứ 4 câu đúng tặng thêm +1★ Công nghệ!).`
                  : 'Chưa chính xác! Hãy đọc giải thích bên dưới để ghi nhớ cho đợt sau.'}
            </strong>
            <p>{question.explanation}</p>
          </div>
        )}

        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className={isBoss && answered && !isCorrect ? 'btn btn-logout' : 'btn btn-primary'}
            onClick={handleContinue}
          >
            {isBoss
              ? answered
                ? isCorrect
                  ? '⚡ Tiêu diệt Boss & Tiếp tục'
                  : '🔥 Đối đầu Boss Đột Biến'
                : 'Bỏ qua (Boss sẽ đột biến!)'
              : answered
                ? 'Tiếp tục trận đấu'
                : 'Để sau'}
          </button>
        </div>
      </div>
    </div>
  );
}
