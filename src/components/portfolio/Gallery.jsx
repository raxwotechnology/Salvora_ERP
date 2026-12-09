import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { optimizeImage } from "@/lib/media-utils";
import { Reveal } from "./Reveal";
import { Lightbox } from "./Lightbox";
import { PlaceholderShot } from "./PlaceholderShot";
const EMPTY_SLOTS = ["Gallery photo 1", "Gallery photo 2", "Gallery photo 3"];
function tileSrc(m) {
  if (m.thumbnailUrl) return optimizeImage(m.thumbnailUrl, 700);
  return m.type === "image" ? optimizeImage(m.url, 700) : "";
}
function Tile({ item, onOpen }) {
  const src = tileSrc(item);
  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${item.type === "video" ? "Play" : "View"} ${item.title}`}
        className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-ink-700 bg-ink-800 text-left transition-colors hover:border-brand/60"
      >
        {src ? (
          <img
            src={src}
            alt={item.altText || item.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.06]"
          />
        ) : (
          <div className="h-full w-full">
            <PlaceholderShot compact label={item.title} />
          </div>
        )}
        <span
          className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/10 to-transparent opacity-80 transition-opacity group-hover:opacity-100"
          aria-hidden="true"
        />
        {item.type === "video" && (
          <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-ink-950/80 px-2.5 py-1 text-xs font-medium backdrop-blur">
            <svg aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
            Video
          </span>
        )}
        {item.type === "video" && (
          <span
            className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand/90 text-white shadow-xl transition-transform group-hover:scale-110"
            aria-hidden="true"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 p-4">
          <span className="block translate-y-1 font-medium transition-transform group-hover:translate-y-0">
            {item.title}
          </span>
          {item.categoryName && <span className="text-xs text-mist-400">{item.categoryName}</span>}
        </span>
      </button>
    </motion.li>
  );
}
export function Gallery({ media, categories }) {
  const [active, setActive] = useState("all");
  const [openIndex, setOpenIndex] = useState(null);
  const chips = useMemo(
    () => categories.filter((c) => c.isVisible && media.some((m) => m.categoryId === c.id)),
    [categories, media],
  );
  const visible = useMemo(
    () => (active === "all" ? media : media.filter((m) => m.categoryId === active)),
    [active, media],
  );
  const close = useCallback(() => setOpenIndex(null), []);
  const tabs = [{ id: "all", name: "All" }, ...chips.map((c) => ({ id: c.id, name: c.name }))];
  return (
    <section id="gallery" className="scroll-mt-20 border-y border-ink-700 bg-ink-900">
      <div className="container-page py-24">
        <Reveal className="mb-10 flex flex-col gap-3">
          <p className="eyebrow">Gallery</p>
          <h2 className="h-section">See it in action</h2>
        </Reveal>

        {media.length === 0 ? (
          <div className="space-y-6">
            <p className="text-mist-400">No gallery photos published yet.</p>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {EMPTY_SLOTS.map((label, i) => (
                <Reveal key={label} delay={i * 0.06}>
                  <li className="aspect-[4/3] list-none overflow-hidden rounded-2xl border border-dashed border-ink-700 bg-ink-800">
                    <PlaceholderShot compact label={label} />
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        ) : (
          <>
            {tabs.length > 2 && (
              <LayoutGroup id="gallery-chips">
                <div role="tablist" aria-label="Filter gallery" className="mb-8 flex flex-wrap gap-2">
                  {tabs.map((t) => (
                    <button
                      key={t.id}
                      role="tab"
                      aria-selected={active === t.id}
                      type="button"
                      onClick={() => setActive(t.id)}
                      className={`relative rounded-full border px-4 py-2 text-sm font-medium transition-colors ${active === t.id ? "border-transparent text-white" : "border-ink-600 text-mist-200 hover:border-brand/60"}`}
                    >
                      {active === t.id && (
                        <motion.span
                          layoutId="chip-pill"
                          className="absolute inset-0 rounded-full bg-brand"
                          transition={{ type: "spring", stiffness: 400, damping: 32 }}
                        />
                      )}
                      <span className="relative">{t.name}</span>
                    </button>
                  ))}
                </div>
              </LayoutGroup>
            )}

            <motion.ul layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {visible.map((m, i) => (
                  <Tile key={m.id} item={m} onOpen={() => setOpenIndex(i)} />
                ))}
              </AnimatePresence>
            </motion.ul>
          </>
        )}
      </div>

      <Lightbox items={visible} index={openIndex} onClose={close} onChange={setOpenIndex} />
    </section>
  );
}
