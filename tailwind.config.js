/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        noite: "#1E2A4A",
        lilas: "#7C6BB0",
        "lilas-claro": "#EEEAF8",
        creme: "#FFF8EE",
        lua: "#F5C451",
      },
      fontFamily: { sans: ["Nunito", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
