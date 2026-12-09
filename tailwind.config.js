const v = (n) => `rgb(var(--${n}) / <alpha-value>)`;

const config = {
  darkMode: "class",
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: v("ink-950"),
          900: v("ink-900"),
          800: v("ink-800"),
          700: v("ink-700"),
          600: v("ink-600"),
        },
        mist: { 100: v("mist-100"), 200: v("mist-200"), 400: v("mist-400") },
        brand: { DEFAULT: "#147451", soft: v("brand-soft"), dark: "#10583f" },
        forest: { 50: "#f2f8f3", 100: "#dceee1", 200: "#bedec8", 300: "#96c9aa", 400: "#69af88", 500: "#39845f", 600: "#176848", 700: "#115a40", 800: "#0c4835", 900: "#093a2d", 950: "#05291f" },
        mint: { 50: "#f0f8f1", 200: "#c8e6d0", 300: "#a7d5b8", 400: "#7bbf9b" },
      },
      fontFamily: {
        sans: ["'Outfit Variable'", "system-ui", "sans-serif"],
        display: ["'Outfit Variable'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono Variable'", "ui-monospace", "monospace"],
      },
      keyframes: {
        orbit: { to: { transform: "rotate(360deg)" } },
        glow: { "0%,100%": { boxShadow: "0 0 0 0 rgba(105,175,136,0.55)" }, "50%": { boxShadow: "0 0 0 14px rgba(105,175,136,0)" } },
        "marquee-rev": { "0%": { transform: "translateX(-50%)" }, "100%": { transform: "translateX(0)" } },
        "orbit-rev": { to: { transform: "rotate(-360deg)" } },
        marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-14px)" } },
        orb: {
          "0%,100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(40px,-30px,0) scale(1.12)" },
        },
        shimmer: { "0%": { backgroundPosition: "0% 50%" }, "100%": { backgroundPosition: "200% 50%" } },
      },
      animation: {
        orbit: "orbit 45s linear infinite",
        glow: "glow 2.2s ease-out infinite",
        "marquee-rev": "marquee-rev 30s linear infinite",
        "orbit-rev": "orbit-rev 45s linear infinite",
        marquee: "marquee 28s linear infinite",
        float: "float 6s ease-in-out infinite",
        orb: "orb 14s ease-in-out infinite",
        shimmer: "shimmer 6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
