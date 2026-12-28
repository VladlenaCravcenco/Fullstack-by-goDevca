// Loads the Sanity backup into Supabase, then reads everything back and compares.
// Existing rows and files are never overwritten, so it is safe to run again.
// node --env-file=supabase/.env supabase/import/load.mjs <backup folder>
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { TABLES, transform } from './transform.mjs';

const site = fileURLToPath(new URL('../../qwik-app/', import.meta.url));
const url = (process.env.SUPABASE_URL ?? '').trim().replace(/\/(rest\/v1\/?)?$/, '');
const key = (process.env.SUPABASE_SECRET_KEY ?? '').trim();
const backup = process.argv[2];
const stop = (message) => { console.error(message); process.exit(1); };
if (!backup) stop('Give the backup folder.');
if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) && !/^http:\/\/127\.0\.0\.1:\d+$/.test(url)) stop('SUPABASE_URL is empty or has the wrong form.');
if (!/^(sb_secret_|eyJ)/.test(key)) stop('SUPABASE_SECRET_KEY is empty or is not a secret key.');

const headers = { apikey: key, authorization: `Bearer ${key}` };
async function call(path, options = {}) {
  const res = await fetch(url + path, { ...options, headers: { ...headers, ...options.headers } });
  if (!res.ok) throw new Error(`${options.method ?? 'GET'} ${path.split('?')[0]}: ${res.status} ${(await res.text()).slice(0, 300)}`);
  return res;
}
const KEYS = { work_tags: 'work_id,tag_id', work_related: 'work_id,related_id' };
const keyOf = (table, row) => (KEYS[table] ?? 'id').split(',').map((k) => row[k]).join('|');

const temp = mkdtempSync(join(tmpdir(), 'godevca-import-'));
try {
  execFileSync('tar', ['-xzf', join(backup, 'production-raw.tar.gz'), '-C', temp]);
  execFileSync('tar', ['-xzf', join(backup, 'production.tar.gz'), '-C', temp]);
  const files = readdirSync(temp, { recursive: true }).map(String);
  // The raw export is the one that still lists image documents.
  const documents = files.filter((f) => f.endsWith('data.ndjson'))
    .map((f) => readFileSync(join(temp, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)))
    .find((docs) => docs.some((d) => d._type === 'sanity.imageAsset'));
  const images = new Map(files.filter((f) => f.includes('/images/')).map((f) => {
    const body = readFileSync(join(temp, f));
    return [createHash('sha1').update(body).digest('hex'), body];
  }));

  await createRequire(site)('esbuild').build({
    stdin: {
      contents: `export {demoImpact} from './src/lib/projectImpact'; export {translateLegacyProject} from './src/lib/projectTranslations'; export {getSeededBlogPosts} from './src/lib/blogSeed';`,
      resolveDir: site, loader: 'ts',
    }, bundle: true, format: 'esm', outfile: join(temp, 'site.mjs'), logLevel: 'error',
  });
  const code = await import(pathToFileURL(join(temp, 'site.mjs')));
  const rows = transform({
    documents, translate: code.translateLegacyProject, demoImpact: code.demoImpact, postsFor: code.getSeededBlogPosts,
  });
  const missing = rows.media.filter((m) => !images.has(m.sha1));
  if (missing.length) stop(`The backup has no file for ${missing.length} images.`);

  await call('/rest/v1/works?select=id&limit=1'); // Fails early if the tables are not there yet.

  const stored = new Set();
  for (let offset = 0; ; offset += 1000) {
    const page = await (await call('/storage/v1/object/list/media', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prefix: '', limit: 1000, offset }),
    })).json();
    page.forEach((o) => stored.add(o.name));
    if (page.length < 1000) break;
  }
  const queue = rows.media.filter((m) => !stored.has(m.path));
  console.log(`Uploading ${queue.length} images, ${stored.size} already there`);
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let m; (m = queue.pop());) {
      await call(`/storage/v1/object/media/${m.path}`, {
        method: 'POST', headers: { 'content-type': m.mime, 'cache-control': 'max-age=31536000' }, body: images.get(m.sha1),
      });
    }
  }));

  for (const table of TABLES) {
    if (!rows[table].length) continue;
    await call(`/rest/v1/${table}?on_conflict=${KEYS[table] ?? 'id'}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify(rows[table]),
    });
  }

  let problems = 0;
  const same = (a, b) => {
    if (a === b || (a == null && b == null)) return true;
    if (typeof a === 'string' && typeof b === 'string') return /^\d{4}-\d\d-\d\dT/.test(a) && Date.parse(a) === Date.parse(b);
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    const ka = Object.keys(a);
    return ka.length === Object.keys(b).length && ka.every((k) => k in b && same(a[k], b[k]));
  };
  for (const table of TABLES) {
    const saved = new Map((await (await call(`/rest/v1/${table}?select=*`)).json()).map((r) => [keyOf(table, r), r]));
    const bad = rows[table].filter((r) => {
      const s = saved.get(keyOf(table, r));
      return !s || Object.keys(r).some((k) => !same(r[k], s[k]));
    });
    problems += bad.length;
    console.log(`${table}: ${rows[table].length} expected, ${bad.length} different`);
  }
  const check = [...rows.media];
  let badFiles = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let m; (m = check.pop());) {
      const res = await fetch(`${url}/storage/v1/object/public/media/${m.path}`);
      const sha1 = res.ok && createHash('sha1').update(Buffer.from(await res.arrayBuffer())).digest('hex');
      if (sha1 !== m.sha1) badFiles++;
    }
  }));
  console.log(`images: ${rows.media.length} expected, ${badFiles} different`);
  if (problems + badFiles) stop('Some content differs: it was edited after the import, or the import is incomplete.');
  console.log('Everything matches the backup.');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
