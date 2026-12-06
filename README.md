# 5GMETA Dashboard

[![CI](https://github.com/Akkodis/dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/Akkodis/dashboard/actions/workflows/ci.yml)
[![License: EUPL 1.2](https://img.shields.io/github/license/Akkodis/dashboard)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/Akkodis/dashboard)](https://github.com/Akkodis/dashboard/commits/main)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)](https://github.com/Akkodis/dashboard/pulls)

[![Angular 22](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)](https://angular.dev)
[![TypeScript 6.0](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Node 24](https://img.shields.io/badge/Node-24-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Tested with Vitest](https://img.shields.io/badge/tested%20with-Vitest-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev)
[![ESLint 9](https://img.shields.io/badge/lint-ESLint%209-4B32C3?logo=eslint&logoColor=white)](https://eslint.org)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

## Overview

This project hosts the source code of the dashboard module of the **5GMETA platform**.

The dashboard provides a graphical interface for data consumers, giving access to the 5GMETA platform features that are otherwise only reachable through API requests: exploring the data catalogue, subscribing to dataflows, and monitoring consumption.

The application is built with **Angular 22** (standalone components, application builder) and **TypeScript 6**.

## Features

### Identity management

Authentication is handled by the 5GMETA identity module based on **Keycloak**: unauthenticated visitors are redirected to the Keycloak-hosted login page (SSO), and every API request then carries a bearer token. The profile page shows the Keycloak account information and lets users manage their business information (address, license preferences) through the user management API.

### Data catalogue

Explore the dataflows referenced on the platform through an interactive **Leaflet** map (OpenStreetMap tiles) with a quadkey tile grid, then drill down step by step:

**tile → datatype → subtype → dataflow → metadata details**

Relies on the OpenStreetMap API and the 5GMETA dataflow/discovery APIs.

![Data catalogue](misc/data-catalogue.svg)

### Subscription

Subscribe to a dataflow directly from the catalogue: choose an **instance type (SLA)** for the target MEC, confirm, and the dashboard creates the consumer instance and reserves the corresponding topic. The subscription management page lists deployed instances and topics, and allows cancelling subscriptions (instance + topic deletion).

Relies on the 5GMETA dataflow API, discovery API and cloudinstance API.

![Subscription](misc/subscription.svg)

### Monitoring

Real-time view of the current user's platform usage, rendered with **Chart.js** from **Prometheus** queries:

- summary cards: total consumed volume (MB) and total cost (€)
- **Data volume** tab: consumption per topic or in total
- **Cost** tab: daily or accumulated cost
- topic selector and time windows: last 1 / 3 / 7 / 30 days or the current month

![Monitoring](misc/monitoring.svg)

*The diagrams are generated from the PlantUML sources in `misc/` — regenerate them with `java -jar plantuml.jar -tsvg misc/*.puml`.*

## Tech stack

| Area | Technology |
|---|---|
| Framework | Angular 22 (standalone components, lazy-loaded routes) |
| Language | TypeScript 6 (full `strict` mode) |
| UI | Angular Material 22, Tailwind CSS 4, SCSS |
| Charts | Chart.js 4 + `chartjs-plugin-datasource-prometheus` |
| Maps | Leaflet 1.9 |
| Authentication | Keycloak (`keycloak-angular` 22 / `keycloak-js` 26) |
| i18n | `@ngx-translate` 18 (English / French) |
| HTTP | Angular `HttpClient` with functional interceptors (bearer token, error toasts) |
| Tests | Vitest 5 + jsdom (via `@angular/build:unit-test`) |
| Linting | ESLint 9 (flat config) + `angular-eslint` (TS + templates) |
| Mock backend | json-server 0.17 |

## Getting started

### Prerequisites

- **Node.js** compatible with Angular 22: `^22.22.3 || ^24.15.0 || >=26`.
  An `.nvmrc` is provided — with [nvm](https://github.com/nvm-sh/nvm) simply run:
  ```bash
  nvm use
  ```
- **npm** (ships with Node.js).

### Install dependencies

```bash
npm ci
```

### Local identity provider (Keycloak)

In development the app expects Keycloak at `http://localhost:8080` (realm `5gmeta`, client `5gmeta_login` — see `src/environments/environment.ts`).

A ready-to-import realm is provided in [`keycloak/`](keycloak/README.md): install Keycloak locally and import `keycloak/realm-export.json`.

### Mock backend (optional)

For local development without the real platform APIs, the dev environment runs with `withMockData: true` and expects a json-server mock on `http://localhost:3000`:

```bash
npm run generate   # regenerate mocks/database.json with fake data (optional)
npm run server     # start json-server on http://localhost:3000
```

Mock routes are defined in `mocks/routes-dev.json`:

| Route | Maps to |
|---|---|
| `/datatypes/:datatype/properties` | `/SubtypeCits/properties` |
| `/mec/tile/:id` | `/mec/tile?id=:id` |
| `/api/v1/query_range*` | `/prometheus-query` |
| `/user-business-info/:id` | `/user-business-info` |
| `/mec/tile` | `/mectile` |

> **Note:** mock mode is disabled in production builds (`withMockData: false`); the app then connects directly to the backend APIs.

### Run the development server

```bash
npm start
```

The application is available at `http://localhost:4200` (with live reload).

## Available scripts

| Script | Description |
|---|---|
| `npm start` | Dev server on `0.0.0.0:4200` |
| `npm run build` | Production build into `dist/fivegmeta` |
| `npm run watch` | Development build in watch mode |
| `npm test` | Unit tests (Vitest, watch mode) |
| `npm run lint` | ESLint over `src` (TS + templates) |
| `npm run server` | json-server mock backend on port 3000 |
| `npm run generate` | Regenerate the mock database |

## Testing

Unit tests run with **Vitest** in jsdom — no browser installation is required:

```bash
npm test                    # watch mode
npx ng test --watch=false   # single run (CI mode)
```

Specs live next to the code (`*.spec.ts`) and cover the API services (headers/query params), the auth service (profile caching) and the HTTP error interceptor, among others.

## Project structure

```
src/
├── app/
│   ├── core/                  # layout (header/sidebar/footer), Keycloak auth,
│   │                          # guards, interceptors, core services
│   ├── shared/                # reusable components, pipes, interfaces, utilities
│   ├── modules/
│   │   ├── directives/        # responsive structural directives
│   │   └── features/          # lazy-loaded features: home, datastore (catalogue),
│   │                          # dataflow, monitoring, profile, subtypes, topics…
│   ├── app.component.*        # root component
│   └── app-routing.module.ts  # route definitions (loadComponent + auth guard)
├── assets/                    # i18n (en/fr), icons, images, runtime config.json
├── environments/              # compile-time defaults (dev / prod)
├── styles/                    # global SCSS, Tailwind entry point
└── main.ts                    # bootstrapApplication + providers
mocks/                         # json-server database, routes, data generator
keycloak/                      # local Keycloak realm export
```

## Build & deployment

### Production build

```bash
npm run build
```

The output is written to `dist/fivegmeta`. Serve it with any production web server, configured with an **SPA fallback to `index.html`** (see the [Angular deployment guide](https://angular.dev/guide/deployment)). A ready-to-use nginx configuration is provided in [`nginx.conf`](nginx.conf).

### Docker

```bash
docker build -t fivegmeta-dashboard .
docker run -p 80:80 fivegmeta-dashboard
```

The image builds with `npm ci` from the committed lockfile (pinned Node 24) and serves the app with nginx: SPA fallback, security headers, immutable caching for hashed assets and `no-store` for `index.html`/runtime config.

### Runtime configuration

Backend URLs and Keycloak settings can be overridden **at runtime without rebuilding**: at startup the application loads `assets/config.json` and merges it over the compiled environment defaults. The shipped file is empty (`{}`), so the compiled values apply unless overridden.

Example `config.json` for a deployment:

```json
{
  "backendUrl": {
    "apiMonitoring": "https://my-platform.example.org/grafana/",
    "apiDataStore": "https://my-platform.example.org",
    "apiPrometheus": "https://prometheus.my-platform.example.org"
  },
  "auth": {
    "domain": "https://my-platform.example.org/identity/",
    "clientId": "5gmeta_login",
    "realm": "5gmeta"
  },
  "withMockData": false
}
```

With Docker, mount it over the shipped file:

```bash
docker run -p 80:80 \
  -v /path/to/config.json:/usr/share/nginx/html/assets/config.json:ro \
  fivegmeta-dashboard
```

Configuration precedence: **runtime `config.json`** → compile-time environment (`environment.prod.ts` in production builds, `environment.ts` otherwise).

> **Important:** the Prometheus endpoint must be served over **HTTPS** when the dashboard itself is served over HTTPS, otherwise browsers block the requests as mixed content. Set `backendUrl.apiPrometheus` accordingly in the runtime config.

## Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `main` and on pull requests:

1. `npm ci`
2. `npm run lint`
3. `npm run build` (production)
4. `npx ng test --watch=false` (Vitest)
5. `npm audit --omit=dev --audit-level=high`

## Authors

- Anderson Chaville
- Mejdi Ghorri
- Kamel Khenessi
- Mohamed Tarhouni
- Mandimby Ranaivo R.
- Wisal Mechi
- Theo Dupont
- Laeticia Calice
- Hammou Bahaddou
- Contact: 5gmeta@akkodis.com

## License

Copyright : Copyright 2025 AKKODIS

License : EUPL 1.2 ([https://eupl.eu/1.2/en/](https://eupl.eu/1.2/en/))

The European Union Public Licence (EUPL) is a copyleft free/open source software license created on the initiative of and approved by the European Commission in 23 official languages of the European Union.

Licensed under the EUPL License, Version 1.2 (the "License"); you may not use this file except in compliance with the License. You may obtain a copy of the License at [https://eupl.eu/1.2/en/](https://eupl.eu/1.2/en/)

Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License.