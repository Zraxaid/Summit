#!/usr/bin/env node
/**
 * Monthly homepage numbers update.
 *
 *   node scripts/update-numbers.mjs --csv ~/Downloads/atlas-crm-analytics-YYYY-MM-DD.csv --month 2026-11
 *
 * Input: a Retention (Atlas CRM) Analytics "Export policy rows" CSV covering
 * at least the target month. Only aggregate totals are written; no client
 * data leaves the CSV. Delete the raw export afterwards: it contains client
 * personal information.
 *
 * Optional: --team "<leaderAgentId>=Name:agentId,Name:agentId" (repeatable)
 * replaces a leader's reporting line when it changes in Retention.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const get = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : undefined; };
const all = (flag) => args.flatMap((a, i) => (a === flag ? [args[i + 1]] : []));

const csvPath = get('--csv');
const month = get('--month');
if (!csvPath || !/^\d{4}-\d{2}$/.test(month ?? '')) {
  console.error('Usage: node scripts/update-numbers.mjs --csv <export.csv> --month YYYY-MM [--team leaderId=Name:id,...]');
  process.exit(1);
}
const now = new Date();
const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
if (month >= currentMonth) {
  console.error(`Refusing to publish ${month}: only completed months are shown.`);
  process.exit(1);
}

function parseCsv(text) {
  const rows = []; let row = []; let cell = ''; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
  const header = rows.shift().map((h) => h.replace(/^\uFEFF/, ''));
  return rows.filter((r) => r.length > 1).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

const records = parseCsv(fs.readFileSync(csvPath, 'utf8'));
for (const col of ['Submission Date', 'Annual Premium', 'Agent ID']) {
  if (!records.length || !(col in records[0])) { console.error(`Export is missing the "${col}" column.`); process.exit(1); }
}
const inMonth = records.filter((r) => r['Submission Date'].startsWith(month));
if (!inMonth.length) { console.error(`No policy rows with a ${month} submission date in this export.`); process.exit(1); }
const cents = (r) => {
  const v = Math.round(Number(String(r['Annual Premium']).replace(/[$,]/g, '')) * 100);
  if (!Number.isFinite(v)) throw new Error('Invalid annual premium value in export');
  return v;
};
const sumFor = (ids) => inMonth.filter((r) => ids.has(r['Agent ID'])).reduce((s, r) => s + cents(r), 0) / 100;

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
// Full data (leader figures, agent IDs, counts) stays in the gitignored private file.
const dataPath = path.join(root, 'private', 'numbers-full.json');
const publicPath = path.join(root, 'src', 'data', 'numbers.json');
if (!fs.existsSync(dataPath)) { console.error('Missing private/numbers-full.json (kept out of git). Restore it before updating.'); process.exit(1); }
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

for (const spec of all('--team')) {
  const [leaderId, list] = spec.split('=');
  const leader = data.leaders.find((l) => l.agentId === leaderId);
  if (!leader) { console.error(`Unknown leader id ${leaderId}`); process.exit(1); }
  leader.team = list.split(',').filter(Boolean).map((pair) => { const [name, id] = pair.split(':'); return { name, id: id || null }; });
  leader.teamAsOf = now.toISOString().slice(0, 10);
}

const previous = data.months.find((m) => m.month === month);
const perAgent = {};
for (const r of inMonth) perAgent[r['Agent ID']] = (perAgent[r['Agent ID']] ?? 0) + cents(r);
const entry = {
  month,
  submitted: inMonth.reduce((s, r) => s + cents(r), 0) / 100,
  policies: inMonth.length,
  writers: Object.keys(perAgent).length,
  agents10k: Object.values(perAgent).filter((c) => c >= 1_000_000).length,
};
data.months = [...data.months.filter((m) => m.month !== month), entry].sort((a, b) => a.month.localeCompare(b.month));

const report = [];
for (const leader of data.leaders) {
  const personal = sumFor(new Set([leader.agentId]));
  const team = sumFor(new Set(leader.team.map((t) => t.id).filter(Boolean)));
  leader.months[month] = { personal, team };
  report.push(`${leader.name}: personal $${personal.toFixed(2)}, team $${team.toFixed(2)} (${leader.team.length} agents)`);
}
data.updatedOn = now.toISOString().slice(0, 10);
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2) + '\n');
// Public file: month + team submitted AP only (the repo is public).
const pub = { _readme: 'Public homepage data: team submitted annual premium per completed month only. Generated by scripts/update-numbers.mjs from the private full file; do not hand-edit.', source: data.source, startMonth: data.startMonth, updatedOn: data.updatedOn, months: data.months.filter((m) => m.month >= data.startMonth).map((m) => ({ month: m.month, submitted: m.submitted })) };
fs.writeFileSync(publicPath, JSON.stringify(pub, null, 2) + '\n');

const total = data.months.filter((m) => m.month >= data.startMonth).reduce((s, m) => s + m.submitted, 0);
console.log(`${previous ? 'Updated' : 'Added'} ${month}: team ${entry.submitted.toFixed(2)} across ${entry.policies} policies, ${entry.writers} agents writing, ${entry.agents10k} at $10K+.`);
console.log(`Running total since ${data.startMonth}: $${total.toFixed(2)}.`);
for (const line of report) console.log(line);
console.log('Reminder: delete the raw export; it contains client personal information.');
