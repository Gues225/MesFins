import { useEffect, useRef, useState, type ReactNode, type ElementType } from 'react';

/* ============================================================
   useInView — détecte l'entrée d'un élément dans le viewport
   ============================================================ */

export function useInView<T extends HTMLElement = HTMLDivElement>(
  options: { threshold?: number; rootMargin?: string; once?: boolean } = {}
) {
  const { threshold = 0.18, rootMargin = '0px 0px -8% 0px', once = true } = options;
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) obs.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold, rootMargin, once]);

  return { ref, inView };
}

/* ============================================================
   Reveal — wrapper qui révèle son contenu au scroll
   ============================================================ */

export function Reveal({
  children,
  delay = 0,
  className = '',
  as: Tag = 'div',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: ElementType;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const Component = Tag as ElementType;
  return (
    <Component
      ref={ref}
      className={`reveal ${inView ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Component>
  );
}

/* ============================================================
   useCountUp — compte progressivement vers une valeur
   ============================================================ */

export function useCountUp(target: number, duration = 1100, start = true) {
  const [value, setValue] = useState(0);
  const raf = useRef<number | null>(null);
  const from = useRef(0);

  useEffect(() => {
    if (!start) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setValue(target);
      from.current = target;
      return;
    }

    const begin = performance.now();
    const origin = from.current;
    const delta = target - origin;

    const tick = (now: number) => {
      const p = Math.min(1, (now - begin) / duration);
      // easeOutExpo
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      setValue(origin + delta * eased);
      if (p < 1) raf.current = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [target, duration, start]);

  return value;
}

/* ============================================================
   AnimatedNumber — nombre affiché avec animation
   ============================================================ */

export function AnimatedNumber({
  value,
  format,
  duration = 1100,
  className = '',
  prefix = '',
  suffix = '',
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
}) {
  const { ref, inView } = useInView<HTMLSpanElement>({ threshold: 0.1 });
  const display = useCountUp(value, duration, inView);
  const text = format ? format(display) : Math.round(display).toLocaleString('fr-FR');
  return (
    <span ref={ref} className={className}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
}

/* ============================================================
   Sparkline — courbe SVG animée
   ============================================================ */

export function Sparkline({
  data,
  width = 220,
  height = 56,
  color = 'var(--mint-400)',
  fill = true,
  strokeWidth = 2,
}: {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  fill?: boolean;
  strokeWidth?: number;
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.1 });
  if (data.length < 2) return <div ref={ref} style={{ width, height }} />;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pad = 4;

  const pts = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (width - pad * 2) + pad;
    const y = height - pad - ((d - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });

  // Courbe lissée (Catmull-Rom → Bézier)
  let path = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i === 0 ? 0 : i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    path += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2[0]} ${p2[1]}`;
  }

  const areaPath = `${path} L ${pts[pts.length - 1][0]} ${height} L ${pts[0][0]} ${height} Z`;
  const gradId = `spark-${Math.random().toString(36).slice(2, 9)}`;

  return (
    <div ref={ref} style={{ width, height }}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.32" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={areaPath} fill={`url(#${gradId})`} className={inView ? 'anim-fade-in' : 'opacity-0'} style={{ animationDelay: '0.35s' }} />}
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          strokeDasharray: 900,
          strokeDashoffset: inView ? 0 : 900,
          transition: 'stroke-dashoffset 1.5s cubic-bezier(0.22,1,0.36,1)',
        }}
      />
      <circle
        cx={pts[pts.length - 1][0]}
        cy={pts[pts.length - 1][1]}
        r={3.5}
        fill={color}
        style={{ opacity: inView ? 1 : 0, transition: 'opacity 0.4s ease 1.3s' }}
      />
    </svg>
    </div>
  );
}

/* ============================================================
   Donut — anneau de répartition animé
   ============================================================ */

export function Donut({
  segments,
  size = 200,
  thickness = 22,
  centerLabel,
  centerValue,
}: {
  segments: { value: number; color: string; label: string }[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.2 });
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div ref={ref} className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={thickness} />
        {segments.map((seg, i) => {
          const len = (seg.value / total) * c;
          const dash = inView ? len : 0;
          const el = (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={thickness}
              strokeLinecap="butt"
              strokeDasharray={`${dash} ${c - dash}`}
              strokeDashoffset={-offset}
              style={{
                transition: `stroke-dasharray 1.1s cubic-bezier(0.22,1,0.36,1) ${i * 0.1}s`,
              }}
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {centerValue && <span className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>{centerValue}</span>}
        {centerLabel && <span className="text-[0.66rem] uppercase tracking-wider" style={{ color: 'var(--text-lo)' }}>{centerLabel}</span>}
      </div>
    </div>
  );
}

/* ============================================================
   ProgressBar — barre animée
   ============================================================ */

export function ProgressBar({
  value,
  max = 100,
  color = 'var(--mint-400)',
  height = 8,
  delay = 0,
  track = 'rgba(255,255,255,0.07)',
}: {
  value: number;
  max?: number;
  color?: string;
  height?: number;
  delay?: number;
  track?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.1 });
  const pct = Math.max(0, Math.min(100, (value / (max || 1)) * 100));
  return (
    <div
      ref={ref}
      style={{ height, background: track, borderRadius: 999, overflow: 'hidden', width: '100%' }}
    >
      <div
        style={{
          height: '100%',
          width: inView ? `${pct}%` : '0%',
          background: color,
          borderRadius: 999,
          transition: `width 1.15s cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
        }}
      />
    </div>
  );
}

/* ============================================================
   Confetti — petites particules à la réussite d'un objectif
   ============================================================ */

export function burstConfetti(originX: number, originY: number) {
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const colors = ['#47e6a8', '#ffc961', '#a78bfa', '#5fb8ff', '#ff8a7a'];
  const count = 26;
  const layer = document.createElement('div');
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999';
  document.body.appendChild(layer);

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    const size = 6 + Math.random() * 6;
    p.style.cssText = `position:absolute;left:${originX}px;top:${originY}px;width:${size}px;height:${size}px;border-radius:${
      Math.random() > 0.5 ? '50%' : '2px'
    };background:${colors[i % colors.length]};will-change:transform,opacity;`;
    layer.appendChild(p);

    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
    const dist = 70 + Math.random() * 130;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 40;

    p.animate(
      [
        { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
        {
          transform: `translate(${dx}px,${dy + 130}px) scale(0.3) rotate(${Math.random() * 540}deg)`,
          opacity: 0,
        },
      ],
      { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(0.22,1,0.36,1)', fill: 'forwards' }
    );
  }
  setTimeout(() => layer.remove(), 1600);
}
