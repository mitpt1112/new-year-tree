import React, { useState, useEffect, useRef } from 'react';
import { Video, Sparkles, Upload, X, Volume2, QrCode, Trash2, CheckCircle2 } from 'lucide-react';

const ORNAMENT_SLOTS = [
  { top: 24, left: 50 },
  { top: 32, left: 42 }, { top: 33, left: 58 },
  { top: 41, left: 37 }, { top: 40, left: 50 }, { top: 42, left: 63 },
  { top: 50, left: 31 }, { top: 49, left: 44 }, { top: 51, left: 56 }, { top: 50, left: 69 },
  { top: 59, left: 26 }, { top: 58, left: 38 }, { top: 60, left: 50 }, { top: 59, left: 62 }, { top: 60, left: 74 },
  { top: 69, left: 22 }, { top: 68, left: 34 }, { top: 70, left: 45 }, { top: 69, left: 56 }, { top: 68, left: 67 }, { top: 70, left: 78 },
  { top: 78, left: 31 }, { top: 79, left: 50 }, { top: 78, left: 69 },
];

const GLASS_TINTS = [
  'rgba(251, 191, 36, 0.14)',
  'rgba(244, 63, 94, 0.12)',
  'rgba(186, 230, 253, 0.12)',
  'rgba(16, 185, 129, 0.12)',
];

const FAIRY_LIGHTS = [
  { top: 21, left: 48, color: '#fde68a', delay: 0 },
  { top: 27, left: 55, color: '#fef08a', delay: 0.6 },
  { top: 30, left: 40, color: '#fde68a', delay: 1.2 },
  { top: 36, left: 50, color: '#fffbeb', delay: 0.3 },
  { top: 38, left: 60, color: '#fde68a', delay: 1.7 },
  { top: 44, left: 34, color: '#fef08a', delay: 0.9 },
  { top: 46, left: 47, color: '#fde68a', delay: 2.1 },
  { top: 47, left: 64, color: '#fffbeb', delay: 0.4 },
  { top: 53, left: 29, color: '#fde68a', delay: 1.5 },
  { top: 55, left: 42, color: '#fef08a', delay: 0.8 },
  { top: 56, left: 55, color: '#fde68a', delay: 1.9 },
  { top: 55, left: 70, color: '#fffbeb', delay: 0.2 },
  { top: 64, left: 24, color: '#fde68a', delay: 1.1 },
  { top: 65, left: 37, color: '#fef08a', delay: 2.3 },
  { top: 64, left: 50, color: '#fde68a', delay: 0.5 },
  { top: 66, left: 63, color: '#fffbeb', delay: 1.4 },
  { top: 65, left: 75, color: '#fde68a', delay: 0.7 },
  { top: 74, left: 20, color: '#fef08a', delay: 1.8 },
  { top: 75, left: 34, color: '#fde68a', delay: 0.1 },
  { top: 74, left: 46, color: '#fffbeb', delay: 1.3 },
  { top: 76, left: 59, color: '#fde68a', delay: 2.0 },
  { top: 75, left: 72, color: '#fef08a', delay: 0.6 },
];

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
      gain.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.65);
    });
  } catch (e) {}
}

function SnowCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 45 : 110;

    const flakes = Array.from({ length: count }, () => {
      const depth = Math.random();
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.8 + depth * 2.1,
        speedY: 0.35 + depth * 1.05,
        wind: 0.1 + depth * 0.25,
        angle: Math.random() * Math.PI * 2,
        swing: 0.008 + Math.random() * 0.012,
        swingAmp: 0.2 + depth * 0.55,
        opacity: (0.2 + depth * 0.55).toFixed(2),
      };
    });

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.angle += f.swing;
        f.y += f.speedY;
        f.x += Math.sin(f.angle) * f.swingAmp + f.wind;

        if (f.y > canvas.height + 5) {
          f.y = -5;
          f.x = Math.random() * canvas.width;
        }
        if (f.x > canvas.width + 5) f.x = -5;
        if (f.x < -5) f.x = canvas.width + 5;

        ctx.fillStyle = `rgba(238, 246, 255, ${f.opacity})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-20" />;
}

function GlassBaubleCap() {
  return (
    <svg viewBox="0 0 36 22" className="w-5 h-3 md:w-7 md:h-4 -mb-1 z-10">
      <defs>
        <linearGradient id="goldCap" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#78350f" />
          <stop offset="28%" stopColor="#fde68a" />
          <stop offset="55%" stopColor="#b45309" />
          <stop offset="82%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="5.5" r="4" fill="none" stroke="url(#goldCap)" strokeWidth="1.8" />
      <path d="M9,11 Q18,8 27,11 L29,20 Q18,22 7,20 Z" fill="url(#goldCap)" />
      <line x1="13" y1="10.5" x2="12" y2="20" stroke="#451a03" strokeWidth="0.7" opacity="0.45" />
      <line x1="18" y1="10" x2="18" y2="20.5" stroke="#451a03" strokeWidth="0.7" opacity="0.45" />
      <line x1="23" y1="10.5" x2="24" y2="20" stroke="#451a03" strokeWidth="0.7" opacity="0.45" />
    </svg>
  );
}

export default function App() {
  const isTreeMode = new URLSearchParams(window.location.search).get('mode') === 'tree';
  return isTreeMode ? <TreeScreen /> : <GuestUploadScreen />;
}

function GuestUploadScreen() {
  const [name, setName] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    setError('');
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.size > 24 * 1024 * 1024) {
      setError('Видео слишком тяжёлое (больше 24 МБ). Запиши ролик покороче — 5–12 секунд.');
      return;
    }

    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return setError('Напиши, как тебя зовут!');
    if (!file) return setError('Сначала запиши короткое видео!');

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('author_name', name.trim());
      formData.append('video', file);

      const res = await fetch('/api/ornaments', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Ошибка сервера');
      }

      setDone(true);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Не удалось загрузить видео. Проверь интернет и попробуй ещё раз.');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-[100dvh] bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center mb-5 animate-bounce">
          <CheckCircle2 className="w-10 h-10 text-emerald-400" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Шар уже на ёлке! 🎄</h1>
        <p className="text-slate-300 mb-8 max-w-xs">
          Смотри на экран — твоё поздравление только что появилось на ветке.
        </p>
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <button
            onClick={() => {
              setDone(false);
              setFile(null);
              setPreviewUrl('');
            }}
            className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-medium transition"
          >
            Повесить ещё один шар
          </button>
          <a
            href="/?mode=tree"
            className="px-6 py-3 rounded-xl bg-amber-400/15 border border-amber-400/30 hover:bg-amber-400/25 text-amber-300 text-sm font-medium transition"
          >
            Посмотреть ёлку
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-slate-950 via-emerald-950/40 to-slate-950 text-white flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center gap-2 text-amber-400 text-sm font-medium mb-2">
          <Sparkles className="w-4 h-4" />
          <span>Семейная ёлка 2027</span>
        </div>
        <h1 className="text-2xl font-bold mb-1">Повесь свой видео-шар</h1>
        <p className="text-slate-400 text-sm mb-6">
          Запиши короткий тост или привет на 5–12 секунд — он сразу появится на ёлке!
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2">
              Как тебя подписать?
            </label>
            <input
              type="text"
              maxLength={24}
              placeholder="Например: Дядя Ваня"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl bg-slate-800/90 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2">
              Видео-поздравление
            </label>

            {!previewUrl ? (
              <label className="flex flex-col items-center justify-center w-full h-48 rounded-2xl border-2 border-dashed border-amber-400/40 bg-amber-400/5 hover:bg-amber-400/10 cursor-pointer transition">
                <div className="w-14 h-14 rounded-full bg-amber-400/20 flex items-center justify-center mb-3">
                  <Video className="w-7 h-7 text-amber-400" />
                </div>
                <span className="font-semibold text-amber-300">Записать с камеры</span>
                <span className="text-xs text-slate-400 mt-1">или выбрать готовое видео (до 12 сек)</span>
                <input
                  type="file"
                  accept="video/*"
                  capture="user"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="relative flex flex-col items-center">
                <div className="w-44 h-44 rounded-full overflow-hidden border-4 border-amber-400 shadow-lg shadow-amber-400/20">
                  <video
                    src={previewUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    style={{ clipPath: 'circle(50% at 50% 50%)' }}
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setPreviewUrl('');
                  }}
                  className="mt-3 text-xs text-slate-400 hover:text-white underline"
                >
                  Переснять видео
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 text-slate-950 font-bold text-base shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition"
          >
            {loading ? (
              <span>Вешаем шар на ёлку...</span>
            ) : (
              <>
                <Upload className="w-5 h-5" />
                <span>Повесить на ёлку!</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

function TreeScreen() {
  const [ornaments, setOrnaments] = useState([]);
  const [toast, setToast] = useState(null);
  const [activeOrnament, setActiveOrnament] = useState(null);
  const [showQr, setShowQr] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 768);
  const knownIdsRef = useRef(new Set());
  const isFirstLoadRef = useRef(true);
  const toastTimerRef = useRef(null);

  const guestUrl = `${window.location.origin}/`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&bgcolor=ffffff&color=000000&margin=10&data=${encodeURIComponent(
    guestUrl
  )}`;

  const triggerToast = (authorName) => {
    setToast(authorName);
    playChime();
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 6000);
  };

  useEffect(() => {
    const syncOrnaments = async () => {
      try {
        const res = await fetch('/api/ornaments');
        if (!res.ok) return;
        const data = await res.json();

        if (!isFirstLoadRef.current) {
          const newlyAdded = data.filter((item) => !knownIdsRef.current.has(item.id));
          if (newlyAdded.length > 0) {
            triggerToast(newlyAdded[newlyAdded.length - 1].author_name);
          }
        }

        knownIdsRef.current = new Set(data.map((item) => item.id));
        isFirstLoadRef.current = false;
        setOrnaments(data);
      } catch (e) {}
    };

    syncOrnaments();
    const interval = setInterval(syncOrnaments, 2500);
    return () => clearInterval(interval);
  }, []);

  const handleClearAll = async () => {
    if (!window.confirm('Удалить все шары с ёлки?')) return;
    await fetch('/api/ornaments', { method: 'DELETE' });
    knownIdsRef.current = new Set();
    setOrnaments([]);
  };

  return (
    <div className="fixed inset-0 w-full h-[100dvh] overflow-hidden text-white select-none bg-[#050a12]">
      <style>{`
        html, body {
          margin: 0;
          padding: 0;
          background-color: #050a12;
          overflow: hidden;
          overscroll-behavior: none;
        }
        @keyframes sway {
          0%, 100% { transform: translate(-50%, -50%) rotate(-1.8deg); }
          50% { transform: translate(-50%, -50%) rotate(1.8deg); }
        }
        @keyframes popIn {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
          70% { transform: translate(-50%, -50%) scale(1.12); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.25; transform: scale(0.8); }
          50% { opacity: 0.95; transform: scale(1.25); }
        }
        .ornament-ball {
          animation: popIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards, sway 5.2s ease-in-out infinite 0.6s;
        }
      `}</style>

      {/* Реалистичный фото-фон зимнего ночного леса */}
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: 'url(/bg.jpg)' }}
      />

      {/* Мягкая виньетка по краям + тёплое свечение от ёлки */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 58%, rgba(251,191,36,0.14) 0%, rgba(5,10,18,0.28) 52%, rgba(2,6,14,0.78) 100%)',
        }}
      />

      {/* Оптимизированный живой снег */}
      <SnowCanvas />

      {toast && (
        <div className="fixed top-4 md:top-6 left-1/2 -translate-x-1/2 z-40 animate-bounce w-max max-w-[90vw]">
          <div className="px-5 py-2.5 md:px-7 md:py-3.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 font-extrabold text-base md:text-2xl shadow-[0_0_40px_rgba(251,191,36,0.6)] flex items-center gap-2 border-2 border-white">
            <span>🎄</span>
            <span>{toast} повесил(а) шар!</span>
          </div>
        </div>
      )}

      <div className="absolute top-4 left-4 right-16 md:top-6 md:left-8 md:right-auto z-30">
        <h1 className="text-lg sm:text-2xl md:text-3xl font-bold tracking-tight text-amber-100 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
          С Новым 2027 Годом! ✨
        </h1>
        <p className="text-slate-200/80 text-xs md:text-sm mt-0.5 md:mt-1 drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">
          Нажми на шар • На ёлке: {ornaments.length}
        </p>
      </div>

      {showQr ? (
        <div className="absolute top-4 right-4 md:top-6 md:right-8 z-30 bg-slate-950/80 backdrop-blur-md border border-white/15 p-3 md:p-4 rounded-2xl shadow-2xl flex flex-col items-center">
          <button
            onClick={() => setShowQr(false)}
            className="self-end text-slate-400 hover:text-white mb-1"
            title="Свернуть QR"
          >
            <X className="w-4 h-4" />
          </button>
          <img src={qrImageUrl} alt="QR" className="w-28 h-28 md:w-36 md:h-36 rounded-xl bg-white p-1" />
          <span className="text-[11px] md:text-xs font-semibold text-amber-100 mt-2 text-center">
            Сканируй и вешай<br />свой видео-шар!
          </span>
        </div>
      ) : (
        <button
          onClick={() => setShowQr(true)}
          className="absolute top-4 right-4 md:top-6 md:right-8 z-30 p-2.5 md:p-3 rounded-2xl bg-slate-950/75 border border-white/15 text-amber-200 hover:bg-slate-900 transition"
          title="Показать QR-код"
        >
          <QrCode className="w-5 h-5 md:w-6 md:h-6" />
        </button>
      )}

      {/* Центральная реалистичная ель */}
      <div className="relative w-full h-full flex items-end md:items-center justify-center pb-4 md:pb-0 z-10">
        <div className="relative h-[82dvh] md:h-[94vh] aspect-[3/4] max-w-[96vw]">
          {/* Контактная тень от ёлки на снежной поляне */}
          <div
            className="pointer-events-none absolute bottom-[2.5%] left-1/2 -translate-x-1/2 w-[56%] h-[6.5%] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(2,6,14,0.85) 0%, rgba(2,6,14,0.35) 55%, transparent 78%)',
            }}
          />

          <img
            src="/tree.png"
            alt="Новогодняя ёлка"
            className="w-full h-full object-contain pointer-events-none select-none"
          />

          {/* Лёгкое мерцание поверх огоньков гирлянды */}
          {FAIRY_LIGHTS.map((light, i) => (
            <div
              key={i}
              className="pointer-events-none absolute w-1.5 h-1.5 md:w-2 md:h-2 rounded-full"
              style={{
                top: `${light.top}%`,
                left: `${light.left}%`,
                backgroundColor: light.color,
                boxShadow: `0 0 10px 2px ${light.color}`,
                animation: `twinkle ${2.2 + (i % 3) * 0.7}s ease-in-out infinite`,
                animationDelay: `${light.delay}s`,
              }}
            />
          ))}

          {/* Реалистичные стеклянные видео-шары */}
          {ornaments.map((item, idx) => {
            const slot = ORNAMENT_SLOTS[item.slot_index % ORNAMENT_SLOTS.length];
            const glassTint = GLASS_TINTS[idx % GLASS_TINTS.length];

            return (
              <div
                key={item.id}
                onClick={() => setActiveOrnament(item)}
                style={{ top: `${slot.top}%`, left: `${slot.left}%` }}
                className="ornament-ball absolute z-20 cursor-pointer group flex flex-col items-center"
              >
                <div className="w-[1px] h-2 md:h-3 bg-gradient-to-b from-amber-100/10 to-amber-200/80" />
                <GlassBaubleCap />

                {/* Стеклянная сфера (clipPath защищает от бага с квадратом при hover) */}
                <div
                  className="w-11 h-11 sm:w-14 sm:h-14 md:w-20 md:h-20 rounded-full relative bg-slate-950 md:group-hover:scale-125 transition-transform duration-300"
                  style={{
                    boxShadow:
                      '0 10px 18px rgba(0, 0, 0, 0.8), 0 0 14px rgba(251, 191, 36, 0.16), inset 0 0 0 1px rgba(255, 255, 255, 0.25)',
                  }}
                >
                  <div
                    className="w-full h-full rounded-full overflow-hidden relative"
                    style={{ clipPath: 'circle(50% at 50% 50%)', WebkitClipPath: 'circle(50% at 50% 50%)' }}
                  >
                    <video
                      src={item.video_url}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover scale-x-[-1] contrast-[1.06] saturate-[0.95]"
                    />

                    <div
                      className="pointer-events-none absolute inset-0 rounded-full"
                      style={{ backgroundColor: glassTint, mixBlendMode: 'screen' }}
                    />

                    <div
                      className="pointer-events-none absolute inset-0 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle at 36% 32%, transparent 36%, rgba(0,0,0,0.32) 68%, rgba(0,0,0,0.82) 100%)',
                      }}
                    />

                    <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 w-full h-full">
                      <defs>
                        <linearGradient id={`spec-${idx}`} x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
                          <stop offset="55%" stopColor="#ffffff" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 20,44 C 20,24 34,14 54,14 C 42,20 31,30 27,46 Z"
                        fill={`url(#spec-${idx})`}
                      />
                      <circle cx="24" cy="52" r="2.2" fill="#ffffff" opacity="0.55" />
                      <path
                        d="M 56,87 C 72,85 84,74 87,58 C 82,70 71,79 56,82 Z"
                        fill="#fde68a"
                        opacity="0.45"
                      />
                    </svg>
                  </div>
                </div>

                <span className="mt-1 px-1.5 md:px-2.5 py-0.5 rounded-full bg-black/75 text-[9px] md:text-[11px] font-medium text-amber-50/95 whitespace-nowrap shadow">
                  {item.author_name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Модальное окно просмотра поздравления */}
      {activeOrnament && (
        <div
          onClick={() => setActiveOrnament(null)}
          className="fixed inset-0 z-50 bg-black/85 flex flex-col items-center justify-center p-6"
        >
          <div onClick={(e) => e.stopPropagation()} className="relative flex flex-col items-center">
            <div
              className="relative w-64 h-64 sm:w-72 sm:h-72 md:w-96 md:h-96 rounded-full bg-slate-950"
              style={{
                boxShadow:
                  '0 25px 70px rgba(0,0,0,0.9), 0 0 60px rgba(251,191,36,0.25), inset 0 0 0 2px rgba(255,255,255,0.28)',
              }}
            >
              <div
                className="w-full h-full rounded-full overflow-hidden relative"
                style={{ clipPath: 'circle(50% at 50% 50%)', WebkitClipPath: 'circle(50% at 50% 50%)' }}
              >
                <video
                  src={activeOrnament.video_url}
                  autoPlay
                  loop
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                <div
                  className="pointer-events-none absolute inset-0 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle at 38% 34%, transparent 55%, rgba(0,0,0,0.45) 85%, rgba(0,0,0,0.8) 100%)',
                  }}
                />
                <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 w-full h-full">
                  <path
                    d="M 19,42 C 19,23 33,13 52,13 C 40,19 30,29 26,44 Z"
                    fill="#ffffff"
                    opacity="0.32"
                  />
                </svg>
              </div>
            </div>
            <div className="mt-5 px-5 py-2 md:px-6 md:py-2.5 rounded-full bg-amber-300 text-slate-950 font-bold text-base md:text-xl flex items-center gap-2 shadow-lg">
              <Volume2 className="w-5 h-5" />
              <span>Поздравляет: {activeOrnament.author_name}</span>
            </div>
            <button
              onClick={() => setActiveOrnament(null)}
              className="mt-4 text-sm text-slate-300 hover:text-white underline"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}

      <button
        onClick={handleClearAll}
        className="absolute bottom-4 right-4 z-30 p-2 rounded-lg text-slate-400/60 hover:text-rose-400 transition"
        title="Очистить ёлку"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
