/** @type {import('tailwindcss').Config} */
export default {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#eef3fa",
          100: "#d6e2f2",
          200: "#adc4e4",
          500: "#2f5d9a",
          600: "#244d84",
          700: "#1c3d6b",
          800: "#152f53",
          900: "#0f2340",
        },
        gold: {
          400: "#f0b94a",
          500: "#e0a028",
          600: "#c2851a",
        },
      },
      fontFamily: {
        sans: ['"Segoe UI"', "Roboto", '"Helvetica Neue"', "Arial", "sans-serif"],
        serif: ["Georgia", "Cambria", '"Times New Roman"', "serif"],
      },
    },
  },
  plugins: [],
};
