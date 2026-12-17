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
        brand: { DEFAULT: "#00877E", soft: v("brand-soft"), dark: "#006B64" },
        forest: {
          50: "#F2FBF9",
          100: "#D6F3EE",
          200: "#AEE7DD",
          300: "#78D6C7",
          400: "#39BEB0",
          500: "#00A09C",
          600: "#00877E",
          700: "#006E67",
          800: "#075650",
          900: "#0A3D36",
          950: "#062924",
        },
        mint: { 50: "#F2FBF9", 200: "#D6F3EE", 300: "#AEE7DD", 400: "#39BEB0" },
      },
      fontFamily: {
        sans: ["'Poppins'", "system-ui", "sans-serif"],
        display: ["'Poppins'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono Variable'", "ui-monospace", "monospace"],
      },
      keyframes: {
        orbit: { to: { transform: "rotate(360deg)" } },
        glow: { "0%,100%": { boxShadow: "0 0 0 0 rgba(0,160,156,0.45)" }, "50%": { boxShadow: "0 0 0 14px rgba(0,160,156,0)" } },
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
