import type { ReactNode } from 'react';
import { AnimatedNumber, useInView } from '../../lib/motion';

/* ============================================================
   ScoreRing — anneau de score animé
   ============================================================ */

export function ScoreRing({
  score,
  size = 168,
  stroke = 12,
  tone = 'good',
  label,
}: {
  score: number;
  size?: number;
  stroke?: number;
  tone?: 'good' | 'warn' | 'bad' | 'info';
  label?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.2 });
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score));
  const dash = (pct / 100) * c;

  const color =
    tone === 'good' ? 'var(--mint-400)' :
    tone === 'warn' ? 'var(--gold-400)' :
    tone === 'bad' ? 'var(--coral-400)' : 'var(--sky-400)';

  const gradId = `ring-${tone}`;

  return (
    <div ref={ref} className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.55" />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${inView ? dash : 0} ${c}`}
          style={{ transition: 'stroke-dasharray 1.5s cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <AnimatedNumber
          value={score}
          duration={1500}
          className="text-4xl font-bold"
          format={n => String(Math.round(n))}
        />
        {label && (
          <span className="text-[0.66rem] uppercase tracking-[0.16em] mt-1" style={{ color: 'var(--text-lo)' }}>
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   KpiTile — tuile KPI avec chiffre animé
   ============================================================ */

export function KpiTile({
  label,
  value,
  suffix,
  sub,
  accent = 'mint',
  icon,
  trend,
  delay = 0,
}: {
  label: string;
  value: number;
  suffix?: string;
  sub?: string;
  accent?: 'mint' | 'gold' | 'violet' | 'coral' | 'sky';
  icon?: ReactNode;
  trend?: { value: number; label: string };
  delay?: number;
}) {
  const colorVar = {
    mint: 'var(--mint-400)',
    gold: 'var(--gold-400)',
    violet: 'var(--violet-400)',
    coral: 'var(--coral-400)',
    sky: 'var(--sky-400)',
  }[accent];

  return (
    <div
      className="glass card-hover p-5 relative overflow-hidden anim-fade-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div
        className="absolute -top-16 -right-16 w-40 h-40 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${colorVar}, transparent 66%)`, opacity: 0.14 }}
      />
      <div className="flex items-center gap-2 mb-3 relative">
        {icon && <span className="text-base opacity-90">{icon}</span>}
        <span className="text-[0.7rem] font-semibold uppercase tracking-[0.1em]" style={{ color: 'var(--text-lo)' }}>
          {label}
        </span>
      </div>
      <div className="flex items-baseline gap-1.5 relative">
        <AnimatedNumber
          value={value}
          className="text-2xl font-bold tabular-nums"
          format={n => new Intl.NumberFormat('fr-FR').format(Math.round(n))}
        />
        {suffix && <span className="text-xs font-medium" style={{ color: 'var(--text-lo)' }}>{suffix}</span>}
      </div>
      {sub && <p className="text-xs mt-1.5 relative" style={{ color: 'var(--text-lo)' }}>{sub}</p>}
      {trend && (
        <div className="flex items-center gap-1 mt-2.5 relative">
          <span style={{ color: trend.value >= 0 ? 'var(--mint-400)' : 'var(--coral-400)', fontSize: '0.72rem', fontWeight: 600 }}>
            {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value).toFixed(0)} %
          </span>
          <span style={{ color: 'var(--text-lo)', fontSize: '0.68rem' }}>{trend.label}</span>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   SectionCard — carte de section
   ============================================================ */

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className = '',
  padding = 'p-6',
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  padding?: string;
}) {
  return (
    <div className={`glass ${padding} ${className}`}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            {title && <h3 className="text-base font-semibold" style={{ letterSpacing: '-0.02em' }}>{title}</h3>}
            {subtitle && <p className="text-xs mt-1" style={{ color: 'var(--text-lo)' }}>{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

/* ============================================================
   HealthMeter — jauge horizontale à paliers
   ============================================================ */

export function HealthMeter({
  label,
  value,
  target,
  tone,
  suffix = '%',
}: {
  label: string;
  value: number;
  target: string;
  tone: 'good' | 'warn' | 'bad' | 'info';
  suffix?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.1 });
  const color =
    tone === 'good' ? 'var(--mint-400)' :
    tone === 'warn' ? 'var(--gold-400)' :
    tone === 'bad' ? 'var(--coral-400)' : 'var(--sky-400)';
  const pct = Math.max(0, Math.min(100, value));

  return (
    <div ref={ref}>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-xs font-medium" style={{ color: 'var(--text-mid)' }}>{label}</span>
        <AnimatedNumber
          value={value}
          className="text-sm font-bold tabular-nums"
          format={n => `${n.toFixed(1)}${suffix}`}
        />
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
        <div
          className="h-full rounded-full"
          style={{
            width: inView ? `${pct}%` : '0%',
            background: `linear-gradient(90deg, ${color}88, ${color})`,
            transition: 'width 1.2s cubic-bezier(0.22,1,0.36,1)',
          }}
        />
      </div>
      <p className="text-[0.66rem] mt-1.5" style={{ color: 'var(--text-lo)' }}>{target}</p>
    </div>
  );
}

/* ============================================================
   EmptyState — état vide engageant
   ============================================================ */

export function EmptyState({
  icon,
  title,
  body,
  cta,
  onAction,
}: {
  icon: string;
  title: string;
  body: string;
  cta?: string;
  onAction?: () => void;
}) {
  return (
    <div className="text-center py-12 px-6 anim-scale-in">
      <div
        className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center text-2xl anim-float"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--stroke)' }}
      >
        {icon}
      </div>
      <h3 className="text-base font-semibold mb-2">{title}</h3>
      <p className="text-sm max-w-xs mx-auto mb-5" style={{ color: 'var(--text-mid)' }}>{body}</p>
      {cta && onAction && (
        <button onClick={onAction} className="btn btn-primary text-sm">{cta}</button>
      )}
    </div>
  );
}
