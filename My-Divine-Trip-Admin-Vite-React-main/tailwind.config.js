/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
    colors: {
      primary:"#1C4E80",
      secondary:"#0091D5",
      grey:"#F1F1F1",
      white:"#FFFFFF"
    }
  },
  plugins: [],
}