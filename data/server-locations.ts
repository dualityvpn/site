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
 * Countries where Duality VPN runs servers today.
 * Used to generate /servers/[country] pages and the /servers index, so a page exists
 * only for a location a user can actually pick in the app.
 *
 * To extend, add an entry here once the node is live. Names and use cases live under
 * ServerPage.countries in i18n/messages.json, which already covers more countries than
 * are listed here. Slug becomes the URL segment.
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
 * addresses were indexed, so they move to /servers for good; any other unknown slug is a 404.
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

export function isRetiredServerSlug(slug: string): boolean {
  return RETIRED_SERVER_SLUGS.has(slug);
}

export function getServerLocationBySlug(slug: string): ServerLocation | undefined {
  return SERVER_LOCATIONS.find((l) => l.slug === slug);
}
