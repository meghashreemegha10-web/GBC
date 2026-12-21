// @ts-check
import os from 'node:os';
import path from 'node:path';
import { defineConfig } from 'astro/config';

export default defineConfig({
  devToolbar: {
    enabled: false,
  },
  vite: {
    cacheDir: path.join(os.tmpdir(), 'gbc-website-vite'),
  },
});
