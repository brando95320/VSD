
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0b0f14",
        panel: "#0f1520",
        border: "#1e2633",
        text: "#e6edf3",
        sub: "#9db1c9",
        accent: "#06d6a0",
        warn: "#ffd166",
        primary: "#4b86ff"
      },
      boxShadow: {
        card: "0 10px 30px rgba(0,0,0,0.35)"
      }
    },
  },
  plugins: [],
}
