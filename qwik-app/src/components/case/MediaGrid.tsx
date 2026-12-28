import { component$ } from '@builder.io/qwik';
import { Photo } from '~/components/ui/Photo';
import type { Image } from '~/lib/content';
import { fileUrl, imageUrl } from '~/lib/supabase';
import './media-grid.css';

/** Pictures and videos of any shape in rows of equal height, nothing cropped. */
export const MediaGrid = component$<{ items: Array<{ image: Image; alt: string }> }>(({ items }) => (
  <section class="media-grid">
    {items.map(({ image, alt }) => (
      <div class="media-grid__item" key={image.path} style={{ '--ratio': String((image.width ?? 3) / (image.height ?? 2)) }}>
        {image.mime.startsWith('video/') ? (
          <video
            src={fileUrl(image.path)}
            poster={imageUrl(image.path, 800)}
            width={image.width ?? undefined}
            height={image.height ?? undefined}
            aria-label={alt}
            controls
            playsInline
            loop
            preload="none"
          />
        ) : (
          <Photo image={image} alt={alt} sizes="(max-width: 700px) 100vw, 600px" />
        )}
      </div>
    ))}
  </section>
));
