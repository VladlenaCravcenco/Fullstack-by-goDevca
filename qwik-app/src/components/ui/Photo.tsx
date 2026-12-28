import { component$ } from '@builder.io/qwik';
import type { Image } from '~/lib/content';
import { imageSrcSet, imageUrl } from '~/lib/supabase';

type PhotoProps = {
  image: Image; alt: string; sizes: string; class?: string; eager?: boolean;
  /** Width divided by height: crops the picture to one shape, for cards in a grid. */
  crop?: number;
};

/** An image from the library; the browser takes the lightest copy that is sharp enough. */
export const Photo = component$<PhotoProps>(({ image, alt, sizes, eager, crop, ...rest }) => (
  <img
    class={rest.class}
    src={imageUrl(image.path, 1600)}
    srcset={imageSrcSet(image.path)}
    sizes={sizes}
    width={image.width ?? undefined}
    height={(crop && image.width ? Math.round(image.width / crop) : image.height) ?? undefined}
    style={crop ? { aspectRatio: String(crop), objectFit: 'cover', height: 'auto' } : undefined}
    alt={alt}
    loading={eager ? 'eager' : 'lazy'}
    decoding="async"
  />
));
