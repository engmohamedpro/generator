#!/usr/bin/env node
// Usage: node tools/generate.mjs data/players-2026.json.gz [out-dir]
// Writes players_2026.columnar.json.br (columnar game layout) and players.csv
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const Engine = require('../js/engine.js');
const { profiles } = require('../js/profiles.js');

const [input, outDir = 'out'] = process.argv.slice(2);
if (!input) { console.error('Usage: node tools/generate.mjs <players-teams.json[.gz]> [out-dir]'); process.exit(1); }
let buf = fs.readFileSync(input);
if (buf[0] === 0x1f && buf[1] === 0x8b) buf = zlib.gunzipSync(buf);
const source = JSON.parse(buf.toString('utf8'));
const season = (/(?<!\d)20\d\d(?!\d)/.exec(path.basename(input)) || ['2026'])[0];
const players = Engine.readDataset(source).map(p => Engine.generate(p, { profiles, season }));
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, `players_${season}.columnar.json.br`),
  zlib.brotliCompressSync(JSON.stringify(Engine.toColumnar(players, source, season))));
fs.writeFileSync(path.join(outDir, `players-${season}.csv`), Engine.toCSVLines(players).join(''));
console.log(`${players.length} players written to ${outDir}`);
