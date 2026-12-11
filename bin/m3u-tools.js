#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { parseM3U, validateM3U, toM3U, toJSON, toCSV, toURLList, mergePlaylists, countByGroup } from '../src/index.js';

const HELP = `m3u-tools: check, convert and merge M3U playlists

Usage:
  m3u-tools check <file.m3u>                       report errors and warnings (exit 1 on errors)
  m3u-tools convert <file.m3u> --to json|csv|txt|m3u [-o out]
  m3u-tools merge <a.m3u> <b.m3u> [...] [--by-name] [-o out.m3u]
  m3u-tools groups <file.m3u>                      channel count per group-title

Inputs can be local files or http(s) URLs.
Online versions: https://playlistm3u.com/m3u/`;

async function load(src) {
  if (/^https?:\/\//i.test(src)) {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`${src}: HTTP ${res.status}`);
    return res.text();
  }
  return readFile(src, 'utf8');
}

function flag(args, name) {
  const i = args.indexOf(name);
  if (i === -1) return undefined;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
}

async function emit(text, out) {
  if (out) await writeFile(out, text, 'utf8');
  else process.stdout.write(text);
}

const args = process.argv.slice(2);
const cmd = args.shift();

try {
  if (cmd === 'check') {
    const { channels, issues } = validateM3U(await load(args[0]));
    const errors = issues.filter((i) => i.severity === 'error');
    for (const i of issues) console.log(`${i.severity.toUpperCase().padEnd(7)} line ${i.line}: ${i.message}`);
    console.log(`\n${channels.length} channel(s), ${errors.length} error(s), ${issues.length - errors.length} warning(s)`);
    process.exit(errors.length ? 1 : 0);
  } else if (cmd === 'convert') {
    const to = flag(args, '--to') || 'json';
    const out = flag(args, '-o');
    const fmt = { json: toJSON, csv: toCSV, txt: toURLList, m3u: toM3U }[to];
    if (!fmt) throw new Error(`Unknown format "${to}" (use json, csv, txt or m3u)`);
    await emit(fmt(parseM3U(await load(args[0]))), out);
  } else if (cmd === 'merge') {
    const byName = args.includes('--by-name');
    const rest = args.filter((a) => a !== '--by-name');
    const out = flag(rest, '-o');
    if (rest.length < 2) throw new Error('merge needs at least two playlists');
    const { channels, duplicates } = mergePlaylists(await Promise.all(rest.map(load)), { dedupeByName: byName });
    await emit(toM3U(channels), out);
    console.error(`Merged ${channels.length} channel(s), dropped ${duplicates} duplicate(s).`);
  } else if (cmd === 'groups') {
    const counts = countByGroup(parseM3U(await load(args[0])));
    for (const [g, n] of Object.entries(counts).sort((a, b) => b[1] - a[1])) console.log(`${String(n).padStart(6)}  ${g}`);
  } else {
    console.log(HELP);
    process.exit(cmd && cmd !== '--help' && cmd !== '-h' ? 1 : 0);
  }
} catch (e) {
  console.error('Error:', e.message);
  process.exit(2);
}
