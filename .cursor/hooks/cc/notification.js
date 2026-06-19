#!/usr/bin/env node
'use strict';

/**
 * CC Notification adapter — audit idle/permission notifications with PDCA context.
 */

const { readStdin, parseInput, writeOutput } = require('../lib/io');
const { appendAudit } = require('../lib/audit');
const { getPrimaryFeature } = require('../lib/pdca-lite');

function main() {
  const input = parseInput(readStdin());
  const message = input.message || '';
  const title = input.title || '';
  const type = input.notification_type || input.notificationType || 'unknown';
  const primary = getPrimaryFeature();

  appendAudit({
    hook: 'ccNotification',
    ccEvent: 'Notification',
    type,
    title: title.slice(0, 80),
  });

  const parts = [`bkit notification (${type}): ${title || message}`.slice(0, 200)];
  if (primary) {
    parts.push(`Active PDCA: ${primary.feature} (${primary.phase}).`);
  }

  writeOutput({ additional_context: parts.join(' ') });
}

main();
