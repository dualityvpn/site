# TypeScript / Next.js — Code Style (Duality VPN)

> The conventions this repository already follows — match them.

## Lint & format

- **Prettier** (the `"prettier"` key of `package.json`): `printWidth: 120`, `tabWidth: 2`, `singleQuote: true`, `semi: true`,
  `trailingComma: "all"`, `singleAttributePerLine: true`.
- **ESLint** flat config (`eslint.config.mjs`, ESLint 9 + typescript-eslint 8): `@eslint/js` +
  `typescript-eslint` recommended + `eslint-plugin-react` + `eslint-config-prettier`.
- **TypeScript** `strict: true`, path alias `@/* → ./src/*`, `jsx: react-jsx`,
  `moduleResolution: bundler`. **No `any`** — use generics.

## Project structure (App Router, Next 16 / React 19)

All application source is under `src/` (the `@/` alias points there); the root holds only
configuration, `deps/` (fetch.sh, downloads.lock, placeholders/), `docs/`, `e2e/` and `public/`.

```
src/
  app/
    [locale]/        localized routes (page.tsx, layout.tsx per segment)
    actions/         server actions ('use server') — e.g. send-form.ts
    api/             route handlers (/api/products, /api/auth/*, ...)
  components/{Name}/ {Name}.tsx + {Name}.module.scss   (feature/UI components)
  ui/{Name}/         reusable primitives (Button, Card, Input) + .module.scss
  lib/
    types/           types by domain (auth.ts, payment.ts, integrations.ts)
    utils/           helpers (api.ts json<T>(), form-fields.ts, log.ts)
    hooks/ config/   custom hooks, config (env.ts / env.server.ts read the environment; config.ts derives from them)
  styles/            variables/mixins/typography (scss), shared.module.scss
  i18n/              next-intl (locales: en, es, pt, ru, tr, id, ar, fa — i18n/locales.ts), messages.json
  data/              static data (landing-pages.ts, ...)
  proxy.ts, instrumentation*.ts
```

## Patterns

- **Server actions** (`'use server'`) vs **client components** (`'use client'`) — mark explicitly.
- **Configuration**: no address, key or id of the service in source. `src/lib/config/env.ts`
  (`NEXT_PUBLIC_*`, build time) and `src/lib/config/env.server.ts` (server, run time) parse the
  environment once with zod; everything else imports typed values from `src/lib/config/`. A missing
  optional value hides its feature. New variables go into `.env.example`, the Dockerfile
  (build-time ones) and `.github/workflows/deploy.yml`.
- **Forms**: react-hook-form + **zod**; `z.infer<typeof schema>` for types; schemas colocated
  with types in `src/lib/types/`. Server action invoked via a custom hook (`useSendForm(form)`).
- **Fetch**: native `fetch()`; parse with the `json<T>(res)` helper (throws on `!res.ok`).
- **Types shared** from `src/lib/types/`; discriminated unions over loose objects
  (`FormValues = AbuseFormValues | ContactFormValues`).
- **Styling**: SCSS modules (`.module.scss`, `@use 'styles/variables' as v`), `clsx()` for class
  composition, mixins for breakpoints.
- **i18n**: `next-intl` `useTranslations()`, keys in `messages.json`, `[locale]` segment. No user-facing
  text in components: labels, aria-labels, alt texts and error messages are keys in `messages.json`
  (a zod schema's messages are keys too, translated where the error is shown); page titles and
  descriptions are under `Metadata.<pageKey>` (`getPageMetadata`). Long-form text (articles, landing
  pages, legal documents) comes from the private assets, not from `messages.json`.
- **Links**: internal links use `Link` from `@/i18n/routing` (keeps the locale), never `next/link`.
  A call to action that navigates is `ui/Button/ButtonLink`, never a `<Button>` inside a `<Link>`.
- **SEO**: page metadata through `getPageMetadata(key)` / `buildPageMetadata()` (`src/lib/metadata.ts`);
  absolute page addresses (canonical, JSON-LD, sitemap) through `src/lib/seo/urls.ts`, always with the locale.

## Naming

- Components **PascalCase** files (`PackageCard.tsx`); utilities/actions **kebab-case**
  (`send-form.ts`). Component = default export, types = named exports. Hooks `use*`.

## Scripts & gap

- `dev` (turbopack), `build`, `start`, `lint` (`check:prices` + `eslint .`), `postbuild` (robots.txt, `src/next-sitemap.config.js`).
- `test:e2e`: Playwright smoke tests (`e2e/`) against next dev and a production build.
  `test:static`: checks that need no server or browser (`tests/`, `playwright.static.config.ts`), such as the
  sitemap's hreflang map; they import the code, so what they import stays free of `next-intl/navigation`
  (data modules take the locales from `i18n/locales`, not `i18n/routing`).
- **No test setup yet** (no jest/vitest) → add a test runner + a smoke test (tracked in the
  central enforcement doc).
