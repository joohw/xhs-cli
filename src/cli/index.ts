#!/usr/bin/env node
import { runCli } from './cliRouter.js';

runCli(process.argv.slice(2)).catch(error => {
  console.error('[xhs] ' + (error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
});
