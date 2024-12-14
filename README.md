# Kept

Kept is a booking platform for anything. A library lends books, an office lends laptops, a
holiday company lets houses: Kept doesn't know or care. What can be booked is described as data,
so a new kind of thing is a few clicks in the app, not a code change.

On top of the calendar Kept handles customers, products with prices and VAT, invoices, and sync
to the accounting systems Dinero and e-conomic. The UI is in Danish.

![Bookings](docs/screenshots/bookings.png)

## How it works

- A **resource type** (Lokale, Computer, Bog) defines the attributes its resources have: name,
  kind, whether it's required, and the options to pick from.
- A **resource** is one bookable thing of a type. Its attribute values live in a JSONB column and
  are validated against the type's definitions.
- A **product** is what a customer pays for: a resource with prices per hour, day or booking,
  VAT, images, tags and a stock of identical units. Products can be created as items in Dinero.
- A **booking** is for one customer and holds one or more lines: a product, a quantity and the
  time range it is away for. The booking's own period is the span of its lines. Creating one
  locks the products' rows and checks, in the same transaction, that no moment of a line needs
  more units than the product has in stock, so two bookings can never take the same unit,
  however many API instances are running.
- **Invoices** are built from bookings and sent to the customer or to the connected accounting
  system.

## Screens

The screenshots come from the Kept design, which the app is built to match.

|                                                                                                                 |                                                                                                       |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| ![New booking](docs/screenshots/new-booking.png) **Ny booking** warns about collisions and suggests free slots. | ![Customers](docs/screenshots/customers.png) **Kunder**                                               |
| ![Resource types](docs/screenshots/resource-types.png) **Ressourcetyper** define what can be booked.            | ![New product](docs/screenshots/new-product.png) **Nyt produkt** is built from the type's own fields. |
| ![Invoices](docs/screenshots/invoices.png) **Fakturaer**                                                        | ![New invoice](docs/screenshots/new-invoice.png) **Ny faktura**                                       |
| ![Invoice](docs/screenshots/invoice.png) **Faktura**                                                            | ![Integrations](docs/screenshots/integrations.png) **Integrationer** with Dinero and e-conomic        |
| ![Settings](docs/screenshots/settings.png) **Indstillinger** for profile, company and team                      | ![Login](docs/screenshots/login.png) **Log ind**                                                      |

## Built with

| Part         | Stack                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------- |
| Frontend     | Next.js 16 (App Router, React 19), TanStack Query, Tailwind 4 + SCSS                              |
| API          | NestJS 11 on Fastify, Node 24, ESM, Zod validation via shared contracts                           |
| Database     | Postgres 17 through Prisma 7 (`@prisma/adapter-pg`)                                               |
| Shared state | Redis 7 for rate limits and short-lived caches                                                    |
| Auth         | Short-lived JWT access tokens and rotating refresh tokens in an httpOnly cookie, email activation |
| Mail         | SMTP via nodemailer                                                                               |
| Tooling      | pnpm workspaces, Turborepo, Biome, TypeScript strict, Vitest                                      |

There is no realtime layer. Clients read over REST and refetch through TanStack Query.

## Layout

One pnpm workspace orchestrated by Turborepo.

| Path                 | Package           | What it is                                                       |
| -------------------- | ----------------- | ---------------------------------------------------------------- |
| `apps/api`           | `@kept/api`       | NestJS HTTP server on `:4030`, one module per domain             |
| `apps/frontend`      | `@kept/frontend`  | Next.js web app on `:3030`                                       |
| `packages/contracts` | `@kept/contracts` | Zod schemas and DTO types shared by both apps                    |
| `packages/db`        | `@kept/db`        | Prisma schema, migrations, the generated client and the dev seed |

Only the API talks to the database. The frontend talks to the API through a same-origin `/api`
proxy.

## Getting started

You need Node 24, pnpm 10, Docker and [mkcert](https://github.com/FiloSottile/mkcert).

1. Copy `.env.example` to `.env` and fill in `JWT_SECRET` and `INTEGRATION_SECRET`.
2. Add `127.0.0.1 kept.local` to your hosts file.
3. Install and start everything:

```sh
pnpm install
pnpm certs
pnpm infra:up
pnpm db:migrate
pnpm dev
```

Open https://kept.local:3030 and create an account. Without `SMTP_HOST` the activation mail is
printed to the API log.

`packages/db/seed/dev-seed.json` holds a full copy of the dev database: accounts, products,
customers, bookings and invoices. `pnpm db:seed` replaces everything in the dev database with it
and signs everyone out, and `pnpm db:seed:save` writes the current dev data back to the file.
Loaded data is moved by whole weeks from the day it was saved, so the bookings sit around today.

To show the project, set `DEMO_TEMPLATE_EMAIL` to an account in the seed and
`NEXT_PUBLIC_DEMO_LOGIN=true`. The login page then has "Prøv demo": every visitor gets their own
copy of that account's data, dated around today, which the API deletes with its user after two
hours.

## Commands

| Command                             | What it does                                                           |
| ----------------------------------- | ---------------------------------------------------------------------- |
| `pnpm dev`                          | Runs the API and the frontend in watch mode                            |
| `pnpm build`                        | Builds every package and app                                           |
| `pnpm lint`                         | Biome lint and format check                                            |
| `pnpm format`                       | Biome fixes                                                            |
| `pnpm typecheck`                    | TypeScript across the workspace                                        |
| `pnpm test`                         | API end-to-end tests against the real Postgres (`kept_test`) and Redis |
| `pnpm infra:up` / `pnpm infra:down` | Starts or stops Postgres (port 5433) and Redis (port 6380)             |
| `pnpm db:migrate`                   | Creates and applies a migration after a schema change                  |
| `pnpm db:seed`                      | Replaces the dev database with the rows in the committed seed file     |
| `pnpm db:seed:save`                 | Saves the dev database to the seed file                                |

Before a change is done, `pnpm lint && pnpm typecheck && pnpm test` must pass.

## Production

`compose.prod.yml` runs Postgres, Redis, the migrations, the API and the frontend in Docker, from
one image built by the `Dockerfile`. Only the frontend is published, on `127.0.0.1:3101`
(`KEPT_PORT`), for a reverse proxy on the host to serve over HTTPS.

```sh
cp .env.production.example .env.production   # fill in the secrets and APP_URL
docker compose -f compose.prod.yml up -d --build
```

Deploy a new version with `git pull` and the same `up -d --build`; migrations run before the API
starts. Without `SMTP_HOST` the emails are in `docker compose -f compose.prod.yml logs api`.

### GitHub Actions

[Deploy](.github/workflows/deploy.yml) runs on pushes to `main` and manual runs on `main`.
It connects to `administrator@ssh.duun.me` through Cloudflare Access. A dedicated SSH key can
only run [the deploy script](scripts/deploy.sh). The server fast-forwards its clean checkout
to the latest main, builds the Docker image, runs migrations before the API starts and checks
`/api/health` (Postgres and Redis) and the frontend homepage.

Set these [Actions secrets](https://github.com/soduno/kept/settings/secrets/actions) in Kept.

- `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET` for the Cloudflare Access SSH service token.
- `DEPLOY_KNOWN_HOSTS` containing the verified host key line for `ssh.duun.me`.
- `DEPLOY_SSH_KEY` containing a dedicated Kept private key. Add the public key to
  `~administrator/.ssh/authorized_keys` with the following prefix.

```text
restrict,command="/usr/bin/bash /srv/apps/kept-booking/scripts/deploy.sh"
```

For the first deployment, check out `main` including the script at `/srv/apps/kept-booking`
and configure the two environment files above. The server account needs Git access to origin,
Docker Compose, flock and curl. To deploy manually, run `bash /srv/apps/kept-booking/scripts/deploy.sh`.
