import { useState } from "react";
import { KINDS, Manager, PortfolioProvider, usePortfolio } from "@/components/mobixa/adminTools";
import { ContentEditor, SECTIONS } from "@/components/mobixa/ContentEditor";

const GROUPS = [
  ["Text, prices and lists", Object.entries(SECTIONS).map(([k, c]) => [k, c.title])],
  ["Photos, videos and feedback", Object.entries(KINDS).map(([k, c]) => [k, c.title])],
];

const MEDIA_GROUPS = [["Media type", ["screen", "gallery", "logo", "client", "video", "website"].map((key) => [key, KINDS[key].title])]];

function Editor({ media }) {
  const { loaded, loadError, reload } = usePortfolio();
  const [tab, setTab] = useState(media ? "screen" : "hero");
  // Wait for the saved content so the editor never starts from the defaults and overwrites it.
  if (!loaded) return <p className="text-stone-500">Loading…</p>;
  if (loadError) return <div role="alert"><p>{loadError}</p><button className="btn-admin mt-3" onClick={reload}>Try again</button></div>;
  return (
    <>
      {(media ? MEDIA_GROUPS : GROUPS).map(([group, tabs]) => (
        <div key={group} className="mb-5">
          <div className="mb-2 font-mono text-xs uppercase tracking-widest text-stone-500">{group}</div>
          <div className="flex flex-wrap gap-2">
            {tabs.map(([k, title]) => (
              <button
                key={k}
                type="button"
                aria-pressed={tab === k}
                onClick={() => setTab(k)}
                className={`rounded-md px-4 py-2 text-sm font-semibold ${tab === k ? "bg-forest-700 text-white" : "border border-stone-300 bg-white text-stone-700"}`}
              >
                {title}
              </button>
            ))}
          </div>
        </div>
      ))}
      {SECTIONS[tab] ? <ContentEditor key={tab} section={tab} /> : <Manager key={tab} kind={tab} inline />}
    </>
  );
}

export default function PortfolioAdminPage({ media = false }) {
  return (
    <PortfolioProvider admin>
      <h1 className="text-2xl font-bold">{media ? "Media library" : "Home page content"}</h1>
      <p className="mb-6 mt-1 text-stone-600">
        {media ? "Upload dashboard screenshots, gallery photos and logos. Preview drafts before making them visible on the site." : "Edit the public text, demo contact details, photos, videos and feedback."}
      </p>
      <Editor media={media} />
    </PortfolioProvider>
  );
}
