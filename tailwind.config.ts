import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ios: {
          bg: '#000000',
          surface: '#1C1C1E',
          surface2: '#2C2C2E',
          surface3: '#3A3A3C',
          separator: 'rgba(255,255,255,0.08)',
          label: '#FFFFFF',
          label2: 'rgba(235,235,245,0.80)',
          label3: 'rgba(235,235,245,0.60)',
          label4: 'rgba(235,235,245,0.30)',
          blue: '#0A84FF',
          green: '#30D158',
          orange: '#FF9F0A',
          red: '#FF453A',
          gray: '#8E8E93',
          gray2: '#636366',
          gray3: '#48484A',
          gray4: '#3A3A3C',
          gray5: '#2C2C2E',
          gray6: '#1C1C1E',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'SF Pro Display',
          'SF Pro Text',
          'system-ui',
          'sans-serif',
        ],
      },
      borderRadius: {
        ios: '22px',
      },
    },
  },
  plugins: [],
};

export default config;
