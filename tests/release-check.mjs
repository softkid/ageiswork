// Release consistency check (runs before `npm run deploy`).
// The "New vX.Y.Z" banner only appears when these three agree:
//   package.json "version"  ==  public/changelog.json releases[0].version  ==  APP_VERSION in public/app.js
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const errors = [];
const pkg = JSON.parse(read('package.json'));
const changelog = JSON.parse(read('public/changelog.json'));
const appVersion = /var APP_VERSION = "([^"]+)";/.exec(read('public/app.js'))?.[1];
const releases = changelog.releases || [];
const latest = releases[0];
const semver = /^\d+\.\d+\.\d+$/;
const cmp = (a, b) => {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
};

if (!latest) errors.push('changelog.json has no releases.');
if (!appVersion) errors.push('APP_VERSION not found in public/app.js.');
if (latest && pkg.version !== latest.version) errors.push(`package.json ${pkg.version} ≠ changelog ${latest.version}`);
if (latest && appVersion !== latest.version) errors.push(`APP_VERSION ${appVersion} ≠ changelog ${latest.version}`);
releases.forEach((r, i) => {
  const at = `releases[${i}] (v${r.version})`;
  if (!semver.test(r.version || '')) errors.push(`${at}: version must be X.Y.Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date || '')) errors.push(`${at}: date must be YYYY-MM-DD`);
  if (!String(r.title || '').trim()) errors.push(`${at}: title is required`);
  if (!Array.isArray(r.notes) || !r.notes.length) errors.push(`${at}: notes must be a non-empty list`);
  const next = releases[i + 1];
  if (next && semver.test(r.version) && semver.test(next.version) && cmp(r.version, next.version) <= 0) errors.push(`${at}: releases must be newest first`);
});
for (const key of ['building', 'planned', 'done']) {
  if (!Array.isArray(changelog.roadmap?.[key])) errors.push(`roadmap.${key} must be a list`);
}

if (errors.length) {
  console.error('Release check failed:\n- ' + errors.join('\n- '));
  console.error('\nTo release: bump package.json version, set APP_VERSION in public/app.js, add a releases[0] entry to public/changelog.json.');
  process.exit(1);
}
console.log(`✓ release v${latest.version} — package.json, APP_VERSION and changelog agree (${releases.length} releases).`);
