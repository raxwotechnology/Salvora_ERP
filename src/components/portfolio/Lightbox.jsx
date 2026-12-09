import { useCallback, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { optimizeImage } from "@/lib/media-utils";
export function Lightbox({ items, index, onClose, onChange }) {
  const open = index !== null && items[index];
  const item = open ? items[index] : null;
  const closeRef = useRef(null);
  const lastFocus = useRef(null);
  const touchX = useRef(null);
  const go = useCallback(
    (d) => {
      if (index === null || items.length < 2) return;
      onChange((index + d + items.length) % items.length);
    },
    [index, items.length, onChange],
  );
  useEffect(() => {
    if (index === null) return;
    lastFocus.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      lastFocus.current?.focus?.();
    };
  }, [index === null]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (index === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go, onClose]);
  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950/95 p-4 backdrop-blur-sm sm:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
          }}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-ink-600 bg-ink-900 text-xl hover:border-brand sm:right-6 sm:top-6"
          >
            ×
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous"
                onClick={(e) => {
                  e.stopPropagation();
                  go(-1);
                }}
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ink-600 bg-ink-900 text-xl hover:border-brand sm:left-6"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Next"
                onClick={(e) => {
                  e.stopPropagation();
                  go(1);
                }}
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ink-600 bg-ink-900 text-xl hover:border-brand sm:right-6"
              >
                ›
              </button>
            </>
          )}

          <AnimatePresence mode="wait">
            <motion.figure
              key={item.id}
              className="flex max-h-full w-full max-w-5xl flex-col gap-3"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex max-h-[76vh] items-center justify-center overflow-hidden rounded-xl bg-black">
                {item.type === "image" ? (
                  <img
                    src={optimizeImage(item.url, 1800)}
                    alt={item.altText || item.title}
                    className="max-h-[76vh] w-auto max-w-full object-contain"
                  />
                ) : item.source === "cloudinary" ? (
                  <video
                    src={item.url}
                    controls
                    playsInline
                    autoPlay
                    poster={item.thumbnailUrl || undefined}
                    className="max-h-[76vh] w-full"
                  />
                ) : (
                  <iframe
                    src={item.embedUrl}
                    title={item.title}
                    className="aspect-video w-full"
                    allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                )}
              </div>
              <figcaption className="px-1">
                <p className="font-medium">{item.title}</p>
                {item.caption && <p className="mt-0.5 text-sm text-mist-400">{item.caption}</p>}
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
