import type { MetadataRoute } from 'next';
import { projects } from '@/data/projects';
import { services } from '@/data/services';
import { routing } from '@/i18n/routing';
import { SITE_URL } from '@/lib/constants';

const ROUTES = [
  '/',
  '/servicos',
  '/projetos',
  '/sobre',
  '/contato',
  ...services.map((s) => `/servicos/${s.slug}`),
  ...projects.map((p) => `/projetos/${p.slug}`),
];

function urlFor(locale: string, path: string): string {
  const prefix = locale === routing.defaultLocale ? '' : `/${locale}`;
  const suffix = path === '/' ? '' : path;
  return `${SITE_URL}${prefix}${suffix}`;
}

function priorityFor(path: string): number {
  if (path === '/') return 1;
  if (path.startsWith('/servicos')) return 0.8;
  return 0.7;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ROUTES.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: urlFor(locale, path),
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: priorityFor(path),
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((l) => [l, urlFor(l, path)])
        ),
      },
    }))
  );
}
