import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Video, Sparkles, Upload, X, Volume2, QrCode, Trash2, CheckCircle2 } from 'lucide-react';

const ORNAMENT_SLOTS = [
  { top: 23, left: 50 },
  { top: 31, left: 43 }, { top: 32, left: 57 },
  { top: 40, left: 38 }, { top: 39, left: 50 }, { top: 41, left: 62 },
  { top: 49, left: 33 }, { top: 48, left: 44 }, { top: 50, left: 56 }, { top: 49, left: 67 },
  { top: 58, left: 28 }, { top: 57, left: 39 }, { top: 59, left: 50 }, { top: 58, left: 61 }, { top: 59, left: 72 },
  { top: 68, left: 24 }, { top: 67, left: 35 }, { top: 69, left: 46 }, { top: 68, left: 56 }, { top: 67, left: 67 }, { top: 69, left: 76 },
  { top: 77, left: 31 }, { top: 78, left: 50 }, { top: 77, left: 69 },
];

const RIM_COLORS = [
  'border-amber-300/90 shadow-amber-400/40',
  'border-rose-400/90 shadow-rose-500/40',
  'border-sky-300/90 shadow-sky-400/40',
  'border-emerald-300/90 shadow-emerald-400/40',
];

const FAIRY_LIGHTS = [
  { top: 20, left: 48, color: '#fde68a', delay: 0 },
  { top: 26, left: 54, color: '#fca5a5', delay: 0.6 },
  { top: 29, left: 41, color: '#fef08a', delay: 1.2 },
  { top: 35, left: 49, color: '#bae6fd', delay: 0.3 },
  { top: 36, left: 59, color: '#fde68a', delay: 1.7 },
  { top: 43, left: 35, color: '#fca5a5', delay: 0.9 },
  { top: 44, left: 47, color: '#fef08a', delay: 2.1 },
  { top: 45, left: 63, color: '#fde68a', delay: 0.4 },
  { top: 52, left: 31, color: '#bae6fd', delay: 1.5 },
  { top: 53, left: 42, color: '#fde68a', delay: 0.8 },
  { top: 54, left: 54, color: '#fca5a5', delay: 1.9 },
  { top: 53, left: 68, color: '#fef08a', delay: 0.2 },
  { top: 62, left: 26, color: '#fde68a', delay: 1.1 },
  { top: 63, left: 37, color: '#bae6fd', delay: 2.3 },
  { top: 62, left: 49, color: '#fef08a', delay: 0.5 },
  { top: 64, left: 61, color: '#fca5a5', delay: 1.4 },
  { top: 63, left: 73, color: '#fde68a', delay: 0.7 },
  { top: 72, left: 22, color: '#fef08a', delay: 1.8 },
  { top: 73, left: 34, color: '#fca5a5', delay: 0.1 },
  { top: 72, left: 45, color: '#fde68a', delay: 1.3 },
  { top: 74, left: 58, color: '#bae6fd', delay: 2.0 },
  { top: 73, left: 70, color: '#fef08a', delay: 0.6 },
  { top: 75, left: 79, color: '#fde68a', delay: 1.6 },
];

const BOKEH_ORBS = [
  { top: 12, left: 10, size: 180, color: 'rgba(251, 191, 36, 0.10)', duration: 9, delay: 0 },
  { top: 22, left: 82, size: 220, color: 'rgba(56, 189, 248, 0.09)', duration: 12, delay: 2 },
  { top: 55, left: 14, size: 150, color: 'rgba(244, 63, 94, 0.08)', duration: 10, delay: 1 },
  { top: 68, left: 85, size: 200, color: 'rgba(251, 191, 36, 0.09)', duration: 11, delay: 3 },
  { top: 38, left: 26, size: 110, color: 'rgba(253, 224, 71, 0.08)', duration: 8, delay: 4 },
  { top: 44, left: 74, size: 130, color: 'rgba(167, 243, 208, 0.08)', duration: 13, delay: 1.5 },
  { top: 82, left: 22, size: 160, color: 'rgba(56, 189, 248, 0.08)', duration: 10, delay: 2.5 },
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
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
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
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-emerald-950/40 to-slate-950 text-white flex flex-col items-center justify-center p-5">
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
  const [showQr, setShowQr] = useState(true);
  const knownIdsRef = useRef(new Set());
  const isFirstLoadRef = useRef(true);
  const toastTimerRef = useRef(null);

  const guestUrl = `${window.location.origin}/`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&bgcolor=ffffff&color=000000&margin=10&data=${encodeURIComponent(
    guestUrl
  )}`;

  // Генерируем 3 слоя естественного снега (дальний, средний, ближний с мягким размытием и лёгкими оттенками)
  const snowflakes = useMemo(() => {
    const tints = ['#ffffff', '#e0f2fe', '#fef3c7', '#f0f9ff', '#ffffff'];
    return Array.from({ length: 75 }).map((_, i) => {
      const layer = i % 3; // 0 = дальний, 1 = средний, 2 = ближний
      const size = layer === 0 ? 2 + (i % 2) : layer === 1 ? 4 + (i % 3) : 7 + (i % 4);
      const duration = layer === 0 ? 14 + (i % 8) : layer === 1 ? 9 + (i % 6) : 6 + (i % 4);
      const opacity = layer === 0 ? 0.35 : layer === 1 ? 0.65 : 0.8;
      const blur = layer === 2 ? '1.5px' : layer === 0 ? '0.5px' : '0px';
      const swayDuration = 3 + (i % 4);
      const color = tints[i % tints.length];
      return {
        id: i,
        left: (i * 37.3) % 100,
        size,
        duration,
        delay: -((i * 1.37) % duration),
        opacity,
        blur,
        swayDuration,
        color,
      };
    });
  }, []);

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
    <div
      className="relative w-screen h-screen overflow-hidden text-white select-none"
      style={{
        background:
          'radial-gradient(ellipse at 50% 45%, #163042 0%, #0b1929 45%, #050b14 100%)',
      }}
    >
      <style>{`
        @keyframes sway {
          0%, 100% { transform: translate(-50%, -50%) rotate(-2.5deg); }
          50% { transform: translate(-50%, -50%) rotate(2.5deg); }
        }
        @keyframes popIn {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
          70% { transform: translate(-50%, -50%) scale(1.15); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
        @keyframes snowDrop {
          0% { transform: translateY(-10vh); }
          100% { transform: translateY(112vh); }
        }
        @keyframes snowSway {
          0%, 100% { transform: translateX(-18px); }
          50% { transform: translateX(18px); }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.35; transform: scale(0.85); }
          50% { opacity: 1; transform: scale(1.25); }
        }
        @keyframes bokehFloat {
          0%, 100% { transform: translateY(0) scale(1); opacity: 0.7; }
          50% { transform: translateY(-18px) scale(1.12); opacity: 1; }
        }
        .ornament-ball {
          animation: popIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards, sway 4.5s ease-in-out infinite 0.6s;
        }
      `}</style>

      {/* Тёплое фоновое свечение за ёлкой и мягкие огни боке */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vh] rounded-full blur-3xl opacity-45"
          style={{
            background:
              'radial-gradient(circle, rgba(251,191,36,0.22) 0%, rgba(16,185,129,0.14) 45%, transparent 75%)',
          }}
        />
        {BOKEH_ORBS.map((orb, idx) => (
          <div
            key={idx}
            className="absolute rounded-full blur-2xl"
            style={{
              top: `${orb.top}%`,
              left: `${orb.left}%`,
              width: `${orb.size}px`,
              height: `${orb.size}px`,
              background: orb.color,
              animation: `bokehFloat ${orb.duration}s ease-in-out infinite`,
              animationDelay: `${orb.delay}s`,
            }}
          />
        ))}
        {/* Мягкий снежный сугроб у основания экрана */}
        <div
          className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-[130vw] h-48 rounded-[100%] blur-xl opacity-35"
          style={{
            background: 'radial-gradient(ellipse at center, #e0f2fe 0%, #38bdf8 40%, transparent 75%)',
          }}
        />
      </div>

      {/* Естественный многослойный снег */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {snowflakes.map((flake) => (
          <div
            key={flake.id}
            className="absolute top-0"
            style={{
              left: `${flake.left}%`,
              animation: `snowDrop ${flake.duration}s linear infinite`,
              animationDelay: `${flake.delay}s`,
            }}
          >
            <div
              className="rounded-full"
              style={{
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                backgroundColor: flake.color,
                opacity: flake.opacity,
                filter: flake.blur !== '0px' ? `blur(${flake.blur})` : undefined,
                boxShadow: `0 0 ${flake.size * 2}px ${flake.color}`,
                animation: `snowSway ${flake.swayDuration}s ease-in-out infinite`,
              }}
            />
          </div>
        ))}
      </div>

      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-40 animate-bounce">
          <div className="px-7 py-3.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 font-extrabold text-xl md:text-2xl shadow-[0_0_40px_rgba(251,191,36,0.6)] flex items-center gap-3 border-2 border-white">
            <span>🎄</span>
            <span>{toast} повесил(а) шар!</span>
          </div>
        </div>
      )}

      <div className="absolute top-6 left-8 z-20">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-amber-200 drop-shadow-[0_2px_12px_rgba(251,191,36,0.35)]">
          С Новым 2027 Годом! ✨
        </h1>
        <p className="text-slate-300/80 text-sm mt-1">
          Нажми на любой шар, чтобы послушать поздравление • Шаров на ёлке: {ornaments.length}
        </p>
      </div>

      {showQr ? (
        <div className="absolute top-6 right-8 z-20 bg-slate-900/75 backdrop-blur-md border border-amber-300/25 p-4 rounded-2xl shadow-2xl flex flex-col items-center">
          <button
            onClick={() => setShowQr(false)}
            className="self-end text-slate-400 hover:text-white mb-1"
            title="Свернуть QR"
          >
            <X className="w-4 h-4" />
          </button>
          <img src={qrImageUrl} alt="QR" className="w-36 h-36 rounded-xl bg-white p-1" />
          <span className="text-xs font-semibold text-amber-200 mt-2.5 text-center">
            Сканируй и вешай<br />свой видео-шар!
          </span>
        </div>
      ) : (
        <button
          onClick={() => setShowQr(true)}
          className="absolute top-6 right-8 z-20 p-3 rounded-2xl bg-slate-900/70 backdrop-blur border border-white/10 text-amber-300 hover:bg-slate-800 transition"
          title="Показать QR-код"
        >
          <QrCode className="w-6 h-6" />
        </button>
      )}

      {/* Центральная ёлка */}
      <div className="relative w-full h-full flex items-center justify-center z-10">
        <div className="relative h-[92vh] aspect-[3/4] max-w-[95vw]">
          <svg viewBox="0 0 600 800" className="w-full h-full drop-shadow-[0_25px_55px_rgba(0,0,0,0.65)]">
            <defs>
              <linearGradient id="pineDeep" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f5132" />
                <stop offset="100%" stopColor="#042416" />
              </linearGradient>
              <linearGradient id="pineMid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#196f45" />
                <stop offset="100%" stopColor="#083a24" />
              </linearGradient>
              <linearGradient id="pineTop" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#228b57" />
                <stop offset="100%" stopColor="#0b462b" />
              </linearGradient>
              <linearGradient id="trunkGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3b1808" />
                <stop offset="50%" stopColor="#5c280e" />
                <stop offset="100%" stopColor="#2b1004" />
              </linearGradient>
            </defs>

            {/* Ствол */}
            <rect x="272" y="665" width="56" height="90" rx="10" fill="url(#trunkGrad)" />

            {/* Ярусы хвои с мягкими изогнутыми ветвями */}
            <path d="M300,320 Q180,520 82,680 Q190,715 300,695 Q410,715 518,680 Q420,520 300,320 Z" fill="url(#pineDeep)" />
            <path d="M300,235 Q195,410 115,555 Q205,585 300,568 Q395,585 485,555 Q405,410 300,235 Z" fill="url(#pineMid)" />
            <path d="M300,155 Q220,300 155,420 Q225,445 300,432 Q375,445 445,420 Q380,300 300,155 Z" fill="url(#pineDeep)" />
            <path d="M300,85 Q245,195 202,285 Q250,305 300,295 Q350,305 398,285 Q355,195 300,85 Z" fill="url(#pineTop)" />

            {/* Тёплые гирлянды */}
            <path d="M210,265 Q300,315 390,265" fill="none" stroke="#fde68a" strokeWidth="2.5" strokeDasharray="3 10" opacity="0.65" />
            <path d="M165,395 Q300,455 435,395" fill="none" stroke="#fde68a" strokeWidth="2.5" strokeDasharray="3 10" opacity="0.6" />
            <path d="M125,530 Q300,600 475,530" fill="none" stroke="#fde68a" strokeWidth="2.5" strokeDasharray="3 10" opacity="0.6" />
            <path d="M95,660 Q300,730 505,660" fill="none" stroke="#fde68a" strokeWidth="2.5" strokeDasharray="3 10" opacity="0.55" />

            {/* Звезда на макушке */}
            <polygon
              points="300,24 313,60 352,60 321,82 332,118 300,96 268,118 279,82 248,60 287,60"
              fill="#fde047"
              className="drop-shadow-[0_0_24px_rgba(253,224,71,0.95)]"
            />
          </svg>

          {/* Мерцающие огоньки гирлянды */}
          {FAIRY_LIGHTS.map((light, i) => (
            <div
              key={i}
              className="pointer-events-none absolute w-2.5 h-2.5 rounded-full"
              style={{
                top: `${light.top}%`,
                left: `${light.left}%`,
                backgroundColor: light.color,
                boxShadow: `0 0 12px 3px ${light.color}`,
                animation: `twinkle ${2.2 + (i % 3) * 0.7}s ease-in-out infinite`,
                animationDelay: `${light.delay}s`,
              }}
            />
          ))}

          {/* Видео-шары гостей */}
          {ornaments.map((item, idx) => {
            const slot = ORNAMENT_SLOTS[item.slot_index % ORNAMENT_SLOTS.length];
            const rimColor = RIM_COLORS[idx % RIM_COLORS.length];

            return (
              <div
                key={item.id}
                onClick={() => setActiveOrnament(item)}
                style={{ top: `${slot.top}%`, left: `${slot.left}%` }}
                className="ornament-ball absolute z-20 cursor-pointer group flex flex-col items-center"
              >
                <div className="w-[1.5px] h-3.5 bg-amber-200/70" />
                <div className="w-3.5 h-2.5 bg-gradient-to-b from-amber-200 to-amber-500 rounded-t-sm -mb-0.5 shadow" />
                <div
                  className={`w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-[3px] ${rimColor} shadow-2xl bg-slate-900 group-hover:scale-125 transition-transform duration-300 relative`}
                >
                  <video
                    src={item.video_url}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                  <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-black/25 via-transparent to-white/35" />
                </div>
                <span className="mt-1 px-2.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-sm border border-white/15 text-[11px] font-medium text-amber-50 whitespace-nowrap shadow">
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
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-6"
        >
          <div onClick={(e) => e.stopPropagation()} className="relative flex flex-col items-center">
            <div className="w-72 h-72 md:w-96 md:h-96 rounded-full overflow-hidden border-8 border-amber-300 shadow-[0_0_80px_rgba(251,191,36,0.45)] bg-slate-900">
              <video
                src={activeOrnament.video_url}
                autoPlay
                loop
                playsInline
                className="w-full h-full object-cover scale-x-[-1]"
              />
            </div>
            <div className="mt-5 px-6 py-2.5 rounded-full bg-amber-300 text-slate-950 font-bold text-xl flex items-center gap-2 shadow-lg">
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
        className="absolute bottom-4 right-4 z-20 p-2 rounded-lg text-slate-500 hover:text-rose-400 transition"
        title="Очистить ёлку"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
