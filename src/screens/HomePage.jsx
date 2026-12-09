import { useEffect } from "react";
import { useApi } from "@/hooks/useApi";
import { PortfolioPage } from "@/components/portfolio/PortfolioPage";

export default function HomePage() {
  const { data, error } = useApi("/api/content");

  useEffect(() => {
    if (!data) return;
    const { project, settings } = data;
    document.title = settings.seoTitle || `${project.title} — Project Portfolio`;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", settings.seoDescription || project.summary);
  }, [data]);

  if (error) return <p className="p-8 text-center text-mist-400">{error}</p>;
  if (!data) return <div className="min-h-screen" aria-busy="true" />;
  return <PortfolioPage content={data} />;
}
