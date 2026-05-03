import adapter from '@sveltejs/adapter-static';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  kit: {
    adapter: adapter({
      pages: 'build',
      assets: 'build',
      fallback: undefined,
      precompress: false,
      strict: true
    }),
    paths: {
      // Set BASE_PATH at build time when deploying to a project page (e.g. /flexlogger-pdk-companion).
      // Empty string for local dev / preview / user-page deploy.
      base: process.env.BASE_PATH ?? ''
    }
  }
};

export default config;
