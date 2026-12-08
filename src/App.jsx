import React, { useState, useEffect, useRef } from 'react';
import { Video, Sparkles, Upload, X, Volume2, QrCode, Trash2, CheckCircle2 } from 'lucide-react';

const ORNAMENT_SLOTS = [
  { top: 22, left: 50 },
  { top: 30, left: 44 }, { top: 31, left: 56 },
  { top: 39, left: 39 }, { top: 38, left: 50 }, { top: 40, left: 61 },
  { top: 48, left: 34 }, { top: 47, left: 45 }, { top: 49, left: 55 }, { top: 48, left: 66 },
  { top: 57, left: 29 }, { top: 56, left: 40 }, { top: 58, left: 50 }, { top: 57, left: 60 }, { top: 58, left: 71 },
  { top: 67, left: 25 }, { top: 66, left: 36 }, { top: 68, left: 46 }, { top: 67, left: 56 }, { top: 66, left: 66 }, { top: 68, left: 75 },
  { top: 76, left: 31 }, { top: 77, left: 50 }, { top: 76, left: 69 },
];

const RIM_COLORS = [
  'border-amber-400 shadow-amber-400/50',
  'border-rose-500 shadow-rose-500/50',
  'border-sky-400 shadow-sky-400/50',
  'border-emerald-400 shadow-emerald-400/50',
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

    if (selected.size > 35 * 1024 * 1024) {
      setError('Видео слишком тяжёлое (больше 35 МБ). Запиши ролик покороче — 5–10 секунд.');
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
      setError('Не удалось загрузить видео. Проверь интернет и попробуй ещё раз.');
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
          Запиши короткий тост или привет на 5–10 секунд — он сразу появится на ёлке!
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
                <span className="text-xs text-slate-400 mt-1">или выбрать готовое видео (до 10 сек)</span>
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
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-b from-[#04091a] via-[#07152b] to-[#030712] text-white select-none">
      <style>{`
        @keyframes sway {
          0%, 100% { transform: translate(-50%, -50%) rotate(-3deg); }
          50% { transform: translate(-50%, -50%) rotate(3deg); }
        }
        @keyframes popIn {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
          70% { transform: translate(-50%, -50%) scale(1.18); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
        @keyframes snowFall {
          0% { transform: translateY(-10vh) translateX(0); }
          100% { transform: translateY(110vh) translateX(25px); }
        }
        .ornament-ball {
          animation: popIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards, sway 4s ease-in-out infinite 0.6s;
        }
      `}</style>

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 35 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white/60"
            style={{
              width: `${(i % 4) + 3}px`,
              height: `${(i % 4) + 3}px`,
              left: `${(i * 29) % 100}%`,
              top: `-${(i * 13) % 20}%`,
              animation: `snowFall ${8 + (i % 7)}s linear infinite`,
              animationDelay: `-${i * 0.7}s`,
            }}
          />
        ))}
      </div>

      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-40 animate-bounce">
          <div className="px-7 py-3.5 rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-extrabold text-xl md:text-2xl shadow-[0_0_40px_rgba(251,191,36,0.6)] flex items-center gap-3 border-2 border-white">
            <span>🎄</span>
            <span>{toast} повесил(а) шар!</span>
          </div>
        </div>
      )}

      <div className="absolute top-6 left-8 z-20">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-amber-300 drop-shadow">
          С Новым 2027 Годом! ✨
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Нажми на любой шар, чтобы послушать поздравление • Шаров на ёлке: {ornaments.length}
        </p>
      </div>

      {showQr ? (
        <div className="absolute top-6 right-8 z-20 bg-slate-900/90 backdrop-blur-md border border-amber-400/30 p-4 rounded-2xl shadow-2xl flex flex-col items-center">
          <button
            onClick={() => setShowQr(false)}
            className="self-end text-slate-500 hover:text-white mb-1"
            title="Свернуть QR"
          >
            <X className="w-4 h-4" />
          </button>
          <img src={qrImageUrl} alt="QR" className="w-36 h-36 rounded-xl" />
          <span className="text-xs font-semibold text-amber-300 mt-2.5 text-center">
            Сканируй и вешай<br />свой видео-шар!
          </span>
        </div>
      ) : (
        <button
          onClick={() => setShowQr(true)}
          className="absolute top-6 right-8 z-20 p-3 rounded-2xl bg-slate-900/80 border border-white/10 text-amber-400 hover:bg-slate-800 transition"
          title="Показать QR-код"
        >
          <QrCode className="w-6 h-6" />
        </button>
      )}

      <div className="relative w-full h-full flex items-center justify-center">
        <div className="relative h-[92vh] aspect-[3/4] max-w-[95vw]">
          <svg viewBox="0 0 600 800" className="w-full h-full drop-shadow-[0_20px_50px_rgba(16,185,129,0.2)]">
            <defs>
              <radialGradient id="treeGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="pineDark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#065f46" />
                <stop offset="100%" stopColor="#022c22" />
              </linearGradient>
              <linearGradient id="pineLight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#047857" />
              </linearGradient>
            </defs>

            <circle cx="300" cy="430" r="290" fill="url(#treeGlow)" />
            <rect x="268" y="670" width="64" height="85" rx="8" fill="#451a03" />

            <polygon points="300,280 95,685 505,685" fill="url(#pineDark)" />
            <polygon points="300,210 130,545 470,545" fill="url(#pineLight)" />
            <polygon points="300,145 170,410 430,410" fill="url(#pineDark)" />
            <polygon points="300,85 215,275 385,275" fill="url(#pineLight)" />

            <path d="M225,255 Q300,295 375,255" fill="none" stroke="#fbbf24" strokeWidth="3" strokeDasharray="6 8" opacity="0.7" />
            <path d="M180,385 Q300,440 420,385" fill="none" stroke="#f43f5e" strokeWidth="3" strokeDasharray="6 8" opacity="0.7" />
            <path d="M140,520 Q300,585 460,520" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="6 8" opacity="0.7" />
            <path d="M105,655 Q300,725 495,655" fill="none" stroke="#fbbf24" strokeWidth="3" strokeDasharray="6 8" opacity="0.7" />

            <polygon
              points="300,25 314,62 354,62 322,84 334,122 300,99 266,122 278,84 246,62 286,62"
              fill="#fbbf24"
              className="drop-shadow-[0_0_20px_rgba(251,191,36,0.9)]"
            />
          </svg>

          {ornaments.map((item, idx) => {
            const slot = ORNAMENT_SLOTS[item.slot_index % ORNAMENT_SLOTS.length];
            const rimColor = RIM_COLORS[idx % RIM_COLORS.length];

            return (
              <div
                key={item.id}
                onClick={() => setActiveOrnament(item)}
                style={{ top: `${slot.top}%`, left: `${slot.left}%` }}
                className="ornament-ball absolute z-10 cursor-pointer group flex flex-col items-center"
              >
                <div className="w-3 h-2.5 bg-amber-300 rounded-t-sm -mb-0.5 shadow" />
                <div
                  className={`w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-[3px] ${rimColor} shadow-xl bg-slate-900 group-hover:scale-125 transition-transform duration-300 relative`}
                >
                  <video
                    src={item.video_url}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                  <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/10 to-white/40" />
                </div>
                <span className="mt-1 px-2 py-0.5 rounded-full bg-slate-950/80 border border-white/10 text-[11px] font-medium text-white whitespace-nowrap shadow">
                  {item.author_name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {activeOrnament && (
        <div
          onClick={() => setActiveOrnament(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-6"
        >
          <div onClick={(e) => e.stopPropagation()} className="relative flex flex-col items-center">
            <div className="w-72 h-72 md:w-96 md:h-96 rounded-full overflow-hidden border-8 border-amber-400 shadow-[0_0_80px_rgba(251,191,36,0.5)] bg-slate-900">
              <video
                src={activeOrnament.video_url}
                autoPlay
                loop
                playsInline
                className="w-full h-full object-cover scale-x-[-1]"
              />
            </div>
            <div className="mt-5 px-6 py-2.5 rounded-full bg-amber-400 text-slate-950 font-bold text-xl flex items-center gap-2 shadow-lg">
              <Volume2 className="w-5 h-5" />
              <span>Поздравляет: {activeOrnament.author_name}</span>
            </div>
            <button
              onClick={() => setActiveOrnament(null)}
              className="mt-4 text-sm text-slate-400 hover:text-white underline"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}

      <button
        onClick={handleClearAll}
        className="absolute bottom-4 right-4 z-20 p-2 rounded-lg text-slate-700 hover:text-rose-400 transition"
        title="Очистить ёлку"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
