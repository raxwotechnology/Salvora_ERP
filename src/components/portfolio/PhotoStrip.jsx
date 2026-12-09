import { optimizeImage } from "@/lib/media-utils";
import { PlaceholderShot } from "./PlaceholderShot";
import { Reveal } from "./Reveal";

const SLOTS = [
  { label: "Admin workspace", cls: "sm:col-span-2 sm:row-span-2" },
  { label: "Customer workspace", cls: "" },
  { label: "Beautician workspace", cls: "" },
];

export function PhotoStrip({ media = [] }) {
  const images = media
    .filter((m) => m.type === "image" && typeof (m.thumbnailUrl || m.url) === "string" && (m.thumbnailUrl || m.url).startsWith("https://"))
    .slice(0, 3);
  return (
    <section className="container-page pb-24">
      <Reveal className="mb-8 flex flex-col gap-3">
        <p className="eyebrow">Product previews</p>
        <h2 className="h-section">Three dedicated workspaces</h2>
      </Reveal>
      <div className="grid auto-rows-[200px] gap-4 sm:grid-cols-4 sm:auto-rows-[180px] lg:auto-rows-[220px]">
        {SLOTS.map((slot, i) => {
          const item = images[i];
          const src = item ? optimizeImage(item.thumbnailUrl || item.url, 900) : "";
          return (
            <Reveal key={slot.label} delay={i * 0.08} className={`overflow-hidden rounded-2xl border border-ink-700 ${slot.cls}`}>
              {src ? (
                <img src={src} alt={item.altText || item.title || slot.label} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 hover:scale-105" />
              ) : (
                <PlaceholderShot compact={i > 0} label={slot.label} />
              )}
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
