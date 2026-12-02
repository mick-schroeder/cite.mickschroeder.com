# Mick Schroeder's Citation Generator

## Overview

Free and open-source software that automatically suggests citations and helps write a bibliography for you. Forked from [zotero/bib-web](https://github.com/zotero/bib-web).

## Prerequisites

1. Node JS with npm
1. Basic Mac or Linux command-line tools
1. Existing translation-server, bib-server, styles-repo

## Local Development version

Getting The Library

1. `git clone https://github.com/mick-schroeder/cite.mickschroeder.com.git`

1. `cd cite.mickschroeder.com`

1. `npm install`

1. `npm run develop`

This will serve demo on http://127.0.0.1:8000.

You might need to provide configuration options (see below) in order to get storage and translation to work.

By default, the development server **proxies translations server requests to localhost:1969**. If your server is located elsewhere you need to provide the url, e.g. the last step above would look like this:

1. `TRANSLATE_URL=http://localhost:1234 npm start`

This will proxy requests from the browser to the specified translation server.

## Using in Production

To obtain production-ready files use the following npm command:

`npm run build`

## Deploy

`build/` is served as static files on [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/)
(free plan), set up in [`wrangler.jsonc`](wrangler.jsonc) and deployed by the `publish`
workflow on every push to `master`. Response headers are in [`src/_headers`](src/_headers).
GitHub needs the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets and the
`TRANSLATION_SERVER_URL` variable (the translation server on AWS Lambda, the
`TranslationServer` stack). To try the build locally on Cloudflare's runtime:
`npm run build && npm run dev:worker`.

The deploy token needs **Workers Scripts: Edit** and **D1: Edit** (the first
deploy creates the D1 database).

## Accounts and sync

Bibliographies are kept in the browser (localStorage) and the app works fully signed
out. Signing in, with Apple or Google, backs them up to the account and syncs them
between devices. [Better Auth](https://better-auth.com/docs/guides/cloudflare) keeps
users and sessions in the D1 database (`DB`); each bibliography is one row there,
saved whole with a version number. When two devices change the same bibliography,
the newest save wins ([`src/js/sync.js`](src/js/sync.js),
[`worker/sync.js`](worker/sync.js)). The Worker creates and updates its tables itself.

Sign-in is off until its secrets are set (`npx wrangler secret put NAME`):

| Secret | What it is |
| --- | --- |
| `BETTER_AUTH_SECRET` | Signs sessions. Any long random string (`openssl rand -hex 32`) |
| `BETTER_AUTH_URL` | `https://cite.mickschroeder.com` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google Cloud console → APIs & Services → Credentials → OAuth client ID (Web application). Authorized redirect URI: `https://cite.mickschroeder.com/api/auth/callback/google` |
| `APPLE_CLIENT_ID` | Apple Developer → Identifiers → a **Services ID** (e.g. `com.mickschroeder.cite.signin`) with Sign in with Apple on, domain `cite.mickschroeder.com`, return URL `https://cite.mickschroeder.com/api/auth/callback/apple` |
| `APPLE_TEAM_ID` | Your Team ID (top right of the developer portal) |
| `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` | Apple Developer → Keys → a key with Sign in with Apple. The private key is the whole `.p8` file: `npx wrangler secret put APPLE_PRIVATE_KEY < AuthKey_XXXX.p8` |

Each provider appears in the sign-in dialog once its secrets are set. The Worker makes
Apple's client secret (a signed JWT) itself, so nothing expires every six months.

To try sync locally, copy `.dev.vars.example` to `.dev.vars` (git ignored) and run
`npm run build && npm run dev:worker`; `AUTH_DEV_ANONYMOUS=true` adds a test sign-in
button, because Apple only signs in over HTTPS on a registered domain.

## Configuration

It's possible to provide configuration parameters for the build (both in development and production) using configuration files and/or environment variables.

The easiest way is to copy `config/default.json` to `config/local.json` and place variables there (this file is git ignored and should not be committed). Alternatively environment variables listed in `config/custom-environment-variables.json` can be used. For more details how to provide configurations, see [config npm package](https://github.com/lorenwest/node-config).

## Configuration options

The following configuration options are accepted:

**stylesURL**
Specifies url for the _styles-repo_ website. When left empty, default will be used which is https://www.zotero.org/styles-files/styles.json

**translatePrefix**
Specifies an additional prefix for where translation server request should be send. Useful in cases where `translateURL` is left empty so that it's possible to direct requests to a specific endpoint at wherever zotero-bib is being hosted.

**translateURL**
Specifies URL for the _translation-server_. By default localhost is assumed to proxy request to the translation server.

**apiAuthorityPart**
Specifies the authority part of the URL for Zotero API requests. Defaults to `api.zotero.org`.

## Development server configuration

Running `npm start` checks for the following environment variables:

**TRANSLATE_URL**
Where to proxy translation requests, defaults to http://localhost:1969. By default Mick Schroeder's Citation Generator will send translation requests to `window.location.origin` and dev server should be configured to proxy these requests to a translation server.

**PORT**
On which port should the dev server listen, defaults to 8000.

## Attribution

This project is forked from [zotero/bib-web](https://github.com/zotero/bib-web).  
© 2018 Corporation for Digital Scholarship, licensed under AGPL-3.0-or-later.
© 2020–2025 Mick Schroeder, LLC, licensed under AGPL-3.0-or-later.
