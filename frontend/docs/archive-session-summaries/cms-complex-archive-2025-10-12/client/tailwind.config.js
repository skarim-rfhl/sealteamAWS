/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "edit-blue": "#1e99c6",
        "edit-blue-hover": "#1a87b3", 
        "delete-purple": "#95348D",
        "delete-purple-hover": "#7d2b76",
      },
    },
  },
  plugins: [],
}

