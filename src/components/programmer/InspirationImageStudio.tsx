import React, { useState, useRef } from 'react';
import {
  Upload,
  Image as ImageIcon,
  Sparkles,
  Sliders,
  Type,
  CheckCircle2,
  Trash2,
  Eye,
  RefreshCw,
  Layers,
  Palette,
  Quote,
  Feather,
  Wand2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { InspirationCenterpieceConfig } from '../../types';

// Preset Inspirational Quotes Library
const PRESET_QUOTES = [
  {
    title: '«اطلبوا العلم ولو في الصين، فإن طلب العلم فريضة»',
    subtitle: 'كل حرف ومعادلة تدونها اليوم تصنع بها مجداً للغد.. انطلق نحو قمم التفوق والمعرفة!',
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
];

export const InspirationImageStudio: React.FC = () => {
  const {
    inspirationConfig,
    updateInspirationConfig,
    addCustomInspirationImage,
    deleteCustomInspirationImage,
  } = useApp();

  // Local form state cloned from global config
  const [enabled, setEnabled] = useState(inspirationConfig.enabled);
  const [selectedImageUrl, setSelectedImageUrl] = useState(inspirationConfig.imageUrl);
  const [title, setTitle] = useState(inspirationConfig.title);
  const [subtitle, setSubtitle] = useState(inspirationConfig.subtitle);
  const [quoteAuthor, setQuoteAuthor] = useState(inspirationConfig.quoteAuthor);
  const [opacity, setOpacity] = useState(inspirationConfig.opacity || 0.85);
  const [animationType, setAnimationType] = useState(inspirationConfig.animationType || 'floating');
  const [glowColor, setGlowColor] = useState(inspirationConfig.glowColor || 'amber');
  const [vignetteEffect, setVignetteEffect] = useState(inspirationConfig.vignetteEffect ?? true);
  const [customName, setCustomName] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [isSavedAlert, setIsSavedAlert] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle local file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        const name = customName.trim() || file.name.replace(/\.[^/.]+$/, '');
        addCustomInspirationImage({
          url: dataUrl,
          name,
        });
        setSelectedImageUrl(dataUrl);
        setCustomName('');
        confetti({ particleCount: 40, spread: 60 });
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle URL addition
  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    const name = customName.trim() || 'صورة مخصصة برابط';
    addCustomInspirationImage({
      url: urlInput.trim(),
      name,
    });
    setSelectedImageUrl(urlInput.trim());
    setUrlInput('');
    setCustomName('');
    confetti({ particleCount: 30, spread: 50 });
  };

  // Save all settings to Database
  const handleSaveAll = () => {
    updateInspirationConfig({
      enabled,
      imageUrl: selectedImageUrl,
      title,
      subtitle,
      quoteAuthor,
      opacity,
      animationType,
      glowColor,
      vignetteEffect,
    });

    confetti({ particleCount: 80, spread: 80 });
    setIsSavedAlert(true);
    setTimeout(() => setIsSavedAlert(false), 3000);
  };

  // Apply quote preset
  const handleApplyPresetQuote = (pq: typeof PRESET_QUOTES[0]) => {
    setTitle(pq.title);
    setSubtitle(pq.subtitle);
    setQuoteAuthor(pq.author);
  };

  // Animation CSS preview helper
  const getPreviewAnimationClass = () => {
    switch (animationType) {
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
    <div className="space-y-5 text-white animate-in fade-in duration-200">
      {/* Studio Header */}
      <div className="rounded-3xl border border-amber-500/30 bg-slate-900/90 p-5 shadow-2xl backdrop-blur-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-slate-950 font-black shadow-lg">
            <Wand2 className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-black text-white">
                استوديو رفع وتخصيص الصور المتحركة الشفافة (Centerpiece Studio)
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold">
                حصري للمبرمج
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              رفع أي صورة وتحويلها تلقائياً إلى لوحة شفافة متناغمة ومتحركة تتوسط الصفحة الرئيسية عندما تكون البطاقات مطوية.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={handleSaveAll}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 transition active:scale-95"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>حفظ وتطبيق التغييرات ⚡</span>
          </button>
        </div>
      </div>

      {isSavedAlert && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in zoom-in-95 duration-150">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>تم حفظ وتطبيق التعديلات بنجاح! ستظهر الصورة الشفافة المتحركة فوراً في منتصف الصفحة الرئيسية.</span>
        </div>
      )}

      {/* Grid: Live Preview & Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* ================= LEFT / CENTER: LIVE PREVIEW (5 Cols) ================= */}
        <div className="lg:col-span-5 rounded-3xl border border-white/20 bg-slate-950/80 p-5 shadow-2xl backdrop-blur-2xl flex flex-col items-center justify-between min-h-[500px]">
          <div className="w-full flex items-center justify-between pb-3 border-b border-white/10 text-xs">
            <span className="font-extrabold text-slate-200 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-cyan-400" />
              <span>المعاينة الحية الفورية (Live Preview)</span>
            </span>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-[11px] text-slate-300 font-medium">تفعيل اللوحة:</span>
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 bg-white/10 border-white/20 focus:ring-amber-400"
              />
            </label>
          </div>

          {/* Live Simulated Centerpiece */}
          <div className="relative w-full py-6 flex flex-col items-center justify-center text-center">
            {/* Ambient Aura */}
            <div
              className={`absolute inset-0 max-w-xs mx-auto h-60 rounded-full blur-[60px] pointer-events-none -z-10 ${
                glowColor === 'amber'
                  ? 'bg-amber-500/30'
                  : glowColor === 'cyan'
                  ? 'bg-cyan-500/30'
                  : glowColor === 'emerald'
                  ? 'bg-emerald-500/30'
                  : glowColor === 'purple'
                  ? 'bg-purple-500/30'
                  : 'bg-indigo-500/30'
              }`}
            />

            {/* Translucent Animated Image Container */}
            <div
              className={`relative w-48 sm:w-56 aspect-[9/14] rounded-3xl overflow-hidden transition-all duration-500 shadow-2xl ${getPreviewAnimationClass()}`}
              style={{
                opacity: opacity,
                maskImage: vignetteEffect
                  ? 'radial-gradient(ellipse 90% 85% at 50% 50%, black 50%, rgba(0,0,0,0.5) 75%, transparent 100%)'
                  : undefined,
                WebkitMaskImage: vignetteEffect
                  ? 'radial-gradient(ellipse 90% 85% at 50% 50%, black 50%, rgba(0,0,0,0.5) 75%, transparent 100%)'
                  : undefined,
              }}
            >
              <img
                src={selectedImageUrl}
                alt="معاينة الصورة"
                className="w-full h-full object-cover object-center filter contrast-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/40 pointer-events-none" />
            </div>

            {/* Preview Texts */}
            <div className="mt-4 space-y-1.5 max-w-sm px-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold text-amber-300">
                {quoteAuthor || 'الحكمة وبصيرة العلماء'}
              </span>
              <h4 className="text-sm font-black text-white leading-snug line-clamp-2">
                {title || 'عنوان الحكمة والتحفيز'}
              </h4>
              <p className="text-[11px] text-slate-300 line-clamp-2">
                {subtitle || 'العبارة التحفيزية الشارحة للطالب وولي الأمر'}
              </p>
            </div>
          </div>

          <div className="w-full pt-3 border-t border-white/10 text-center">
            <span className="text-[11px] text-slate-400">
              هكذا ستظهر اللوحة بالضبط في الصفحة الرئيسية للمستخدمين
            </span>
          </div>
        </div>

        {/* ================= RIGHT: CONTROLS & UPLOAD TABS (7 Cols) ================= */}
        <div className="lg:col-span-7 space-y-4">
          {/* Section 1: Image Selection & Upload Area */}
          <div className="rounded-3xl border border-white/20 bg-slate-900/80 p-4 sm:p-5 shadow-xl backdrop-blur-xl space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
              <span className="font-extrabold text-sm text-white flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-amber-400" />
                <span>اختيار أو رفع صورة جديدة</span>
              </span>
              <span className="text-[11px] text-slate-400">تتحول تلقائياً إلى شفافة ومتحركة</span>
            </div>

            {/* Presets Gallery (3 Uploaded Images + Custom) */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">
                النماذج الأساسية المحولة مسبقاً (اختر لتطبيقها فوراً):
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {(inspirationConfig.customUploadedImages || []).map((img) => {
                  const isSelected = selectedImageUrl === img.url;
                  return (
                    <div
                      key={img.id}
                      onClick={() => setSelectedImageUrl(img.url)}
                      className={`relative group rounded-2xl overflow-hidden border-2 cursor-pointer transition p-1 ${
                        isSelected
                          ? 'border-amber-400 ring-2 ring-amber-400/50 bg-amber-500/10'
                          : 'border-white/10 bg-white/5 hover:border-white/30'
                      }`}
                    >
                      <div className="aspect-[9/13] rounded-xl overflow-hidden bg-slate-950">
                        <img
                          src={img.url}
                          alt={img.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition"
                        />
                      </div>
                      <span className="block text-[10px] font-bold text-white mt-1 truncate text-center">
                        {img.name}
                      </span>

                      {/* Delete button if custom */}
                      {img.id.startsWith('custom-') && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteCustomInspirationImage(img.id);
                          }}
                          className="absolute top-2 left-2 p-1 rounded-lg bg-rose-500/80 hover:bg-rose-600 text-white shadow-md transition"
                          title="حذف هذه الصورة"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Upload from Local Device */}
            <div className="pt-2 border-t border-white/10">
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                رفع صورة جديدة من جهاز الكمبيوتر أو الهاتف:
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="اسم الصورة أو الوصف (اختياري)..."
                  className="flex-1 p-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-slate-400"
                />
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition active:scale-95 flex-shrink-0"
                >
                  <Upload className="w-4 h-4" />
                  <span>تصفح ورفع صورة 📁</span>
                </button>
              </div>
            </div>

            {/* Or Paste Direct Image URL */}
            <form onSubmit={handleAddUrl} className="pt-2 flex gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="أو الصق رابط صورة مباشر (URL)..."
                className="flex-1 p-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-slate-400"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1 flex-shrink-0"
              >
                <span>إضافة رابط 🔗</span>
              </button>
            </form>
          </div>

          {/* Section 2: Transparency & Blend Effects */}
          <div className="rounded-3xl border border-white/20 bg-slate-900/80 p-4 sm:p-5 shadow-xl backdrop-blur-xl space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="font-extrabold text-sm text-white flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <span>تعديل الشفافية والحركة والتناسق مع الخلفية</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              {/* Opacity Slider */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-300">نسبة الشفافية:</span>
                  <span className="font-mono text-cyan-300 font-extrabold">{Math.round(opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1.0"
                  step="0.05"
                  value={opacity}
                  onChange={(e) => setOpacity(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <span className="text-[10px] text-slate-400 block">
                  تسمح بظهور التوهج اللطيف عبر الصورة لتندمج في الخلفية.
                </span>
              </div>

              {/* Vignette Blur Mask Toggle */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-300">قناع تلاشي الحواف (Vignette):</span>
                  <span className={`font-bold ${vignetteEffect ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {vignetteEffect ? 'مفعّل ✓' : 'معطل'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setVignetteEffect(!vignetteEffect)}
                  className={`w-full py-1.5 rounded-xl font-bold transition border ${
                    vignetteEffect
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  {vignetteEffect ? 'الحواف متلاشية بانسيابية دائرية' : 'إظهار الحواف العادية'}
                </button>
                <span className="text-[10px] text-slate-400 block">
                  يجعل حواف الصورة تذوب بسلاسة في ظلام التطبيق.
                </span>
              </div>

              {/* Animation Style */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <span className="font-bold text-slate-300 block">نوع الحركة والتأثير:</span>
                <select
                  value={animationType}
                  onChange={(e) => setAnimationType(e.target.value as any)}
                  className="w-full p-2 rounded-xl bg-slate-800 border border-white/20 text-white font-bold"
                >
                  <option value="floating">🌊 طفو انسيابي هادئ (Floating)</option>
                  <option value="breathing">💓 نبض تنفسي وتوهج الهالة (Breathing Glow)</option>
                  <option value="shimmer">✨ طفو + وميض الجسيمات (Shimmer Motion)</option>
                </select>
              </div>

              {/* Glow Aura Color */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <span className="font-bold text-slate-300 block">لون التوهج والهالة الخلفية:</span>
                <select
                  value={glowColor}
                  onChange={(e) => setGlowColor(e.target.value as any)}
                  className="w-full p-2 rounded-xl bg-slate-800 border border-white/20 text-white font-bold"
                >
                  <option value="amber">✨ كهرماني ذهبي دافئ (Amber Gold)</option>
                  <option value="cyan">🌌 سيان فضائي مشع (Cyan Glow)</option>
                  <option value="indigo">🔮 نيلي ملكي ساحر (Indigo)</option>
                  <option value="emerald">🌿 زمردي إلهامي (Emerald)</option>
                  <option value="purple">💜 بنفسجي كوني (Cosmic Purple)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Motivational Writings (كتابات تحفيزية) */}
          <div className="rounded-3xl border border-white/20 bg-slate-900/80 p-4 sm:p-5 shadow-xl backdrop-blur-xl space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="font-extrabold text-sm text-white flex items-center gap-1.5">
                <Type className="w-4 h-4 text-purple-400" />
                <span>الكتابات والعبارات التحفيزية المرافقة للصورة</span>
              </span>
              <span className="text-[11px] text-slate-400">تظهر أسفل الصورة في منتصف الشاشة</span>
            </div>

            {/* Quick Presets Picker */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
              <span className="text-[11px] text-slate-400 font-bold flex-shrink-0">نماذج سريعة:</span>
              {PRESET_QUOTES.map((pq, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPresetQuote(pq)}
                  className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-slate-300 hover:text-white flex-shrink-0 transition"
                >
                  {pq.author}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1 font-bold">عنوان أو حكمة رئيسية:</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: «اطلبوا العلم ولو في الصين، فإن طلب العلم فريضة»"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-bold">العبارة التحفيزية الشارحة:</label>
                <textarea
                  rows={2}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="مثال: كل حرف ومعادلة تدونها اليوم تصنع بها مجداً للغد.. انطلق نحو قمم التفوق!"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-bold">مصدر الحكمة / القائل:</label>
                <input
                  type="text"
                  value={quoteAuthor}
                  onChange={(e) => setQuoteAuthor(e.target.value)}
                  placeholder="مثال: الحكمة وبصيرة العلماء أو اسم العالم"
                  className="w-full p-2.5 rounded-xl bg-white/10 border border-white/20 text-white"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleSaveAll}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-black text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>تثبيت اللوحة التحفيزية الآن ⚡</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
