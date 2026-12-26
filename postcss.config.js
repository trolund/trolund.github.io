/** @type {import('postcss').ProcessOptions} */
const config = {
  plugins: {
    'postcss-preset-env': {
      stage: 1,
      features: {
        'is-pseudo-class': false,
        // Let the browser sample random() on each visit instead of once at build time.
        'random-function': false,
      },
    },
    '@tailwindcss/postcss': {},
  },
};

export default config;
