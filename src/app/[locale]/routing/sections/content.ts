// The shapes of the RoutingPage messages that are read whole (t.raw), and the countries the
// cards show as examples.

export type FeatureBlock = {
  id: 'advancedGeo' | 'countryRules' | 'excludeCountries' | 'trafficDirection';
  title: string;
  body: string;
  bullets?: string[];
};

export type TextSection = { title: string; body: string[] };

export type MoreLink = { label: string; href: string };

/**
 * The countries of the examples, as the texts tell them: living in Portugal and banking in Spain
 * (Bypass), the United States through a chosen server (Direction).
 */
export const EXAMPLE_COUNTRIES = { home: 'PT', bank: 'ES', direction: 'US' } as const;

/** A country's name in `locale`, from its ISO code. */
export const regionName = (locale: string, iso2: string): string =>
  new Intl.DisplayNames([locale], { type: 'region' }).of(iso2) ?? iso2;
