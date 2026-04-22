#!/usr/bin/env node
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { spawnSync } from 'child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));

const result = spawnSync(
  'npx',
  ['tsx', join(__dirname, 'cli.ts'), ...process.argv.slice(2)],
  { stdio: 'inherit', shell: true }
);

process.exit(result.status ?? 0);
