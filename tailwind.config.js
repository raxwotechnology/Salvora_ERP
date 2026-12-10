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
        brand: { DEFAULT: "#166534", soft: v("brand-soft"), dark: "#14532D" },
        forest: {
          50: "#F0FDF4",
          100: "#DCFCE7",
          200: "#BBF7D0",
          300: "#86EFAC",
          400: "#4ADE80",
          500: "#22C55E",
          600: "#16A34A",
          700: "#166534",
          800: "#14532D",
          900: "#0F3F24",
          950: "#0B2E1A",
        },
        mint: { 50: "#F0FDF4", 200: "#DCFCE7", 300: "#BBF7D0", 400: "#4ADE80" },
      },
      fontFamily: {
        sans: ["'Poppins'", "system-ui", "sans-serif"],
        display: ["'Poppins'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono Variable'", "ui-monospace", "monospace"],
      },
      keyframes: {
        orbit: { to: { transform: "rotate(360deg)" } },
        glow: { "0%,100%": { boxShadow: "0 0 0 0 rgba(34,197,94,0.45)" }, "50%": { boxShadow: "0 0 0 14px rgba(34,197,94,0)" } },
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
