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

const RIM_STYLES = [
  { border: 'border-amber-200/80', glow: '0 8px 24px rgba(251,191,36,0.35)' },
  { border: 'border-rose-300/80', glow: '0 8px 24px rgba(244,63,94,0.35)' },
  { border: 'border-sky-200/80', glow: '0 8px 24px rgba(56,189,248,0.35)' },
  { border: 'border-emerald-200/80', glow: '0 8px 24px rgba(16,185,129,0.35)' },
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

    const flakes = Array.from({ length: 150 }, () => {
      const depth = Math.random();
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.8 + depth * 2.6,
        speedY: 0.35 + depth * 1.15,
        wind: 0.15 + depth * 0.35,
        angle: Math.random() * Math.PI * 2,
        swing: 0.008 + Math.random() * 0.015,
        swingAmp: 0.3 + depth * 0.7,
        opacity: 0.2 + depth * 0.65,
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

        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        grad.addColorStop(0, `rgba(245, 250, 255, ${f.opacity})`);
        grad.addColorStop(0.6, `rgba(220, 238, 255, ${f.opacity * 0.6})`);
        grad.addColorStop(1, 'rgba(220, 238, 255, 0)');

        ctx.fillStyle = grad;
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
        background: 'linear-gradient(180deg, #050a13 0%, #0b1828 52%, #13283a 82%, #193146 100%)',
      }}
    >
      <style>{`
        @keyframes sway {
          0%, 100% { transform: translate(-50%, -50%) rotate(-2deg); }
          50% { transform: translate(-50%, -50%) rotate(2deg); }
        }
        @keyframes popIn {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
          70% { transform: translate(-50%, -50%) scale(1.14); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.25; transform: scale(0.8); }
          50% { opacity: 0.95; transform: scale(1.25); }
        }
        .ornament-ball {
          animation: popIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards, sway 4.8s ease-in-out infinite 0.6s;
        }
        .glass-bauble {
          box-shadow:
            inset 0 -10px 18px rgba(0, 0, 0, 0.65),
            inset 0 4px 10px rgba(255, 255, 255, 0.45),
            inset -4px -4px 12px rgba(255, 230, 170, 0.2);
        }
      `}</style>

      {/* Фон: ночной зимний лес в дымке и сугробы */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMax slice"
        className="pointer-events-none absolute inset-0 w-full h-full z-0"
      >
        <defs>
          <radialGradient id="treeWarmGlow" cx="50%" cy="54%" r="38%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.16" />
            <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#050a13" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="snowHillFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#1e293b" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="snowHillNear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.88" />
            <stop offset="45%" stopColor="#94a3b8" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#334155" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        <rect width="1440" height="900" fill="url(#treeWarmGlow)" />

        <g fill="#0c1a2a" opacity="0.72">
          <polygon points="40,760 85,540 130,760" />
          <polygon points="105,760 160,480 215,760" />
          <polygon points="190,760 235,550 280,760" />
          <polygon points="265,760 325,470 385,760" />
          <polygon points="360,760 405,565 450,760" />
          <polygon points="440,760 490,515 540,760" />
          <polygon points="900,760 950,510 1000,760" />
          <polygon points="980,760 1030,560 1080,760" />
          <polygon points="1055,760 1115,475 1175,760" />
          <polygon points="1160,760 1205,545 1250,760" />
          <polygon points="1225,760 1285,485 1345,760" />
          <polygon points="1320,760 1375,540 1430,760" />
        </g>

        <g fill="#07111d" opacity="0.92">
          <polygon points="-30,800 35,470 100,800" />
          <polygon points="55,800 125,420 195,800" />
          <polygon points="165,800 220,510 275,800" />
          <polygon points="245,800 295,575 345,800" />
          <polygon points="1100,800 1150,570 1200,800" />
          <polygon points="1170,800 1230,505 1290,800" />
          <polygon points="1255,800 1325,430 1395,800" />
          <polygon points="1350,800 1415,480 1480,800" />
        </g>

        <path
          d="M0,795 Q280,745 580,785 T1160,775 Q1320,765 1440,790 L1440,900 L0,900 Z"
          fill="url(#snowHillFar)"
        />
        <path
          d="M0,835 Q220,795 490,825 T1020,820 Q1260,800 1440,835 L1440,900 L0,900 Z"
          fill="url(#snowHillNear)"
        />
      </svg>

      {/* Живой снег */}
      <SnowCanvas />

      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-40 animate-bounce">
          <div className="px-7 py-3.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 font-extrabold text-xl md:text-2xl shadow-[0_0_40px_rgba(251,191,36,0.6)] flex items-center gap-3 border-2 border-white">
            <span>🎄</span>
            <span>{toast} повесил(а) шар!</span>
          </div>
        </div>
      )}

      <div className="absolute top-6 left-8 z-30">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-amber-100 drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
          С Новым 2027 Годом! ✨
        </h1>
        <p className="text-slate-300/80 text-sm mt-1">
          Нажми на любой шар, чтобы послушать поздравление • Шаров на ёлке: {ornaments.length}
        </p>
      </div>

      {showQr ? (
        <div className="absolute top-6 right-8 z-30 bg-slate-950/75 backdrop-blur-md border border-white/15 p-4 rounded-2xl shadow-2xl flex flex-col items-center">
          <button
            onClick={() => setShowQr(false)}
            className="self-end text-slate-400 hover:text-white mb-1"
            title="Свернуть QR"
          >
            <X className="w-4 h-4" />
          </button>
          <img src={qrImageUrl} alt="QR" className="w-36 h-36 rounded-xl bg-white p-1" />
          <span className="text-xs font-semibold text-amber-100 mt-2.5 text-center">
            Сканируй и вешай<br />свой видео-шар!
          </span>
        </div>
      ) : (
        <button
          onClick={() => setShowQr(true)}
          className="absolute top-6 right-8 z-30 p-3 rounded-2xl bg-slate-950/70 backdrop-blur border border-white/15 text-amber-200 hover:bg-slate-900 transition"
          title="Показать QR-код"
        >
          <QrCode className="w-6 h-6" />
        </button>
      )}

      {/* Центральная реалистичная ель */}
      <div className="relative w-full h-full flex items-center justify-center z-10">
        <div className="relative h-[94vh] aspect-[3/4] max-w-[95vw]">
          {/* Мягкая тень на сугробе под стволом */}
          <div
            className="pointer-events-none absolute bottom-[3.5%] left-1/2 -translate-x-1/2 w-[48%] h-[5%] rounded-full"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(2,6,14,0.72) 0%, transparent 72%)',
            }}
          />

          <img
            src="/tree.png"
            alt="Новогодняя ёлка"
            className="w-full h-full object-contain pointer-events-none select-none drop-shadow-[0_24px_45px_rgba(0,0,0,0.75)]"
          />

          {/* Лёгкое мерцание поверх огоньков гирлянды */}
          {FAIRY_LIGHTS.map((light, i) => (
            <div
              key={i}
              className="pointer-events-none absolute w-2 h-2 rounded-full"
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

          {/* Стеклянные видео-шары гостей */}
          {ornaments.map((item, idx) => {
            const slot = ORNAMENT_SLOTS[item.slot_index % ORNAMENT_SLOTS.length];
            const rim = RIM_STYLES[idx % RIM_STYLES.length];

            return (
              <div
                key={item.id}
                onClick={() => setActiveOrnament(item)}
                style={{ top: `${slot.top}%`, left: `${slot.left}%` }}
                className="ornament-ball absolute z-20 cursor-pointer group flex flex-col items-center"
              >
                {/* Ниточка и металлическая золотая корона шара */}
                <div className="w-[1.5px] h-3.5 bg-gradient-to-b from-amber-100/20 to-amber-200/80" />
                <div className="w-2.5 h-2.5 rounded-full border-[1.5px] border-amber-200/90 -mb-1" />
                <div className="w-4 h-2.5 bg-gradient-to-r from-amber-600 via-yellow-200 to-amber-600 rounded-t-[4px] border-b border-amber-900/60 -mb-0.5 z-10 shadow-sm" />

                {/* Сам стеклянный шар */}
                <div
                  style={{ boxShadow: rim.glow }}
                  className={`w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-[2.5px] ${rim.border} bg-slate-900 group-hover:scale-125 transition-transform duration-300 relative`}
                >
                  <video
                    src={item.video_url}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover scale-x-[-1]"
                  />

                  {/* Внутренняя сферическая тень стекла */}
                  <div className="glass-bauble pointer-events-none absolute inset-0 rounded-full" />

                  {/* Верхний глянцевый блик (эффект стеклянного купола) */}
                  <div
                    className="pointer-events-none absolute top-[7%] left-[14%] w-[46%] h-[28%] rounded-full -rotate-[24deg]"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.12) 65%, transparent 100%)',
                    }}
                  />

                  {/* Мягкий нижний рефлекс от огней ёлки */}
                  <div
                    className="pointer-events-none absolute bottom-[8%] right-[16%] w-[32%] h-[14%] rounded-full -rotate-[24deg]"
                    style={{
                      background: 'rgba(254, 240, 138, 0.28)',
                      filter: 'blur(2px)',
                    }}
                  />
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
            <div className="relative w-72 h-72 md:w-96 md:h-96 rounded-full overflow-hidden border-[6px] border-amber-200/90 shadow-[0_0_80px_rgba(251,191,36,0.4)] bg-slate-900">
              <video
                src={activeOrnament.video_url}
                autoPlay
                loop
                playsInline
                className="w-full h-full object-cover scale-x-[-1]"
              />
              <div className="glass-bauble pointer-events-none absolute inset-0 rounded-full" />
              <div
                className="pointer-events-none absolute top-[6%] left-[15%] w-[42%] h-[22%] rounded-full -rotate-[24deg]"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.05) 70%, transparent 100%)',
                }}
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
        className="absolute bottom-4 right-4 z-30 p-2 rounded-lg text-slate-500 hover:text-rose-400 transition"
        title="Очистить ёлку"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
