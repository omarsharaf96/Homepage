const { defineConfig } = require('@playwright/test');

const baseURL = 'http://127.0.0.1:4178';
module.exports = defineConfig({
  testDir: './tests',
  use: { baseURL },
  webServer: {
    command: 'python3 -m http.server 4178 --bind 127.0.0.1 --directory ..',
    url: baseURL,
    reuseExistingServer: false,
    stderr: "ignore",
  },
});
