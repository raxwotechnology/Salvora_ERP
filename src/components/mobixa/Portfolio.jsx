import { LaptopFrame, PhoneFrame, TabletFrame } from '@/components/portfolio/DeviceFrames';
import { Fragment, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  NAV, STATS, ROLES, PLANS, COMPARE, WHY_US, STACK, RAXWO, HERO, BOOKING,
} from './portfolioData';
import { Icon } from './Icon';
import { CustomDatePicker, CustomSelect, CustomTimePicker } from './FormControls';
import { PortfolioProvider, cloudinaryUrl, useBrand, useKind, useSection, useShotSrcs } from './adminTools';

const EASE = [0.22, 1, 0.36, 1];
const WRAP = 'mx-auto max-w-7xl px-4 lg:px-8';

/* ---------- motion helpers ---------- */

function Reveal({ children, delay = 0, y = 56, x = 0, className = '' }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y, x, scale: 0.94, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.9, delay, ease: EASE }}>
      {children}
    </motion.div>
  );
}

// Counts up from 0 when it scrolls into view: "50+", "99.9%", "1M+".
function Counter({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const m = String(value).match(/^([\d.]+)(.*)$/);
  const target = m ? parseFloat(m[1]) : 0;
  const decimals = m && m[1].includes('.') ? m[1].split('.')[1].length : 0;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView || !m) return undefined;
    const c = animate(0, target, { duration: 1.6, ease: 'easeOut', onUpdate: setN });
    return () => c.stop();
  }, [inView, target]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref}>{m ? `${n.toFixed(decimals)}${m[2]}` : value}</span>;
}

// Card tilts a few degrees toward the pointer. Off for visitors who ask for reduced motion.
function Tilt({ children, className = '' }) {
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 18 });
  const sry = useSpring(ry, { stiffness: 200, damping: 18 });
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 10);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 10);
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}>
      {children}
    </motion.div>
  );
}

// Soft drifting colour behind a section.
const Blob = ({ className }) => <div aria-hidden="true" className={`pointer-events-none absolute animate-orb rounded-full blur-3xl motion-reduce:animate-none ${className}`} />;

function Band({ reverse = false }) {
  const words = ['Appointments', 'Beautician schedules', 'Wedding packages', 'Branch reporting', 'Attendance', 'Vouchers', 'Loyalty rewards'];
  const half = [...words, ...words];
  return (
    <div aria-hidden="true" className="overflow-hidden bg-gradient-to-r from-forest-700 via-forest-600 to-forest-700 py-3 text-white">
      <div className={`flex w-max gap-10 whitespace-nowrap text-base font-bold md:text-xl ${reverse ? 'animate-marquee-rev' : 'animate-marquee'} motion-reduce:animate-none`}>
        {[...half, ...half].map((w, i) => <span key={i} className="flex items-center gap-10">{w}<span className="text-mint-300"><Icon name="sparkle" className="h-4 w-4" /></span></span>)}
      </div>
    </div>
  );
}

/* ---------- media blocks ---------- */

function Placeholder({ label, className = '' }) {
  return (
    <div className={`flex items-center justify-center bg-gradient-to-br from-forest-100 to-mint-50 text-center ${className}`}>
      <span className="px-3 font-mono text-[10px] uppercase tracking-widest text-forest-400">{label}</span>
    </div>
  );
}

// Tries each src in order, then falls back to a labelled placeholder.
function Img({ srcs, label, className = '' }) {
  const list = [].concat(srcs).filter(Boolean);
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [list.join("|")]);
  if (i >= list.length) return <Placeholder label={label} className={className} />;
  return <img src={list[i]} alt={label} loading="lazy" onError={() => setI(i + 1)} className={`${className.includes('object-contain') ? '' : 'object-cover'} ${className}`} />;
}

function Video({ file, youtube, label, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (youtube) return <iframe className={`aspect-video w-full ${className}`} src={`https://www.youtube.com/embed/${youtube}`} title={label} allowFullScreen loading="lazy" />;
  if (failed || !file) {
    return (
      <div className={`relative aspect-video w-full ${className}`}>
        <Placeholder label={label} className="h-full w-full" />
        <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-forest-600 text-2xl text-white shadow-xl shadow-forest-600/40"><Icon name="play" className="h-6 w-6" /></span>
      </div>
    );
  }
  return <video className={`aspect-video w-full bg-black ${className}`} src={`/portfolio/videos/${file}`} controls preload="metadata" onError={() => setFailed(true)} />;
}

function Laptop({ shot, label }) {
  const srcs = useShotSrcs(shot, 'pc');
  return (
    <LaptopFrame>
      <Img key={shot + 'pc'} srcs={srcs} label={label} className="block aspect-[1500/684] w-full object-contain" />
    </LaptopFrame>
  );
}

function Tablet({ shot, label }) {
  const srcs = useShotSrcs(shot, 'tab');
  return (
    <TabletFrame>
      <Img key={shot + 'tab'} srcs={srcs} label={label} className="block aspect-[4/3] w-full object-contain" />
    </TabletFrame>
  );
}

function BrandLogo({ src, name, className = '' }) {
  const validSrc = cloudinaryUrl(src);
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [validSrc]);
  if (!validSrc || failed) {
    return (
      <span
        role="img"
        aria-label={`${name} logo placeholder`}
        className={`inline-flex items-center justify-center rounded-lg border border-dashed border-forest-300 bg-white/95 px-3 py-1.5 text-sm font-bold tracking-tight text-forest-800 ${className}`}
      >
        {name}
      </span>
    );
  }
  return <img src={validSrc} alt={name} onError={() => setFailed(true)} className={className} />;
}

function Phone({ shot, label, className = 'w-52 max-w-full' }) {
  const srcs = useShotSrcs(shot, 'mobile');
  return (
    <PhoneFrame className={className}>
      <Img key={shot + 'mobile'} srcs={srcs} label={label} className="block h-full w-full object-contain" />
    </PhoneFrame>
  );
}

function SectionTitle({ id, kicker, title, sub, light = false }) {
  const words = typeof title === 'string' ? title.split(' ') : null;
  return (
    <div className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
      <div id={id} className="scroll-mt-24" />
      <Reveal y={16}>
        <span className={`inline-block rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] ${light ? 'bg-white/10 text-mint-200' : 'bg-forest-50 text-forest-700'}`}>{kicker}</span>
      </Reveal>
      <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
        className="mx-auto mt-2 h-1 w-14 origin-center rounded-full bg-gradient-to-r from-mint-400 to-forest-600" />
      <h2 className={`mt-3 text-xl font-bold leading-[1.2] tracking-tight sm:text-2xl md:text-3xl lg:text-4xl ${light ? 'text-white' : 'text-slate-900'}`}>
        {words ? words.map((w, i) => (
          <span key={i} className="mr-[0.25em] inline-block">
            {w}
          </span>
        )) : (
          <span className="inline-block">{title}</span>
        )}
      </h2>
      {sub && <Reveal delay={0.2} y={16}><p className={`mt-4 text-sm sm:text-base md:text-lg ${light ? 'text-forest-100/80' : 'text-slate-500'}`}>{sub}</p></Reveal>}
    </div>
  );
}

const Card = ({ className = '', children }) => (
  <div className={`rounded-3xl border border-forest-100 bg-white shadow-[0_8px_30px_-12px_rgba(18,76,56,0.18)] ${className}`}>{children}</div>
);

/* ---------- header ---------- */

function Header() {
  const BRAND = useBrand();
  useEffect(() => {
    document.title = `${BRAND.name} — Salon Management System`;
  }, [BRAND.name]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('overview');
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.dataset.section)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    document.querySelectorAll('[data-section]').forEach((el) => obs.observe(el));
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { obs.disconnect(); window.removeEventListener('scroll', onScroll); };
  }, []);

  const solid = scrolled || open;
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${solid ? 'bg-white/90 shadow-sm shadow-forest-900/5 backdrop-blur-xl' : 'bg-transparent'}`}>
      <motion.div style={{ scaleX: progress }} className="absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r from-mint-400 to-forest-600" />
      <div className={`${WRAP} flex h-[68px] items-center justify-between`}>
        <a href="#top" className="inline-flex shrink-0 items-center">
          <BrandLogo src={BRAND.icon} name={BRAND.name} className="h-10 w-[136px] rounded-lg bg-white object-contain px-2 py-1.5 sm:w-[146px]" />
        </a>
        <nav className="hidden items-center gap-0.5 xl:flex">
          {NAV.map(([id, label]) => (
            <a key={id} href={`#${id}`}
              className={`relative rounded-full px-3 py-2 text-sm font-semibold transition-colors ${active === id ? (solid ? 'text-forest-700' : 'text-white') : solid ? 'text-slate-600 hover:text-forest-700' : 'text-forest-100/80 hover:text-white'}`}>
              {active === id && <motion.span layoutId="nav-pill" className={`absolute inset-0 -z-10 rounded-full ${solid ? 'bg-forest-50' : 'bg-white/15'}`} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href="#contact" className={`hidden rounded-full px-5 py-2.5 text-sm font-bold transition sm:inline-block ${solid ? 'bg-forest-600 text-white hover:bg-forest-700' : 'bg-white text-forest-700 hover:bg-forest-50'}`}>
            Book a demo
          </a>
          <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}
            className={`flex h-11 w-11 items-center justify-center rounded-xl text-2xl xl:hidden ${solid ? 'text-slate-900' : 'text-white'}`}>
            <Icon name={open ? 'close' : 'menu'} className="h-6 w-6" />
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-forest-100 bg-white xl:hidden">
            <div className="grid grid-cols-2 gap-2 p-4">
              {NAV.map(([id, label]) => (
                <a key={id} href={`#${id}`} onClick={() => setOpen(false)}
                  className={`rounded-xl px-4 py-3 text-sm font-semibold ${active === id ? 'bg-forest-600 text-white' : 'bg-forest-50 text-forest-900'}`}>{label}</a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ---------- hero ---------- */

function Hero() {
  const BRAND = useBrand();
  const savedHero = useSection('hero', HERO);
  const hero = { ...HERO, ...savedHero };
  const rotateWords = hero.rotateWords?.length ? hero.rotateWords : HERO.rotateWords;
  const highlights = hero.highlights?.length ? hero.highlights : HERO.highlights;
  const [w, setW] = useState(0);
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const yDev = useTransform(scrollY, [0, 700], [0, -70]);
  const yBlob = useTransform(scrollY, [0, 700], [0, 140]);
  useEffect(() => {
    setW(0);
  }, [rotateWords.length]);
  useEffect(() => {
    if (reduceMotion || rotateWords.length < 2) return undefined;
    const t = setInterval(() => setW((x) => (x + 1) % rotateWords.length), 2000);
    return () => clearInterval(t);
  }, [reduceMotion, rotateWords.length]);
  const rise = (d) => ({ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: d, ease: EASE } });

  return (
    <section id="top" className="relative overflow-hidden bg-gradient-to-br from-forest-600 via-forest-800 to-forest-950 pt-[68px] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_30%,#000_30%,transparent_80%)]" />
      <motion.div aria-hidden="true" style={{ y: yBlob }} className="pointer-events-none absolute -left-24 top-20 h-[380px] w-[380px] animate-orb rounded-full bg-mint-400/30 blur-[100px] motion-reduce:animate-none" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-60 h-[420px] w-[420px] animate-orb rounded-full bg-forest-400/30 blur-[110px] [animation-delay:-7s] motion-reduce:animate-none" />

      <div className={`${WRAP} relative grid items-center gap-10 pb-24 pt-10 md:gap-14 lg:grid-cols-[1fr_1.35fr] lg:pb-36 lg:pt-20`}>
        <div>
          <motion.span {...rise(0)} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-semibold backdrop-blur">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-70" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" /></span>
            A product of {BRAND.company}
          </motion.span>
          <h1 className="mt-5 text-2xl font-bold leading-[1.15] tracking-tight sm:text-3xl md:text-4xl xl:text-[2.75rem]">
            {hero.headline.split(' ').map((word, i) => (
              <Fragment key={i}>
                {i > 0 ? ' ' : null}
                <span className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                  <motion.span className="inline-block" initial={{ y: '115%', rotate: 6 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 0.7, delay: 0.2 + i * 0.06, ease: EASE }}>{word}</motion.span>
                </span>
              </Fragment>
            ))}
          </h1>
          <motion.p {...rise(0.25)} className="mt-5 max-w-xl text-sm leading-relaxed text-forest-100/90 sm:text-base md:text-lg">{hero.sub}</motion.p>
          <motion.div {...rise(0.35)} className="mt-5 flex min-h-10 flex-wrap items-center gap-3 text-sm font-bold sm:text-base md:text-lg">
            <span className="shrink-0 text-forest-200">{hero.builtForLabel || 'Built for'}</span>
            <span className="relative inline-block h-10 min-w-[11rem] max-w-[17rem] flex-1 overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={w} initial={{ y: 28, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -28, opacity: 0 }} transition={{ duration: 0.35 }}
                  className="absolute left-0 top-0 max-w-full truncate rounded-lg bg-white px-3 py-1 text-forest-700">{rotateWords[w % rotateWords.length]}</motion.span>
              </AnimatePresence>
            </span>
          </motion.div>
          <motion.div {...rise(0.45)} className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href={hero.primaryCtaHref || '#contact'} className="group animate-glow w-full rounded-full bg-white px-6 py-3.5 text-center text-sm font-bold text-forest-700 shadow-xl shadow-forest-950/30 transition hover:-translate-y-0.5 hover:shadow-2xl sm:w-auto sm:px-8 sm:py-4 sm:text-base">
              {hero.primaryCtaLabel || 'Book a free demo'} <span className="inline-block transition-transform group-hover:translate-x-1"><Icon name="arrow" className="h-4 w-4" /></span>
            </a>
            {hero.secondaryCtaLabel && (
              <a href={hero.secondaryCtaHref || '#features'} className="w-full rounded-full border-2 border-white/40 px-6 py-3.5 text-center text-sm font-bold transition hover:bg-white/10 sm:w-auto sm:px-8 sm:py-4 sm:text-base">{hero.secondaryCtaLabel}</a>
            )}
          </motion.div>
          <motion.ul {...rise(0.55)} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-forest-100">
            {highlights.map((t) => <li key={t}><Icon name="check" className="mr-1 h-4 w-4" />{t}</li>)}
          </motion.ul>
        </div>

        <motion.div style={{ y: yDev }}>
        <motion.div initial={{ opacity: 0, scale: 0.9, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 1, delay: 0.3, ease: EASE }} className="relative grid grid-cols-[minmax(0,1fr)_21%] items-end gap-2 pb-8 md:pb-10 lg:gap-3">
          <div className="min-w-0 animate-float motion-reduce:animate-none"><Laptop shot="hero-dashboard" label="Admin dashboard (PC)" /></div>
          <div className="min-w-0">
            <div className="animate-float [animation-delay:-3s] motion-reduce:animate-none"><Phone shot="hero-dashboard" label="Admin dashboard (Mobile)" className="w-full" /></div>
          </div>
        </motion.div>
        </motion.div>
      </div>

      <svg aria-hidden="true" viewBox="0 0 1440 80" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-14 w-full text-white">
        <path fill="currentColor" d="M0 80V40C240 0 480 0 720 30s480 40 720 0v50z" />
      </svg>
    </section>
  );
}

function Clients() {
  const added = useKind('client');
  const list = added
    .map((c) => ({ name: c.name, src: cloudinaryUrl(c.imageUrl) }))
    .filter((c) => Boolean(c.src));
  if (!list.length) return null;
  const row = [...list, ...list];
  return (
    <section className="bg-white pb-16 pt-6">
      <div className="text-center text-sm font-bold uppercase tracking-[0.16em] text-slate-400">Salon clients</div>
      <div className="relative mt-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <div className="flex w-max animate-marquee gap-6 hover:[animation-play-state:paused] motion-reduce:animate-none">
          {row.map((c, i) => (
            <div key={i} className="flex h-20 w-44 items-center justify-center overflow-hidden rounded-2xl border border-forest-100 bg-forest-50/50 p-3 transition hover:-translate-y-1 hover:border-forest-300 hover:bg-white">
              <Img srcs={c.src} label={c.name} className="h-full w-full object-contain grayscale transition hover:grayscale-0" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- overview ---------- */

function Overview() {
  const BRAND = useBrand();
  const stats = useSection('stats', STATS);
  const savedBooking = useSection('booking', BOOKING);
  const booking = { ...BOOKING, ...savedBooking };
  const steps = booking.steps?.length ? booking.steps : BOOKING.steps;
  const services = booking.services?.length ? booking.services : BOOKING.services;
  const [step, setStep] = useState(0);
  const [pickedService, setPickedService] = useState(null);
  useEffect(() => {
    setPickedService(null);
  }, [savedBooking]);
  useEffect(() => {
    if (steps.length < 2) return undefined;
    const t = setInterval(() => setStep((s) => (s + 1) % steps.length), 3200);
    return () => clearInterval(t);
  }, [step, steps.length]);
  const ring = (n) => (step === n ? 'border-forest-500 shadow-[0_0_0_4px_rgba(31,121,84,0.15)]' : 'border-forest-100');
  const activeService = pickedService ?? { name: booking.selectedService || services[0]?.name || '', duration: booking.duration || services[0]?.duration || '' };

  return (
    <section data-section="overview" className={`${WRAP} py-14 md:py-20`}>
      <SectionTitle id="overview" kicker="Overview" title={<>Meet <span className="text-forest-600">{BRAND.name}</span></>}
        sub="One connected workflow for salon operators, customers and beauticians." />

      <div className="mb-16 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-4">
        {stats.map(([e, n, l], i) => (
          <Reveal key={l} delay={i * 0.08}>
            <Tilt className="h-full">
            <div className="group h-full rounded-3xl bg-gradient-to-br from-forest-600 to-forest-800 p-4 text-white shadow-xl shadow-forest-600/20 transition hover:-translate-y-1.5 md:p-6">
              <div className="text-emerald-100 transition group-hover:scale-110"><Icon name={e} className="h-7 w-7" /></div>
              <div className="mt-3 text-2xl font-bold tracking-tight md:text-4xl"><Counter value={n} /></div>
              <div className="mt-1 text-sm text-forest-100">{l}</div>
            </div>
            </Tilt>
          </Reveal>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Reveal>
          <Card className="h-full p-6 md:p-8">
            <h3 className="mb-5 text-xl font-bold md:text-2xl">{booking.heading}</h3>
            <div className="space-y-3">
              {steps.map(([e, t, d], i) => (
                <button type="button" key={`${t}-${i}`} onClick={() => setStep(i)}
                  className={`relative block w-full overflow-hidden rounded-2xl border-2 p-4 text-left transition ${step === i ? 'border-forest-500 bg-forest-50' : 'border-forest-100 hover:bg-forest-50/50'}`}>
                  <span className="flex gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"><Icon name={e} className="h-6 w-6" /></span>
                    <span>
                      <span className="block text-xs font-bold tracking-widest text-forest-600">STEP {i + 1}</span>
                      <span className="block font-bold text-slate-900">{t}</span>
                      <span className="block text-sm text-slate-500">{d}</span>
                    </span>
                  </span>
                  {step === i && <motion.span key={step} initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 3.2, ease: 'linear' }} className="absolute bottom-0 left-0 h-1 bg-forest-500" />}
                </button>
              ))}
            </div>
          </Card>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="overflow-hidden rounded-3xl border border-forest-100 bg-white shadow-[0_8px_30px_-12px_rgba(18,76,56,0.25)]">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-forest-700 to-forest-900 px-5 py-4 text-white sm:px-6">
              <div>
                <div className="text-[11px] font-semibold tracking-widest text-forest-200">{booking.kicker}</div>
                <div className="font-bold">{booking.title}</div>
              </div>
              {booking.badge && <span className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-xs">{booking.badge}</span>}
            </div>
            <div className="grid gap-4 p-4 md:grid-cols-[1.3fr_1fr]">
              <div className={`min-w-0 rounded-2xl border-2 p-4 transition ${ring(0)}`}>
                <div className="text-[11px] font-semibold tracking-widest text-slate-400">SERVICES</div>
                <div className="mb-3 font-bold">{booking.servicesTitle}</div>
                {services.map((svc, idx) => {
                  const selected = activeService.name === svc.name;
                  return (
                    <button
                      type="button"
                      key={`${svc.name}-${idx}`}
                      onClick={() => { setPickedService(svc); setStep(1); }}
                      className={`mb-2 flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${selected ? 'bg-forest-100 ring-1 ring-forest-400' : 'bg-forest-50/70 hover:bg-forest-50'}`}
                    >
                      <div className="min-w-0"><div className="truncate text-sm font-semibold">{svc.name}</div><div className="truncate text-[11px] text-slate-400">{svc.category}</div></div>
                      <div className="shrink-0 text-sm font-bold">{svc.duration}</div>
                    </button>
                  );
                })}
              </div>
              <div className="space-y-4">
                <div className={`rounded-2xl border-2 p-4 text-sm transition ${ring(1)}`}>
                  <div className="mb-2 font-bold">Appointment details</div>
                  {[['Branch', booking.branch], ['Service', activeService.name], ['Duration', activeService.duration]].map(([k, v]) => (
                    <div key={k} className="flex justify-between py-1 text-slate-500"><span>{k}</span><span>{v}</span></div>
                  ))}
                  <div className="mt-2 flex justify-between border-t border-forest-100 pt-2 font-bold"><span>{booking.timeLabel}</span><span className="text-lg text-forest-700">{booking.time}</span></div>
                </div>
                <div className={`rounded-2xl border-2 p-4 text-sm transition ${ring(2)}`}>
                  <div className="mb-2 font-bold">Review</div>
                  <div className="mb-2 rounded-xl bg-emerald-50 px-3 py-2 font-medium text-emerald-700">{booking.statusBadge}</div>
                  <div className="flex justify-between py-1 text-slate-500"><span>Booking</span><span>{booking.bookingType}</span></div>
                  <div className="flex justify-between py-1 text-slate-500"><span>Payment</span><span>{booking.paymentNote}</span></div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- features by role ---------- */

function Features({ initialRole }) {
  const roles = useSection('roles', ROLES);
  const [roleId, setRoleId] = useState(() => roles.some((r) => r.id === initialRole) ? initialRole : roles[0]?.id);
  const [device, setDevice] = useState('pc');
  const role = roles.find((r) => r.id === roleId) ?? roles[0];
  if (!role) return null;

  return (
    <section data-section="features" className="relative overflow-hidden bg-gradient-to-b from-forest-50 to-white py-14 md:py-20">
      <Blob className="-left-24 top-40 h-80 w-80 bg-mint-200/40" />
      <div className={`${WRAP} relative`}>
        <SectionTitle id="features" kicker="Features by user role" title="Every user gets their own screen"
          sub="Pick a role to see what they can do, step by step, with product previews shown on PC, tablet and mobile." />

        <div className="sticky top-[68px] z-30 -mx-4 mb-8 overflow-x-auto bg-forest-50/80 px-4 py-3 backdrop-blur lg:static lg:bg-transparent lg:backdrop-blur-none">
          <div className="mx-auto flex w-max gap-2 rounded-full bg-white p-1.5 shadow-md shadow-forest-900/5">
            {roles.map((r) => (
              <button type="button" key={r.id} onClick={() => setRoleId(r.id)} aria-pressed={role.id === r.id}
                className={`relative whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${role.id === r.id ? 'text-white' : 'text-slate-600 hover:text-forest-700'}`}>
                {role.id === r.id && <motion.span layoutId="role-pill" className="absolute inset-0 rounded-full bg-gradient-to-r from-forest-600 to-forest-700 shadow-lg shadow-forest-600/30" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                <span className="relative"><Icon name={r.emoji} className="mr-1 h-4 w-4" /> {r.name}</span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.p key={role.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mx-auto mb-6 max-w-2xl text-center text-base font-semibold text-slate-700 md:text-xl">{role.intro}</motion.p>
        </AnimatePresence>

        <div id={role.id === 'customer' ? 'customers' : undefined} className="mb-10 flex scroll-mt-24 justify-center gap-2">
          {[['pc', 'PC'], ['tab', 'Tablet'], ['mobile', 'Mobile']].map(([d, l]) => (
            <button type="button" key={d} onClick={() => setDevice(d)} aria-pressed={device === d}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${device === d ? 'bg-slate-900 text-white shadow-lg' : 'border border-forest-100 bg-white text-slate-600 hover:border-forest-300'}`}>
              <Icon name={d} className="mr-1 h-4 w-4" />{l}
            </button>
          ))}
        </div>

        <div className="space-y-8">
          {role.modules.map((m, idx) => {
            const label = `${role.name} — ${m.title}`;
            return (
              <motion.div data-section={role.id === 'customer' && idx === 0 ? 'customers' : undefined}
                key={`${role.id}-${m.shot}`} initial={{ opacity: 0, x: idx % 2 ? 80 : -80, scale: 0.95 }} whileInView={{ opacity: 1, x: 0, scale: 1 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.8, ease: EASE }}>
                <Card className="grid items-center gap-6 p-4 sm:p-6 md:gap-8 md:p-10 lg:grid-cols-2">
                  <div className={idx % 2 ? 'lg:order-2' : ''}>
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-100 to-mint-50 text-4xl"><Icon name={m.emoji} className="h-8 w-8 text-forest-700" /></div>
                    <h3 className="text-xl font-bold tracking-tight sm:text-2xl md:text-3xl">{m.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 sm:text-base md:text-lg">{m.desc}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {m.subtopics.map((s) => <span key={s} className="rounded-full bg-forest-50 px-2.5 py-1 text-[11px] font-semibold text-forest-700 sm:text-xs"><Icon name="check" className="mr-1 h-3.5 w-3.5" />{s}</span>)}
                    </div>
                    <div className="mt-7">
                      <div className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">How to use</div>
                      <ol className="relative space-y-4 border-l-2 border-forest-100 pl-6">
                        {m.steps.map((s, i) => (
                          <motion.li key={s} initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.15, duration: 0.5 }} className="relative">
                            <span className="absolute -left-[37px] flex h-7 w-7 items-center justify-center rounded-full bg-forest-600 text-sm font-bold text-white ring-4 ring-white">{i + 1}</span>
                            <span className="text-sm text-slate-700 sm:text-base">{s}</span>
                          </motion.li>
                        ))}
                      </ol>
                    </div>
                  </div>
                  <div className={`overflow-hidden ${idx % 2 ? 'lg:order-1' : ''}`}>
                    <AnimatePresence mode="wait">
                      <motion.div key={device} initial={{ opacity: 0, scale: 0.94, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35 }} className="p-3">
                        {device === 'pc' && <Laptop shot={m.shot} label={`${label} (PC)`} />}
                        {device === 'tab' && <Tablet shot={m.shot} label={`${label} (Tablet)`} />}
                        {device === 'mobile' && <Phone shot={m.shot} label={`${label} (Mobile)`} />}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- videos ---------- */

function Videos() {
  const videos = useKind('video');
  return (
    <section data-section="videos" className={`${WRAP} py-14 md:py-20`}>
      <SectionTitle id="videos" kicker="Feature videos" title="Watch it work, one feature at a time" />
      <div className="space-y-8">
        {!videos.length && <p className="text-center text-slate-600">Request a demo for a walkthrough of the salon workspaces.</p>}
        {videos.map((v, idx) => (
          <Reveal key={v.id ?? v.title}>
            <Card className="grid items-center gap-8 overflow-hidden p-5 md:p-8 lg:grid-cols-[1.4fr_1fr]">
              <div className={`overflow-hidden rounded-2xl shadow-xl shadow-forest-900/10 ${idx % 2 ? 'lg:order-2' : ''}`}>
                <Video file={v.file} youtube={v.youtube} label={v.title} />
              </div>
              <div>
                <span className="rounded-full bg-forest-50 px-3 py-1 text-xs font-bold tracking-widest text-forest-700">VIDEO {idx + 1}</span>
                <h3 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl md:text-3xl">{v.title}</h3>
                <div className="mt-5 space-y-3">
                  {v.steps.map((s, i) => (
                    <div key={s} className="flex items-start gap-3 rounded-2xl bg-forest-50/70 p-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-600 text-sm font-bold text-white">{i + 1}</span>
                      <span className="pt-0.5 text-sm text-slate-700 sm:text-base">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- pricing ---------- */

function Pricing() {
  const plans = useSection('plans', PLANS);
  const compare = useSection('compare', COMPARE);
  const [cur, setCur] = useState('lkr');
  const price = (p) => (p[cur] == null ? 'Custom' : cur === 'lkr' ? `LKR ${p.lkr.toLocaleString()}` : `${p.usd} USDT`);

  return (
    <section data-section="pricing" className="relative overflow-hidden bg-forest-100/70 py-24 text-slate-900">
      <div className={`${WRAP} relative`}>
        <SectionTitle id="pricing" kicker="Pricing" title="Find the right setup for your salon" />
        {plans.some((p) => p.lkr != null || p.usd != null) && <div className="-mt-6 mb-12 flex justify-center">
          <div className="relative inline-flex rounded-full bg-slate-100 p-1">
            {[['lkr', 'LKR'], ['usd', 'USDT']].map(([c, l]) => (
              <button type="button" key={c} onClick={() => setCur(c)} className={`relative rounded-full px-7 py-2 text-sm font-bold transition-colors ${cur === c ? 'text-forest-800' : 'text-slate-500'}`}>
                {cur === c && <motion.span layoutId="cur-pill" className="absolute inset-0 rounded-full bg-white shadow-sm" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{l}</span>
              </button>
            ))}
          </div>
        </div>}

        <div className="grid gap-6 pt-4 md:grid-cols-2 lg:grid-cols-2">
          {plans.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.08}>
              <div className={`relative flex h-full flex-col rounded-3xl border bg-white p-7 transition hover:-translate-y-2 hover:shadow-xl hover:shadow-forest-900/10 ${p.popular ? 'border-forest-500 shadow-[0_20px_60px_-10px_rgba(85,169,130,0.3)] lg:-mt-4 lg:pb-11' : 'border-slate-200 shadow-sm'}`}>
                {p.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-mint-400 to-forest-600 px-4 py-1 text-xs font-bold tracking-wide text-white"><Icon name="star" className="mr-1 h-3 w-3" /> MOST POPULAR</span>}
                <div className="text-3xl"><Icon name={p.emoji} className="h-7 w-7 text-forest-700" /></div>
                <h3 className="mt-2 text-xl font-bold md:text-2xl">{p.name}</h3>
                <p className="text-sm text-slate-500">{p.for}</p>
                <div className="mt-5 min-h-[40px]">
                  <AnimatePresence mode="wait">
                    <motion.div key={cur} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }} transition={{ duration: 0.25 }} className="text-2xl font-bold tracking-tight md:text-3xl">{price(p)}</motion.div>
                  </AnimatePresence>
                </div>
                {p[cur] != null && <div className="text-sm text-slate-500">per month</div>}
                <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2.5"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-50 text-[11px] font-bold text-forest-700"><Icon name="check" className="h-4 w-4" /></span>{f}</li>
                  ))}
                </ul>
                <a href="#contact" className={`mt-8 rounded-full py-3.5 text-center font-bold transition ${p.popular ? 'bg-gradient-to-r from-forest-600 to-forest-700 text-white shadow-lg shadow-forest-600/30 hover:from-forest-700 hover:to-forest-800' : 'border border-forest-200 text-forest-700 hover:border-forest-300 hover:bg-forest-50'}`}>
                  {p[cur] == null ? 'Request a quote' : 'Enquire about this plan'}
                </a>
              </div>
            </Reveal>
          ))}
        </div>

        <h3 className="mb-6 mt-16 text-center text-2xl font-bold tracking-tight md:mt-24 md:text-3xl">Compare plans</h3>
        <Reveal>
          <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="p-4 text-left">Feature</th>
                  {plans.map((p) => <th key={p.id} className={`p-4 ${p.popular ? 'text-forest-700' : ''}`}>{p.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {compare.map(([feat, ...vals]) => (
                  <tr key={feat} className="border-t border-slate-100 transition hover:bg-forest-50/50">
                    <td className="p-4 text-slate-600">{feat}</td>
                    {plans.map((p, i) => vals[i] ?? false).map((v, i) => (
                      <td key={i} className="p-4 text-center">
                        {v === true ? <span className="font-bold text-forest-600"><Icon name="check" className="h-4 w-4" /></span> : v === false ? <span className="text-slate-300">—</span> : <span className="font-semibold">{v}</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- feedback ---------- */

function Feedback() {
  const testimonials = useKind('testimonial');
  const voices = useKind('voice');
  return (
    <section data-section="feedback" className={`${WRAP} py-16 md:py-24`}>
      <SectionTitle id="feedback" kicker="Client feedback" title="Hear from salon teams" />
      {!testimonials.length && !voices.length && <p className="text-center text-slate-600">Client feedback will appear here when available.</p>}
      <div className="grid gap-6 md:grid-cols-3">
        {testimonials.map((t, i) => (
          <Reveal key={t.id ?? i} delay={i * 0.1}>
            <Card className="relative h-full overflow-hidden p-7 transition hover:-translate-y-1.5">
              <span aria-hidden="true" className="absolute -right-2 -top-6 text-[110px] font-black leading-none text-forest-50">”</span>
              <div className="relative text-lg tracking-widest text-amber-400">{Array.from({ length: t.rating }, (_, index) => <Icon name="star" key={index} className="mr-1 h-5 w-5" />)}</div>
              <p className="relative mt-4 text-sm leading-relaxed text-slate-700 sm:text-base md:text-lg">“{t.text}”</p>
              <div className="relative mt-6 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-forest-500 to-forest-700 font-bold text-white">{t.name[0]}</span>
                <div><div className="font-bold">{t.name}</div><div className="text-sm text-slate-500">{t.shop}</div></div>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
      {voices.length > 0 && <h3 className="mb-8 mt-14 text-center text-2xl font-bold tracking-tight md:mt-20 md:text-3xl">In their own voice</h3>}
      <div className="grid gap-6 md:grid-cols-3">
        {voices.map((v, i) => (
          <Reveal key={v.id ?? v.file} delay={i * 0.1}>
            <Card className="overflow-hidden transition hover:-translate-y-1.5">
              <Video file={v.file} youtube={v.youtube} label={`${v.name} — ${v.shop}`} />
              <div className="p-4"><div className="font-bold">{v.name}</div><div className="text-sm text-slate-500">{v.shop}</div></div>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- why us ---------- */

function WhyUs() {
  const why = useSection('why', WHY_US);
  return (
    <section className="relative overflow-hidden bg-forest-50 py-16 md:py-24">
      <Blob className="-left-20 top-10 h-72 w-72 bg-mint-300/30" />
      <Blob className="-right-20 bottom-0 h-80 w-80 bg-forest-300/30 [animation-delay:-6s]" />
      <div className={`${WRAP} relative`}>
        <SectionTitle kicker="Why choose us" title="Built around salon workflows" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {why.map(([e, t, d], i) => (
            <Reveal key={t} delay={(i % 4) * 0.08}>
              <Tilt className="h-full">
              <div className="group h-full rounded-3xl border border-forest-100 bg-white p-6 transition duration-300 hover:-translate-y-2 hover:border-forest-400 hover:shadow-xl hover:shadow-forest-600/15">
                <div style={{ animationDelay: `-${(i % 4) * 1.2}s` }} className={`flex h-14 w-14 animate-float items-center justify-center rounded-2xl bg-gradient-to-br from-forest-600 to-forest-800 text-2xl shadow-lg shadow-forest-600/30 motion-reduce:animate-none text-white`}><Icon name={e} className="h-7 w-7" /></div>
                <h3 className="mt-4 text-base font-bold tracking-tight md:text-xl">{t}</h3>
                <p className="mt-1.5 text-sm text-slate-600 md:text-base">{d}</p>
              </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- gallery ---------- */

function Gallery() {
  const [filter, setFilter] = useState('all');
  const [zoom, setZoom] = useState(null);
  const added = useKind('gallery');
  const all = added
    .map((g) => ({ file: g.id, label: g.title, type: g.galleryType, src: cloudinaryUrl(g.imageUrl) }))
    .filter((g) => Boolean(g.src));
  const items = all.filter((g) => filter === 'all' || g.type === filter);

  useEffect(() => {
    if (!zoom) return undefined;
    const onKey = (e) => e.key === 'Escape' && setZoom(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom]);

  return (
    <section data-section="gallery" className={`${WRAP} py-16 md:py-24`}>
      <SectionTitle id="gallery" kicker="Gallery" title="Inside the salon system" />
      {all.length > 0 && (
        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {[['all', 'All', 'image'], ['system', 'System', 'pc'], ...(all.some((g) => g.type === 'shop') ? [['shop', 'In salons', 'scissors']] : [])].map(([f, l, icon]) => (
            <button type="button" key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`relative rounded-full px-6 py-2.5 text-sm font-bold transition-colors ${filter === f ? 'text-white' : 'border border-forest-100 bg-white text-slate-700 hover:border-forest-300'}`}>
              {filter === f && <motion.span layoutId="gal-pill" className="absolute inset-0 rounded-full bg-gradient-to-r from-forest-600 to-forest-700 shadow-lg shadow-forest-600/30" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span className="relative"><Icon name={icon} className="mr-1 h-4 w-4" />{l}</span>
            </button>
          ))}
        </div>
      )}
      {all.length === 0 ? (
        <div className="space-y-6">
          <p className="text-center text-slate-600">No gallery photos published yet.</p>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {['Gallery photo 1', 'Gallery photo 2', 'Gallery photo 3', 'Gallery photo 4'].map((label) => (
              <div key={label} className="overflow-hidden rounded-2xl border border-dashed border-forest-200">
                <Placeholder label={label} className="aspect-square w-full" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {items.map((g) => (
              <motion.button layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.35 }}
                type="button" key={g.file} aria-label={g.label} onClick={() => setZoom(g)} className="group relative overflow-hidden rounded-2xl text-left shadow-md shadow-forest-900/10">
                <Img srcs={g.src} label={g.label} className="aspect-square w-full transition duration-500 group-hover:scale-110" />
                <span className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                <span className="absolute inset-x-0 bottom-0 translate-y-2 p-3 text-sm font-bold text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">{g.label}</span>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
      <AnimatePresence>
        {zoom && (
          <motion.div role="dialog" aria-label={zoom.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setZoom(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-forest-950/90 p-4 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} className="max-h-full max-w-5xl overflow-hidden rounded-2xl bg-white">
              <Img srcs={zoom.src} label={zoom.label} className="max-h-[80vh] w-full object-contain" />
              <div className="p-3 text-center font-bold">{zoom.label}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ---------- stack ---------- */

const WHATSAPP_MARK = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z';

const STACK_ICON_MARKS = {
  'React': {
    color: '#61DAFB',
    path: 'M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z',
  },
  'Next.js 15': {
    color: '#000000',
    path: 'M18.665 21.978C16.758 23.255 14.465 24 12 24 5.377 24 0 18.623 0 12S5.377 0 12 0s12 5.377 12 12c0 3.583-1.574 6.801-4.067 9.001L9.219 7.2H7.2v9.596h1.615V9.251l9.85 12.727Zm-3.332-8.533 1.6 2.061V7.2h-1.6v6.245Z',
  },
  'Tailwind CSS': {
    color: '#06B6D4',
    path: 'M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zM6.001 12c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C7.666 17.818 9.027 19.2 12.001 19.2c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z',
  },
  'Framer Motion': {
    color: '#0055FF',
    path: 'M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z',
  },
  'Node.js': {
    color: '#5FA04E',
    path: 'M11.998 24c-.321 0-.641-.084-.922-.247l-2.936-1.737c-.438-.245-.224-.332-.08-.383.585-.203.703-.25 1.328-.604.065-.037.151-.023.218.017l2.256 1.339c.082.045.197.045.272 0l8.795-5.076c.082-.047.134-.141.134-.238V6.921c0-.099-.053-.192-.137-.242l-8.791-5.072c-.081-.047-.189-.047-.271 0L3.075 6.68c-.085.049-.139.145-.139.241v10.15c0 .097.054.189.139.235l2.409 1.392c1.307.654 2.108-.116 2.108-.89V7.787c0-.142.114-.253.256-.253h1.115c.139 0 .255.112.255.253v10.021c0 1.745-.95 2.745-2.604 2.745-.508 0-.909 0-2.026-.551L2.28 18.675c-.57-.329-.922-.945-.922-1.604V6.921c0-.659.353-1.275.922-1.603l8.795-5.082c.557-.315 1.296-.315 1.848 0l8.794 5.082c.57.329.924.944.924 1.603v10.15c0 .659-.354 1.273-.924 1.604l-8.794 5.078c-.28.163-.599.247-.925.247zm7.101-10.007c0-1.9-1.284-2.406-3.987-2.763-2.731-.361-3.009-.548-3.009-1.187 0-.528.235-1.233 2.258-1.233 1.807 0 2.473.389 2.747 1.607.024.115.129.199.247.199h1.141c.071 0 .138-.031.18-.081.048-.054.074-.123.067-.196-.177-2.098-1.571-3.076-4.388-3.076-2.508 0-4.004 1.058-4.004 2.833 0 1.925 1.488 2.457 3.895 2.695 2.88.282 3.103.703 3.103 1.269 0 .983-.789 1.402-2.642 1.402-2.327 0-2.839-.584-3.011-1.742-.02-.124-.126-.215-.253-.215h-1.137c-.141 0-.254.112-.254.253 0 1.482.806 3.248 4.655 3.248 2.528 0 4.237-.995 4.237-3.012z',
  },
  'Express': {
    color: '#000000',
    path: 'M24 18.588a1.529 1.529 0 0 1-1.895-.72l-3.45-4.771-.5-.667-4.003 5.444a1.466 1.466 0 0 1-1.802.708l5.158-6.92-4.798-6.251a1.595 1.595 0 0 1 1.9.666l3.576 4.83 3.596-4.81a1.435 1.435 0 0 1 1.788-.668L21.708 7.9l-2.522 3.283a.666.666 0 0 0 0 .994l4.804 6.412zM.002 11.576l.42-2.075c1.154-4.103 5.858-5.81 9.094-3.27 1.895 1.489 2.368 3.597 2.275 5.973H1.116C.943 16.447 4.005 19.009 7.92 17.7a4.078 4.078 0 0 0 2.582-2.876c.207-.666.548-.78 1.174-.588a5.417 5.417 0 0 1-2.589 3.957 6.272 6.272 0 0 1-7.306-.933 6.575 6.575 0 0 1-1.64-3.858c0-.235-.08-.455-.134-.666A88.33 88.33 0 0 1 0 11.577zm1.127-.286h9.654c-.06-3.076-2.001-5.258-4.59-5.278-2.882-.04-4.944 2.094-5.071 5.264z',
  },
  'MongoDB': {
    color: '#47A248',
    path: 'M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0 1 11.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 0 0 3.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z',
  },
  'JWT Auth': {
    color: '#D63AFF',
    path: 'M10.2 0v6.456L12 8.928l1.8-2.472V0zm3.6 6.456v3.072l2.904-.96L20.52 3.36l-2.928-2.136zm2.904 2.112-1.8 2.496 2.928.936 6.144-1.992-1.128-3.432zM17.832 12l-2.928.936 1.8 2.496 6.144 1.992 1.128-3.432zm-1.128 3.432-2.904-.96v3.072l3.792 5.232 2.928-2.136zM13.8 17.544 12 15.072l-1.8 2.472V24h3.6zm-3.6 0v-3.072l-2.904.96L3.48 20.64l2.928 2.136zm-2.904-2.112 1.8-2.496L6.168 12 .024 13.992l1.128 3.432zM6.168 12l2.928-.936-1.8-2.496-6.144-1.992-1.128-3.432zm1.128-3.432 2.904.96V6.456L6.408 1.224 3.48 3.36Z',
  },
  'Cloudinary': {
    color: '#3448C5',
    path: 'M24 14.8598c0 2.1729-1.3757 3.974-3.5903 4.6996l-.0995.0318V17.989c1.3777-.5805 2.1869-1.7275 2.1869-3.1291-.0072-2-1.6087-3.6288-3.6082-3.6699h-.5964l-.1432-.5686c-.7025-2.8996-3.2886-4.9489-6.2721-4.97a6.3915 6.3915 0 0 0-5.811 3.664l-.1828.3757-.4175.0437a4.4311 4.4311 0 0 0-3.3052 2.088c-1.2803 2.0856-.6274 4.8143 1.4583 6.0947v1.6897h-.01l-.149-.0675a5.9402 5.9402 0 0 1-3.3658-4.3494c-.5787-3.2291 1.57-6.3161 4.7991-6.8948a7.8766 7.8766 0 0 1 6.9839-4.149c3.4724.025 6.535 2.28 7.5901 5.5883 2.5789.3366 4.5138 2.5245 4.5327 5.1251zm-15.3176-1.322h.5647a.0656.0656 0 0 0 .0457-.1113L7.084 11.2158l-.0007-.0007a.0656.0656 0 0 0-.0927.0007L4.78 13.4265a.0656.0656 0 0 0 .0477.1113h.5566a.0656.0656 0 0 1 .0657.0656v5.0574c0 .6588.534 1.1928 1.1928 1.1928H9.247a.0656.0656 0 0 0 .0457-.1113l-.33-.33a1.1928 1.1928 0 0 1-.348-.839v-4.97a.0676.0676 0 0 1 .0676-.0655zm9.769 2.5466h.5667a.0655.0655 0 0 0 .0457-.1133l-2.2107-2.2087-.0015-.0015a.0636.0636 0 0 0-.0899.0015L14.551 15.971a.0657.0657 0 0 0 .0457.1133h.5567a.0656.0656 0 0 1 .0656.0656v2.5108c0 .6588.534 1.1928 1.1928 1.1928h2.6063a.0655.0655 0 0 0 .0457-.1113l-.33-.33a1.1928 1.1928 0 0 1-.348-.839V16.15a.0656.0656 0 0 1 .0657-.0656zm-4.8844-1.2743h.5646a.0656.0656 0 0 0 .0477-.1114l-2.2107-2.2027-.0006-.0006a.0656.0656 0 0 0-.0928.0006l-2.2087 2.2068a.0656.0656 0 0 0 .0457.1113h.5626a.0676.0676 0 0 1 .0657.0676v3.7791c0 .6588.534 1.1928 1.1928 1.1928h2.5983a.0656.0656 0 0 0 .0477-.1113l-.332-.33a1.193 1.193 0 0 1-.346-.839v-3.6956c0-.0366.0291-.0665.0657-.0676z',
  },
  WhatsApp: { color: '#25D366', path: WHATSAPP_MARK },
  Hostinger: {
    color: '#673DE6',
    path: 'M16.415 0v7.16l5.785 3.384V2.949L16.415 0ZM1.8 0v11.237h18.815L14.89 8.09l-7.457-.003V3.024L1.8 0Zm14.615 20.894v-5.019l-7.514-.005c.007.033-5.82-3.197-5.82-3.197l19.119.091V24l-5.785-3.106ZM1.8 13.551v7.343l5.633 2.949v-6.988L1.8 13.551Z',
  },
  Render: {
    color: '#46E3B7',
    path: 'M18.263.007c-3.121-.147-5.744 2.109-6.192 5.082-.018.138-.045.272-.067.405-.696 3.703-3.936 6.507-7.827 6.507-1.388 0-2.691-.356-3.825-.979a.2024.2024 0 0 0-.302.178V24H12v-8.999c0-1.656 1.338-3 2.987-3h2.988c3.382 0 6.103-2.817 5.97-6.244-.12-3.084-2.61-5.603-5.682-5.75',
  },
  Netlify: {
    color: '#00C7B7',
    path: 'M6.49 19.04h-.23L5.13 17.9v-.23l1.73-1.71h1.2l.15.15v1.2L6.5 19.04ZM5.13 6.31V6.1l1.13-1.13h.23L8.2 6.68v1.2l-.15.15h-1.2L5.13 6.31Zm9.96 9.09h-1.65l-.14-.13v-3.83c0-.68-.27-1.2-1.1-1.23-.42 0-.9 0-1.43.02l-.07.08v4.96l-.14.14H8.9l-.13-.14V8.73l.13-.14h3.7a2.6 2.6 0 0 1 2.61 2.6v4.08l-.13.14Zm-8.37-2.44H.14L0 12.82v-1.64l.14-.14h6.58l.14.14v1.64l-.14.14Zm17.14 0h-6.58l-.14-.14v-1.64l.14-.14h6.58l.14.14v1.64l-.14.14ZM11.05 6.55V1.64l.14-.14h1.65l.14.14v4.9l-.14.14h-1.65l-.14-.13Zm0 15.81v-4.9l.14-.14h1.65l.14.13v4.91l-.14.14h-1.65l-.14-.14Z',
  },
  Vercel: {
    color: '#000000',
    path: 'm12 1.608 12 20.784H0Z',
  },
};

function StackIcon({ name }) {
  const mark = STACK_ICON_MARKS[name];
  if (mark) {
    return <svg aria-hidden="true" className="h-8 w-8 shrink-0" viewBox="0 0 24 24" fill={mark.color}><path d={mark.path} /></svg>;
  }
  if (name === 'Nodemailer') {
    return (
      <svg aria-hidden="true" className="h-8 w-8 shrink-0" viewBox="0 0 24 24" fill="none" stroke="#168DE2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    );
  }
  if (name === 'PDF / Excel') {
    return (
      <svg aria-hidden="true" className="h-8 w-10 shrink-0" viewBox="0 0 40 32">
        <path d="M3 3h14l5 5v21H3z" fill="#E53935" />
        <path d="M17 3v6h5" fill="#fff" fillOpacity=".45" />
        <text x="5" y="22" fill="white" fontSize="7" fontWeight="700">PDF</text>
        <path d="M19 3h13l5 5v21H19z" fill="#217346" />
        <path d="M32 3v6h5" fill="#fff" fillOpacity=".45" />
        <text x="21" y="22" fill="white" fontSize="7" fontWeight="700">XLS</text>
      </svg>
    );
  }
  return <Icon name="sparkle" className="h-8 w-8 text-forest-600" />;
}

function WhatsAppMark({ className }) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="currentColor"><path d={WHATSAPP_MARK} /></svg>;
}

function Stack() {
  const stack = useSection('stack', STACK);
  return (
    <section data-section="stack" className="relative overflow-hidden bg-gradient-to-b from-white to-forest-50 py-16 md:py-24">
      <Blob className="-right-24 top-0 h-80 w-80 bg-mint-200/40" />
      <div className={`${WRAP} relative`}>
        <SectionTitle id="stack" kicker="Tech stack" title="How this portfolio is built" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stack.map((s, i) => (
            <Reveal key={s.group} delay={i * 0.08}>
              <Tilt className="h-full">
              <Card className="h-full p-6">
                <h3 className="mb-4 text-base font-bold text-forest-800 md:text-lg">{s.group}</h3>
                <div className="grid grid-cols-2 gap-3">
                  {s.items.map(([, n]) => (
                    <motion.div whileHover={{ y: -4, scale: 1.04 }} key={n} className="flex cursor-default flex-col items-center gap-1 rounded-2xl bg-forest-50 p-4 text-center">
                      <StackIcon name={n} />
                      <span className="text-xs font-bold text-slate-700">{n}</span>
                    </motion.div>
                  ))}
                </div>
              </Card>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- about ---------- */

function About() {
  const BRAND = useBrand();
  const about = useSection('about', RAXWO);
  const websites = about.websites.map((w, i) => ({ images: RAXWO.websites[i]?.images ?? [], ...w }));
  return (
    <section data-section="about" className={`${WRAP} py-16 md:py-24`}>
      <SectionTitle id="about" kicker="About us" title={`About ${BRAND.company}`} sub={about.about} />
      <div className="mb-16 grid gap-5 md:grid-cols-3">
        {about.values.map(([e, t, d], i) => (
          <Reveal key={t} delay={i * 0.1}>
            <div className="h-full rounded-3xl bg-gradient-to-br from-forest-600 to-forest-800 p-7 text-white shadow-xl shadow-forest-600/20 transition hover:-translate-y-1.5">
              <div className="text-4xl"><Icon name={e} className="h-7 w-7" /></div>
              <h3 className="mt-3 text-xl font-bold md:text-2xl">{t}</h3>
              <p className="mt-1.5 text-sm text-forest-100 md:text-base">{d}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        {websites.map((w, i) => (
          <Reveal key={w.name} delay={i * 0.1}>
            <Card className="p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="text-lg font-bold"><Icon name="external" className="mr-1 h-4 w-4" />{w.name}</h3>
                {w.url && <a href={w.url} target="_blank" rel="noreferrer" className="rounded-full bg-forest-600 px-4 py-1.5 text-sm font-bold text-white hover:bg-forest-700">Visit <Icon name="external" className="h-4 w-4" /></a>}
              </div>
              <div className="overflow-hidden rounded-xl border border-forest-100">
                <div className="flex gap-1.5 bg-forest-50 px-3 py-2"><span className="h-2.5 w-2.5 rounded-full bg-red-300" /><span className="h-2.5 w-2.5 rounded-full bg-amber-300" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-300" /></div>
                <Img srcs={[]} label={`${w.name} — home`} className="aspect-[16/9] w-full" />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {w.images.slice(1).map((img) => (
                  <Img key={img} srcs={[]} label={w.name} className="aspect-[16/10] w-full rounded-xl border border-forest-100" />
                ))}
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- contact ---------- */

function Contact() {
  const BRAND = useBrand();
  const plans = useSection('plans', PLANS);
  const booking = { ...BOOKING, ...useSection('booking', BOOKING) };
  const services = booking.services?.length ? booking.services : BOOKING.services;
  const [sent, setSent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [service, setService] = useState('');
  const [plan, setPlan] = useState(plans[0]?.name ?? 'Not sure yet');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const hasWhatsApp = /^\d{9,15}$/.test(BRAND.whatsapp);
  const hasContact = hasWhatsApp || Boolean(BRAND.email);

  const serviceOptions = [
    { value: '', label: 'General salon demo' },
    ...services.map((svc) => ({ value: svc.name, label: `${svc.name} (${svc.duration})` })),
  ];
  const planOptions = [
    ...plans.map((p) => ({ value: p.name, label: p.name })),
    { value: 'Not sure yet', label: 'Not sure yet' },
  ];

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    const formEl = event.currentTarget;
    const form = Object.fromEntries(new FormData(formEl));
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          name: form.name,
          shop: form.shop,
          phone: form.phone,
          email: form.email || '',
          service,
          plan,
          preferredDate,
          preferredTime,
          message: form.message || '',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? 'Could not submit your booking request');
      formEl.reset();
      setService('');
      setPlan(plans[0]?.name ?? 'Not sure yet');
      setPreferredDate('');
      setPreferredTime('');
      const summary = `Hello, I’d like a ${BRAND.name} demo.\nName: ${form.name}\nSalon: ${form.shop}\nPhone: ${form.phone}\nService: ${service || '-'}\nSetup: ${plan}\nPreferred: ${preferredDate || '-'} ${preferredTime || ''}\n\n${form.message}`;
      const followUpUrl = hasWhatsApp
        ? `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(summary)}`
        : BRAND.email
          ? `mailto:${BRAND.email}?subject=${encodeURIComponent(`${BRAND.name} demo enquiry`)}&body=${encodeURIComponent(summary)}`
          : '';
      setSent({ booking: data.booking, followUpUrl });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit your booking request');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section data-section="contact" className="bg-gradient-to-b from-forest-50 to-white py-16 md:py-24">
      <div className={`${WRAP} grid gap-8 lg:grid-cols-[1fr_1.3fr]`}>
        <Reveal>
          <div id="contact" className="relative h-full scroll-mt-24 overflow-hidden rounded-3xl bg-gradient-to-br from-forest-600 via-forest-700 to-forest-900 p-6 text-white shadow-2xl shadow-forest-700/30 sm:p-8 md:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-mint-300/30 blur-3xl" />
            <span className="relative inline-block rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em]">Contact us</span>
            <h2 className="relative mt-4 text-xl font-bold leading-tight tracking-tight sm:text-2xl md:text-3xl">Book your free demo</h2>
            <p className="relative mt-3 text-sm text-forest-100 md:text-base">Tell us about your salon and the workflows you’d like to see in a demo.</p>
            <div className="relative mt-8 space-y-3">
              {[['WhatsApp', hasWhatsApp ? BRAND.phone || BRAND.whatsapp : '', `https://wa.me/${BRAND.whatsapp}`], ['Email', BRAND.email, `mailto:${BRAND.email}`], ['Location', BRAND.address, null]].filter(([, value]) => value).map(([k, v, href]) => (
                <div key={k} className="flex items-center gap-4 rounded-2xl bg-white/10 p-4 backdrop-blur transition hover:bg-white/20">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-xl">
                    {k === 'WhatsApp' ? <WhatsAppMark className="h-6 w-6 text-[#25D366]" /> : <Icon name={k === 'Email' ? 'mail' : 'location'} className="h-6 w-6 text-forest-700" />}
                  </span>
                  <div className="min-w-0"><div className="text-xs text-forest-200">{k}</div>{href ? <a href={href} className="block break-words font-bold hover:underline">{v}</a> : <div className="break-words font-bold">{v}</div>}</div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <Card className="p-5 sm:p-6 md:p-10">
            {sent ? (
              <div className="py-12 text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="mx-auto flex justify-center text-6xl"><Icon name="check" className="h-12 w-12 text-forest-700" /></motion.div>
                <h3 className="mt-4 text-2xl font-bold md:text-3xl">Demo request received!</h3>
                <p className="mt-2 text-slate-500">Your booking request for <span className="font-semibold text-slate-700">{sent.booking.shop}</span> has been saved. Our team will reach out soon.</p>
                {hasContact && sent.followUpUrl && (
                  <a href={sent.followUpUrl} target={hasWhatsApp ? '_blank' : undefined} rel={hasWhatsApp ? 'noopener noreferrer' : undefined}
                    className="mt-5 inline-flex items-center gap-2 rounded-full border border-forest-200 px-5 py-2.5 text-sm font-bold text-forest-700 hover:bg-forest-50">
                    Also send via {hasWhatsApp ? 'WhatsApp' : 'email'}
                  </a>
                )}
                <div>
                  <button type="button" onClick={() => setSent(null)} className="mt-6 font-bold text-forest-600">Book another demo <Icon name="arrow" className="h-4 w-4" /></button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                <label className="min-w-0 text-sm font-bold">Your name *<input name="name" required maxLength={80} className="salora-input" /></label>
                <label className="min-w-0 text-sm font-bold">Salon name *<input name="shop" required maxLength={80} className="salora-input" /></label>
                <label className="min-w-0 text-sm font-bold">Phone *<input name="phone" type="tel" required maxLength={24} title="Phone number, e.g. 0771234567" className="salora-input" /></label>
                <label className="min-w-0 text-sm font-bold">Email<input name="email" type="email" maxLength={120} className="salora-input" /></label>
                <div className="min-w-0 text-sm font-bold">
                  <span>Service focus</span>
                  <CustomSelect name="service" value={service} onChange={setService} options={serviceOptions} placeholder="General salon demo" />
                </div>
                <div className="min-w-0 text-sm font-bold">
                  <span>Salon setup</span>
                  <CustomSelect name="plan" value={plan} onChange={setPlan} options={planOptions} placeholder="Choose setup" />
                </div>
                <div className="min-w-0 text-sm font-bold">
                  <span>Preferred date</span>
                  <CustomDatePicker name="preferredDate" value={preferredDate} onChange={setPreferredDate} />
                </div>
                <div className="min-w-0 text-sm font-bold">
                  <span>Preferred time</span>
                  <CustomTimePicker name="preferredTime" value={preferredTime} onChange={setPreferredTime} />
                </div>
                <label className="min-w-0 text-sm font-bold sm:col-span-2">Message<textarea name="message" rows={3} maxLength={1000} className="salora-input" placeholder="Tell us about your salon or preferred demo walkthrough" /></label>
                {error && <p role="alert" className="text-sm font-semibold text-red-700 sm:col-span-2">{error}</p>}
                <button disabled={busy} className="animate-glow min-h-[52px] rounded-full bg-gradient-to-r from-forest-600 to-forest-700 py-4 text-base font-bold text-white shadow-lg shadow-forest-600/30 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60 sm:col-span-2">
                  <Icon name="mail" className="mr-1 h-5 w-5" /> {busy ? 'Submitting…' : 'Book a free demo'}
                </button>
              </form>
            )}
          </Card>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- footer + floating actions ---------- */

function Footer() {
  const BRAND = useBrand();
  const roles = useSection('roles', ROLES);
  return (
    <footer className="bg-forest-950 text-forest-200/80">
      <div className={`${WRAP} grid gap-10 py-16 md:grid-cols-4`}>
        <div>
          <BrandLogo src={BRAND.icon} name={BRAND.name} className="h-12 w-44 max-w-full rounded-lg bg-white object-contain px-2 py-1.5" />
          <p className="mt-4 text-sm">{BRAND.tagline}</p>
          <p className="mt-2 text-sm">A product of {BRAND.company}</p>
        </div>
        <div>
          <h4 className="mb-4 font-bold text-white">Explore</h4>
          <ul className="grid grid-cols-2 gap-2 text-sm">{NAV.map(([id, l]) => <li key={id}><a href={`#${id}`} className="transition hover:text-white">{l}</a></li>)}</ul>
        </div>
        <div>
          <h4 className="mb-4 font-bold text-white">For roles</h4>
          <ul className="space-y-2 text-sm">{roles.map((r) => <li key={r.id}><Icon name={r.emoji} className="mr-1 h-4 w-4" /> {r.name}</li>)}</ul>
        </div>
        <div>
          <h4 className="mb-4 font-bold text-white">Contact</h4>
          <ul className="space-y-2 text-sm">
            {BRAND.whatsapp && <li className="flex items-center gap-2"><WhatsAppMark className="h-4 w-4 text-[#25D366]" /><a href={`https://wa.me/${BRAND.whatsapp}`} className="hover:text-white">{BRAND.phone || BRAND.whatsapp}</a></li>}
            {BRAND.email && <li><Icon name="mail" className="mr-1 h-4 w-4" /> <a href={`mailto:${BRAND.email}`} className="hover:text-white">{BRAND.email}</a></li>}
            {BRAND.address && <li><Icon name="location" className="mr-1 h-4 w-4" />{BRAND.address}</li>}
          </ul>
          <img src="/raxwo-logo.png" alt="Raxwo logo" className="mt-4 h-auto w-32 max-w-full object-contain" loading="lazy" />
        </div>
      </div>
      <div className="flex items-center justify-center gap-3 border-t border-white/10 py-5 text-xs">
        <span>© {new Date().getFullYear()} {BRAND.company}. All rights reserved.</span>
        <a href="/admin/login" aria-label="Login" title="Login" className="text-forest-400/60 transition hover:text-white">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
        </a>
      </div>
    </footer>
  );
}

function FloatingActions() {
  const BRAND = useBrand();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {show && (
          <motion.a href="#top" aria-label="Back to top" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl font-bold text-forest-700 shadow-lg shadow-forest-900/20 transition hover:-translate-y-1"><Icon name="up" /></motion.a>
        )}
      </AnimatePresence>
      {BRAND.whatsapp && <a href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
        className="flex h-14 w-14 items-center justify-center rounded-full animate-glow bg-[#25D366] text-white shadow-xl shadow-green-600/30 transition hover:scale-110">
        <WhatsAppMark className="h-7 w-7" />
      </a>}
    </div>
  );
}

export default function Portfolio({ section }) {
  return (
    <PortfolioProvider>
      <MotionConfig reducedMotion="user">
      {/* The site defaults to a dark theme; this page is light-only, so force light form controls/scrollbars. */}
      <div className="salora-page overflow-x-clip bg-white text-slate-900" style={{ colorScheme: 'light' }}>
        <Header />
        <Hero />
        <Clients />
        <Overview />
        <Band />
        <Features initialRole={section === 'customers' ? 'customer' : undefined} />
        <Videos />
        <Pricing />
        <Feedback />
        <WhyUs />
        <Band reverse />
        <Gallery />
        <Stack />
        <About />
        <Contact />
        <Footer />
        <FloatingActions />
      </div>
      </MotionConfig>
    </PortfolioProvider>
  );
}
