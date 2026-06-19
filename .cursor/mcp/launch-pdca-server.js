'use strict';

/**
 * Launch bkit-pdca MCP server with BKIT_ROOT set to project root.
 * Requires full bkit repo (servers/ + lib/ at project root).
 */

const path = require('path');

const root = process.env.BKIT_ROOT || process.cwd();
process.env.BKIT_ROOT = root;

const serverPath = path.join(root, 'servers', 'bkit-pdca-server', 'index.js');

try {
  require(serverPath);
} catch (err) {
  process.stderr.write(
    `[bkit-pdca] Failed to start: ${err.message}\n` +
      'Ensure bkit servers/ and lib/ exist at project root, or set BKIT_ROOT.\n'
  );
  process.exit(1);
}
