import { component$ } from "@builder.io/qwik";
import {
  routeLoader$,
  type DocumentHead,
  useLocation,
} from "@builder.io/qwik-city";
import { ArticleText } from "~/components/blog/article-text";
import { Photo } from "~/components/ui/Photo";
import {
  blogCategoryCopy,
  blogPageCopy,
  formatBlogDate,
  normalizeBlogCategory,
  type BlogPost,
} from "~/lib/blog";
import { uiCopy, getLocaleFromPathname, localizePath } from "~/lib/i18n";
import { getPost } from "~/lib/content";
import { previewUrl } from "~/lib/supabase";
import "./post-page.css";

export const useBlogPost = routeLoader$<BlogPost | null>(async ({ params, status, url }) => {
  try {
    const post = await getPost(params.post, getLocaleFromPathname(url.pathname));
    if (!post) status(404);
    return post;
  } catch (error) {
    // 503 tells search engines to come back later instead of dropping the page.
    console.error("Blog post failed:", error);
    status(503);
    return null;
  }
});

export default component$(() => {
  const post = useBlogPost().value;
  const loc = useLocation();
  const locale = getLocaleFromPathname(loc.url.pathname);
  const copy = blogPageCopy[locale];

  if (!post) {
    return (
      <section class="post-page">
        <div class="container">
          <div class="post-page__empty">{uiCopy[locale].postNotFound}</div>
        </div>
      </section>
    );
  }

  const category = normalizeBlogCategory(post.category);
  const categoryCopy = blogCategoryCopy[locale][category];

  return (
    <article class="post-page">
      <div class="container">
        <a class="post-page__back" href={localizePath(locale, "/blog")}>
          ← {copy.back}
        </a>

        <header class="post-page__hero">
          <div class="post-page__meta">
            <span>{categoryCopy.label}</span>
            <span>
              {copy.published}: {formatBlogDate(locale, post.publishedAt)}
            </span>
            <span>
              {post.readingTime} {copy.minutes}
            </span>
          </div>

          <h1>{post.title}</h1>
          <p>{post.excerpt}</p>
        </header>

        {post.cover ? (
          <div class="post-page__cover">
            <Photo image={post.cover} alt={post.title} crop={16 / 10} sizes="(max-width: 1240px) 100vw, 1240px" eager />
          </div>
        ) : null}

        <div class="post-page__content">
          <div class="post-page__article">
            <ArticleText blocks={post.content} />
          </div>

          <aside class="post-page__sidebar">
            <div class="post-page__sidebar-card">
              <div class="post-page__sidebar-label">{categoryCopy.label}</div>
              <p>{blogCategoryCopy[locale][category].description}</p>
            </div>

            <div class="post-page__sidebar-card">
              <h2>{copy.ctaTitle}</h2>
              <p>{copy.ctaText}</p>
              <a href={localizePath(locale, "/brief")}>{copy.ctaLabel}</a>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
});

export const head: DocumentHead = ({ resolveValue, url }) => {
  const locale = getLocaleFromPathname(url.pathname);
  const post = resolveValue(useBlogPost);
  const copy = blogPageCopy[locale];

  if (!post) {
    return {
      title: `Post | godevca`,
      meta: [
        {
          name: "description",
          content: copy.description,
        },
      ],
    };
  }

  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const keywords = post.seoKeywords?.filter(Boolean).join(", ");

  return {
    title: `${title} | godevca`,
    meta: [
      {
        name: "description",
        content: description,
      },
      {
        property: "og:title",
        content: title,
      },
      {
        property: "og:description",
        content: description,
      },
      {
        property: "og:type",
        content: "article",
      },
      {
        property: "article:published_time",
        content: post.publishedAt,
      },
      ...(post.cover ? [{ property: "og:image", content: previewUrl(post.cover.path) }] : []),
      ...(keywords
        ? [
            {
              name: "keywords",
              content: keywords,
            },
          ]
        : []),
    ],
  };
};
