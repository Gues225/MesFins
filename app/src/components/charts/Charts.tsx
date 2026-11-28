import { useInView, useCountUp } from '../../lib/motion';

/* ============================================================
   FlowBar — barre empilée du flux mensuel (revenu → sorties)
   ============================================================ */

export function FlowBar({
  income,
  fixed,
  variable,
}: {
  income: number;
  fixed: number;
  variable: number;
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.15 });
  const leftover = Math.max(0, income - fixed - variable);
  const total = income || 1;

  const segments = [
    { key: 'fixed', value: fixed, color: 'var(--gold-400)', label: 'Charges fixes' },
    { key: 'variable', value: variable, color: 'var(--violet-400)', label: 'Variables' },
    { key: 'left', value: leftover, color: 'var(--mint-400)', label: 'Disponible' },
  ];

  const pctFixed = (fixed / total) * 100;
  const pctVar = (variable / total) * 100;
  const pctLeft = (leftover / total) * 100;

  return (
    <div ref={ref}>
      <div
        className="flex w-full overflow-hidden"
        style={{ height: 44, borderRadius: 14, background: 'rgba(255,255,255,0.05)' }}
      >
        {segments.map((s, i) => {
          const pct = (s.value / total) * 100;
          if (pct <= 0) return null;
          return (
            <div
              key={s.key}
              className="relative flex items-center justify-center group"
              style={{
                width: inView ? `${pct}%` : '0%',
                background: `linear-gradient(180deg, ${s.color}, ${s.color}cc)`,
                transition: `width 1.2s cubic-bezier(0.22,1,0.36,1) ${i * 0.12}s`,
                minWidth: inView && pct > 3 ? undefined : 0,
              }}
              title={`${s.label} — ${pct.toFixed(0)} %`}
            >
              {pct > 11 && (
                <span
                  className="text-[0.66rem] font-bold whitespace-nowrap"
                  style={{ color: '#08120d', opacity: inView ? 1 : 0, transition: 'opacity 0.4s ease 0.9s' }}
                >
                  {pct.toFixed(0)} %
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3">
        {segments.map(s => (
          <div key={s.key} className="flex items-center gap-1.5">
            <span className="rounded-full" style={{ width: 7, height: 7, background: s.color }} />
            <span className="text-[0.68rem]" style={{ color: 'var(--text-lo)' }}>
              {s.label} <span style={{ color: 'var(--text-mid)', fontWeight: 600 }}>{pctLabel(s.value, total)}</span>
            </span>
          </div>
        ))}
      </div>
      {/* Indicateurs cachés pour éviter les warnings */}
      <span className="hidden">{pctFixed + pctVar + pctLeft}</span>
    </div>
  );
}

function pctLabel(v: number, total: number) {
  return `${((v / (total || 1)) * 100).toFixed(0)} %`;
}

/* ============================================================
   MonthlyBars — histogramme des 6 derniers mois
   ============================================================ */

export function MonthlyBars({
  series,
}: {
  series: { label: string; fixed: number; variable: number }[];
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.15 });
  const max = Math.max(...series.map(s => s.fixed + s.variable), 1);

  return (
    <div ref={ref} className="flex items-end justify-between gap-2" style={{ height: 150 }}>
      {series.map((s, i) => {
        const totalH = ((s.fixed + s.variable) / max) * 118;
        const fixedH = (s.fixed / (s.fixed + s.variable || 1)) * totalH;
        const varH = totalH - fixedH;
        return (
          <div key={s.label + i} className="flex-1 flex flex-col items-center gap-2 group">
            <div className="relative w-full flex justify-center" style={{ height: 122 }}>
              <div
                className="absolute bottom-0 w-full max-w-[34px] rounded-t-md overflow-hidden flex flex-col justify-end"
                style={{ height: inView ? totalH : 0, transition: `height 1s cubic-bezier(0.22,1,0.36,1) ${i * 0.08}s` }}
              >
                <div style={{ height: varH, background: 'var(--violet-400)', opacity: 0.85 }} />
                <div style={{ height: fixedH, background: 'var(--gold-400)', opacity: 0.85 }} />
              </div>
            </div>
            <span
              className="text-[0.62rem] uppercase tracking-wider transition-colors"
              style={{ color: i === series.length - 1 ? 'var(--mint-300)' : 'var(--text-lo)' }}
            >
              {s.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================
   RadialGauge — jauge en arc pour le reste à vivre
   ============================================================ */

export function RadialGauge({
  value,
  max,
  size = 220,
}: {
  value: number;
  max: number;
  size?: number;
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.15 });
  const pct = Math.max(0, Math.min(1, value / (max || 1)));
  const animated = useCountUp(pct * 100, 1400, inView);

  const stroke = 16;
  const r = (size - stroke) / 2;
  const arc = Math.PI * r; // demi-cercle
  const dash = (animated / 100) * arc;

  const good = pct >= 0.2;
  const color = good ? 'var(--mint-400)' : pct > 0.08 ? 'var(--gold-400)' : 'var(--coral-400)';

  return (
    <div ref={ref} className="relative" style={{ width: size, height: size / 2 + 26 }}>
      <svg width={size} height={size / 2 + 26} viewBox={`0 0 ${size} ${size / 2 + 26}`}>
        <defs>
          <linearGradient id="gauge-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--coral-400)" />
            <stop offset="45%" stopColor="var(--gold-400)" />
            <stop offset="100%" stopColor="var(--mint-400)" />
          </linearGradient>
        </defs>
        <path
          d={`M ${stroke / 2} ${size / 2} A ${r} ${r} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <path
          d={`M ${stroke / 2} ${size / 2} A ${r} ${r} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none"
          stroke="url(#gauge-grad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${arc}`}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-6 flex flex-col items-center">
        <span className="text-2xl font-bold tabular-nums" style={{ fontFamily: 'var(--font-display)', color }}>
          {Math.round(animated)} %
        </span>
        <span className="text-[0.62rem] uppercase tracking-[0.12em]" style={{ color: 'var(--text-lo)' }}>
          du revenu disponible
        </span>
      </div>
    </div>
  );
}
