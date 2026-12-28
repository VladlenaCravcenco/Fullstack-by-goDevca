// src/routes/index.tsx
import { component$ } from "@builder.io/qwik";
import { routeLoader$ } from "@builder.io/qwik-city";
import type { DocumentHead } from "@builder.io/qwik-city";
import { getPosts, getWorks, type WorkCard } from "~/lib/content";
import { getLocaleFromPathname } from "~/lib/i18n";
import { homeJsonLd } from "~/lib/seo";
import type { BlogListItem } from "~/lib/blog";

import HeroSection from "~/components/hero/hero-section";
import ServicesSection from "~/components/services/services-section";
import ProjectsSection from "~/components/projects/projects-section";
import AboutSection from "~/components/about/about-section";
import BlogSection from "~/components/blog/blog-section";
import FaqSection from "~/components/faq/faq-section";

// The home page still opens when the database does not answer; the lists just stay empty.
export const useHomeProjects = routeLoader$<WorkCard[]>(async ({ url }) => {
  try {
    return await getWorks(getLocaleFromPathname(url.pathname), { kind: "web", limit: 3 });
  } catch (error) {
    console.error("Home works failed:", error);
    return [];
  }
});

export const useHomeBlogPosts = routeLoader$<BlogListItem[]>(async ({ url }) => {
  try {
    return await getPosts(getLocaleFromPathname(url.pathname));
  } catch (error) {
    console.error("Home posts failed:", error);
    return [];
  }
});

export const head: DocumentHead = ({ url }) => {
  const locale = getLocaleFromPathname(url.pathname);
  const seoCopy = {
    ru: {
      title: "Cravcenco Vladlena — веб-дизайн и разработка сайтов",
      description:
        "Проектирую и разрабатываю адаптивные сайты: дизайн в Figma, frontend, админка и SEO. Посмотрите работы и обсудите свой проект.",
    },
    ro: {
      title: "Cravcenco Vladlena — web design și dezvoltare web",
      description:
        "Proiectez și dezvolt site-uri responsive: design în Figma, frontend, panou de administrare și SEO. Descoperă proiectele și discută despre site-ul tău.",
    },
    en: {
      title: "Cravcenco Vladlena — web design and frontend development",
      description:
        "I design and build responsive websites, from Figma and frontend development to an admin panel and SEO. Explore my work or discuss a project.",
    },
  }[locale];

  return {
    title: seoCopy.title,
    meta: [{ name: "description", content: seoCopy.description }],
    scripts: [
      {
        props: { type: "application/ld+json" },
        script: homeJsonLd(locale, seoCopy.description),
      },
    ],
  };
};

export default component$(() => {
  const projects = useHomeProjects().value;
  const blogPosts = useHomeBlogPosts().value;

  return (
    <>
      <HeroSection />
      <ServicesSection />
      <ProjectsSection projects={projects} />
      <AboutSection />
      <BlogSection posts={blogPosts} />
      <FaqSection />
    </>
  );
});
