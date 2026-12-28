import { component$ } from "@builder.io/qwik";
import { useDocumentHead, useLocation } from "@builder.io/qwik-city";
import { getLocaleFromPathname, stripLocalePrefix } from "~/lib/i18n";
import { DEFAULT_OG_IMAGE, ogLocale, pageAlternates, pageUrl } from "~/lib/seo";


/**
 * The RouterHead component is placed inside of the document `<head>` element.
 */
export const RouterHead = component$(() => {
  const head = useDocumentHead();
  const loc = useLocation();
  const locale = getLocaleFromPathname(loc.url.pathname);
  const isAdmin = loc.url.pathname.startsWith("/admin");
  const canonical = pageUrl(locale, stripLocalePrefix(loc.url.pathname));
  const description = head.meta.find((m) => m.name === "description")?.content;
  const image = head.meta.find((m) => m.property === "og:image")?.content;

  // Defaults for link previews; a page that sets the same property wins.
  const social = [
    { property: "og:title", content: head.title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:image", content: image || DEFAULT_OG_IMAGE },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:url", content: canonical },
    { property: "og:site_name", content: "godevca" },
    { property: "og:locale", content: ogLocale[locale] },
  ].filter(
    (tag) => tag.content && !head.meta.some((m) => m.property === tag.property),
  );

  return (
    <>
      <title>{head.title}</title>
      <link
        href="https://fonts.googleapis.com/css2?family=Onest:wght@300;500&display=swap"
        rel="stylesheet"
      />
      <link href="https://assets.calendly.com/assets/external/widget.css" rel="stylesheet"></link>
      {!isAdmin && <link rel="canonical" href={canonical} />}
      {!isAdmin && pageAlternates(loc.url.pathname).map((alternate) => (
        <link key={alternate.hreflang} rel="alternate" {...alternate} />
      ))}
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=2" />
      <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2" />
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2" />
      <meta name="p:domain_verify" content="c8c19c82bc63051e372a28e22f4b74d8"/>


      {head.meta.map((m) => (
        <meta key={m.key} {...m} />
      ))}

      {!isAdmin && social.map((tag) => (
        <meta key={tag.property} {...tag} />
      ))}
      <meta name="twitter:card" content="summary_large_image" />

      {head.links.map((l) => (
        <link key={l.key} {...l} />
      ))}

      {head.styles.map((s) => (
        <style
          key={s.key}
          {...s.props}
          {...(s.props?.dangerouslySetInnerHTML
            ? {}
            : { dangerouslySetInnerHTML: s.style })}
        />
      ))}

      {head.scripts.map((s) => (
        <script
          key={s.key}
          {...s.props}
          {...(s.props?.dangerouslySetInnerHTML
            ? {}
            : { dangerouslySetInnerHTML: s.script })}
        />
      ))}
    </>
  );
});
