// Both values are public by design: the access rules in the database protect the data.
export const supabaseUrl: string = import.meta.env.PUBLIC_SUPABASE_URL ?? 'https://jjrburyiqptrqxfpdzco.supabase.co';
export const supabaseKey: string = import.meta.env.PUBLIC_SUPABASE_KEY ?? 'sb_publishable_IY7cSVHDqVr9TKy5_8KSfA_Tjb7Q6er';

const files = `${supabaseUrl}/storage/v1/object/public/media`;
const stem = (path: string) => path.replace(/\.[^.]+$/, '');

/** Every image, and the still frame of every video, has light copies of these widths, made on upload. */
export const imageWidths = [800, 1600, 2400] as const;
export const imageUrl = (path: string, width: (typeof imageWidths)[number]) => `${files}/w${width}/${stem(path)}.webp`;
export const fileUrl = (path: string) => `${files}/${path}`;
export const imageSrcSet = (path: string) => imageWidths.map((w) => `${imageUrl(path, w)} ${w}w`).join(', ');
/** 1200×630 JPEG for link previews. */
export const previewUrl = (path: string) => `${files}/og/${stem(path)}.jpg`;
