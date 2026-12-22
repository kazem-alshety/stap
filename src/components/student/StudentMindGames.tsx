import React, { useState, useEffect } from 'react';
import {
  Gamepad2,
  Brain,
  Timer,
  Trophy,
  RotateCcw,
  Sparkles,
  Zap,
  CheckCircle,
  HelpCircle,
  Flame,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface MemoryCard {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export const StudentMindGames: React.FC = () => {
  const [activeGame, setActiveGame] = useState<'memory' | 'math' | 'riddles'>('memory');

  // ================= GAME 1: MEMORY MATCH =================
  const memoryIcons = ['📐', '🔬', '🧪', '📚', '🌍', '🚀', '🎨', '⚡'];
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedCardIds, setFlippedCardIds] = useState<number[]>([]);
  const [memoryMoves, setMemoryMoves] = useState(0);
  const [memoryMatches, setMemoryMatches] = useState(0);

  const initMemoryGame = () => {
    const pairs = [...memoryIcons, ...memoryIcons];
    const shuffled = pairs
      .sort(() => Math.random() - 0.5)
      .map((emoji, idx) => ({
        id: idx,
        emoji,
        isFlipped: false,
        isMatched: false,
      }));
    setCards(shuffled);
    setFlippedCardIds([]);
    setMemoryMoves(0);
    setMemoryMatches(0);
  };

  useEffect(() => {
    initMemoryGame();
  }, []);

  const handleCardClick = (id: number) => {
    if (flippedCardIds.length === 2) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.isFlipped || card.isMatched) return;

    const newCards = cards.map((c) => (c.id === id ? { ...c, isFlipped: true } : c));
    setCards(newCards);

    const newFlipped = [...flippedCardIds, id];
    setFlippedCardIds(newFlipped);

    if (newFlipped.length === 2) {
      setMemoryMoves((prev) => prev + 1);
      const [firstId, secondId] = newFlipped;
      const firstCard = cards.find((c) => c.id === firstId);
      const secondCard = cards.find((c) => c.id === secondId);

      if (firstCard && secondCard && firstCard.emoji === secondCard.emoji) {
        // Matched!
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstId || c.id === secondId
                ? { ...c, isMatched: true }
                : c
            )
          );
          setFlippedCardIds([]);
          setMemoryMatches((prev) => {
            const next = prev + 1;
            if (next === memoryIcons.length) {
              confetti({ particleCount: 100, spread: 80 });
            }
            return next;
          });
        }, 400);
      } else {
        // Not matched, flip back
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstId || c.id === secondId
                ? { ...c, isFlipped: false }
                : c
            )
          );
          setFlippedCardIds([]);
        }, 900);
      }
    }
  };

  // ================= GAME 2: SPEED MENTAL MATH =================
  const [mathNum1, setMathNum1] = useState(7);
  const [mathNum2, setMathNum2] = useState(8);
  const [mathOp, setMathOp] = useState<'+' | '-' | '×'>('×');
  const [mathAnswerInput, setMathAnswerInput] = useState('');
  const [mathScore, setMathScore] = useState(0);
  const [mathStreak, setMathStreak] = useState(0);
  const [mathTimeLeft, setMathTimeLeft] = useState(20);
  const [isMathActive, setIsMathActive] = useState(false);

  const generateMathQuestion = () => {
    const ops: ('+' | '-' | '×')[] = ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let n1 = Math.floor(Math.random() * 12) + 2;
    let n2 = Math.floor(Math.random() * 12) + 2;
    if (op === '-' && n1 < n2) {
      const temp = n1;
      n1 = n2;
      n2 = temp;
    }
    setMathNum1(n1);
    setMathNum2(n2);
    setMathOp(op);
    setMathAnswerInput('');
  };

  const startMathGame = () => {
    setMathScore(0);
    setMathStreak(0);
    setMathTimeLeft(20);
    setIsMathActive(true);
    generateMathQuestion();
  };

  useEffect(() => {
    let timer: any;
    if (isMathActive && mathTimeLeft > 0) {
      timer = setInterval(() => {
        setMathTimeLeft((t) => t - 1);
      }, 1000);
    } else if (mathTimeLeft === 0 && isMathActive) {
      setIsMathActive(false);
      confetti({ particleCount: 70, spread: 70 });
    }
    return () => clearInterval(timer);
  }, [isMathActive, mathTimeLeft]);

  const handleMathSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMathActive) return;

    let correct = 0;
    if (mathOp === '+') correct = mathNum1 + mathNum2;
    if (mathOp === '-') correct = mathNum1 - mathNum2;
    if (mathOp === '×') correct = mathNum1 * mathNum2;

    if (parseInt(mathAnswerInput.trim(), 10) === correct) {
      setMathScore((s) => s + 10 + mathStreak * 2);
      setMathStreak((st) => st + 1);
      generateMathQuestion();
    } else {
      setMathStreak(0);
      setMathAnswerInput('');
    }
  };

  // ================= GAME 3: BRAIN TEASERS & RIDDLES =================
  const riddles = [
    {
      id: 1,
      question: 'شيء يملك أسناناً كثيرة ولكنه لا يعض أبداً، فما هو؟',
      hint: 'تستخدمه لتصفيف شعرك كل صباح.',
      answer: 'المشط',
    },
    {
      id: 2,
      question: 'ما هو الشيء الذي كلما أخذت منه كبُر، وإذا أضفت إليه صغُر؟',
      hint: 'يوجد في الأرض عند الحفر.',
      answer: 'الحفرة',
    },
    {
      id: 3,
      question: 'ما هو العدد الذي إذا ضربته في نفسه وأضفت إليه خمسة أصبح الناتج 30؟',
      hint: 'خمن عدداً مربعه 25.',
      answer: 'العدد 5 (لأن 5 × 5 = 25 + 5 = 30)',
    },
  ];
  const [currentRiddleIdx, setCurrentRiddleIdx] = useState(0);
  const [revealedRiddles, setRevealedRiddles] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-4 pb-20">
      {/* Header Banner */}
      <div className="rounded-3xl border border-white/20 bg-gradient-to-r from-slate-900/90 via-amber-950/80 to-slate-900/90 p-5 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Gamepad2 className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white">
                ألعاب تنعش العقل والذاكرة للطلبة 🧠✨
              </h2>
              <p className="text-xs text-amber-200 mt-0.5">
                تنشيط الذاكرة، سرعة البديهة الحسابية، وألغاز الذكاء
              </p>
            </div>
          </div>

          {/* Game Switcher Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/10 border border-white/10 text-xs">
            <button
              onClick={() => setActiveGame('memory')}
              className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
                activeGame === 'memory'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Brain className="w-3.5 h-3.5" />
              <span>الذاكرة البصرية</span>
            </button>

            <button
              onClick={() => setActiveGame('math')}
              className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
                activeGame === 'math'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>الحساب السريع</span>
            </button>

            <button
              onClick={() => setActiveGame('riddles')}
              className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
                activeGame === 'riddles'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>ألغاز الذكاء</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= GAME 1: MEMORY MATCH ================= */}
      {activeGame === 'memory' && (
        <div className="rounded-3xl border border-white/20 bg-slate-900/80 p-5 text-white shadow-xl backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-300 font-bold">
                الحركات: <span className="text-amber-400 font-mono text-sm">{memoryMoves}</span>
              </span>
              <span className="text-xs text-slate-300 font-bold">
                المطابقات: <span className="text-emerald-400 font-mono text-sm">{memoryMatches} / {memoryIcons.length}</span>
              </span>
            </div>

            <button
              onClick={initMemoryGame}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 font-bold text-xs flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة البدء</span>
            </button>
          </div>

          {memoryMatches === memoryIcons.length && (
            <div className="mb-4 p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-center text-emerald-300">
              <Trophy className="w-8 h-8 mx-auto mb-1 text-emerald-400 animate-bounce" />
              <h4 className="font-black text-sm text-white">مبروك! أتممت اللعبة بـ {memoryMoves} حركة 🏆</h4>
            </div>
          )}

          {/* Cards Grid */}
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 max-w-2xl mx-auto">
            {cards.map((card) => (
              <div
                key={card.id}
                onClick={() => handleCardClick(card.id)}
                className={`aspect-square rounded-2xl flex items-center justify-center text-2xl sm:text-3xl cursor-pointer select-none transition-all duration-300 border ${
                  card.isMatched
                    ? 'border-emerald-500/50 bg-emerald-500/20 shadow-[0_0_15px_rgba(52,211,153,0.3)] scale-95'
                    : card.isFlipped
                    ? 'border-amber-400 bg-amber-500/30 shadow-[0_0_15px_rgba(251,191,36,0.4)]'
                    : 'border-white/15 bg-white/10 hover:bg-white/15 hover:border-indigo-400/50'
                }`}
              >
                {card.isFlipped || card.isMatched ? card.emoji : '❓'}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= GAME 2: SPEED MENTAL MATH ================= */}
      {activeGame === 'math' && (
        <div className="rounded-3xl border border-white/20 bg-slate-900/80 p-6 text-white shadow-xl backdrop-blur-xl text-center max-w-xl mx-auto">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
            <span className="flex items-center gap-1 text-xs font-bold text-amber-300">
              <Flame className="w-4 h-4 text-orange-400" />
              الحماس: {mathStreak}x
            </span>

            <span className="flex items-center gap-1.5 text-xs font-bold text-cyan-300 font-mono">
              <Timer className="w-4 h-4 text-cyan-400" />
              الوقت: {mathTimeLeft} ثانية
            </span>

            <span className="flex items-center gap-1 text-xs font-bold text-emerald-300">
              <Trophy className="w-4 h-4 text-emerald-400" />
              النقاط: {mathScore}
            </span>
          </div>

          {!isMathActive ? (
            <div className="py-6 space-y-4">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                أجب على أكبر عدد من العمليات الرياضية السريعة قبل انتهاء العداد التنازلي (20 ثانية)!
              </div>
              {mathScore > 0 && (
                <div className="text-emerald-400 font-bold text-sm">
                  مجموع نقاطك في الجولة السابقة: {mathScore} نقطة!
                </div>
              )}
              <button
                onClick={startMathGame}
                className="py-3 px-8 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/30 transition transform hover:scale-105"
              >
                بدء التحدي الآن ⚡
              </button>
            </div>
          ) : (
            <form onSubmit={handleMathSubmit} className="space-y-5 py-4">
              {/* Question Equation */}
              <div className="flex items-center justify-center gap-4 text-4xl sm:text-5xl font-black text-white font-mono" dir="ltr">
                <span>{mathNum1}</span>
                <span className="text-amber-400">{mathOp}</span>
                <span>{mathNum2}</span>
                <span>=</span>
                <span className="text-cyan-400">?</span>
              </div>

              {/* Input */}
              <div className="max-w-xs mx-auto">
                <input
                  type="number"
                  value={mathAnswerInput}
                  onChange={(e) => setMathAnswerInput(e.target.value)}
                  placeholder="اكتب الإجابة..."
                  autoFocus
                  className="w-full text-center py-3 rounded-2xl bg-white/10 border border-white/20 text-white font-bold text-xl focus:outline-none focus:ring-2 focus:ring-amber-400 font-mono"
                />
              </div>

              <button
                type="submit"
                className="py-3 px-8 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-sm shadow-lg shadow-cyan-500/30 transition"
              >
                تأكيد الإجابة
              </button>
            </form>
          )}
        </div>
      )}

      {/* ================= GAME 3: BRAIN TEASERS & RIDDLES ================= */}
      {activeGame === 'riddles' && (
        <div className="space-y-3 max-w-2xl mx-auto">
          {riddles.map((r, idx) => {
            const isRevealed = revealedRiddles[r.id];
            return (
              <div
                key={r.id}
                className="rounded-3xl border border-white/15 bg-slate-900/80 p-5 text-white shadow-xl backdrop-blur-xl space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-xl bg-indigo-500/20 text-indigo-300 text-xs font-bold">
                    لغز رقم {idx + 1}
                  </span>
                  <span className="text-xs text-amber-300 font-medium">💡 {r.hint}</span>
                </div>

                <h4 className="font-extrabold text-base text-white">{r.question}</h4>

                {isRevealed ? (
                  <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs leading-relaxed animate-in fade-in">
                    <span className="font-bold block mb-1">الإجابة الصحيحة:</span>
                    {r.answer}
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setRevealedRiddles((prev) => ({ ...prev, [r.id]: true }));
                      confetti({ particleCount: 40, spread: 60 });
                    }}
                    className="py-2 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <span>كشف الحل والتحقق 🔍</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
