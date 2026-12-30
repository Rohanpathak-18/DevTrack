export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f8f8f6',
        ink: '#242622',
        muted: '#777a73',
        line: '#e8e9e4',
        accent: '#496b55',
        'accent-soft': '#eaf0e9',
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui'] },
    },
  },
  plugins: [],
};
