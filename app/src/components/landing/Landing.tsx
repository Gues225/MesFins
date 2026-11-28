import { useState, useEffect } from 'react';
import {
  brand, heroStats, painPoints, features, comparison,
  steps, testimonials, faq, pricing, logos,
} from '../../lib/marketing';
import { Reveal, AnimatedNumber, useInView } from '../../lib/motion';
import DemoPhone from './DemoPhone';

/* ============================================================
   Navigation
   ============================================================ */

function Nav({ onEnter }: { onEnter: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '#probleme', label: 'Le problème' },
    { href: '#produit', label: 'Le produit' },
    { href: '#comparaison', label: 'Comparatif' },
    { href: '#prix', label: 'Tarifs' },
    { href: '#faq', label: 'FAQ' },
  ];

  return (
    <header
      className="fixed top-0 inset-x-0 z-50 transition-all duration-500"
      style={{
        background: scrolled ? 'rgba(7, 11, 20, 0.82)' : 'transparent',
        backdropFilter: scrolled ? 'blur(18px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--stroke)' : '1px solid transparent',
        paddingTop: scrolled ? '0.6rem' : '1.1rem',
        paddingBottom: scrolled ? '0.6rem' : '1.1rem',
      }}
    >
      <div className="mx-auto px-5 flex items-center justify-between" style={{ maxWidth: 'var(--shell-max)' }}>
        <a href="#top" className="flex items-center gap-2.5 group">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform duration-500 group-hover:rotate-[10deg]"
            style={{ background: 'linear-gradient(135deg, var(--mint-300), var(--mint-600))' }}
          >
            <span style={{ color: '#04140e', fontWeight: 800, fontSize: '0.95rem' }}>M</span>
          </div>
          <span className="font-bold text-[1.02rem]" style={{ fontFamily: 'var(--font-display)' }}>{brand.name}</span>
        </a>

        <nav className="hidden md:flex items-center gap-7">
          {links.map(l => (
            <a
              key={l.href}
              href={l.href}
              className="text-[0.82rem] font-medium transition-colors duration-300"
              style={{ color: 'var(--text-mid)' }}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-hi)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-mid)'; }}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={onEnter} className="btn btn-primary text-[0.82rem]" style={{ padding: '0.55rem 1.1rem' }}>
            Ouvrir l'app
          </button>
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ border: '1px solid var(--stroke)' }}
            aria-label="Menu"
          >
            <span className="text-sm">{open ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden mt-3 mx-5 glass p-4 space-y-3 anim-fade-up">
          {links.map(l => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block text-sm py-1.5"
              style={{ color: 'var(--text-mid)' }}
            >
              {l.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}

/* ============================================================
   HERO
   ============================================================ */

function Hero({ onEnter }: { onEnter: () => void }) {
  const rotating = ['ton loyer.', 'ton épargne.', 'tes projets.', 'ta sérénité.'];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setIdx(prev => (prev + 1) % rotating.length);
    }, 2400);
    return () => clearInterval(t);
  }, []);

  return (
    <section id="top" className="relative pt-32 pb-20 px-5 overflow-hidden">
      <div className="mx-auto grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center" style={{ maxWidth: 'var(--shell-max)' }}>
        {/* Colonne texte */}
        <div className="relative z-10">
          <div className="pill pill-mint mb-6 anim-fade-up" style={{ animationDelay: '0.05s' }}>
            <span className="dot dot-mint" />
            Pensé pour le FCFA · fonctionne hors ligne
          </div>

          <h1
            className="text-[2.6rem] sm:text-[3.4rem] lg:text-[3.9rem] font-bold mb-5 anim-fade-up"
            style={{ animationDelay: '0.12s' }}
          >
            Sais enfin si tu peux
            <br />
            te le permettre{' '}
            <span className="inline-block min-w-[7ch]" style={{ color: 'var(--mint-300)' }}>
              {rotating[idx]}
            </span>
          </h1>

          <p
            className="text-[1.02rem] leading-relaxed mb-8 max-w-lg anim-fade-up"
            style={{ color: 'var(--text-mid)', animationDelay: '0.2s' }}
          >
            {brand.promise}
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-10 anim-fade-up" style={{ animationDelay: '0.28s' }}>
            <button onClick={onEnter} className="btn btn-primary">
              Essayer gratuitement
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </button>
            <a href="#demo" className="btn btn-ghost">Voir la démo</a>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-4 stagger">
            {heroStats.map(s => (
              <div key={s.label}>
                <p className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  <AnimatedNumber value={s.value} format={n => String(Math.round(n))} duration={1400} />
                  <span className="text-sm" style={{ color: 'var(--mint-300)' }}>{s.suffix}</span>
                </p>
                <p className="text-[0.7rem] mt-0.5 max-w-[150px] leading-snug" style={{ color: 'var(--text-lo)' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Colonne visuelle */}
        <div className="relative anim-fade-up" style={{ animationDelay: '0.3s' }}>
          <DemoPhone />
        </div>
      </div>

      {/* Bandeau villes */}
      <div className="mt-20 relative overflow-hidden">
        <p className="text-center text-[0.64rem] uppercase tracking-[0.2em] mb-4" style={{ color: 'var(--text-lo)' }}>
          Conçu pour l'Afrique de l'Ouest francophone
        </p>
        <div className="flex overflow-hidden" style={{ maskImage: 'linear-gradient(90deg, transparent, black 12%, black 88%, transparent)' }}>
          <div className="flex gap-10 shrink-0" style={{ animation: 'marquee 28s linear infinite' }}>
            {[...logos, ...logos].map((c, i) => (
              <span
                key={c + i}
                className="text-sm font-semibold whitespace-nowrap"
                style={{ color: 'var(--text-lo)', opacity: 0.65, fontFamily: 'var(--font-display)' }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   Problème
   ============================================================ */

function Problem() {
  return (
    <section id="probleme" className="py-24 px-5 relative">
      <div className="mx-auto" style={{ maxWidth: 'var(--shell-max)' }}>
        <Reveal>
          <div className="max-w-2xl mb-14">
            <span className="text-[0.68rem] uppercase tracking-[0.18em] font-semibold" style={{ color: 'var(--coral-400)' }}>
              Le vrai problème
            </span>
            <h2 className="text-[2rem] sm:text-[2.6rem] font-bold mt-3 mb-4">
              Ce n'est pas toi le problème.
              <br />
              C'est l'outil.
            </h2>
            <p className="text-[0.95rem] leading-relaxed" style={{ color: 'var(--text-mid)' }}>
              Les applications de budget échouent parce qu'elles demandent de la discipline
              sans jamais rien rendre en échange. MesFins inverse la logique.
            </p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-4">
          {painPoints.map((p, i) => (
            <Reveal key={p.title} delay={i * 90}>
              <div className="glass card-hover p-6 h-full relative overflow-hidden">
                <span className="text-2xl block mb-4">{p.icon}</span>
                <h3 className="text-[1rem] font-semibold mb-2.5 leading-snug">{p.title}</h3>
                <p className="text-[0.84rem] leading-relaxed" style={{ color: 'var(--text-mid)' }}>{p.body}</p>
                <div
                  className="absolute bottom-0 left-0 h-[2px] w-0 transition-all duration-700 group-hover:w-full"
                  style={{ background: 'var(--coral-400)' }}
                />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   Produit / Features
   ============================================================ */

function Product() {
  const accentColor: Record<string, string> = {
    mint: 'var(--mint-400)',
    gold: 'var(--gold-400)',
    violet: 'var(--violet-400)',
    sky: 'var(--sky-400)',
  };

  return (
    <section id="produit" className="py-24 px-5 relative">
      <div className="mx-auto" style={{ maxWidth: 'var(--shell-max)' }}>
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-[0.68rem] uppercase tracking-[0.18em] font-semibold" style={{ color: 'var(--mint-300)' }}>
              Ce que ça change
            </span>
            <h2 className="text-[2rem] sm:text-[2.6rem] font-bold mt-3 mb-4">
              Un chiffre. Une décision.
              <br />
              <span className="text-gradient-mint">Chaque jour.</span>
            </h2>
          </div>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 70}>
              <div
                className="glass card-hover p-6 h-full relative overflow-hidden group"
                style={{ borderRadius: 'var(--r-lg)' }}
              >
                <div
                  className="absolute -top-16 -right-16 w-40 h-40 rounded-full pointer-events-none transition-opacity duration-700 opacity-0 group-hover:opacity-100"
                  style={{ background: `radial-gradient(circle, ${accentColor[f.accent]}, transparent 68%)`, opacity: 0.1 }}
                />
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 text-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[8deg]"
                  style={{
                    background: `color-mix(in srgb, ${accentColor[f.accent]} 14%, transparent)`,
                    border: `1px solid color-mix(in srgb, ${accentColor[f.accent]} 28%, transparent)`,
                    color: accentColor[f.accent],
                  }}
                >
                  {f.icon}
                </div>
                <h3 className="text-[0.98rem] font-semibold mb-2">{f.title}</h3>
                <p className="text-[0.83rem] leading-relaxed" style={{ color: 'var(--text-mid)' }}>{f.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   Démo interactive
   ============================================================ */

function DemoSection({ onEnter }: { onEnter: () => void }) {
  return (
    <section id="demo" className="py-24 px-5 relative">
      <div className="mx-auto grid lg:grid-cols-[0.95fr_1.05fr] gap-14 items-center" style={{ maxWidth: 'var(--shell-max)' }}>
        <Reveal>
          <div>
            <span className="text-[0.68rem] uppercase tracking-[0.18em] font-semibold" style={{ color: 'var(--violet-400)' }}>
              Démo live
            </span>
            <h2 className="text-[2rem] sm:text-[2.5rem] font-bold mt-3 mb-4">
              Pose une question.
              <br />
              <span className="text-gradient">Le coach répond.</span>
            </h2>
            <p className="text-[0.95rem] leading-relaxed mb-7" style={{ color: 'var(--text-mid)' }}>
              « Je peux sortir ce week-end ? » — et il te donne un montant précis,
              calculé sur ton loyer, tes charges fixes et tes objectifs d'épargne.
              Pas une moyenne. Ton chiffre.
            </p>

            <div className="space-y-4 mb-8">
              {steps.map((s, i) => (
                <div key={s.n} className="flex gap-4 group">
                  <div className="flex flex-col items-center">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[0.72rem] font-bold flex-shrink-0 transition-all duration-500 group-hover:scale-110"
                      style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--stroke)', color: 'var(--mint-300)' }}
                    >
                      {s.n}
                    </div>
                    {i < steps.length - 1 && (
                      <div className="w-px flex-1 my-1" style={{ background: 'var(--stroke)' }} />
                    )}
                  </div>
                  <div className="pb-4">
                    <h4 className="text-[0.88rem] font-semibold mb-1">{s.title}</h4>
                    <p className="text-[0.8rem] leading-relaxed" style={{ color: 'var(--text-mid)' }}>{s.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <button onClick={onEnter} className="btn btn-primary">
              Tester avec mes vraies données →
            </button>
          </div>
        </Reveal>

        <Reveal delay={140}>
          <div className="animate-[floatY_7s_ease-in-out_infinite]">
            <DemoPhone variant="coach" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ============================================================
   Comparatif
   ============================================================ */

function Comparison() {
  return (
    <section id="comparaison" className="py-24 px-5 relative">
      <div className="mx-auto" style={{ maxWidth: 'var(--shell-max)' }}>
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[0.68rem] uppercase tracking-[0.18em] font-semibold" style={{ color: 'var(--gold-400)' }}>
              Sans détour
            </span>
            <h2 className="text-[2rem] sm:text-[2.6rem] font-bold mt-3 mb-4">
              Pourquoi pas une autre app ?
            </h2>
            <p className="text-[0.95rem] leading-relaxed" style={{ color: 'var(--text-mid)' }}>
              Parce qu'aucune n'a été conçue pour le FCFA, le mobile money et les revenus irréguliers.
            </p>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="glass overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full" style={{ borderCollapse: 'collapse', minWidth: 640 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--stroke)' }}>
                    <th className="text-left p-4 text-[0.7rem] uppercase tracking-[0.1em] font-semibold" style={{ color: 'var(--text-lo)' }}>
                      Critère
                    </th>
                    <th className="p-4 text-[0.78rem] font-bold" style={{ background: 'rgba(23,209,138,0.07)' }}>
                      <span className="text-gradient-mint">MesFins</span>
                    </th>
                    <th className="p-4 text-[0.74rem] font-medium" style={{ color: 'var(--text-mid)' }}>YNAB</th>
                    <th className="p-4 text-[0.74rem] font-medium" style={{ color: 'var(--text-mid)' }}>Bankin'</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((row, i) => (
                    <tr
                      key={row.criterion}
                      className="transition-colors duration-300 hover:bg-white/[0.03]"
                      style={{ borderBottom: i < comparison.length - 1 ? '1px solid var(--stroke)' : 'none' }}
                    >
                      <td className="p-4 text-[0.82rem]" style={{ color: 'var(--text-mid)' }}>{row.criterion}</td>
                      <td className="p-4 text-center text-[0.82rem] font-semibold" style={{ background: 'rgba(23,209,138,0.05)', color: 'var(--mint-300)' }}>
                        {row.mesfins}
                      </td>
                      <td className="p-4 text-center text-[0.78rem]" style={{ color: 'var(--text-lo)' }}>{row.ynab}</td>
                      <td className="p-4 text-center text-[0.78rem]" style={{ color: 'var(--text-lo)' }}>{row.bankin}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ============================================================
   Témoignages
   ============================================================ */

function Testimonials() {
  return (
    <section className="py-24 px-5 relative">
      <div className="mx-auto" style={{ maxWidth: 'var(--shell-max)' }}>
        <Reveal>
          <div className="text-center mb-12">
            <h2 className="text-[2rem] sm:text-[2.5rem] font-bold">Ils ont arrêté de compter à l'aveugle</h2>
          </div>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-4">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 90}>
              <div className="glass card-hover p-6 h-full flex flex-col">
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, k) => (
                    <span key={k} style={{ color: 'var(--gold-400)', fontSize: '0.75rem' }}>★</span>
                  ))}
                </div>
                <p className="text-[0.86rem] leading-relaxed flex-1 mb-5" style={{ color: 'var(--text-mid)' }}>
                  « {t.quote} »
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[0.7rem] font-bold flex-shrink-0"
                    style={{ background: `${t.color}22`, border: `1px solid ${t.color}55`, color: t.color }}
                  >
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-[0.8rem] font-semibold">{t.name}</p>
                    <p className="text-[0.68rem]" style={{ color: 'var(--text-lo)' }}>{t.role}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   Pricing
   ============================================================ */

function Pricing({ onEnter }: { onEnter: () => void }) {
  return (
    <section id="prix" className="py-24 px-5 relative">
      <div className="mx-auto" style={{ maxWidth: 'var(--shell-max)' }}>
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[0.68rem] uppercase tracking-[0.18em] font-semibold" style={{ color: 'var(--mint-300)' }}>
              Tarifs
            </span>
            <h2 className="text-[2rem] sm:text-[2.6rem] font-bold mt-3 mb-4">
              Gratuit pour commencer.
              <br />
              Pas de carte, pas de piège.
            </h2>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-4 items-start">
          {pricing.map((p, i) => (
            <Reveal key={p.name} delay={i * 100}>
              <div
                className={`relative p-6 h-full flex flex-col transition-all duration-500 ${
                  p.highlight ? 'glass-strong' : 'glass card-hover'
                }`}
                style={p.highlight ? { boxShadow: 'var(--glow-mint)', transform: 'scale(1.02)' } : undefined}
              >
                {p.highlight && (
                  <span
                    className="absolute -top-3 left-1/2 -translate-x-1/2 pill"
                    style={{ background: 'var(--mint-400)', color: '#04140e', border: 'none', fontWeight: 700, fontSize: '0.62rem' }}
                  >
                    Le plus choisi
                  </span>
                )}
                <h3 className="text-[1.05rem] font-bold mb-1">{p.name}</h3>
                <p className="text-[0.76rem] mb-5" style={{ color: 'var(--text-lo)' }}>{p.tagline}</p>
                <div className="flex items-baseline gap-1.5 mb-6">
                  <span className="text-[2.2rem] font-bold" style={{ fontFamily: 'var(--font-display)' }}>{p.price}</span>
                  <span className="text-[0.72rem]" style={{ color: 'var(--text-lo)' }}>{p.price === '0' ? 'FCFA' : ''} {p.period}</span>
                </div>
                <ul className="space-y-2.5 mb-7 flex-1">
                  {p.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-[0.82rem]" style={{ color: 'var(--text-mid)' }}>
                      <span style={{ color: 'var(--mint-400)', flexShrink: 0, fontSize: '0.75rem', marginTop: 2 }}>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={onEnter}
                  className={`btn w-full ${p.highlight ? 'btn-primary' : 'btn-ghost'}`}
                >
                  {p.cta}
                </button>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={200}>
          <p className="text-center text-[0.74rem] mt-7" style={{ color: 'var(--text-lo)' }}>
            Paiement par Wave, Orange Money ou carte · Annulable à tout moment · Aucune donnée revendue
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ============================================================
   FAQ
   ============================================================ */

function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 px-5 relative">
      <div className="mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-12" style={{ maxWidth: 'var(--shell-max)' }}>
        <Reveal>
          <div className="lg:sticky lg:top-28">
            <h2 className="text-[2rem] sm:text-[2.4rem] font-bold mb-4">
              Les questions
              <br />
              qu'on nous pose
            </h2>
            <p className="text-[0.88rem] leading-relaxed" style={{ color: 'var(--text-mid)' }}>
              Si la tienne n'y est pas, écris-nous : on répond en moins de 24 h.
            </p>
          </div>
        </Reveal>

        <div className="space-y-2.5">
          {faq.map((item, i) => (
            <Reveal key={item.q} delay={i * 50}>
              <div
                className="glass overflow-hidden transition-all duration-400"
                style={{ borderColor: open === i ? 'rgba(71,230,168,0.3)' : 'var(--stroke)' }}
              >
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  className="w-full flex items-start justify-between gap-4 p-5 text-left"
                >
                  <span className="text-[0.9rem] font-medium leading-snug">{item.q}</span>
                  <span
                    className="flex-shrink-0 transition-transform duration-400"
                    style={{
                      color: open === i ? 'var(--mint-300)' : 'var(--text-lo)',
                      transform: open === i ? 'rotate(45deg)' : 'none',
                      fontSize: '1rem',
                    }}
                  >
                    +
                  </span>
                </button>
                <div
                  className="overflow-hidden transition-all duration-500"
                  style={{ maxHeight: open === i ? 260 : 0, opacity: open === i ? 1 : 0 }}
                >
                  <p className="px-5 pb-5 text-[0.84rem] leading-relaxed" style={{ color: 'var(--text-mid)' }}>
                    {item.a}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   CTA final
   ============================================================ */

function FinalCta({ onEnter }: { onEnter: () => void }) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.2 });

  return (
    <section className="py-24 px-5">
      <div className="mx-auto" style={{ maxWidth: 'var(--shell-max)' }}>
        <div
          ref={ref}
          className="relative overflow-hidden text-center px-6 py-16"
          style={{
            borderRadius: 'var(--r-xl)',
            background: 'linear-gradient(145deg, rgba(23,209,138,0.13), rgba(139,92,246,0.1) 55%, rgba(255,201,97,0.08))',
            border: '1px solid rgba(71,230,168,0.22)',
          }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 50% 0%, rgba(71,230,168,0.22), transparent 60%)',
              opacity: inView ? 1 : 0,
              transition: 'opacity 1.2s ease',
            }}
          />
          <div className="relative">
            <h2 className="text-[2rem] sm:text-[2.9rem] font-bold mb-4">
              Dans 2 minutes, tu sauras
              <br />
              <span className="text-gradient-mint">exactement où tu en es.</span>
            </h2>
            <p className="text-[0.95rem] max-w-md mx-auto mb-8" style={{ color: 'var(--text-mid)' }}>
              Sans carte bancaire. Sans compte. Sans connecter ta banque.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button onClick={onEnter} className="btn btn-primary" style={{ padding: '0.85rem 1.8rem' }}>
                Démarrer maintenant
              </button>
              <a href="#prix" className="btn btn-ghost">Voir les tarifs</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   Footer
   ============================================================ */

function Footer() {
  const cols = [
    { title: 'Produit', links: ['Fonctionnalités', 'Tarifs', 'Sécurité', 'Roadmap'] },
    { title: 'Ressources', links: ['Guide du budget FCFA', 'Blog', 'Comparatif', 'Support'] },
    { title: 'Légal', links: ['Confidentialité', 'Conditions', 'Mentions légales', 'RGPD'] },
  ];

  return (
    <footer className="px-5 py-14 border-t" style={{ borderColor: 'var(--stroke)' }}>
      <div className="mx-auto" style={{ maxWidth: 'var(--shell-max)' }}>
        <div className="grid md:grid-cols-[1.4fr_repeat(3,1fr)] gap-10 mb-12">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, var(--mint-300), var(--mint-600))' }}
              >
                <span style={{ color: '#04140e', fontWeight: 800, fontSize: '0.95rem' }}>M</span>
              </div>
              <span className="font-bold" style={{ fontFamily: 'var(--font-display)' }}>{brand.name}</span>
            </div>
            <p className="text-[0.8rem] leading-relaxed max-w-xs" style={{ color: 'var(--text-lo)' }}>
              {brand.tagline} Le coach financier pensé pour l'Afrique de l'Ouest francophone.
            </p>
          </div>
          {cols.map(c => (
            <div key={c.title}>
              <h4 className="text-[0.74rem] font-semibold uppercase tracking-[0.1em] mb-3.5" style={{ color: 'var(--text-mid)' }}>
                {c.title}
              </h4>
              <ul className="space-y-2.5">
                {c.links.map(l => (
                  <li key={l}>
                    <a
                      href="#top"
                      className="text-[0.8rem] transition-colors duration-300"
                      style={{ color: 'var(--text-lo)' }}
                      onMouseEnter={e => { e.currentTarget.style.color = 'var(--mint-300)'; }}
                      onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-lo)'; }}
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div
          className="flex flex-wrap items-center justify-between gap-3 pt-7 border-t text-[0.72rem]"
          style={{ borderColor: 'var(--stroke)', color: 'var(--text-lo)' }}
        >
          <p>© {new Date().getFullYear()} MesFins. Fait en Afrique de l'Ouest.</p>
          <p>Aucun cookie publicitaire · Données stockées sur ton appareil</p>
        </div>
      </div>
    </footer>
  );
}

/* ============================================================
   Page complète
   ============================================================ */

export default function Landing({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="relative">
      <Nav onEnter={onEnter} />
      <Hero onEnter={onEnter} />
      <Problem />
      <Product />
      <DemoSection onEnter={onEnter} />
      <Comparison />
      <Testimonials />
      <Pricing onEnter={onEnter} />
      <Faq />
      <FinalCta onEnter={onEnter} />
      <Footer />
    </div>
  );
}
