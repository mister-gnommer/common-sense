import { defineConfig } from '@lingui/cli';

export default defineConfig({
  locales: ['en', 'pl'],
  sourceLocale: 'en',
  fallbackLocales: { pl: 'en' },
  catalogs: [
    {
      path: 'src/locales/{locale}/messages',
      include: ['src'],
      exclude: ['src/locales/**'],
    },
  ],
});
