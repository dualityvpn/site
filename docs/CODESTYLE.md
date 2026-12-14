# TypeScript / Next.js — Code Style (Duality VPN)

> The conventions this repository already follows — match them.

## Lint & format

- **Prettier** (`.prettierrc`): `printWidth: 120`, `tabWidth: 2`, `singleQuote: true`, `semi: true`,
  `trailingComma: "all"`, `singleAttributePerLine: true`.
- **ESLint** flat config (`eslint.config.mjs`, ESLint 9 + typescript-eslint 8): `@eslint/js` +
  `typescript-eslint` recommended + `eslint-plugin-react` + `eslint-config-prettier`.
- **TypeScript** `strict: true`, path alias `@/* → ./*`, `jsx: react-jsx`,
  `moduleResolution: bundler`. **No `any`** — use generics.

## Project structure (App Router, Next 16 / React 19)

```
app/
  [locale]/        localized routes (page.tsx, layout.tsx per segment)
  actions/         server actions ('use server') — e.g. send-form.ts
  api/             route handlers (/api/products, /api/auth/*, ...)
components/{Name}/  {Name}.tsx + {Name}.module.scss   (feature/UI components)
ui/{Name}/          reusable primitives (Button, Card, Input) + .module.scss
lib/
  types/           types by domain (auth.ts, payment.ts, integrations.ts)
  utils/           helpers (api.ts json<T>(), form-fields.ts, log.ts)
  hooks/ config/    custom hooks, config (env.ts / env.server.ts read the environment; config.ts derives from them)
styles/            variables/mixins/typography (scss), shared.module.scss
i18n/              next-intl (locales: en, es, pt, ru, tr, id, ar, fa — i18n/locales.ts), messages.json
```

## Patterns

- **Server actions** (`'use server'`) vs **client components** (`'use client'`) — mark explicitly.
- **Configuration**: no address, key or id of the service in source. `lib/config/env.ts`
  (`NEXT_PUBLIC_*`, build time) and `lib/config/env.server.ts` (server, run time) parse the
  environment once with zod; everything else imports typed values from `lib/config/`. A missing
  optional value hides its feature. New variables go into `.env.example`, the Dockerfile
  (build-time ones) and `.github/workflows/deploy.yml`.
- **Forms**: react-hook-form + **zod**; `z.infer<typeof schema>` for types; schemas colocated
  with types in `lib/types/`. Server action invoked via a custom hook (`useSendForm(form)`).
- **Fetch**: native `fetch()`; parse with the `json<T>(res)` helper (throws on `!res.ok`).
- **Types shared** from `lib/types/`; discriminated unions over loose objects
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
- **SEO**: page metadata through `getPageMetadata(key)` / `buildPageMetadata()` (`lib/metadata.ts`);
  absolute page addresses (canonical, JSON-LD, sitemap) through `lib/seo/urls.ts`, always with the locale.

## Naming

- Components **PascalCase** files (`PackageCard.tsx`); utilities/actions **kebab-case**
  (`send-form.ts`). Component = default export, types = named exports. Hooks `use*`.

## Scripts & gap

- `dev` (turbopack), `build`, `start`, `lint` (`check:prices` + `eslint .`), `postbuild` (sitemap).
- **No test setup yet** (no jest/vitest) → add a test runner + a smoke test (tracked in the
  central enforcement doc).
