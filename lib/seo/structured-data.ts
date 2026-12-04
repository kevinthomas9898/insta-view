import { getSiteUrl } from '@/lib/utils/site';

export interface BreadcrumbCrumb {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbCrumb[]) {
  const baseUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith('http')
        ? item.path
        : `${baseUrl}${item.path === '/' ? '' : item.path}`,
    })),
  };
}

export function buildFaqJsonLd(
  faqs: { question: string; answer: string }[],
  inLanguage?: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    ...(inLanguage ? { inLanguage } : {}),
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildHowToJsonLd(options: {
  name: string;
  description: string;
  steps: { name: string; text: string }[];
  inLanguage?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    ...(options.inLanguage ? { inLanguage: options.inLanguage } : {}),
    name: options.name,
    description: options.description,
    step: options.steps.map((s, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: s.name,
      text: s.text,
    })),
  };
}
