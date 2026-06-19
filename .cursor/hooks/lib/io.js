'use strict';

const fs = require('fs');

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function parseInput(raw) {
  if (!raw || !raw.trim()) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function writeOutput(obj) {
  process.stdout.write(JSON.stringify(obj));
}

function allow(extra) {
  writeOutput({ permission: 'allow', ...extra });
}

function ask(userMessage, agentMessage, extra) {
  writeOutput({
    permission: 'ask',
    user_message: userMessage,
    agent_message: agentMessage,
    ...extra,
  });
}

function deny(userMessage, agentMessage, extra) {
  writeOutput({
    permission: 'deny',
    user_message: userMessage,
    agent_message: agentMessage,
    ...extra,
  });
  process.exit(2);
}

function getCommand(input) {
  return (
    input.command ||
    input.tool_input?.command ||
    input.arguments?.command ||
    ''
  );
}

function getFilePath(input) {
  return (
    input.file_path ||
    input.path ||
    input.tool_input?.path ||
    input.tool_input?.file_path ||
    input.arguments?.path ||
    ''
  );
}

function getFileContent(input) {
  return (
    input.content ||
    input.tool_input?.contents ||
    input.tool_input?.content ||
    input.tool_input?.new_string ||
    ''
  );
}

function getToolName(input) {
  return input.tool_name || input.tool || input.name || '';
}

module.exports = {
  readStdin,
  parseInput,
  writeOutput,
  allow,
  ask,
  deny,
  getCommand,
  getFilePath,
  getFileContent,
  getToolName,
};
