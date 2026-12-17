import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4681'

export default defineConfig({
  testDir: './tests',
  use: { baseURL, channel: 'chrome', reducedMotion: 'reduce' },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4681 --ignore-lock',
    env: { CI: 'true' },
    url: baseURL,
  },
})
