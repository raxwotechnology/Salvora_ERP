import { Reveal } from "./Reveal";
export function Features({ features }) {
  if (!features.length) return null;
  return (
    <section id="features" className="container-page scroll-mt-20 py-24">
      <Reveal className="mb-12 flex max-w-[640px] flex-col gap-3">
        <p className="eyebrow">Key features</p>
        <h2 className="h-section">What salon teams and customers can do</h2>
      </Reveal>
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {features.map((f, i) => (
          <Reveal key={`${f.title}-${i}`} delay={(i % 4) * 0.06} y={20}>
            <li className="glass group flex h-full flex-col gap-3 p-6 hover:-translate-y-1 hover:shadow-[0_0_30px_-8px_rgba(31,121,84,0.5)]">
              <span className="font-mono text-[12px] tracking-[0.18em] text-brand-soft">FT-{String(i + 1).padStart(2, "0")}</span>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              {f.description && <p className="text-[15px] leading-relaxed text-mist-400">{f.description}</p>}
            </li>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
