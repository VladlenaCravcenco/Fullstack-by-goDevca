import { db } from './client';
import type { Media } from './content';
import { imageWidths } from '../supabase';

const MAX_WIDTH = Math.max(...imageWidths);

// Safari cannot write WebP and returns PNG instead; the real type is read back from the result.
async function draw(image: ImageBitmap, width: number, height: number, type = 'image/webp') {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  if (type === 'image/jpeg') {
    context.fillStyle = '#fff';
    context.fillRect(0, 0, width, height);
  }
  // Fills the whole canvas and cuts what sticks out; with equal proportions nothing is cut.
  const scale = Math.max(width / image.width, height / image.height);
  const [w, h] = [image.width * scale, image.height * scale];
  context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.86));
  if (!blob) throw new Error('Не получилось обработать картинку.');
  return blob;
}

async function store(path: string, blob: Blob) {
  const { error } = await db().storage.from('media').upload(path, blob, { contentType: blob.type, cacheControl: '31536000' });
  // The same file may be left from an interrupted upload; its name comes from its content, so it can be reused.
  if (error && !/exists/i.test(error.message)) throw error;
}

export async function uploadImage(file: File): Promise<Media> {
  const image = await createImageBitmap(file).catch(() => null);
  if (!image) throw new Error(`«${file.name}» не похож на картинку. Подойдут JPG, PNG, WebP.`);
  const at = (limit: number) => {
    const width = Math.min(limit, image.width);
    return [width, Math.max(1, Math.round((image.height * width) / image.width))] as const;
  };
  const [width, height] = at(MAX_WIDTH);
  const main = await draw(image, width, height);
  const digest = await crypto.subtle.digest('SHA-1', await main.arrayBuffer());
  const sha1 = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  const path = `${sha1}.${main.type.split('/')[1]}`;

  const known = await db().from('media').select('*').eq('path', path).limit(1);
  if (known.error) throw known.error;
  if (known.data.length) return known.data[0];

  // The record is added last, so a picture in the library always has all its copies.
  await store(path, main);
  for (const limit of imageWidths) await store(`w${limit}/${sha1}.webp`, limit >= width ? main : await draw(image, ...at(limit)));
  await store(`og/${sha1}.jpg`, await draw(image, 1200, 630, 'image/jpeg'));
  const row = await db().from('media').insert({ path, mime: main.type, width, height, size: main.size, sha1 }).select();
  if (row.error) throw row.error;
  return row.data[0];
}
