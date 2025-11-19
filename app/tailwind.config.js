/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Pokemon Type Colors
        type: {
          grass: '#78C850',
          fire: '#F08030',
          water: '#6890F0',
          lightning: '#F8D030',
          psychic: '#F85888',
          fighting: '#C03028',
          darkness: '#705848',
          metal: '#B8B8D0',
          fairy: '#EE99AC',
          dragon: '#7038F8',
          colorless: '#A8A878',
        },
        // Rarity Colors
        rarity: {
          common: '#6B7280',
          uncommon: '#10B981',
          rare: '#3B82F6',
          'rare-holo': '#8B5CF6',
          'rare-ultra': '#EC4899',
          'rare-secret': '#F59E0B',
          promo: '#EF4444',
        },
      },
      animation: {
        'holo-shine': 'holo-shine 3s ease-in-out infinite',
        'fadeIn': 'fadeIn 0.2s ease-in',
      },
      keyframes: {
        'holo-shine': {
          '0%': { backgroundPosition: '-100% -100%' },
          '100%': { backgroundPosition: '200% 200%' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      aspectRatio: {
        'card': '3 / 4',
      },
    },
  },
  plugins: [],
}

