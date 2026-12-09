import { Reveal } from "./Reveal";
export function Results({ outcomes }) {
  if (!outcomes.length) return null;
  return (
    <section id="results" className="container-page scroll-mt-20 py-24">
      <Reveal className="mb-12 flex flex-col gap-3">
        <p className="eyebrow">Results</p>
        <h2 className="h-section">Outcomes</h2>
      </Reveal>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {outcomes.map((o, i) => (
          <Reveal key={`${o.title}-${i}`} delay={i * 0.06}>
            <div className="glass h-full p-6">
              <h3 className="text-lg font-semibold">{o.title}</h3>
              {o.description && <p className="mt-2 text-[15px] text-mist-400">{o.description}</p>}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
