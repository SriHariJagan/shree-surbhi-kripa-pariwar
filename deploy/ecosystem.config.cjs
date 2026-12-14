const fs = require('node:fs');
const path = require('node:path');

const appDir = __dirname ? path.resolve(__dirname, '..') : process.cwd();
const [major, minor] = process.versions.node.split('.').map(Number);
const supportsNativeTs = major > 22 || (major === 22 && minor >= 6);
const tsxBin = path.join(appDir, 'node_modules', '.bin', 'tsx');

const useTsx = !supportsNativeTs && fs.existsSync(tsxBin);

module.exports = {
  apps: [
    {
      name: 'surbhi-kripa-pariwar',
      cwd: appDir,
      script: useTsx ? tsxBin : 'server.ts',
      args: useTsx ? 'server.ts' : '',
      interpreter: useTsx ? 'none' : 'node',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
