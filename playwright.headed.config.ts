import base from './playwright.config';
import { defineConfig } from '@playwright/test';
export default defineConfig({
  ...base,
  use: { ...base.use, headless: false, screenshot: 'on', video: 'on', trace: 'on' },
});
