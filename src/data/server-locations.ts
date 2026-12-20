export type ServerLocation = {
  /** ISO 3166-1 alpha-2 country code, lowercased — used as URL slug */
  slug: string;
  /** Display name */
  name: string;
  /** ISO 3166-1 alpha-2 country code, uppercase */
  iso2: string;
  /** Continent / world region */
  region:
    | 'Europe'
    | 'North America'
    | 'South America'
    | 'Asia'
    | 'Oceania'
    | 'Africa'
    | 'Middle East';
};

/**
 * Countries where Duality VPN runs servers today: the rows of /servers, so the page lists only a
 * location a user can actually pick in the app.
 *
 * To extend, add an entry here once the node is live, with its row in the text of /servers
 * (lib/servers/content.ts). Names live under ServerPage.countries in i18n/messages.json, which
 * already covers more countries than are listed here. The slug is the row's anchor.
 */
export const SERVER_LOCATIONS: ServerLocation[] = [
  // Europe
  { slug: 'germany', name: 'Germany', iso2: 'DE', region: 'Europe' },
  { slug: 'netherlands', name: 'Netherlands', iso2: 'NL', region: 'Europe' },
  { slug: 'united-kingdom', name: 'United Kingdom', iso2: 'GB', region: 'Europe' },
  { slug: 'france', name: 'France', iso2: 'FR', region: 'Europe' },
  { slug: 'poland', name: 'Poland', iso2: 'PL', region: 'Europe' },
  { slug: 'lithuania', name: 'Lithuania', iso2: 'LT', region: 'Europe' },

  // North America
  { slug: 'united-states', name: 'United States', iso2: 'US', region: 'North America' },

  // Asia
  { slug: 'singapore', name: 'Singapore', iso2: 'SG', region: 'Asia' },
];

/** The flag of a country as an emoji, from its ISO 3166-1 alpha-2 code (`NL` → 🇳🇱). */
export const countryFlag = (iso2: string): string =>
  String.fromCodePoint(...Array.from(iso2.toUpperCase(), (letter) => 0x1f1e6 + letter.charCodeAt(0) - 65));

export const SERVER_LOCATIONS_BY_REGION = SERVER_LOCATIONS.reduce<
  Record<ServerLocation['region'], ServerLocation[]>
>(
  (acc, loc) => {
    (acc[loc.region] ||= []).push(loc);
    return acc;
  },
  {} as Record<ServerLocation['region'], ServerLocation[]>
);

/**
 * Countries that had a page until the list was cut to live servers (commit cfa9e47). Their
 * addresses were indexed, so they move to /servers for good.
 */
const RETIRED_SERVER_SLUGS: ReadonlySet<string> = new Set([
  'argentina',
  'australia',
  'brazil',
  'canada',
  'chile',
  'czech-republic',
  'denmark',
  'finland',
  'hong-kong',
  'india',
  'ireland',
  'italy',
  'japan',
  'mexico',
  'norway',
  'romania',
  'south-africa',
  'south-korea',
  'spain',
  'sweden',
  'switzerland',
  'turkey',
  'united-arab-emirates',
]);

/**
 * Where /servers/<slug>, a page of one country until the countries were folded into /servers, now
 * leads inside the locale: a live location to its row (/servers#<slug>), a retired one to the list;
 * undefined for a slug that never had a page.
 */
export function serverCountryRedirect(slug: string): string | undefined {
  if (SERVER_LOCATIONS.some((loc) => loc.slug === slug)) return `/servers#${slug}`;
  if (RETIRED_SERVER_SLUGS.has(slug)) return '/servers';
  return undefined;
}
