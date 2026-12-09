import { motion } from "framer-motion";
import { optimizeImage } from "@/lib/media-utils";
import { PhoneMockup } from "./PhoneMockup";
import { PlaceholderShot } from "./PlaceholderShot";
const EASE = [0.22, 1, 0.36, 1];
const rise = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: EASE },
});
export function Hero({ project, featured, media = [] }) {
  const src = featured?.thumbnailUrl || (featured?.type === "image" ? featured.url : "");
  const tech = project.technologies.slice(0, 6).map((t) => t.name);
  return (
    <section id="top" className="relative overflow-hidden pt-[72px]">
      <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute left-1/2 top-10 h-[360px] w-[620px] -translate-x-1/2 rounded-full bg-brand/20 blur-[130px]" aria-hidden="true" />

      <div className="container-page relative pb-12 pt-16 text-center sm:pt-24">
        <motion.span {...rise(0)} className="inline-flex items-center gap-2 rounded-full border border-ink-600 bg-mist-100/[0.04] px-4 py-1.5 font-mono text-[12px] uppercase tracking-[0.16em] text-brand-soft">
          <span className="h-2 w-2 rounded-full bg-brand shadow-[0_0_10px_rgba(31,121,84,0.9)]" />
          {project.eyebrow || "Case study"}
        </motion.span>

        <motion.h1 {...rise(0.1)} className="mt-8 text-[clamp(48px,14vw,168px)] font-bold leading-[0.95] tracking-tighter">
          {project.title}
          <span className="text-brand">.</span>
        </motion.h1>

        {project.subtitle && (
          <motion.p {...rise(0.25)} className="mt-4 font-mono text-sm uppercase tracking-[0.2em] text-brand-soft sm:text-base">
            {project.subtitle}
          </motion.p>
        )}
        {project.summary && (
          <motion.p {...rise(0.35)} className="mx-auto mt-6 max-w-[560px] text-lg leading-relaxed text-mist-400">
            {project.summary}
          </motion.p>
        )}
        <motion.div {...rise(0.45)} className="mt-9 flex flex-wrap justify-center gap-3">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary group">
              View live website
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </a>
          )}
          <a href="#overview" className="btn-ghost">Explore project</a>
        </motion.div>
      </div>

      <motion.div {...rise(0.6)} className="container-page relative pb-24">
        <div className="relative mx-auto max-w-[1000px]">
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-ink-600 bg-ink-800 shadow-[0_30px_100px_-30px_rgba(31,121,84,0.45)]">
          {src ? (
            <img
              src={optimizeImage(src, 1600)}
              alt={featured?.altText || featured?.title || "Featured screenshot"}
              className="h-full w-full object-cover object-top"
              loading="eager"
              decoding="async"
            />
          ) : (
            <PlaceholderShot label="Featured screenshot" />
          )}
          {featured?.type === "video" && (
            <a href="#gallery" aria-label={`Watch ${featured.title} in the gallery`} className="absolute inset-0 flex items-center justify-center bg-ink-950/30">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand text-white">
                <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              </span>
            </a>
          )}
        </div>
        <div className="absolute -bottom-8 right-3 w-[24%] min-w-[96px] max-w-[190px] sm:-bottom-12 sm:right-8">
          <PhoneMockup media={media} />
        </div>
        </div>
        {tech.length > 0 && (
          <p className="mt-16 text-center font-mono text-[12px] uppercase tracking-[0.16em] text-mist-400">{tech.join("  ✦  ")}</p>
        )}
      </motion.div>
    </section>
  );
}
