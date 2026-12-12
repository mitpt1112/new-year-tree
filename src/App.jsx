import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Video, Sparkles, Upload, X, Volume2, QrCode, Trash2, CheckCircle2, Dices } from 'lucide-react';

const ORNAMENT_SLOTS = [
  { top: 24, left: 50 },
  { top: 32, left: 42 }, { top: 33, left: 58 },
  { top: 41, left: 37 }, { top: 40, left: 50 }, { top: 42, left: 63 },
  { top: 50, left: 31 }, { top: 49, left: 44 }, { top: 51, left: 56 }, { top: 50, left: 69 },
  { top: 59, left: 26 }, { top: 58, left: 38 }, { top: 60, left: 50 }, { top: 59, left: 62 }, { top: 60, left: 74 },
  { top: 69, left: 22 }, { top: 68, left: 34 }, { top: 70, left: 45 }, { top: 69, left: 56 }, { top: 68, left: 67 }, { top: 70, left: 78 },
  { top: 78, left: 31 }, { top: 79, left: 50 }, { top: 78, left: 69 },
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

function playTick() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.06);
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
      const res = await fetch("/api/ornaments", {
        method: "POST",
        headers: {
          "Content-Type": file.type || "video/mp4",
          "X-Author-Name": encodeURIComponent(name.trim()),
        },
        body: file,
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

  return (
    <div className="fixed inset-0 w-full h-[100dvh] overflow-hidden text-white select-none bg-[#050a12] flex items-center justify-center p-4">
      {/* Тот же лесной фото-фон */}
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: 'url(/bg.jpg)' }}
      />
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: 'linear-gradient(180deg, rgba(5,10,18,0.75) 0%, rgba(5,10,18,0.85) 100%)',
        }}
      />

      <SnowCanvas />

      {done ? (
        <div className="relative z-30 w-full max-w-md bg-slate-950/75 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-center shadow-2xl flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-amber-400/20 border border-amber-300 flex items-center justify-center mb-5 animate-bounce">
            <CheckCircle2 className="w-9 h-9 text-amber-300" />
          </div>
          <h1 className="text-2xl font-bold mb-2 text-amber-100">Шар уже на ёлке! 🎄</h1>
          <p className="text-slate-300 mb-8 text-sm leading-relaxed max-w-xs">
            Твоё новогоднее поздравление появилось на ветке семейной ёлки.
          </p>
          <div className="flex flex-col gap-3 w-full">
            <button
              onClick={() => {
                setDone(false);
                setFile(null);
                setPreviewUrl('');
              }}
              className="w-full py-3.5 rounded-2xl bg-amber-400/15 border border-amber-400/40 hover:bg-amber-400/25 text-amber-300 text-sm font-semibold transition"
            >
              Повесить ещё один шар
            </button>
            <a
              href="/?mode=tree"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-sm font-bold shadow-lg shadow-amber-500/20 text-center transition"
            >
              Перейти к ёлке
            </a>
          </div>
        </div>
      ) : (
        <div className="relative z-30 w-full max-w-md bg-[#091524]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl">
          <div className="flex items-center gap-2 text-amber-300/90 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Семейная ёлка 2027</span>
          </div>
          <h1 className="text-2xl font-bold mb-1 text-amber-100">Повесь свой видео-шар</h1>
          <p className="text-slate-300/80 text-xs leading-relaxed mb-6">
            Запиши короткое пожелание на 5–12 секунд — и твой шар сразу украсит ёлку!
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-amber-200/70 mb-2 font-medium">
                Как тебя подписать?
              </label>
              <input
                type="text"
                maxLength={24}
                placeholder="Например: Семья Ивановых"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl bg-slate-950/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400/70 transition"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-amber-200/70 mb-2 font-medium">
                Видео-поздравление
              </label>

              {!previewUrl ? (
                <label className="flex flex-col items-center justify-center w-full h-44 rounded-2xl border-2 border-dashed border-amber-400/30 bg-amber-400/5 hover:bg-amber-400/10 cursor-pointer transition">
                  <div className="w-12 h-12 rounded-full bg-amber-400/15 flex items-center justify-center mb-2.5">
                    <Video className="w-6 h-6 text-amber-300" />
                  </div>
                  <span className="font-semibold text-amber-200 text-sm">Записать на камеру</span>
                  <span className="text-[11px] text-slate-400 mt-1">или выбрать видео (до 12 секунд)</span>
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
                  <div className="w-36 h-36 rounded-full overflow-hidden border-4 border-amber-400/70 shadow-lg shadow-amber-400/20">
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
                    className="mt-3 text-xs text-slate-400 hover:text-amber-200 underline"
                  >
                    Переснять видео
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 text-slate-950 font-bold text-base shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition"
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
      )}
    </div>
  );
}

function TreeScreen() {
  const [ornaments, setOrnaments] = useState([]);
  const [toast, setToast] = useState(null);
  const [activeOrnament, setActiveOrnament] = useState(null);
  const [isPremiere, setIsPremiere] = useState(false);
  const [showQr, setShowQr] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 768);
  const [highlightedId, setHighlightedId] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const knownIdsRef = useRef(new Set());
  const isFirstLoadRef = useRef(true);
  const toastTimerRef = useRef(null);
  const premiereTimerRef = useRef(null);

  const guestUrl = `${window.location.origin}/`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&bgcolor=ffffff&color=000000&margin=10&data=${encodeURIComponent(
    guestUrl
  )}`;

  const closeModal = useCallback(() => {
    setActiveOrnament(null);
    setIsPremiere(false);
    if (premiereTimerRef.current) clearTimeout(premiereTimerRef.current);
  }, []);

  const triggerPremiere = useCallback((item) => {
    setToast(item.author_name);
    playChime();

    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 6000);

    setActiveOrnament(item);
    setIsPremiere(true);
    if (premiereTimerRef.current) clearTimeout(premiereTimerRef.current);
    premiereTimerRef.current = setTimeout(() => {
      setActiveOrnament(null);
      setIsPremiere(false);
    }, 12000);
  }, []);

  const runRoulette = useCallback(() => {
    if (isSpinning || ornaments.length === 0) return;

    if (ornaments.length === 1) {
      playChime();
      setActiveOrnament(ornaments[0]);
      setIsPremiere(false);
      return;
    }

    setIsSpinning(true);
    closeModal();

    const totalSteps = 16 + Math.floor(Math.random() * 6);
    let step = 0;
    let lastIdx = -1;

    const nextStep = () => {
      let idx = Math.floor(Math.random() * ornaments.length);
      if (idx === lastIdx) idx = (idx + 1) % ornaments.length;
      lastIdx = idx;

      const current = ornaments[idx];
      setHighlightedId(current.id);
      playTick();
      step++;

      if (step < totalSteps) {
        const delay = 75 + Math.pow(step / totalSteps, 2.2) * 320;
        setTimeout(nextStep, delay);
      } else {
        setTimeout(() => {
          setHighlightedId(null);
          setIsSpinning(false);
          playChime();
          setActiveOrnament(current);
          setIsPremiere(false);
        }, 450);
      }
    };

    nextStep();
  }, [isSpinning, ornaments, closeModal]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space' && !activeOrnament && !isSpinning) {
        e.preventDefault();
        runRoulette();
      } else if (e.code === 'Escape' && activeOrnament) {
        closeModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeOrnament, isSpinning, runRoulette, closeModal]);

  useEffect(() => {
    const syncOrnaments = async () => {
      try {
        const res = await fetch('/api/ornaments');
        if (!res.ok) return;
        const data = await res.json();

        if (!isFirstLoadRef.current) {
          const newlyAdded = data.filter((item) => !knownIdsRef.current.has(item.id));
          if (newlyAdded.length > 0) {
            triggerPremiere(newlyAdded[newlyAdded.length - 1]);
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
  }, [triggerPremiere]);

  const handleClearAll = async () => {
    const pin = window.prompt('Введи админ-PIN, чтобы очистить всю ёлку:');
    if (!pin) return;

    const res = await fetch('/api/ornaments', {
      method: 'DELETE',
      headers: { 'x-admin-pin': pin.trim() },
    });

    if (res.status === 403) {
      window.alert('Неверный PIN-код! Шары остались на месте.');
      return;
    }

    if (res.ok) {
      knownIdsRef.current = new Set();
      setOrnaments([]);
      closeModal();
    }
  };

  const handleDeleteOne = async (id) => {
    const pin = window.prompt('Введи админ-PIN, чтобы удалить этот шар:');
    if (!pin) return;

    const res = await fetch(`/api/ornaments?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'x-admin-pin': pin.trim() },
    });

    if (res.status === 403) {
      window.alert('Неверный PIN-код!');
      return;
    }

    if (res.ok) {
      const data = await res.json();
      knownIdsRef.current = new Set(data.list.map((i) => i.id));
      setOrnaments(data.list);
      closeModal();
    }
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
          0%, 100% { transform: translate(-50%, -50%) rotate(-1.5deg); }
          50% { transform: translate(-50%, -50%) rotate(1.5deg); }
        }
        @keyframes popIn {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
          70% { transform: translate(-50%, -50%) scale(1.1); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
        .ornament-ball {
          animation: popIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards, sway 5.4s ease-in-out infinite 0.6s;
        }
      `}</style>

      {/* Реалистичный фото-фон зимнего ночного леса */}
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: 'url(/bg.jpg)' }}
      />

      {/* Мягкая виньетка по краям */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 58%, rgba(251,191,36,0.08) 0%, rgba(5,10,18,0.22) 55%, rgba(2,6,14,0.72) 100%)',
        }}
      />

      {/* Живой снег */}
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

      {/* Центральная ель */}
      <div className="relative w-full h-full flex items-end md:items-center justify-center pb-4 md:pb-0 z-10">
        <div className="relative h-[82dvh] md:h-[94vh] aspect-[3/4] max-w-[96vw]">
          
          {/* Естественный плавный сугроб в основании ствола (врастание в снег) */}
          <div
            className="pointer-events-none absolute bottom-[1.8%] left-1/2 -translate-x-1/2 w-[45%] h-[5.5%] rounded-full z-10"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(14, 25, 41, 0.42) 0%, rgba(14, 25, 41, 0.12) 60%, transparent 80%)',
            }}
          />

          <img
            src="/tree.png"
            alt="Новогодняя ёлка"
            className="w-full h-full object-contain pointer-events-none select-none"
          />

          {/* Плавный снежный нанос, закрывающий край ствола */}
          <div
            className="pointer-events-none absolute bottom-[2.5%] left-1/2 -translate-x-1/2 w-[16%] h-[1.8%] rounded-[100%] z-20 opacity-90"
            style={{
              background: 'linear-gradient(180deg, #dbeafe 0%, #cbd5e1 55%, #94a3b8 100%)',
              filter: 'blur(1.5px)',
              boxShadow: '0 -2px 6px rgba(219, 234, 254, 0.5)',
            }}
          />

          {/* Видео-шары */}
          {ornaments.map((item) => {
            const slot = ORNAMENT_SLOTS[item.slot_index % ORNAMENT_SLOTS.length];
            const isHighlighted = highlightedId === item.id;

            return (
              <div
                key={item.id}
                onClick={() => {
                  if (!isSpinning) {
                    setIsPremiere(false);
                    setActiveOrnament(item);
                  }
                }}
                style={{ top: `${slot.top}%`, left: `${slot.left}%` }}
                className={`ornament-ball absolute cursor-pointer group flex flex-col items-center ${
                  isHighlighted ? 'z-30' : 'z-20'
                }`}
              >
                <div className="w-[1px] h-2 md:h-3 bg-gradient-to-b from-amber-100/10 to-amber-200/75" />
                <GlassBaubleCap />

                <div
                  className={`w-11 h-11 sm:w-14 sm:h-14 md:w-20 md:h-20 rounded-full relative bg-slate-950 transition-all duration-150 ${
                    isHighlighted
                      ? 'scale-125 border-2 border-amber-300'
                      : 'border border-amber-200/45 md:group-hover:scale-125'
                  }`}
                  style={{
                    boxShadow: isHighlighted
                      ? '0 0 32px rgba(251, 191, 36, 0.95), 0 10px 20px rgba(0, 0, 0, 0.8)'
                      : '0 10px 20px rgba(0, 0, 0, 0.72)',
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
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 rounded-full"
                      style={{
                        boxShadow: 'inset 0 0 12px rgba(0, 0, 0, 0.55)',
                      }}
                    />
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

      {/* Кнопка «Случайный тост» (рулетка) */}
      {ornaments.length > 0 && (
        <button
          onClick={runRoulette}
          disabled={isSpinning}
          className="absolute bottom-4 left-4 md:bottom-6 md:left-8 z-30 px-4 py-2.5 rounded-full bg-slate-950/75 hover:bg-slate-900/90 disabled:opacity-50 backdrop-blur-md border border-amber-200/25 text-amber-100 text-xs md:text-sm font-medium flex items-center gap-2 shadow-xl transition"
          title="Запустить рулетку (Пробел)"
        >
          <Dices className={`w-4 h-4 text-amber-300 ${isSpinning ? 'animate-spin' : ''}`} />
          <span>{isSpinning ? 'Выбираем тост...' : 'Случайный тост'}</span>
        </button>
      )}

      {/* Модальное окно просмотра / авто-премьеры */}
      {activeOrnament && (
        <div
          onClick={closeModal}
          className="fixed inset-0 z-40 bg-black/85 flex flex-col items-center justify-center p-6"
        >
          <div onClick={(e) => e.stopPropagation()} className="relative flex flex-col items-center">
            {isPremiere && (
              <div className="mb-3 px-4 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs uppercase tracking-widest">
                Новый шар на ёлке
              </div>
            )}
            <div
              className="relative w-64 h-64 sm:w-72 sm:h-72 md:w-96 md:h-96 rounded-full bg-slate-950 border-2 border-amber-200/50"
              style={{
                boxShadow: '0 25px 70px rgba(0,0,0,0.9)',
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
              </div>
            </div>
            <div className="mt-5 px-5 py-2 md:px-6 md:py-2.5 rounded-full bg-amber-300 text-slate-950 font-bold text-base md:text-xl flex items-center gap-2 shadow-lg">
              <Volume2 className="w-5 h-5" />
              <span>Поздравляет: {activeOrnament.author_name}</span>
            </div>
            <div className="mt-4 flex items-center gap-5">
              <button
                onClick={closeModal}
                className="text-sm text-slate-300 hover:text-white underline"
              >
                Закрыть
              </button>
              <button
                onClick={() => handleDeleteOne(activeOrnament.id)}
                className="text-xs text-slate-500 hover:text-rose-400 transition"
                title="Удалить этот шар (требуется PIN)"
              >
                Удалить шар
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Кнопка полной очистки (защищена PIN-кодом на сервере) */}
      <button
        onClick={handleClearAll}
        className="absolute bottom-4 right-4 z-30 p-2 rounded-lg text-slate-500/50 hover:text-rose-400 transition"
        title="Очистить всю ёлку (требуется PIN)"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
