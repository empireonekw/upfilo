/* eslint-disable @typescript-eslint/no-require-imports */
// PM2 app for upfilo.com on the server (scripts/server/setup.sh, scripts/deploy.sh).
// Next.js reads .env.local by itself. Listens on 127.0.0.1 only; nginx is in front.
const fs = require("node:fs");
const path = require("node:path");

// The port is chosen once by scripts/server/setup.sh and kept in .env.local.
const port = fs.readFileSync(path.join(__dirname, ".env.local"), "utf8").match(/^PORT=(\d+)/m)[1];

module.exports = {
  apps: [
    {
      name: "upfilo",
      cwd: __dirname,
      script: "node_modules/next/dist/bin/next",
      args: `start -H 127.0.0.1 -p ${port}`,
      env: { NODE_ENV: "production" },
      max_memory_restart: "700M",
    },
  ],
};
