import { useState } from 'react';
import { useStore } from '../store';
import { formatFCFA } from '../utils';

/* ============================================================
   Onboarding en 3 étapes, animé et sans friction
   ============================================================ */

const OBJECTIFS = [
  { id: 'securite', icon: '🛡️', label: 'Un coussin de sécurité' },
  { id: 'projet', icon: '✈️', label: 'Un projet concret' },
  { id: 'sortir', icon: '📉', label: 'Sortir du découvert' },
  { id: 'suivre', icon: '👁️', label: 'Juste voir clair' },
];

export default function Onboarding() {
  const { startFresh, loadDemo, completeOnboarding } = useStore();
  const [step, setStep] = useState(0);
  const [income, setIncome] = useState('');
  const [objectif, setObjectif] = useState<string | null>(null);

  const canNext = step === 0 || (step === 1 && income.trim().length > 0) || (step === 2 && objectif !== null);

  const finish = () => {
    completeOnboarding();
    // On conserve le revenu saisi à l'étape 1 (0 s'il n'a pas été rempli).
    startFresh({ income: Number(income) || undefined });
  };

  const steps = [
    /* ---------- Étape 1 : promesse ---------- */
    <div key="s0" className="text-center max-w-md mx-auto">
      <div
        className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center text-2xl anim-float"
        style={{ background: 'linear-gradient(135deg, var(--mint-300), var(--mint-600))', color: '#04140e', fontWeight: 800 }}
      >
        M
      </div>
      <h1 className="text-[1.9rem] font-bold mb-3 leading-tight">
        On va répondre à une seule question.
      </h1>
      <p className="text-[0.95rem] leading-relaxed mb-8" style={{ color: 'var(--text-mid)' }}>
        <span className="text-gradient-mint font-semibold">Combien peux-tu dépenser</span> sans mettre
        en danger ton loyer, tes charges et tes projets ?
      </p>
      <div className="grid gap-2.5 text-left">
        {[
          ['2 minutes', 'Pas de compte, pas de carte bancaire'],
          ['Sur ton appareil', 'Aucune donnée envoyée sur internet'],
          ['3 gestes', 'Pour enregistrer une dépense ensuite'],
        ].map(([t, d]) => (
          <div key={t} className="flex items-start gap-3 glass px-4 py-3">
            <span style={{ color: 'var(--mint-400)', fontSize: '0.8rem', marginTop: 2 }}>✓</span>
            <div>
              <p className="text-[0.82rem] font-semibold">{t}</p>
              <p className="text-[0.72rem]" style={{ color: 'var(--text-lo)' }}>{d}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 mt-8">
        <button className="btn btn-ghost text-[0.82rem]" onClick={finish}>Plus tard</button>
        <button className="btn btn-primary flex-1" onClick={() => setStep(1)}>
          Continuer
        </button>
      </div>
    </div>,

    /* ---------- Étape 2 : revenu ---------- */
    <div key="s1" className="max-w-md mx-auto">
      <p className="text-[0.66rem] uppercase tracking-[0.16em] mb-2" style={{ color: 'var(--mint-300)' }}>
        Étape 1 sur 2
      </p>
      <h1 className="text-[1.8rem] font-bold mb-2">Ton revenu net mensuel</h1>
      <p className="text-[0.9rem] mb-7" style={{ color: 'var(--text-mid)' }}>
        Celui qui tombe réellement sur ton compte. Une estimation suffit.
      </p>

      <label className="label">Montant en FCFA</label>
      <div className="relative mb-4">
        <input
          type="number"
          value={income}
          onChange={e => setIncome(e.target.value)}
          placeholder="850000"
          autoFocus
          className="field"
          style={{ fontSize: '1.25rem', fontWeight: 700, padding: '0.9rem 1rem' }}
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[0.8rem]" style={{ color: 'var(--text-lo)' }}>
          FCFA
        </span>
      </div>

      {income && Number(income) > 0 && (
        <p className="text-[0.8rem] mb-5 anim-fade-in" style={{ color: 'var(--mint-300)' }}>
          {formatFCFA(Number(income))} — c'est noté.
        </p>
      )}

      <div className="flex flex-wrap gap-1.5 mb-7">
        {[250000, 500000, 850000, 1200000].map(v => (
          <button
            key={v}
            onClick={() => setIncome(String(v))}
            className="text-[0.72rem] px-2.5 py-1.5 rounded-full transition-all duration-300 hover:scale-105"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--stroke)', color: 'var(--text-mid)' }}
          >
            {formatFCFA(v).replace(' FCFA', '')}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button className="btn btn-ghost text-[0.82rem]" onClick={finish}>Plus tard</button>
        <button
          className="btn btn-primary flex-1"
          disabled={!canNext}
          style={{ opacity: canNext ? 1 : 0.4 }}
          onClick={() => setStep(2)}
        >
          Continuer
        </button>
      </div>
    </div>,

    /* ---------- Étape 3 : objectif ---------- */
    <div key="s2" className="max-w-md mx-auto">
      <p className="text-[0.66rem] uppercase tracking-[0.16em] mb-2" style={{ color: 'var(--mint-300)' }}>
        Étape 2 sur 2
      </p>
      <h1 className="text-[1.8rem] font-bold mb-2">Ton objectif principal</h1>
      <p className="text-[0.9rem] mb-7" style={{ color: 'var(--text-mid)' }}>
        Pour que le coach adapte ses conseils à ce qui compte pour toi.
      </p>

      <div className="grid grid-cols-2 gap-2.5 mb-8">
        {OBJECTIFS.map(o => (
          <button
            key={o.id}
            onClick={() => setObjectif(o.id)}
            className="p-4 rounded-xl text-left transition-all duration-300 hover:-translate-y-0.5 text-left"
            style={{
              background: objectif === o.id ? 'rgba(23,209,138,0.1)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${objectif === o.id ? 'rgba(71,230,168,0.5)' : 'var(--stroke)'}`,
            }}
          >
            <span className="text-xl block mb-2">{o.icon}</span>
            <span className="text-[0.8rem] font-medium leading-snug block">{o.label}</span>
          </button>
        ))}
      </div>

      <button
        className="btn btn-primary w-full"
        disabled={!canNext}
        style={{ opacity: canNext ? 1 : 0.4 }}
        onClick={finish}
      >
        Créer mon espace
      </button>

      <button
        onClick={() => { completeOnboarding(); loadDemo(); }}
        className="w-full text-center text-[0.78rem] mt-5 transition-colors duration-300"
        style={{ color: 'var(--text-lo)' }}
        onMouseEnter={e => { e.currentTarget.style.color = 'var(--mint-300)'; }}
        onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-lo)'; }}
      >
        Ou explorer avec des données de démo →
      </button>
    </div>,
  ];

  return (
    <div className="min-h-screen flex flex-col relative z-10">
      {/* Progression */}
      <div className="h-[2px] w-full" style={{ background: 'var(--stroke)' }}>
        <div
          className="h-full"
          style={{
            width: `${((step + 1) / steps.length) * 100}%`,
            background: 'linear-gradient(90deg, var(--mint-500), var(--mint-300))',
            transition: 'width 0.6s cubic-bezier(0.22,1,0.36,1)',
          }}
        />
      </div>

      <div className="flex-1 flex items-center justify-center px-5 py-12">
        <div key={step} className="w-full anim-fade-up">
          {steps[step]}
        </div>
      </div>

      {step > 0 && (
        <div className="pb-8 text-center">
          <button
            onClick={() => setStep(step - 1)}
            className="text-[0.76rem] transition-colors"
            style={{ color: 'var(--text-lo)' }}
          >
            ← Retour
          </button>
        </div>
      )}
    </div>
  );
}
