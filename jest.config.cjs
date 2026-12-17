module.exports = {
  testEnvironment: 'jsdom',
  testMatch: ['<rootDir>/tests/**/*.test.ts?(x)'],
  transform: {
    '^.+\\.[jt]sx?$': [
      'babel-jest',
      {
        babelrc: false,
        configFile: false,
        presets: [
          ['@babel/preset-env', { targets: { node: 'current' } }],
          ['@babel/preset-react', { runtime: 'automatic' }],
          '@babel/preset-typescript',
        ],
        plugins: ['babel-plugin-transform-vite-meta-env'],
      },
    ],
  },
  setupFiles: ['<rootDir>/tests/setup.cjs'],
  setupFilesAfterEnv: ['@testing-library/jest-dom'],
  clearMocks: true,
  restoreMocks: true,
}
