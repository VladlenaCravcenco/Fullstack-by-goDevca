import { component$ } from "@builder.io/qwik";
import {
  routeLoader$,
  type DocumentHead,
  useLocation,
} from "@builder.io/qwik-city";
import { Photo } from "~/components/ui/Photo";
import { getPosts } from "~/lib/content";
import {
  blogCategories,
  blogCategoryCopy,
  blogPageCopy,
  formatBlogDate,
  isBlogCategory,
  normalizeBlogCategory,
  type BlogListItem,
} from "~/lib/blog";
import { uiCopy, getLocaleFromPathname, localizePath } from "~/lib/i18n";
import "./blog-page.css";

export const useBlogPosts = routeLoader$<BlogListItem[]>(async ({ url, status }) => {
  try {
    return await getPosts(getLocaleFromPathname(url.pathname));
  } catch (error) {
    console.error("Blog list failed:", error);
    status(503);
    return [];
  }
});

export default component$(() => {
  const posts = useBlogPosts().value;
  const loc = useLocation();
  const locale = getLocaleFromPathname(loc.url.pathname);
  const copy = blogPageCopy[locale];
  const categoryCopy = blogCategoryCopy[locale];
  const activeCategory = isBlogCategory(loc.url.searchParams.get("topic"))
    ? (loc.url.searchParams.get("topic") as (typeof blogCategories)[number])
    : null;

  const counts = new Map<(typeof blogCategories)[number], number>();
  for (const category of blogCategories) counts.set(category, 0);
  posts.forEach((post) => {
    const category = normalizeBlogCategory(post.category);
    counts.set(category, (counts.get(category) || 0) + 1);
  });

  const filteredPosts = activeCategory
    ? posts.filter((post) => normalizeBlogCategory(post.category) === activeCategory)
    : posts;

  return (
    <section class="blog-page">
      <div class="container">
        <header class="blog-page__hero">
          <div class="blog-page__eyebrow">godevca journal</div>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
        </header>

        <nav class="blog-page__tabs" aria-label={uiCopy[locale].categories}>
          <a
            href={localizePath(locale, "/blog")}
            class={{
              "blog-page__tab": true,
              "blog-page__tab--active": !activeCategory,
            }}
          >
            {copy.all}
            <span>{posts.length}</span>
          </a>

          {blogCategories.map((category) => (
            <a
              key={category}
              href={localizePath(locale, `/blog?topic=${category}`)}
              class={{
                "blog-page__tab": true,
                "blog-page__tab--active": activeCategory === category,
              }}
            >
              {categoryCopy[category].label}
              <span>{counts.get(category) || 0}</span>
            </a>
          ))}
        </nav>

        {activeCategory ? (
          <div class="blog-page__topic-note">
            {categoryCopy[activeCategory].description}
          </div>
        ) : null}

        {filteredPosts.length ? (
          <div class="blog-page__grid">
            {filteredPosts.map((post) => {
              const category = normalizeBlogCategory(post.category);

              return (
                <a
                  key={post._id}
                  href={localizePath(locale, `/blog/${post.slug}`)}
                  class="blog-card"
                >
                  {post.cover ? (
                    <Photo
                      class="blog-card__image"
                      image={post.cover}
                      alt={post.title}
                      crop={3 / 2}
                      sizes="(max-width: 900px) 100vw, 600px"
                    />
                  ) : null}

                  <div class="blog-card__body">
                    <div class="blog-card__meta">
                      <span>{categoryCopy[category].label}</span>
                      <span>{formatBlogDate(locale, post.publishedAt)}</span>
                      <span>
                        {post.readingTime} {copy.minutes}
                      </span>
                    </div>

                    <h2>{post.title}</h2>
                    <p>{post.excerpt}</p>

                    <div class="blog-card__footer">
                      {post.featured ? (
                        <strong>{copy.featured}</strong>
                      ) : (
                        <span />
                      )}
                      <span>→</span>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        ) : (
          <div class="blog-page__empty">{copy.empty}</div>
        )}

        <aside class="blog-page__cta">
          <div>
            <h2>{copy.ctaTitle}</h2>
            <p>{copy.ctaText}</p>
          </div>

          <a href={localizePath(locale, "/brief")}>{copy.ctaLabel}</a>
        </aside>
      </div>
    </section>
  );
});

export const head: DocumentHead = ({ url }) => {
  const locale = getLocaleFromPathname(url.pathname);
  const copy = blogPageCopy[locale];

  return {
    title: `${copy.title} | godevca`,
    meta: [
      {
        name: "description",
        content: copy.description,
      },
    ],
  };
};
