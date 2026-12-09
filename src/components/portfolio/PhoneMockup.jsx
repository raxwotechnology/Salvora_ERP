import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { optimizeImage } from "@/lib/media-utils";
import { PlaceholderShot } from "./PlaceholderShot";

export function PhoneMockup({ media = [] }) {
  const shots = media
    .filter((m) => m.type === "image" && typeof (m.thumbnailUrl || m.url) === "string" && (m.thumbnailUrl || m.url).startsWith("https://"))
    .slice(0, 4)
    .map((m) => ({ src: optimizeImage(m.thumbnailUrl || m.url, 600), alt: m.altText || m.title || "" }));
  const [i, setI] = useState(0);
  useEffect(() => {
    if (shots.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % shots.length), 3200);
    return () => clearInterval(t);
  }, [shots.length]);

  return (
    <div className="animate-float">
      <div className="relative aspect-[9/19] w-full rounded-[2rem] border-[3px] border-ink-600 bg-ink-950 p-[5px] shadow-[0_30px_80px_-20px_rgba(31,121,84,0.55)] sm:rounded-[2.4rem]">
        <span className="absolute left-1/2 top-2.5 z-10 h-[5px] w-1/4 -translate-x-1/2 rounded-full bg-ink-700" aria-hidden="true" />
        <div className="relative h-full overflow-hidden rounded-[1.6rem] bg-ink-800 sm:rounded-[2rem]">
          {shots.length === 0 ? (
            <PlaceholderShot compact label="Mobile preview" />
          ) : (
            <AnimatePresence mode="wait">
              <motion.img
                key={i}
                src={shots[i].src}
                alt={shots[i].alt}
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
                decoding="async"
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              />
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
