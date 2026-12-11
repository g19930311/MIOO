/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sky: { base: '#7ec8f7', deep: '#3aa7ec', light: '#e3f3fd' },
        sun: '#ffd93d',
      },
      borderRadius: { card: '1.75rem' },
      fontFamily: { sans: ['"PingFang SC"', '"Microsoft YaHei"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
