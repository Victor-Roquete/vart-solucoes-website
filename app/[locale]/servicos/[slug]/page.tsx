import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHero } from '@/components/layout/PageHero';
import { JsonLd } from '@/components/seo/JsonLd';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { pageHeroes } from '@/data/page-heroes';
import { services } from '@/data/services';
import { routing } from '@/i18n/routing';
import { SITE_URL } from '@/lib/constants';
import { ORG_ID, absoluteUrl, breadcrumbList } from '@/lib/schema';
import { localizedPath, pageSeo } from '@/lib/seo';

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

/** Categoria do dado (pt) → chave das mensagens (igual a /servicos). */
const CATEGORY_KEY: Record<string, string> = {
  Hidráulica: 'hidraulica',
  Elétrica: 'eletrica',
  Acabamentos: 'acabamentos',
};

const PILL =
  'rounded-full border border-line bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-800 transition-colors duration-300 hover:border-brand-500 hover:bg-brand-50';

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    services.map((service) => ({ locale, slug: service.slug }))
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) return {};
  const t = await getTranslations({ locale, namespace: 'services' });
  const title = `${t(`items.${service.id}.title`)} ${t('page.inCity')}`;
  const description = t(`items.${service.id}.description`);
  return {
    title,
    description,
    ...pageSeo(locale, `/servicos/${service.slug}`, title, description),
  };
}

/**
 * /servicos/[slug] — página própria de cada serviço. Reutiliza apenas os
 * textos de messages/<idioma>/services.json (sem conteúdo novo por idioma).
 */
export default async function ServicoPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();

  const ts = await getTranslations('services');
  const tg = await getTranslations('common');

  const id = service.id;
  const path = `/servicos/${service.slug}`;
  const url = absoluteUrl(locale, path);
  const title = ts(`items.${id}.title`);
  const description = ts(`items.${id}.description`);
  const categoryLabel = ts(
    `categories.${CATEGORY_KEY[service.category] ?? 'hidraulica'}`
  );

  const hasPhoto = !service.image.endsWith('.svg');
  const heroImage = hasPhoto
    ? { src: service.image, alt: ts(`items.${id}.alt`), position: '50% 50%' }
    : { ...pageHeroes.servicos, alt: ts('page.hero.imageAlt') };

  const list = (field: 'bullets' | 'checks') =>
    ts.raw(`items.${id}.${field}`) as string[];

  const serviceLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}#service`,
    name: title,
    serviceType: categoryLabel,
    description,
    url,
    inLanguage: locale,
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'City', name: 'Luanda' },
    ...(hasPhoto ? { image: `${SITE_URL}${service.image}` } : {}),
  };

  return (
    <>
      <JsonLd data={serviceLd} />
      <JsonLd
        data={breadcrumbList(locale, [
          { name: ts('page.hero.eyebrow'), path: '/servicos' },
          { name: title, path },
        ])}
      />
      <PageHero
        image={heroImage}
        eyebrow={categoryLabel}
        title={title}
        description={ts(`items.${id}.tagline`)}
      />

      <Container className='py-16 md:py-24'>
        <Reveal>
          <div className='max-w-3xl'>
            <p className='text-lg leading-relaxed text-muted'>{description}</p>

            {service.bullets.length > 0 && (
              <ul className='mt-8 grid gap-3 sm:grid-cols-2'>
                {list('bullets').map((item) => (
                  <li
                    key={item}
                    className='flex items-start gap-2.5 text-sm text-ink/80'
                  >
                    <Check
                      className='mt-0.5 h-4 w-4 shrink-0 text-brand-600'
                      aria-hidden='true'
                    />
                    {item}
                  </li>
                ))}
              </ul>
            )}

            {service.checks && service.checks.length > 0 && (
              <div className='mt-9'>
                <h2 className='text-xs font-bold uppercase tracking-[0.2em] text-brand-500'>
                  {ts('page.checksTitle')}
                </h2>
                <ul className='mt-3 space-y-2'>
                  {list('checks').map((item) => (
                    <li
                      key={item}
                      className='flex items-start gap-2.5 text-sm text-ink/80'
                    >
                      <span
                        aria-hidden='true'
                        className='mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400'
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {service.limits && (
              <p className='mt-8 rounded-md border border-line bg-surface p-4 text-sm leading-relaxed text-muted'>
                <span className='font-bold text-ink'>
                  {ts('page.limitsLabel')}{' '}
                </span>
                {ts(`items.${id}.limits`)}
              </p>
            )}

            <div className='mt-10'>
              <Button href='/contato#orcamento' size='md'>
                {tg('nav.quote')}
              </Button>
            </div>
          </div>
        </Reveal>

        {service.gallery && service.gallery.length > 0 && (
          <Reveal>
            <ul
              aria-label={ts('page.galleryLabel', { title })}
              className='mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3'
            >
              {service.gallery.map((src, i) => (
                <li
                  key={src}
                  className='relative aspect-[3/4] overflow-hidden rounded-md'
                >
                  <Image
                    src={src}
                    alt={ts('page.galleryAlt', { title, n: i + 1 })}
                    fill
                    sizes='(min-width: 1024px) 30vw, 46vw'
                    className='object-cover'
                  />
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        <nav
          aria-label={ts('page.navLabel')}
          className='mt-16 flex flex-wrap gap-2.5 border-t border-line pt-8'
        >
          <a href={localizedPath(locale, '/servicos')} className={PILL}>
            {ts('page.hero.eyebrow')}
          </a>
          {services
            .filter((s) => s.id !== id)
            .map((s) => (
              <a
                key={s.id}
                href={localizedPath(locale, `/servicos/${s.slug}`)}
                className={PILL}
              >
                {ts(`items.${s.id}.title`)}
              </a>
            ))}
        </nav>
      </Container>
    </>
  );
}
