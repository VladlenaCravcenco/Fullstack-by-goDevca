import { db } from './client';
import type { Media } from './content';
import { imageWidths } from '../supabase';

const MAX_WIDTH = Math.max(...imageWidths);

// Safari cannot write WebP and returns PNG instead; the real type is read back from the result.
async function draw(image: ImageBitmap | HTMLVideoElement, width: number, height: number, type = 'image/webp') {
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
  const [fromWidth, fromHeight] = image instanceof HTMLVideoElement ? [image.videoWidth, image.videoHeight] : [image.width, image.height];
  const scale = Math.max(width / fromWidth, height / fromHeight);
  const [w, h] = [fromWidth * scale, fromHeight * scale];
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

const hash = async (blob: Blob) =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1', await blob.arrayBuffer())), (b) => b.toString(16).padStart(2, '0')).join('');

/** One frame from the middle: the first one is often empty. */
async function openVideo(file: File) {
  const video = document.createElement('video');
  video.muted = true;
  video.preload = 'auto';
  video.src = URL.createObjectURL(file);
  const seen = (event: string) => new Promise<void>((done, fail) => {
    video.addEventListener(event, () => done(), { once: true });
    video.addEventListener('error', () => fail(new Error(`Браузер не может открыть «${file.name}».`)), { once: true });
  });
  await seen('loadeddata');
  const sought = seen('seeked');
  video.currentTime = video.duration / 2;
  await sought;
  return video;
}

export async function uploadMedia(file: File): Promise<Media> {
  const isVideo = file.type.startsWith('video/');
  if (isVideo && file.type !== 'video/mp4') throw new Error(`«${file.name}»: нужен формат MP4, другие видео открываются не во всех браузерах.`);
  if (isVideo && file.size > 50 * 1024 * 1024) throw new Error(`«${file.name}» больше 50 МБ. Сожмите видео и попробуйте ещё раз.`);
  const image = isVideo ? await openVideo(file) : await createImageBitmap(file).catch(() => null);
  if (!image) throw new Error(`«${file.name}» не похож на картинку. Подойдут JPG, PNG, WebP или видео MP4.`);
  const [fullWidth, fullHeight] = image instanceof HTMLVideoElement ? [image.videoWidth, image.videoHeight] : [image.width, image.height];
  const at = (limit: number) => {
    const width = Math.min(limit, fullWidth);
    return [width, Math.max(1, Math.round((fullHeight * width) / fullWidth))] as const;
  };
  const [width, height] = at(MAX_WIDTH);
  const still = await draw(image, width, height);
  const main: Blob = isVideo ? file : still;
  const sha1 = await hash(main);
  const path = `${sha1}.${main.type.split('/')[1]}`;

  const known = await db().from('media').select('*').eq('path', path).limit(1);
  if (known.error) throw known.error;
  if (known.data.length) return known.data[0];

  // The record is added last, so a picture in the library always has all its copies.
  await store(path, main);
  for (const limit of imageWidths) await store(`w${limit}/${sha1}.webp`, limit >= width ? still : await draw(image, ...at(limit)));
  await store(`og/${sha1}.jpg`, await draw(image, 1200, 630, 'image/jpeg'));
  const row = await db().from('media').insert({ path, mime: main.type, width, height, size: main.size, sha1 }).select();
  if (row.error) throw row.error;
  return row.data[0];
}
