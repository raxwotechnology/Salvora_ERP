import { useEffect, useState } from "react";
// Floating toggle; the pre-paint script in layout.tsx sets the initial html class.
export function ThemeToggle() {
  const [theme, setTheme] = useState(null);
  useEffect(() => {
    setTheme(document.documentElement.classList.contains("light") ? "light" : "dark");
  }, []);
  if (!theme) return null;
  const next = theme === "dark" ? "light" : "dark";
  const toggle = () => {
    const root = document.documentElement;
    root.classList.remove(theme);
    root.classList.add(next);
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setTheme(next);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${next} mode`}
      className="fixed bottom-4 right-4 z-[60] flex h-11 w-11 items-center justify-center rounded-full border border-ink-600 bg-ink-900 text-lg text-mist-100 shadow-lg transition hover:border-brand"
    >
      <span aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span>
    </button>
  );
}
