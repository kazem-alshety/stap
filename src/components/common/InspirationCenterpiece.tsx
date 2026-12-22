import React, { useState } from 'react';
import { Sparkles, Compass, RefreshCw, Feather, Quote, ChevronRight, Settings, ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext';

// Pre-packaged educational quotes for cycling
const INSPIRATIONAL_QUOTES = [
  {
    title: '«اطلبوا العلم ولو في الصين، فإن طلب العلم فريضة»',
    subtitle: 'كل حرف ومعادلة تدونها اليوم، تبني بها مجداً وحضارة للغد.. انطلق نحو قمم التفوق!',
    author: 'الحكمة وبصيرة العلماء',
  },
  {
    title: '«إن أول العلم الصمت، والثاني الاستماع، والثالث الحفظ، والرابع العمل به»',
    subtitle: 'العلم ليس ما حُفظ، العلم ما نَفَع وأثمر في بناء المستقبل ورفعة الأوطان.',
    author: 'أبو حامد الغزالي',
  },
  {
    title: '«الرياضيات هي لغة الكون التي كتبت بها الطبيعة أسرارها»',
    subtitle: 'من فهم القوانين الكونية ملك مفاتيح الابتكار والإبداع بلا حدود.',
    author: 'محمد بن موسى الخوارزمي',
  },
  {
    title: '«لا ينال العلم براحة الجسد، وصاحب الهمة يحيي أمة»',
    subtitle: 'ساعات السهر والاجتهاد اليوم هي وسام الشرف الذي ستفخر به غداً.',
    author: 'ابن سينا والحكماء',
  },
  {
    title: '«العلم يبني بيوتاً لا عماد لها، والجهل يهدم بيت العز والشرف»',
    subtitle: 'بالقلم والمعرفة تُصان الهامات وتُخلد الإنجازات جيلاً بعد جيل.',
    author: 'ديوان الحكمة العربي',
  },
];

export const InspirationCenterpiece: React.FC = () => {
  const { inspirationConfig, currentUser, setActiveTab } = useApp();
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);

  if (!inspirationConfig.enabled) return null;

  const handleNextQuote = () => {
    setCurrentQuoteIndex((prev) => (prev + 1) % INSPIRATIONAL_QUOTES.length);
  };

  const activeQuote = INSPIRATIONAL_QUOTES[currentQuoteIndex];
  const title = inspirationConfig.title || activeQuote.title;
  const subtitle = inspirationConfig.subtitle || activeQuote.subtitle;
  const author = inspirationConfig.quoteAuthor || activeQuote.author;

  // Glow color mapping
  const getGlowStyles = (color: string) => {
    switch (color) {
      case 'amber':
        return {
          glow: 'from-amber-500/25 via-orange-500/15 to-transparent',
          text: 'text-amber-400',
          border: 'border-amber-500/30',
          badgeBg: 'bg-amber-500/20 text-amber-300',
        };
      case 'cyan':
        return {
          glow: 'from-cyan-500/25 via-blue-500/15 to-transparent',
          text: 'text-cyan-400',
          border: 'border-cyan-500/30',
          badgeBg: 'bg-cyan-500/20 text-cyan-300',
        };
      case 'emerald':
        return {
          glow: 'from-emerald-500/25 via-teal-500/15 to-transparent',
          text: 'text-emerald-400',
          border: 'border-emerald-500/30',
          badgeBg: 'bg-emerald-500/20 text-emerald-300',
        };
      case 'purple':
        return {
          glow: 'from-purple-500/25 via-pink-500/15 to-transparent',
          text: 'text-purple-400',
          border: 'border-purple-500/30',
          badgeBg: 'bg-purple-500/20 text-purple-300',
        };
      case 'indigo':
      default:
        return {
          glow: 'from-indigo-500/25 via-purple-500/15 to-transparent',
          text: 'text-indigo-400',
          border: 'border-indigo-500/30',
          badgeBg: 'bg-indigo-500/20 text-indigo-300',
        };
    }
  };

  const glowStyles = getGlowStyles(inspirationConfig.glowColor || 'amber');

  // Animation class selection
  const getAnimationClass = () => {
    switch (inspirationConfig.animationType) {
      case 'floating':
        return 'animate-gentle-float';
      case 'breathing':
      case 'pulse':
        return 'animate-breathing-glow';
      case 'shimmer':
        return 'animate-gentle-float animate-breathing-glow';
      default:
        return 'animate-gentle-float';
    }
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto py-4 sm:py-6 px-2 flex flex-col items-center justify-center text-center select-none animate-in fade-in zoom-in-95 duration-500">
      {/* Ambient background aura glow */}
      <div
        className={`absolute inset-0 max-w-md mx-auto h-72 sm:h-96 rounded-full bg-gradient-to-b ${glowStyles.glow} blur-[90px] pointer-events-none -z-10`}
      />

      {/* Floating Animated Sparks & Particle Dots */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden max-w-lg mx-auto">
        <span
          className="absolute left-1/4 top-1/3 w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b] animate-particle"
          style={{ animationDelay: '0.2s', animationDuration: '4s' }}
        />
        <span
          className="absolute right-1/4 top-1/2 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#06b6d4] animate-particle"
          style={{ animationDelay: '1.2s', animationDuration: '4.8s' }}
        />
        <span
          className="absolute left-1/3 top-2/3 w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_#818cf8] animate-particle"
          style={{ animationDelay: '2.1s', animationDuration: '3.6s' }}
        />
        <span
          className="absolute right-1/3 top-1/4 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_10px_#fde047] animate-particle"
          style={{ animationDelay: '0.8s', animationDuration: '5.2s' }}
        />
      </div>

      {/* Center Image Container with Radial Vignette Mask & Translucent Floating Glow */}
      <div className="relative group cursor-pointer my-1" onClick={handleNextQuote} title="اضغط لتغيير الحكمة والعبارة التحفيزية">
        {/* Soft Radial Backlight */}
        <div
          className="absolute inset-0 rounded-3xl bg-amber-500/20 blur-2xl transform scale-90 group-hover:scale-105 transition-transform duration-700 pointer-events-none"
        />

        {/* Translucent Animated Image */}
        <div
          className={`relative w-64 sm:w-76 md:w-84 aspect-[9/14] max-h-[380px] sm:max-h-[420px] rounded-3xl overflow-hidden transition-all duration-700 ${getAnimationClass()}`}
          style={{
            opacity: inspirationConfig.opacity || 0.85,
            maskImage: inspirationConfig.vignetteEffect
              ? 'radial-gradient(ellipse 90% 85% at 50% 50%, black 50%, rgba(0,0,0,0.5) 75%, transparent 100%)'
              : undefined,
            WebkitMaskImage: inspirationConfig.vignetteEffect
              ? 'radial-gradient(ellipse 90% 85% at 50% 50%, black 50%, rgba(0,0,0,0.5) 75%, transparent 100%)'
              : undefined,
          }}
        >
          <img
            src={inspirationConfig.imageUrl}
            alt="لوحة الإلهام والمعرفة"
            className="w-full h-full object-cover object-center filter contrast-105 brightness-95 group-hover:scale-105 transition-transform duration-1000"
          />

          {/* Vignette Edge Blending Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/60 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/60 via-transparent to-slate-950/60 pointer-events-none" />
        </div>

        {/* Floating Quick Action Hint Pill */}
        <div className="absolute -bottom-3 inset-x-0 mx-auto w-max px-3 py-1 rounded-full bg-slate-900/90 border border-white/20 text-[11px] font-bold text-slate-200 shadow-xl backdrop-blur-xl flex items-center gap-1.5 group-hover:border-amber-400 group-hover:text-amber-300 transition">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span>انقر لتغيير الحكمة الملهمة 🔄</span>
        </div>
      </div>

      {/* Motivational Writings (كتابات تحفيزية) */}
      <div className="mt-5 max-w-xl space-y-2 px-3">
        {/* Quote Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-slate-300 shadow-sm backdrop-blur-md">
          <Quote className="w-3 h-3 text-amber-400" />
          <span>{author}</span>
        </div>

        {/* Main Title / Quote */}
        <h3 className="text-base sm:text-xl md:text-2xl font-black text-white leading-relaxed tracking-wide drop-shadow-md">
          {title}
        </h3>

        {/* Inspiring Subtitle */}
        <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed max-w-lg mx-auto">
          {subtitle}
        </p>

        {/* Guidance tip to interact with apps */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-[11px] text-indigo-300 bg-indigo-500/10 px-3 py-1 rounded-xl border border-indigo-500/20 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-indigo-400" />
            <span>اختر أي تطبيق أعلاه (التقييم، الإجازة، الامتحانات، الحضور، السلوك) لفتح سجلاته</span>
          </span>

          {/* Programmer shortcut if current user is programmer */}
          {currentUser?.role === 'programmer' && (
            <button
              onClick={() => setActiveTab('role_dashboard')}
              className="text-[11px] text-amber-300 hover:text-white bg-amber-500/20 hover:bg-amber-500/30 px-3 py-1 rounded-xl border border-amber-500/30 flex items-center gap-1.5 transition"
            >
              <Settings className="w-3.5 h-3.5 text-amber-400" />
              <span>إدارة وتخصيص صور اللوحة التحفيزية ⚙️</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
