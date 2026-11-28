import { useState, useEffect } from 'react';
import { formatFCFA } from '../../utils';
import { buildDemoData } from '../../lib/demoData';
import { buildVerdict } from '../../lib/coach';
import { computeSummary } from '../../utils';
import { AnimatedNumber, Donut, ProgressBar } from '../../lib/motion';

/* ============================================================
   Maquette téléphone animée pour la landing page
   ============================================================ */

export default function DemoPhone({ variant = 'dashboard' }: { variant?: 'dashboard' | 'coach' }) {
  const demo = buildDemoData();
  const summary = computeSummary(demo);
  const verdict = buildVerdict(demo);

  const [typed, setTyped] = useState('');
  const [showReply, setShowReply] = useState(false);

  const question = 'Je peux sortir ce week-end ?';
  const reply = `Tu peux monter à ${formatFCFA(Math.round(verdict.safeToSpend / 3))} ce week-end. Au-delà, ton épargne du mois est touchée.`;

  useEffect(() => {
    if (variant !== 'coach') return;
    let i = 0;
    setTyped('');
    setShowReply(false);
    const typeTimer = setInterval(() => {
      i += 1;
      setTyped(question.slice(0, i));
      if (i >= question.length) {
        clearInterval(typeTimer);
        setTimeout(() => setShowReply(true), 400);
      }
    }, 62);
    return () => clearInterval(typeTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  const donutSegments = [
    { value: 32, color: '#22c55e', label: 'Alimentation' },
    { value: 26, color: '#8b5cf6', label: 'Loisirs' },
    { value: 21, color: '#f59e0b', label: 'Transport' },
    { value: 14, color: '#5fb8ff', label: 'Vêtements' },
    { value: 7, color: '#ec4899', label: 'Autres' },
  ];

  return (
    <div className="relative mx-auto" style={{ maxWidth: 340 }}>
      {/* Halo derrière */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 50% 40%, rgba(23,209,138,0.28), transparent 62%)',
          filter: 'blur(50px)',
          transform: 'scale(1.15)',
        }}
      />

      {/* Châssis */}
      <div
        className="relative rounded-[36px] overflow-hidden"
        style={{
          background: 'linear-gradient(160deg, #131c30, #0a1020)',
          border: '1px solid rgba(255,255,255,0.13)',
          boxShadow: '0 40px 90px -30px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,255,255,0.09)',
          padding: '9px',
        }}
      >
        <div className="rounded-[28px] overflow-hidden relative" style={{ background: '#070b14', minHeight: 560 }}>
          {/* Encoche */}
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-10 rounded-full" style={{ width: 74, height: 18, background: '#04070d' }} />

          {/* Barre statut */}
          <div className="flex items-center justify-between px-5 pt-3.5 pb-2 text-[0.6rem]" style={{ color: 'var(--text-lo)' }}>
            <span>9:41</span>
            <span className="tracking-wider">▮▮▮ ⌁</span>
          </div>

          {/* En-tête app */}
          <div className="px-4 pt-2 pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-md flex items-center justify-center text-[0.6rem] font-bold"
                  style={{ background: 'linear-gradient(135deg, var(--mint-300), var(--mint-600))', color: '#04140e' }}
                >
                  M
                </div>
                <span className="text-[0.78rem] font-bold">MesFins</span>
              </div>
              <span className="pill pill-mint" style={{ fontSize: '0.55rem', padding: '0.12rem 0.42rem' }}>
                <span className="dot dot-mint" style={{ width: 4, height: 4 }} /> {verdict.band}
              </span>
            </div>
          </div>

          {variant === 'dashboard' ? (
            <div className="px-4 space-y-3">
              {/* Carte principale */}
              <div
                className="rounded-2xl p-4 relative overflow-hidden"
                style={{ background: 'linear-gradient(145deg, rgba(23,209,138,0.16), rgba(95,184,255,0.08))', border: '1px solid rgba(71,230,168,0.22)' }}
              >
                <p className="text-[0.56rem] uppercase tracking-[0.14em] mb-1" style={{ color: 'var(--mint-300)' }}>
                  Reste à vivre
                </p>
                <p className="text-[1.35rem] font-bold tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
                  <AnimatedNumber value={Math.max(0, summary.leftover)} format={n => new Intl.NumberFormat('fr-FR').format(Math.round(n))} />
                  <span className="text-[0.6rem] ml-1" style={{ color: 'var(--text-lo)' }}>FCFA</span>
                </p>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="text-[0.58rem] font-semibold" style={{ color: 'var(--mint-400)' }}>✦ Safe to spend</span>
                  <span className="text-[0.62rem] font-bold">{formatFCFA(verdict.safeToSpend)}</span>
                  <span className="text-[0.55rem]" style={{ color: 'var(--text-lo)' }}>/ semaine</span>
                </div>
              </div>

              {/* Flux */}
              <div className="rounded-2xl p-3.5" style={{ background: 'rgba(255,255,255,0.035)', border: '1px solid var(--stroke)' }}>
                <p className="text-[0.56rem] uppercase tracking-[0.12em] mb-2" style={{ color: 'var(--text-lo)' }}>Flux du mois</p>
                <div className="flex rounded-md overflow-hidden" style={{ height: 20 }}>
                  <div style={{ width: '34%', background: 'var(--gold-400)' }} />
                  <div style={{ width: '18%', background: 'var(--violet-400)' }} />
                  <div style={{ width: '48%', background: 'var(--mint-400)' }} />
                </div>
                <div className="flex justify-between mt-1.5 text-[0.52rem]" style={{ color: 'var(--text-lo)' }}>
                  <span>Fixes 34 %</span>
                  <span>Var. 18 %</span>
                  <span style={{ color: 'var(--mint-300)' }}>Libre 48 %</span>
                </div>
              </div>

              {/* Répartition */}
              <div className="rounded-2xl p-3.5 flex items-center gap-3" style={{ background: 'rgba(255,255,255,0.035)', border: '1px solid var(--stroke)' }}>
                <Donut segments={donutSegments} size={72} thickness={10} />
                <div className="flex-1 space-y-1">
                  {donutSegments.slice(0, 4).map(s => (
                    <div key={s.label} className="flex items-center gap-1.5">
                      <span className="rounded-full flex-shrink-0" style={{ width: 5, height: 5, background: s.color }} />
                      <span className="text-[0.55rem] flex-1" style={{ color: 'var(--text-mid)' }}>{s.label}</span>
                      <span className="text-[0.52rem]" style={{ color: 'var(--text-lo)' }}>{s.value} %</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Objectif */}
              <div className="rounded-2xl p-3.5" style={{ background: 'rgba(255,255,255,0.035)', border: '1px solid var(--stroke)' }}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[0.58rem] font-medium">Fonds de sécurité</span>
                  <span className="text-[0.55rem]" style={{ color: 'var(--text-lo)' }}>40 %</span>
                </div>
                <ProgressBar value={40} color="var(--mint-400)" height={5} />
              </div>

              {/* Nav barre */}
              <div className="flex justify-around pt-2 pb-4 border-t mt-2" style={{ borderColor: 'var(--stroke)' }}>
                {['◧', '↙', '◇', '✦', '⚙'].map((ic, i) => (
                  <span key={ic} className="text-sm" style={{ color: i === 0 ? 'var(--mint-400)' : 'var(--text-lo)', opacity: i === 0 ? 1 : 0.5 }}>
                    {ic}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            /* Variante coach */
            <div className="px-4 pb-5">
              <div
                className="rounded-2xl p-3.5 mb-3"
                style={{ background: 'linear-gradient(145deg, rgba(139,92,246,0.16), rgba(23,209,138,0.1))', border: '1px solid rgba(167,139,250,0.25)' }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[0.9rem]">✦</span>
                  <span className="text-[0.62rem] font-semibold">Coach MesFins</span>
                </div>
                <p className="text-[0.66rem] leading-relaxed" style={{ color: 'var(--text-mid)' }}>
                  {verdict.headline}
                </p>
              </div>

              {/* Question tapée */}
              <div className="flex justify-end mb-2">
                <div
                  className="px-3 py-2 text-[0.65rem] max-w-[80%]"
                  style={{ background: 'linear-gradient(135deg, var(--mint-400), var(--mint-600))', color: '#04140e', borderRadius: '12px 12px 3px 12px', fontWeight: 500 }}
                >
                  {typed}
                  {typed.length < question.length && <span className="inline-block w-[1px] h-3 ml-0.5 align-middle" style={{ background: '#04140e', animation: 'pulseSoft 0.9s infinite' }} />}
                </div>
              </div>

              {/* Réponse */}
              {showReply && (
                <div className="flex justify-start anim-fade-up">
                  <div
                    className="px-3 py-2.5 text-[0.65rem] leading-relaxed max-w-[88%]"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--stroke)', borderRadius: '12px 12px 12px 3px', color: 'var(--text-mid)' }}
                  >
                    {reply}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              <div className="flex flex-wrap gap-1.5 mt-4">
                {['Combien épargner ?', 'Où je dépense trop ?', 'Un crédit ?'].map(s => (
                  <span
                    key={s}
                    className="text-[0.55rem] px-2 py-1 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--stroke)', color: 'var(--text-lo)' }}
                  >
                    {s}
                  </span>
                ))}
              </div>

              {/* Saisie */}
              <div
                className="flex items-center gap-2 mt-3 px-3 py-2 rounded-full"
                style={{ background: 'rgba(7,11,20,0.6)', border: '1px solid var(--stroke)' }}
              >
                <span className="text-[0.58rem] flex-1" style={{ color: 'var(--text-lo)' }}>Pose ta question…</span>
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[0.55rem]"
                  style={{ background: 'var(--mint-400)', color: '#04140e', fontWeight: 700 }}
                >
                  ↑
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Badge flottant safe-to-spend */}
      <div
        className="absolute -left-6 top-1/3 glass-strong px-3 py-2 hidden sm:block anim-float"
        style={{ animationDelay: '1s', boxShadow: 'var(--shadow-lg)' }}
      >
        <p className="text-[0.52rem] uppercase tracking-wider" style={{ color: 'var(--text-lo)' }}>Cette semaine</p>
        <p className="text-[0.8rem] font-bold" style={{ color: 'var(--mint-300)' }}>{formatFCFA(verdict.safeToSpend)}</p>
      </div>

      {/* Badge flottant score */}
      <div
        className="absolute -right-5 bottom-24 glass-strong px-3 py-2 hidden sm:block anim-float"
        style={{ animationDelay: '2.2s', boxShadow: 'var(--shadow-lg)' }}
      >
        <p className="text-[0.52rem] uppercase tracking-wider" style={{ color: 'var(--text-lo)' }}>Score santé</p>
        <p className="text-[0.8rem] font-bold" style={{ color: 'var(--violet-400)' }}>{verdict.score}/100</p>
      </div>
    </div>
  );
}
