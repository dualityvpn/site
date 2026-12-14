import { useTranslations } from 'next-intl';
import { locales } from '@/i18n/locales';
import { localizedUrl } from '@/lib/seo/urls';

interface BreadcrumbItem {
  name: string;
  item: string;
}

interface BreadcrumbSchemaProps {
  locale: string;
  pathname: string;
}

// Pages that publish their own BreadcrumbList, with localised names: /servers/<country>, the
// landing pages and their hubs (data/landing-pages.ts).
const OWN_BREADCRUMBS = /^\/(servers\/[^/]+|(vpn-for|not-working|vpn-for-country)(\/[^/]+)?)$/;

// The names of the path segments: keys of Nav, or of Breadcrumbs, in i18n/messages.json.
const NAV_SEGMENTS = ['download', 'pricing', 'routing', 'blog'] as const;
const SEGMENT_KEYS = {
  'contact-us': 'contactUs',
  abuse: 'abuse',
  tos: 'tos',
  privacy: 'privacy',
  'white-paper': 'whitePaper',
  profile: 'profile',
  legal: 'legal',
  bandwidth: 'bandwidth',
  plans: 'plans',
  password: 'password',
  email: 'email',
  delete: 'delete',
  registration: 'registration',
  signin: 'signin',
  success: 'success',
} as const;

const isNavSegment = (segment: string): segment is (typeof NAV_SEGMENTS)[number] =>
  NAV_SEGMENTS.some((s) => s === segment);
const isNamedSegment = (segment: string): segment is keyof typeof SEGMENT_KEYS => segment in SEGMENT_KEYS;

export default function BreadcrumbSchema({ locale, pathname }: BreadcrumbSchemaProps) {
  const tNav = useTranslations('Nav');
  const t = useTranslations('Breadcrumbs');

  // Don't show breadcrumbs on homepage
  if (!pathname || pathname === '/' || pathname === '/en') {
    return null;
  }

  // Parse pathname to create breadcrumb items
  const pathSegments = pathname.split('/').filter(Boolean);

  // Remove locale from path segments if present
  const cleanSegments = pathSegments.filter((segment) => !(locales as readonly string[]).includes(segment));

  if (cleanSegments.length === 0 || OWN_BREADCRUMBS.test(`/${cleanSegments.join('/')}`)) {
    return null;
  }

  // Create breadcrumb items
  const breadcrumbItems: BreadcrumbItem[] = [
    {
      name: tNav('home'),
      item: localizedUrl(locale, '/'),
    },
  ];

  const segmentName = (segment: string): string =>
    isNavSegment(segment)
      ? tNav(segment)
      : isNamedSegment(segment)
        ? t(SEGMENT_KEYS[segment])
        : segment.charAt(0).toUpperCase() + segment.slice(1);

  let currentPath = '';
  cleanSegments.forEach((segment) => {
    currentPath += `/${segment}`;
    breadcrumbItems.push({
      name: segmentName(segment),
      item: localizedUrl(locale, currentPath),
    });
  });

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.item,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
    />
  );
}
