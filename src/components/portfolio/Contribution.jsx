import { Reveal } from "./Reveal";
export function Contribution({ items }) {
  if (!items.length) return null;
  return (
    <section className="container-page py-24">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <Reveal className="flex flex-col gap-3">
          <p className="eyebrow">My contribution</p>
          <h2 className="h-section">What I built</h2>
        </Reveal>
        <ul className="flex flex-col gap-3">
          {items.map((t, i) => (
            <Reveal key={`${t}-${i}`} delay={i * 0.05} y={14}>
              <li className="glass flex items-center gap-4 px-5 py-4">
                <span className="font-mono text-[12px] tracking-[0.14em] text-brand-soft">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-mist-200">{t}</span>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
