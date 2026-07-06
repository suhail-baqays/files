/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "var(--ink)",
        surface: "var(--surface)",
        "surface-raised": "var(--surface-raised)",
        line: "var(--line)",
        foreground: "var(--foreground)",
        muted: "var(--muted)",
        signal: "var(--signal)",
        verdict: "var(--verdict)",
        danger: "var(--danger)",
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        "body-ar": ["var(--font-body-ar)"],
        mono: ["var(--font-mono)"],
      },
    },
  },
  plugins: [],
};
