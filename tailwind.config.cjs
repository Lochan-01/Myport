/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#08090a",
        panel: "#0f1012",
        line: "#1f2124",
        ink: "#ece9e4",
        mute: "#8b8a86",
        amber: "#ffb224",
        ok: "#3ddc97",
        bad: "#ff5d5d",
        sky: "#6cb6ff",
      },
      fontFamily: {
        sans: ['"Space Grotesk"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
