import { useEffect } from 'react';

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let m = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!m) { m = document.createElement('meta'); m.setAttribute(attr, key); document.head.appendChild(m); }
  m.setAttribute('content', content);
}

export default function SEO({
  title, description, image,
}: { title: string; description: string; image?: string }) {
  useEffect(() => {
    const full = title.includes('Tailors') ? title : `${title} · The Tailors’ Corner`;
    document.title = full;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', full);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', "The Tailors' Corner");
    if (image) setMeta('property', 'og:image', image);
    setMeta('name', 'twitter:card', image ? 'summary_large_image' : 'summary');
    let link = document.head.querySelector("link[rel='canonical']") as HTMLLinkElement | null;
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
    link.href = window.location.href.split('#')[0].split('?')[0];
  }, [title, description, image]);
  return null;
}
