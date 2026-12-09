import { ScrollProgress } from "./ScrollProgress";
import { Navbar } from "./Navbar";
import { Hero } from "./Hero";
import { Overview } from "./Overview";
import { PhotoStrip } from "./PhotoStrip";
import { Features } from "./Features";
import { Gallery } from "./Gallery";
import { Stack } from "./Stack";
import { Contribution } from "./Contribution";
import { Results } from "./Results";
import { Contact } from "./Contact";
import { Footer } from "./Footer";
export function PortfolioPage({ content }) {
  const { project, settings, categories, media } = content;
  const featured = media.find((m) => m.isFeatured) ?? media.find((m) => m.type === "image") ?? null;
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[200] rounded-lg bg-brand px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <Navbar title={project.title} liveUrl={project.liveUrl} hasResults={project.outcomes.length > 0} />
      <main id="main">
        <Hero project={project} featured={featured} media={media} />
        <Overview project={project} />
        <PhotoStrip media={media} />
        <Features features={project.features} />
        <Gallery media={media} categories={categories} />
        <Stack technologies={project.technologies} />
        <Contribution items={project.responsibilities} />
        <Results outcomes={project.outcomes} />
        <Contact settings={settings} liveUrl={project.liveUrl} />
      </main>
      <Footer title={project.title} ownerName={settings.ownerName} />
    </>
  );
}
