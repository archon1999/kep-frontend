# KEP.uz Frontend

**English** · [O‘zbekcha](README.uz.md) · [Русский](README.ru.md)

[![KEP.uz programming workspace and an accepted KEPLang solution](docs/images/kep-workspace.webp)](https://kep.uz/)

[Open KEP.uz](https://kep.uz/) · [Try the playground](https://kep.uz/playground) · [Explore KEPLang](https://lang.kep.uz/) · [How judging works](https://github.com/archon1999/engineering-portfolio/blob/main/projects/kep.md)

On KEP.uz you can solve programming problems, test your code and compete in live contests. This repository contains the React app for the editor, submissions, standings and learning materials.

## Follow a submission

| What you do | Where the frontend handles it |
| --- | --- |
| Open a problem and edit a solution | [Problem workspace](src/modules/problems/ui/pages/ProblemDetailPage) |
| Run a custom test or submit code | [`runProblemCustomTest` and `submitProblemSolution`](src/modules/problems/application/mutations.ts) |
| Check the verdict and previous attempts | [Submission history](src/modules/problems/ui/pages/ProblemsAttemptsPage) |
| Compare scores in a contest | [Contest standings](src/modules/contests/ui/pages/ContestStandingsPage) |

The backend runs the judge. To try the editor without a local setup, select [KEPLang](https://lang.kep.uz/) in the [playground](https://kep.uz/playground). This line prints `5`.

```text
chiqar(2 + 3);
```

## Run locally

Use Node.js **22.12 or newer** and npm. Run these commands from the repository root. For submissions and live updates, you also need access to a running KEP.uz backend.

```sh
cp .env.example .env.local
npm ci --legacy-peer-deps
npm run dev
```

Open [localhost:4200](http://localhost:4200). If you change `.env.local`, restart Vite to load the new values. See [.env.example](.env.example) for supported settings.

| Variable | Local use |
| --- | --- |
| `VITE_API_URL` | REST API base URL, for example `http://localhost:8000/api` |
| `VITE_WS_URL` | WebSocket endpoint, for example `ws://localhost:8000/ws/` |
| `VITE_DEV_API_PROXY` | Set to `true` to route requests through the Vite development proxy. |
| `VITE_BASIC_AUTH_LOGIN`, `VITE_BASIC_AUTH_PASSWORD` | Optional development proxy settings. Leave blank by default. |

Treat every `VITE_*` value as public. Keep production credentials out of client configuration. The production build removes the development proxy credentials.

## Find your way around

- [`src/app`](src/app) sets up React 19, React Router 7, providers, layouts, themes and translations.
- [`src/modules`](src/modules) groups code by feature. In [problems](src/modules/problems), `ui` renders the workspace, `application` coordinates queries and mutations, `domain` defines the types and `data-access` adapts API responses.
- [`src/shared`](src/shared) contains reusable components, hooks and API utilities. See the [design system](docs/design-system.md) for Material UI 7 conventions.
- [`src/assets`](src/assets) contains static assets. Vite 7 builds the TypeScript 5 application.

The client uses TanStack Query and SWR for server data. Axios sends cookies and obtains a CSRF token for requests that change data. Authenticated sessions use WebSockets for live updates. The application sanitizes server-provided HTML before rendering it.

## Verify a change

Run the checks that match your edit. The full release script also builds the app, checks bundle size, lazy loading and SEO, and runs the npm audit.

```sh
npm run lint
npm run typecheck
npm run test:unit
```

```sh
npm run check:release
npm run preview
```

<details>
<summary>Regenerating API types</summary>

Update the OpenAPI schema or [Orval configuration](orval.config.ts), then run `npm run orval:gen-api`. Review changes under [generated clients](src/shared/api/orval/generated) with the API change. Avoid hand edits to generated files. Run the checks again after regeneration.

</details>

<details>
<summary>Build and deployment</summary>

The [frontend workflow](.github/workflows/deploy.yaml) runs checks on pull requests targeting `production` and on pushes to that branch. It verifies Nginx routes and static assets in Docker. After a push to `production`, a successful build triggers a deployment. The deployment includes health checks and automatic rollback.

Use [.env.production.example](.env.production.example) as the template for public production endpoints.

</details>
