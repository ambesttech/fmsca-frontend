/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["DM Sans", "system-ui", "sans-serif"],
        body: ["Source Sans 3", "system-ui", "sans-serif"],
      },
      colors: {
        ink: {
          950: "#0b1220",
          900: "#111827",
          700: "#334155",
          500: "#64748b",
        },
        road: {
          500: "#3b82f6",
          400: "#60a5fa",
        },
        duty: {
          off: "#94a3b8",
          sb: "#6366f1",
          dr: "#22c55e",
          on: "#f59e0b",
        },
      },
      boxShadow: {
        soft: "0 18px 45px rgba(15, 23, 42, 0.12)",
      },
    },
  },
  plugins: [],
};
