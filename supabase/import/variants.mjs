// Adds light copies of the imported images: three widths for pages and one for link previews.
// Images uploaded in the admin get the same copies in the browser (qwik-app/src/lib/admin/upload.ts).
// node --env-file=supabase/.env supabase/import/variants.mjs
import { createRequire } from 'node:module';

const sharp = createRequire(new URL('../../qwik-app/', import.meta.url))('sharp');
const url = (process.env.SUPABASE_URL ?? '').trim().replace(/\/(rest\/v1\/?)?$/, '');
const key = (process.env.SUPABASE_SECRET_KEY ?? '').trim();
const headers = { apikey: key, authorization: `Bearer ${key}` };
const call = async (path, options = {}) => {
  const res = await fetch(url + path, { ...options, headers: { ...headers, ...options.headers } });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res;
};
const list = async (prefix) => new Set((await (await call('/storage/v1/object/list/media', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prefix, limit: 1000 }),
})).json()).map((o) => o.name));

const kinds = [
  ...[800, 1600, 2400].map((w) => ({
    dir: `w${w}`, ext: 'webp', type: 'image/webp',
    make: (s) => s.resize({ width: w, withoutEnlargement: true }).webp({ quality: 84 }),
  })),
  { dir: 'og', ext: 'jpg', type: 'image/jpeg', make: (s) => s.resize(1200, 630, { fit: 'cover' }).flatten({ background: '#fff' }).jpeg({ quality: 84 }) },
];
const media = await (await call('/rest/v1/media?select=path')).json();
const done = Object.fromEntries(await Promise.all(kinds.map(async (k) => [k.dir, await list(k.dir)])));
const queue = [...media];
const total = {};
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let m; (m = queue.pop());) {
    const stem = m.path.replace(/\.[^.]+$/, '');
    const todo = kinds.filter((k) => !done[k.dir].has(`${stem}.${k.ext}`));
    if (!todo.length) continue;
    const original = Buffer.from(await (await call(`/storage/v1/object/public/media/${m.path}`)).arrayBuffer());
    total.original = (total.original ?? 0) + original.length;
    for (const k of todo) {
      const body = await k.make(sharp(original)).toBuffer();
      total[k.dir] = (total[k.dir] ?? 0) + body.length;
      await call(`/storage/v1/object/media/${k.dir}/${stem}.${k.ext}`, {
        method: 'POST', headers: { 'content-type': k.type, 'cache-control': 'max-age=31536000' }, body,
      });
    }
  }
}));
for (const k of kinds) {
  const have = await list(k.dir);
  const missing = media.filter((m) => !have.has(`${m.path.replace(/\.[^.]+$/, '')}.${k.ext}`)).length;
  console.log(k.dir, 'missing', missing, 'MB', ((total[k.dir] ?? 0) / 1e6).toFixed(1));
}
console.log('originals MB', ((total.original ?? 0) / 1e6).toFixed(1));
