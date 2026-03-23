import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        sidebar: '#F3F4F6',
        primary: '#82C8E5',
        accent: '#16a34a',
        success: '#10b981',
        'pinkish-white': '#fdf2f8', // Custom color for a pinkish white
      },
    },
  },
  plugins: [],
}

export default config
