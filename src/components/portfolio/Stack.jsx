import { useState } from "react";
import { Reveal } from "./Reveal";

// Logo slugs on simpleicons.org; anything unknown falls back to a letter badge.
const SLUGS = {
  react: "react", node: "nodedotjs", express: "express", mongodb: "mongodb", mongoose: "mongoose",
  vercel: "vercel", next: "nextdotjs", tailwind: "tailwindcss", typescript: "typescript",
  javascript: "javascript", vite: "vite", html: "html5", css: "css3", git: "git", github: "github",
  firebase: "firebase", mysql: "mysql", postgres: "postgresql", redis: "redis", docker: "docker",
  figma: "figma", netlify: "netlify", stripe: "stripe", framer: "framer",
};
const slugFor = (name) => {
  const k = name.toLowerCase().replace(/[^a-z]/g, "");
  return Object.entries(SLUGS).find(([key]) => k.startsWith(key))?.[1];
};

function Logo({ name }) {
  const [bad, setBad] = useState(false);
  const slug = slugFor(name);
  if (!slug || bad) return <span className="text-lg font-bold text-brand-soft">{name[0]}</span>;
  return (
    <img
      src={`https://cdn.simpleicons.org/${slug}/60a5fa`}
      alt=""
      width="26"
      height="26"
      loading="lazy"
      onError={() => setBad(true)}
      className="h-6 w-6 sm:h-7 sm:w-7"
    />
  );
}

const SIZE = "min(92vw, 560px)";
const OUTER = `calc(${SIZE} * 0.41)`;
const INNER = `calc(${SIZE} * 0.255)`;

function Ring({ items, radius, duration, reverse, active, setActive }) {
  const n = items.length;
  const spin = reverse ? "animate-orbit-rev" : "animate-orbit";
  const counter = reverse ? "animate-orbit" : "animate-orbit-rev";
  const anim = { animationDuration: `${duration}s` };
  return (
    <div className={`absolute inset-0 ${spin} motion-reduce:animate-none`} style={anim}>
      {items.map((t, i) => {
        const a = (360 / n) * i + (reverse ? 180 / n : 0);
        const on = active?.name === t.name;
        return (
          <div key={t.name} className="absolute left-1/2 top-1/2" style={{ transform: `rotate(${a}deg)` }}>
            {/* spoke from the hub to the node */}
            <span
              aria-hidden="true"
              className={`absolute left-0 top-0 h-px origin-left -translate-y-1/2 -rotate-90 bg-gradient-to-r from-transparent transition-colors ${on ? "to-brand" : "to-ink-600"}`}
              style={{ width: radius }}
            />
            <div className="absolute left-0 top-0" style={{ transform: `translateY(calc(-1 * ${radius})) rotate(${-a}deg)` }}>
              <div className="absolute -translate-x-1/2 -translate-y-1/2">
                <div className={`${counter} motion-reduce:animate-none`} style={anim}>
                  <button
                    type="button"
                    aria-label={`${t.name}, ${t.category}`}
                    onMouseEnter={() => setActive(t)}
                    onFocus={() => setActive(t)}
                    onClick={() => setActive(on ? null : t)}
                    className={`glass flex h-[52px] w-[52px] items-center justify-center rounded-full transition-all duration-300 sm:h-[62px] sm:w-[62px] ${on ? "scale-125 border-brand bg-brand/20 shadow-[0_0_34px_-2px_rgba(59,130,246,0.9)]" : "shadow-[0_0_20px_-8px_rgba(59,130,246,0.7)]"}`}
                  >
                    <Logo name={t.name} />
                  </button>
                  <span className="pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-wider text-mist-400 sm:text-[11px]">
                    {t.name}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Stack({ technologies }) {
  const [active, setActive] = useState(null);
  if (!technologies.length) return null;
  const techs = technologies.map((t) => ({ name: t.name, category: t.category || "Other" }));
  // Alternate nodes between the two rings so neither is crowded.
  const outer = techs.filter((_, i) => i % 2 === 0);
  const inner = techs.filter((_, i) => i % 2 === 1);
  const groups = new Map();
  for (const t of techs) groups.set(t.category, [...(groups.get(t.category) ?? []), t.name]);

  return (
    <section id="stack" className="container-page scroll-mt-20 overflow-hidden py-24">
      <Reveal className="mb-14 flex flex-col items-center gap-3 text-center">
        <p className="eyebrow">Tech stack</p>
        <h2 className="h-section">Built with</h2>
        <p className="text-mist-400">Hover or tap a node to see what it does.</p>
      </Reveal>

      <Reveal>
        <div
          className="relative mx-auto aspect-square"
          style={{ width: SIZE }}
          onMouseLeave={() => setActive(null)}
        >
          <div className="absolute inset-[4%] rounded-full border border-dashed border-ink-600" aria-hidden="true" />
          <div className="absolute inset-[20%] rounded-full border border-ink-700" aria-hidden="true" />
          <div className="absolute inset-[30%] rounded-full bg-brand/25 blur-3xl" aria-hidden="true" />

          {inner.length > 0 && <Ring items={inner} radius={INNER} duration={70} reverse active={active} setActive={setActive} />}
          <Ring items={outer} radius={OUTER} duration={55} active={active} setActive={setActive} />

          {/* hub */}
          <div className="absolute inset-[37%] flex items-center justify-center" aria-live="polite">
            <span className="absolute inset-0 animate-ping rounded-full bg-brand/15 [animation-duration:3s] motion-reduce:animate-none" aria-hidden="true" />
            <div className="glass relative flex h-full w-full flex-col items-center justify-center rounded-full border-brand/40 px-2 text-center shadow-[0_0_50px_-10px_rgba(59,130,246,0.8)]">
              {active ? (
                <>
                  <span className="text-sm font-semibold leading-tight sm:text-lg">{active.name}</span>
                  <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-brand-soft sm:text-[10px]">{active.category}</span>
                </>
              ) : (
                <>
                  <span className="text-2xl font-bold leading-none text-brand-soft sm:text-4xl">{techs.length}</span>
                  <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-mist-400 sm:text-[10px]">technologies</span>
                </>
              )}
            </div>
          </div>
        </div>
      </Reveal>

      <ul className="mx-auto mt-14 flex max-w-[860px] flex-wrap justify-center gap-3">
        {Array.from(groups.entries()).map(([cat, list]) => (
          <li key={cat} className="glass px-5 py-3 text-center">
            <span className="block font-mono text-[11px] uppercase tracking-[0.18em] text-brand-soft">{cat}</span>
            <span className="text-mist-200">{list.join(" · ")}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
