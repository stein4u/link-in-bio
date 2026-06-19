'use strict';

/**
 * Launch bkit-analysis MCP server with BKIT_ROOT set to project root.
 */

const path = require('path');

const root = process.env.BKIT_ROOT || process.cwd();
process.env.BKIT_ROOT = root;

const serverPath = path.join(root, 'servers', 'bkit-analysis-server', 'index.js');

try {
  require(serverPath);
} catch (err) {
  process.stderr.write(
    `[bkit-analysis] Failed to start: ${err.message}\n` +
      'Ensure bkit servers/ and lib/ exist at project root, or set BKIT_ROOT.\n'
  );
  process.exit(1);
}
