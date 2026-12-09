import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
export function Navbar({ title, liveUrl, hasResults }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > prev && y > 220 && !open);
  });
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const links = [
    { href: "#overview", label: "Overview" },
    { href: "#features", label: "Features" },
    { href: "#gallery", label: "Gallery" },
    { href: "#stack", label: "Stack" },
    ...(hasResults ? [{ href: "#results", label: "Results" }] : []),
    { href: "#contact", label: "Contact" },
  ];
  return (
    <motion.header
      animate={{ y: hidden ? "-100%" : 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || open ? "border-b border-ink-700/70 bg-ink-950/90 backdrop-blur-md" : "border-b border-transparent"}`}
    >
      <div className="container-page flex h-[72px] items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5" aria-label={`${title} — back to top`}>
          <motion.img
            src="/salvora-mark.png"
            alt=""
            aria-hidden="true"
            whileHover={{ rotate: -8, scale: 1.08 }}
            className="h-9 w-9 rounded-lg object-contain"
          />
          <span className="text-xl font-bold tracking-tight">{title}</span>
          <span className="hidden text-[13px] text-mist-400 sm:inline">Case study</span>
        </a>

        <nav aria-label="Sections" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm text-mist-200 transition hover:bg-mist-100/5 hover:text-mist-100"
            >
              {l.label}
            </a>
          ))}
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost ml-2 !min-h-[44px] !px-4 text-sm"
            >
              View live site
            </a>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-ink-600 md:hidden"
        >
          <span className="relative block h-3.5 w-5" aria-hidden="true">
            <motion.span
              className="absolute left-0 top-0 h-0.5 w-5 rounded bg-mist-100"
              animate={open ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
            />
            <motion.span
              className="absolute left-0 top-[6px] h-0.5 w-5 rounded bg-mist-100"
              animate={{ opacity: open ? 0 : 1 }}
            />
            <motion.span
              className="absolute left-0 top-3 h-0.5 w-5 rounded bg-mist-100"
              animate={open ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
            />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Sections"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="overflow-hidden border-t border-ink-700 md:hidden"
          >
            <ul className="container-page flex flex-col gap-1 py-4">
              {links.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <a
                    href={l.href}
                    onClick={(e) => {
                      // Close the menu first, then scroll; relying on the default hash jump loses to the menu collapsing.
                      e.preventDefault();
                      setOpen(false);
                      setTimeout(() => document.querySelector(l.href)?.scrollIntoView({ behavior: "smooth" }), 50);
                    }}
                    className="flex min-h-[48px] items-center rounded-lg px-3 text-lg text-mist-100 hover:bg-mist-100/5"
                  >
                    {l.label}
                  </a>
                </motion.li>
              ))}
              {liveUrl && (
                <li className="pt-2">
                  <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
                    View live site
                  </a>
                </li>
              )}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
