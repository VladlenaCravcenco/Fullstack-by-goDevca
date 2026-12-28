import { getSeededBlogPosts } from '~/lib/blogSeed';
import { component$, useSignal } from "@builder.io/qwik";
import { useLocation } from "@builder.io/qwik-city";
import "./blog-section.css";
import { GlassEffect } from "~/components/ui/GlassEffect";
import { getLocaleFromPathname, localizePath } from "~/lib/i18n";
import {
  blogCategories,
  blogCategoryCopy,
  blogPageCopy,
  normalizeBlogCategory,
  type BlogCategory,
  type BlogListItem,
} from "~/lib/blog";

type BlogSectionProps = {
  posts?: BlogListItem[];
};

export default component$<BlogSectionProps>(({ posts }) => {
  const loc = useLocation();
  const locale = getLocaleFromPathname(loc.url.pathname);
  const selectedTag = useSignal<BlogCategory>("react");
  const backgroundImageUrl = "/images/form-cta-bg.webp";
  const items = posts?.length ? posts : getSeededBlogPosts(locale);
  const copy = {
    ru: {
      title: "Блог",
      cta: "К статьям",
    },
    ro: {
      title: "Blog",
      cta: "Vezi articole",
    },
    en: {
      title: "Blog",
      cta: "Read articles",
    },
  }[locale];
  const pageCopy = blogPageCopy[locale];
  const categories = blogCategoryCopy[locale];

  return (
    <section class="blog" id="blog">
      <div class="blog__grid container">
        <div class="blog__text">
          <h2>{copy.title}</h2>
        </div>

        <div
          class="blog__filter"
          style={{
            backgroundImage: `url(${backgroundImageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          <ul class={`blog__tabs blog__tabs--${selectedTag.value}`}>
            {blogCategories.map((category) => (
              <li
                key={category}
                class={selectedTag.value === category ? "active" : ""}
                onClick$={() => (selectedTag.value = category)}
              >
                {categories[category].label}
              </li>
            ))}
          </ul>

          <GlassEffect class="blog__all-posts-btn">
            <a
              href={localizePath(locale, `/blog?topic=${selectedTag.value}`)}
              rel="external"
            >
              {copy.cta}
            </a>
          </GlassEffect>
        </div>

        {items
          .filter((post) => normalizeBlogCategory(post.category) === selectedTag.value)
          .slice(0, 2)
          .map((post) => {
            const category = normalizeBlogCategory(post.category);

            return (
              <a
                key={post._id}
                href={localizePath(locale, `/blog/${post.slug}`)}
                class="blog__post-card"
              >
                <span class="blog__post-kicker">
                  {categories[category].label}
                  {post.featured ? ` · ${pageCopy.featured}` : ""}
                </span>
                <strong>{post.title}</strong>
                <span>{post.excerpt}</span>
              </a>
            );
          })}
      </div>
    </section>
  );
});
