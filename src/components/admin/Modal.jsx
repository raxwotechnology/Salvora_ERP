import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
export function Modal({ open, title, onClose, children, variant = "dialog" }) {
  const ref = useRef(null);
  const last = useRef(null);
  useEffect(() => {
    if (!open) return;
    last.current = document.activeElement;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll(
          'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])',
        );
        if (!f.length) return;
        const first = f[0],
          lastEl = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      last.current?.focus?.();
    };
  }, [open, onClose]);
  const drawer = variant === "drawer";
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={`fixed inset-0 z-[150] flex bg-stone-900/50 backdrop-blur-[2px] ${drawer ? "justify-end" : "items-center justify-center p-4"}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={drawer ? { x: 480 } : { opacity: 0, scale: 0.95, y: 12 }}
            animate={drawer ? { x: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={drawer ? { x: 480 } : { opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className={`flex flex-col bg-white text-stone-900 shadow-2xl outline-none ${drawer ? "h-full w-full max-w-[460px]" : "max-h-[90vh] w-full max-w-[460px] rounded-lg"}`}
          >
            <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
              <h2 className="font-display text-lg font-bold">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-stone-500 hover:bg-stone-100"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
