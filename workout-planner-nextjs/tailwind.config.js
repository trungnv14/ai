/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      backgroundImage: {
        'fitness-hero': "url('https://cdn.pixabay.com/photo/2014/11/17/13/17/crossfit-534615_1280.jpg')",
      },
    },
  },
  plugins: [],
}
