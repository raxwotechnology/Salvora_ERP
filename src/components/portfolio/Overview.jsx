import { Reveal } from "./Reveal";
export function Overview({ project }) {
  return (
    <section id="overview" className="container-page scroll-mt-20 py-24">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal className="flex min-w-0 flex-col gap-5">
          <p className="eyebrow">Overview</p>
          <h2 className="h-section">{project.overviewHeading || project.title}</h2>
          {project.overview && <p className="text-[17px] leading-relaxed text-mist-400">{project.overview}</p>}
        </Reveal>
        {project.facts.length > 0 && (
          <Reveal delay={0.12}>
            <dl className="glass overflow-hidden">
              {project.facts.map((f, i) => (
                <div key={`${f.label}-${i}`} className="flex flex-col gap-1 border-b border-ink-700 px-6 py-4 last:border-b-0 sm:flex-row sm:items-baseline sm:gap-6">
                  <dt className="w-28 shrink-0 font-mono text-[12px] uppercase tracking-[0.14em] text-brand-soft">{f.label}</dt>
                  <dd className="font-medium">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}
      </div>
    </section>
  );
}
