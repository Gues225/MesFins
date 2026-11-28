import type { AppData } from '../../types';
import { buildVerdict, type Insight } from '../../lib/coach';
import { Reveal } from '../../lib/motion';

const toneStyle = {
  good: { dot: 'dot-mint', pill: 'pill-mint', label: 'Positif' },
  warn: { dot: 'dot-gold', pill: 'pill-gold', label: 'À surveiller' },
  bad: { dot: 'dot-coral', pill: 'pill-coral', label: 'Action requise' },
  info: { dot: 'dot-mint', pill: 'pill-violet', label: 'Info' },
} as const;

function InsightCard({ insight, index }: { insight: Insight; index: number }) {
  const s = toneStyle[insight.tone];
  return (
    <Reveal delay={index * 70}>
      <div className="glass card-hover p-5 relative overflow-hidden group">
        <div
          className="absolute left-0 top-0 bottom-0 w-[3px] transition-all duration-500 group-hover:w-[5px]"
          style={{
            background:
              insight.tone === 'good' ? 'var(--mint-400)' :
              insight.tone === 'warn' ? 'var(--gold-400)' :
              insight.tone === 'bad' ? 'var(--coral-400)' : 'var(--violet-400)',
          }}
        />
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <h4 className="text-sm font-semibold leading-snug">{insight.title}</h4>
          <span className={`pill ${s.pill}`} style={{ fontSize: '0.6rem', padding: '0.15rem 0.5rem', flexShrink: 0 }}>
            {s.label}
          </span>
        </div>
        <p className="text-[0.83rem] leading-relaxed mb-3" style={{ color: 'var(--text-mid)' }}>
          {insight.body}
        </p>
        {insight.metric && (
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>{insight.metric.value}</span>
            <span className="text-[0.7rem]" style={{ color: 'var(--text-lo)' }}>{insight.metric.label}</span>
          </div>
        )}
        {insight.action && (
          <div
            className="flex items-start gap-2 pt-3 border-t text-[0.78rem]"
            style={{ borderColor: 'var(--stroke)', color: 'var(--mint-300)' }}
          >
            <span style={{ flexShrink: 0 }}>→</span>
            <span>{insight.action}</span>
          </div>
        )}
      </div>
    </Reveal>
  );
}

export default function InsightsView({ data }: { data: AppData }) {
  const verdict = buildVerdict(data);
  const urgent = verdict.insights.filter(i => i.tone === 'bad' || i.tone === 'warn');
  const positive = verdict.insights.filter(i => i.tone === 'good' || i.tone === 'info');

  return (
    <div className="space-y-8">
      {/* Plan d'action */}
      <Reveal>
        <div className="glass-strong p-6 relative overflow-hidden">
          <div
            className="absolute -top-20 -left-20 w-56 h-56 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, var(--mint-500), transparent 68%)', opacity: 0.12 }}
          />
          <div className="relative">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--mint-300)' }}>
                Ton plan du mois
              </span>
            </div>
            <h2 className="text-xl font-semibold mb-5">3 étapes, rien de plus</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {verdict.plan.map((p, i) => (
                <div
                  key={p.step}
                  className="rounded-xl p-4 transition-all duration-400 hover:translate-y-[-2px]"
                  style={{
                    background: p.done ? 'rgba(23,209,138,0.07)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${p.done ? 'rgba(23,209,138,0.25)' : 'var(--stroke)'}`,
                  }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[0.62rem] font-bold"
                      style={{
                        background: p.done ? 'var(--mint-400)' : 'rgba(255,255,255,0.08)',
                        color: p.done ? '#04140e' : 'var(--text-lo)',
                      }}
                    >
                      {p.done ? '✓' : i + 1}
                    </span>
                    <span className="text-[0.78rem] font-semibold">{p.step}</span>
                  </div>
                  <p className="text-[0.76rem] leading-relaxed" style={{ color: 'var(--text-mid)' }}>{p.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      {/* Urgences */}
      {urgent.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <h3 className="text-sm font-semibold uppercase tracking-[0.1em]" style={{ color: 'var(--gold-400)' }}>
              À traiter
            </h3>
            <span className="pill pill-gold" style={{ fontSize: '0.62rem', padding: '0.1rem 0.45rem' }}>{urgent.length}</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {urgent.map((i, idx) => <InsightCard key={i.id} insight={i} index={idx} />)}
          </div>
        </div>
      )}

      {/* Positif */}
      {positive.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <h3 className="text-sm font-semibold uppercase tracking-[0.1em]" style={{ color: 'var(--mint-300)' }}>
              Ce qui va bien & à savoir
            </h3>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {positive.map((i, idx) => <InsightCard key={i.id} insight={i} index={idx} />)}
          </div>
        </div>
      )}

      {verdict.insights.length === 0 && (
        <div className="glass p-12 text-center">
          <p className="text-3xl mb-3">✦</p>
          <p className="text-sm" style={{ color: 'var(--text-mid)' }}>
            Ajoute des revenus et des dépenses pour que je puisse t'analyser.
          </p>
        </div>
      )}
    </div>
  );
}
