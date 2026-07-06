import { useEffect } from 'react';

// Tiny head manager (no helmet dependency): per-route title, description,
// canonical, Open Graph / Twitter cards, and optional JSON-LD blocks.
const SITE = 'https://flashcash.example';

interface SeoProps {
  title: string;
  description: string;
  path: string;
  jsonLd?: object[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

export default function Seo({ title, description, path, jsonLd = [] }: SeoProps) {
  useEffect(() => {
    document.title = title;
    upsertMeta('name', 'description', description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${SITE}${path}`;

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', `${SITE}${path}`);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', 'Flash Cash');
    upsertMeta('property', 'og:image', `${SITE}/flash-cash-logo.svg`);
    upsertMeta('name', 'twitter:card', 'summary');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    const created: HTMLScriptElement[] = [];
    jsonLd.forEach((block) => {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.dataset.seo = 'route';
      s.text = JSON.stringify(block);
      document.head.appendChild(s);
      created.push(s);
    });
    return () => created.forEach((s) => s.remove());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, path]);

  return null;
}

export const SITE_URL = SITE;
