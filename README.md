<div align="center">

<img src="https://dualityvpn.io/icon-192.png" width="96" height="96" alt="Duality VPN">

# Duality VPN website

The source of the Duality VPN website: the public pages and blog, the account area, the checkout,
and the Mini App that the Telegram bot opens.

[![Licence: GPL-3.0](https://img.shields.io/badge/licence-GPL--3.0-blue.svg)](LICENSE)
![TypeScript 5](https://img.shields.io/badge/typescript-5-3178C6.svg)
![Next.js 16](https://img.shields.io/badge/next.js-16-black.svg)
![Platform: Node 20](https://img.shields.io/badge/platform-Node%2020-lightgrey.svg)

<sub>The apps that use it</sub><br>
<a href="https://apps.apple.com/app/apple-store/id6752567973?pt=128119500&ct=github-site&mt=8"><img src="https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/en-us?size=250x83" alt="Download on the App Store" height="40"></a>
<a href="https://dualityvpn.io/download?utm_source=github&utm_medium=readme&utm_campaign=open-source&utm_content=site"><img src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" alt="Get it on Google Play" height="60"></a>

[Website](https://dualityvpn.io/?utm_source=github&utm_medium=readme&utm_campaign=open-source&utm_content=site) ·
[App Store](https://apps.apple.com/app/apple-store/id6752567973?pt=128119500&ct=github-site&mt=8) ·
[Google Play](https://play.google.com/store/apps/details?id=com.fprojects.duality&referrer=utm_source%3Dgithub%26utm_medium%3Dreadme%26utm_campaign%3Dopen-source%26utm_content%3Dsite)

[Backend](https://github.com/dualityvpn/backend) ·
**Site** ·
[iOS and macOS](https://github.com/dualityvpn/ios) ·
[Android and Windows](https://github.com/dualityvpn/flutter) ·
[Config](https://github.com/dualityvpn/config) ·
[Node](https://github.com/dualityvpn/node)

</div>

This repository is the site served at [dualityvpn.io](https://dualityvpn.io/?utm_source=github&utm_medium=readme&utm_campaign=open-source&utm_content=site), one of the six
repositories linked above that the running service is built from: a Next.js application (App
Router) built as a standalone Node server with no database of its own; accounts, subscriptions and
VPN access live in the [backend](https://github.com/dualityvpn/backend).

## Features

- Eight locales (`en`, `es`, `pt`, `ru`, `tr`, `id`, `ar`, `fa`), Arabic and Persian right to left.
- Sign-up and sign-in by e-mail and password, with Google or Apple, or from Telegram; the session
  is kept in httpOnly cookies.
- Account area, card payment through Stripe Checkout, Telegram Stars payment in the Mini App.
- The Telegram Mini App: the subscription link with a QR code, plans, "Enter a code".
- Blog, landing pages, server locations, an IP leak test, contact and abuse forms.
- The partner program: the partner page, the partner cabinet, share links and tracked links.
- No price is written in this repository; all come from the product catalogue, read through the
  [`duality-config`](https://github.com/dualityvpn/config) package.

## Quickstart

Node 20.

```
npm ci
cp .env.example .env.local
npm run dev                # http://localhost:3000
```

`npm run dev` and `npm run build` first run `deps/fetch.sh`, which puts the private images and
texts in place, or neutral stand-ins from `deps/placeholders/` when they are not available. A clone
builds and runs without any secret.

```
npx tsc --noEmit           # type check
npm run lint               # price check, then ESLint
npm run build              # production build
npm run test:e2e           # Playwright smoke tests (npx playwright install chromium once)
```

## Documentation

The documentation is in the [wiki](https://github.com/dualityvpn/site/wiki):

- [Features](https://github.com/dualityvpn/site/wiki/Features) and [Routes](https://github.com/dualityvpn/site/wiki/Routes)
- [Architecture](https://github.com/dualityvpn/site/wiki/Architecture)
- [Build](https://github.com/dualityvpn/site/wiki/Build), [Configuration](https://github.com/dualityvpn/site/wiki/Configuration), [Tests](https://github.com/dualityvpn/site/wiki/Tests), [Deployment](https://github.com/dualityvpn/site/wiki/Deployment)
- Content outside the repository: [Blog](https://github.com/dualityvpn/site/wiki/Blog), [Landing pages](https://github.com/dualityvpn/site/wiki/Landing-Pages), [Texts not in the repository](https://github.com/dualityvpn/site/wiki/Texts-Not-in-the-Repository), [Product catalogue](https://github.com/dualityvpn/site/wiki/Product-Catalogue), [Prices and plan copy](https://github.com/dualityvpn/site/wiki/Prices-and-Plan-Copy)
- Partners: [Partner page](https://github.com/dualityvpn/site/wiki/Partner-Page), [Partner cabinet](https://github.com/dualityvpn/site/wiki/Partner-Cabinet), [Share link](https://github.com/dualityvpn/site/wiki/Share-Link), [Tracked links](https://github.com/dualityvpn/site/wiki/Tracked-Links), [Creative kit](https://github.com/dualityvpn/site/wiki/Creative-Kit), [Media kit](https://github.com/dualityvpn/site/wiki/Media-Kit), [Router guide](https://github.com/dualityvpn/site/wiki/Router-Guide)
- [Built on](https://github.com/dualityvpn/site/wiki/Built-On), [Privacy and security facts](https://github.com/dualityvpn/site/wiki/Privacy-and-Security-Facts)

In the repository: [`docs/CODESTYLE.md`](docs/CODESTYLE.md), the TypeScript and Next.js
conventions, and [`.env.example`](.env.example), every environment variable with an example value.

## The other repositories

- [backend](https://github.com/dualityvpn/backend): the user API, accounts, subscriptions, payments
- [node](https://github.com/dualityvpn/node): the VPN node
- [ios](https://github.com/dualityvpn/ios): the iOS and macOS app
- [flutter](https://github.com/dualityvpn/flutter): the Android and Windows app
- [config](https://github.com/dualityvpn/config): the product catalogue reader and the shared strings

## Licence

[GPL-3.0](LICENSE). Copyright (C) 2026 Duality VPN.

The licence covers the code. The Duality VPN name, logo and artwork are not licensed under it;
the illustrations are licensed from a third party and are not in this repository.
