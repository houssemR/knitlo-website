// `npm run lint` had no config at all (ESLint 8 stopped at "couldn't find a
// configuration file"). This is the Vite React template's, plus Node globals
// for the build and test scripts.
module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', 'dist-ssr', 'public', 'node_modules', 'test-results'],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  settings: { react: { version: '18.2' } },
  plugins: ['react-refresh'],
  rules: {
    'react/prop-types': 'off',
    'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
  },
  overrides: [
    {
      files: ['tools/**/*.{js,mjs}', 'tests/**/*.{js,mjs}', '*.config.js', 'src/entry-server.jsx'],
      env: { node: true },
    },
  ],
};
