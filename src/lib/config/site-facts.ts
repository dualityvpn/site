/**
 * The operator's figures, read from content/site/facts.json at build time by next.config.ts
 * (lib/content/site-facts.ts) and inlined here for server and client code alike.
 */
export const SITE_FACTS = {
  /** People who use the apps, shown as "{users}+". */
  users: Number(process.env.SITE_FACT_USERS),
  /** Countries with servers, shown as "{count}+ countries". */
  serverCountries: Number(process.env.SITE_FACT_SERVER_COUNTRIES),
};
