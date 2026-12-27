# Cherry Creek

The official website for **Cherry Creek**, a small, whitelisted Minecraft Java Edition survival community.

- Site: <https://cherrycreek.app>
- Minecraft: `play.cherrycreek.app`
- Map: <https://map.cherrycreek.app>

## What's inside

| Piece             | Choice                                                                                                                                               |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework         | [Astro 7](https://astro.build) with TypeScript, pages prerendered to static HTML                                                                     |
| Styling           | Tailwind CSS 4 (design tokens in `src/styles/global.css`)                                                                                            |
| Server            | Astro's standalone Node adapter, used only for `/api/status` and `/healthz`                                                                          |
| Fonts             | Bricolage Grotesque, Geist and Pixelify Sans, self-hosted (no third-party requests)                                                                  |
| Client JavaScript | One small bundle for copy buttons, live status, mobile menu and scroll reveals, plus one for the guide's checklist, claim planner and command finder |

There is no database, CMS, cookie or secret. Visits are counted by Cloudflare Web Analytics, which is switched on in Cloudflare rather than in this code; `src/pages/privacy.astro` describes it.

## Requirements

Node.js **22.23.4 or newer** (see `.nvmrc`) and npm.

## Development

```bash
npm install
cp .env.example .env    # optional: the defaults work
npm run dev             # http://localhost:4321
```

| Command                 | What it does                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`           | Development server with hot reload                                                                                  |
| `npm run build`         | Production build into `dist/`                                                                                       |
| `npm run preview`       | Run the production build locally (reads `.env`)                                                                     |
| `npm run lint`          | ESLint                                                                                                              |
| `npm run check`         | Type-check Astro and TypeScript files                                                                               |
| `npm test`              | Unit tests for the status protocol, config and cache                                                                |
| `npm run format`        | Format with Prettier                                                                                                |
| `npm run check:html`    | After a build, fail on text glued to a link or bold text, a space before punctuation after one, or an inline script |
| `npm run check:headers` | After a build, start the server and check every kind of response for the security headers                           |
| `npm run validate`      | Lint, type-check, test, build and run both checks in one go                                                         |
| `npm run art`           | Regenerate the placeholder artwork, favicon and social image                                                        |

## Project layout

```
src/
  config/site.ts        Names, addresses and links (single source of truth)
  config/server.ts      Gameplay figures shared by the home page and guide
  config/rules.ts       Community rules and reminders
  config/mods.ts        Optional client-side mods, shaders and resource packs for /mods
  components/           One component per page section, plus shared pieces
  layouts/              Base (head, nav, footer) and Page (text pages)
  pages/                index, guide, mods, rules, privacy, 404, robots.txt, llms.txt,
                        api/status, healthz
  lib/minecraft/ping.ts Minecraft status protocol client (no dependencies)
  lib/status/           Environment config and cached status service
  scripts/              Small browser scripts
  assets/art/           Generated artwork (hero, map preview, camp scene, brand mark)
  assets/screenshots/   Drop real screenshots here
scripts/generate-art.mjs  Draws the placeholder artwork
deploy/                 Apache virtual hosts for the site and the map, as deployed
tests/                  Node test runner tests
```

## Editing content

- **Links and addresses:** `src/config/site.ts` (or the `PUBLIC_*` variables below).
- **Section copy:** each section is a component in `src/components/`.
- **Server figures:** starting balance, claim block price, claim limits and the starter kit live in `src/config/server.ts`. The home page and the player guide both read from it.
- **Rules:** `src/config/rules.ts` holds the rules and the reminders shown beneath them. If the `rules` list is ever emptied, the page falls back to a pointer to Discord and drops out of the footer, the sitemap and search engines.
- **Screenshots:** the hero and map card use original illustrations so that nothing is passed off as real gameplay. Add `hero.jpg` and/or `map.jpg` to `src/assets/screenshots/` and they replace the illustrations automatically. See the README in that folder.
- **Recommended mods:** the list on `/mods` lives in `src/config/mods.ts`. Keep it alphabetical; the page shows it in file order.
- **New pages:** add a file to `src/pages/` using the `Page` layout. It is added to the sitemap automatically.

## Search and discovery

- **Titles and descriptions** are set per page through the `Base` layout; the default description is `site.description` in `src/config/site.ts`.
- **Structured data:** every indexable page carries a small JSON-LD block (`WebSite` and `Organization`) built in `src/layouts/Base.astro`.
- **`/sitemap-index.xml`** is generated at build time and lists every indexable page.
- **`/robots.txt`** allows all crawlers, keeps them out of `/api/` and `/healthz`, and points to the sitemap.
- **`/llms.txt`** is a plain-text summary for AI assistants, generated from the same config files as the pages (`src/pages/llms.txt.ts`), so it stays in step with them.

Outside the code: add the site to Google Search Console and Bing Webmaster Tools and submit the sitemap, and check that Cloudflare is not set to block AI crawlers if you want assistants to be able to read the site.

## Configuration

All settings are environment variables; `.env.example` documents each one.

| Variable                | When        | Default                         | Purpose                                                   |
| ----------------------- | ----------- | ------------------------------- | --------------------------------------------------------- |
| `SITE_URL`              | build       | `https://cherrycreek.app`       | Canonical origin for links, Open Graph and sitemap        |
| `PUBLIC_SERVER_ADDRESS` | build + run | `play.cherrycreek.app`          | Address shown to players and sent in the status handshake |
| `PUBLIC_MAP_URL`        | build       | `https://map.cherrycreek.app`   | BlueMap link                                              |
| `PUBLIC_DISCORD_URL`    | build       | `https://discord.gg/dRxSt8Bt9t` | Discord invite                                            |
| `STATUS_ENABLED`        | run         | `true`                          | `false` switches live status off                          |
| `MC_STATUS_HOST`        | run         | _(server address)_              | Host the website connects to for status                   |
| `MC_STATUS_PORT`        | run         | `25565`                         | Port for the status check                                 |
| `STATUS_CACHE_SECONDS`  | run         | `45`                            | How long a result is reused (10 to 600)                   |
| `STATUS_TIMEOUT_MS`     | run         | `3000`                          | Network timeout (500 to 10000)                            |
| `HOST` / `PORT`         | run         | `0.0.0.0` / `4321` in Docker    | Where the Node server listens                             |

Build-time values are baked into the static HTML, so changing them needs a rebuild. Run-time values only need a restart.

## Live server status

`GET /api/status` returns:

```json
{
  "state": "online",
  "players": { "online": 3, "max": 10 },
  "version": "Paper 26.3",
  "checkedAt": "2026-11-11T13:41:47.727Z",
  "lastSuccessAt": "2026-11-11T13:41:47.727Z",
  "ttl": 45
}
```

`players` is `null` when the server answers without usable counts, and the card shows a dash rather than `0 / 0`.

How it works:

- The server speaks Minecraft's standard **Server List Ping** over TCP, the same thing the multiplayer screen does. That one request provides availability, version and player counts, so **UDP Query and RCON are not used**.
- Browsers never contact the Minecraft server. They call `/api/status`.
- Results are cached in memory and concurrent requests share one probe, so the Minecraft server is contacted **at most once per cache window** however much traffic the site gets.
- Only the fields above are published. Player names, the MOTD, the favicon and anything else in the response are discarded.
- `state` is one of:
  - `online`: the server answered.
  - `offline`: the connection was refused, meaning nothing is listening on the port.
  - `unavailable`: timeout, DNS failure or an unreadable answer. The site shows a neutral "Status unavailable" rather than guessing.
  - `disabled`: `STATUS_ENABLED=false`.

`GET /healthz` returns `ok` and never touches Minecraft, so a stopped game server does not mark the website unhealthy.

## Deployment

The site runs as one small container (about 70 MB of memory, idle CPU near zero) behind the existing Apache reverse proxy.

```
Visitor -> Cloudflare -> Apache :443 (cherrycreek.app) -> 127.0.0.1:18082 -> container :4321
                                                                                |
                                         status check (TCP 25565) --------------+--> Minecraft
```

### 1. DNS (Cloudflare)

- `cherrycreek.app` (and `www` if wanted): **proxied**, pointing at the VPS.
- `play.cherrycreek.app`: leave **DNS only**. Minecraft traffic cannot pass through Cloudflare's HTTP proxy.
- `map.cherrycreek.app`: unchanged.

The zone itself is set up as follows. None of this is in the repository, so check here before changing it in the dashboard:

- **DNSSEC** is on. Cloudflare Registrar publishes the DS record itself.
- **Mail:** the domain sends and receives none, so `v=spf1 -all`, a DMARC record with `p=reject` and a null MX (`0 .`) stop anyone sending mail as `@cherrycreek.app`.
- **CAA:** Let's Encrypt, Google Trust Services and SSL.com; Cloudflare adds the authorities it uses itself.
- **Redirect rule:** `www.cherrycreek.app` → `https://cherrycreek.app` (301, query string kept).
- **Cache rule:** pages on `cherrycreek.app` are cached at the edge for an hour, except `/api/*`, `/healthz` and error responses. Browsers still follow the site's own `Cache-Control`. **After a deploy, purge the cache** (Caching → Configuration → Purge Everything), or visitors may see the previous version for up to an hour.
- **Bots:** Bot Fight Mode is off and no AI crawler is blocked; `robots.txt` comes from the site, not from Cloudflare.
- **Authenticated Origin Pulls:** _Global_ is on (SSL/TLS → Origin Server → Authenticated Origin Pulls). Leave _Zone-level_ off: it only works with a certificate you upload, and switched on without one Cloudflare presents no certificate, so the site answers 525. See [Apache](#4-apache).

### 2. Container (Coolify)

1. New resource from this repository, build pack **Dockerfile** (or **Docker Compose** using `docker-compose.yaml`).
2. With the Dockerfile build pack, set the port mapping to `127.0.0.1:18082:4321` so the container is reachable only from the host. `docker-compose.yaml` already does this. Use any free loopback port and keep the Apache config in step.
3. Do not attach a public domain in Coolify if Apache fronts the site; Apache does the routing.
4. Add environment variables only where you want to override a default. Mark any `PUBLIC_*` or `SITE_URL` override as a build variable.
5. Health check: path `/healthz`, port `4321`. The image also defines its own `HEALTHCHECK`.

Without Coolify:

```bash
docker compose up -d --build
curl -s http://127.0.0.1:18082/healthz      # ok
curl -s http://127.0.0.1:18082/api/status
```

The container runs as the unprivileged `node` user and writes nothing to disk; the compose file additionally makes the filesystem read-only and drops all capabilities.

### 3. Reaching Minecraft from the container

Inside a container, `localhost` is the container itself, not the VPS. Two options:

- **Default, no setup:** leave `MC_STATUS_HOST` empty. The site connects to `play.cherrycreek.app:25565`, the same public address players use, which is already open.
- **Stay on the host:** set `MC_STATUS_HOST=host.docker.internal` (the compose file maps it to the Docker host). Minecraft must listen on an address the Docker bridge can reach, and UFW must allow that bridge subnet to port 25565. Check first with `sudo ufw status` and `docker network inspect <network>`. If the firewall _rejects_ the connection, the site will report "Offline"; if it silently _drops_ it, "Status unavailable".

Either way the handshake carries `PUBLIC_SERVER_ADDRESS`, exactly as a player's client would.

### 4. Apache

`deploy/` holds the virtual hosts as they run on the server:

- `apache-cherrycreek.app.conf.example`: HTTP → HTTPS redirect, HTTPS with the Cloudflare Origin CA certificate, the reverse proxy to the container, and a `www` vhost that redirects to the apex.
- `apache-map.cherrycreek.app.conf.example`: the BlueMap vhost, proxying to `127.0.0.1:8100`. The website does not need it; it is here so the whole setup is written down.

Caching and security headers are not set in Apache: the website sends them itself (see below). Each file's header lists the commands; `apache2ctl configtest` is read-only, and `systemctl reload apache2` applies the change without dropping the other sites on the server.

Every HTTPS vhost requires Cloudflare's client certificate (Authenticated Origin Pulls). Because `play.cherrycreek.app` is DNS only on the same IP, the server's address is public; with this in place a request straight to that IP is refused instead of bypassing Cloudflare. It relies on _Global_ Authenticated Origin Pulls in Cloudflare (see [DNS](#1-dns-cloudflare)), and on Cloudflare's CA file on disk: download it before reloading Apache. The current file is valid until November 2029. Keep `SSLVerifyClient` inside these vhosts, never global: other sites share the server.

To check it, on the server: `curl -s -o /dev/null -w "%{http_code}\n" https://cherrycreek.app/` should print `200` (through Cloudflare), and `curl -sk --resolve cherrycreek.app:443:127.0.0.1 -o /dev/null -w "%{http_code}\n" https://cherrycreek.app/` should print `000` (refused without the certificate).

### 5. Verify

```bash
curl -sI https://cherrycreek.app | head -n 1       # HTTP/2 200
curl -s  https://cherrycreek.app/healthz           # ok
curl -s  https://cherrycreek.app/api/status        # JSON, state "online"
```

### Running without Docker

```bash
npm ci && npm run build
HOST=127.0.0.1 PORT=18082 node server/index.mjs
```

`dist/` is self-contained: server dependencies are bundled in, so `dist/` and `server/` are all that is needed at run time, with no `node_modules`.

## Security headers

Every response from the website carries a fixed set of security headers, whether it is a page, a file, `/api/status` or `/healthz`. They are added by `server/index.mjs`, a small wrapper around the server Astro builds, and defined in `server/security-headers.mjs`:

| Header                         | Value                                                                                   |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| `Strict-Transport-Security`    | `max-age=31536000; includeSubDomains` (change or turn off with the `HSTS` variable)     |
| `Content-Security-Policy`      | Scripts only from this site and Cloudflare Web Analytics; no inline scripts; no framing |
| `X-Frame-Options`              | `DENY`                                                                                  |
| `X-Content-Type-Options`       | `nosniff`                                                                               |
| `Referrer-Policy`              | `strict-origin-when-cross-origin`                                                       |
| `Permissions-Policy`           | Camera, microphone, location, payment and similar features off                          |
| `Cross-Origin-Opener-Policy`   | `same-origin`                                                                           |
| `Cross-Origin-Resource-Policy` | `same-origin`, except `cross-origin` for the share image and icons                      |

Because the headers come from the app, they do not depend on Apache, Coolify or Cloudflare settings, and should not be added there as well. `Cross-Origin-Embedder-Policy` is left out on purpose: it would block the Cloudflare Web Analytics script and gives this site nothing in return.

The policy only allows scripts served as files. `npm run check:html` fails the build if a page contains an inline script, and `npm run check:headers` starts the real server and checks the headers on each kind of response. Both run in CI. If a Cloudflare feature that injects inline scripts (such as Rocket Loader) is ever switched on, it will be blocked by the policy.

`includeSubDomains` means browsers will only use HTTPS for every `*.cherrycreek.app` website, including the map. That is already the case through Cloudflare; `play.cherrycreek.app` is a Minecraft address, not a website, and is unaffected.

## Before going live

- [ ] Confirm the Discord invite in `PUBLIC_DISCORD_URL` is permanent (set to never expire).
- [ ] Add real screenshots (optional; the illustrations are fine until then).
- [ ] Read `src/pages/privacy.astro` against how the server is really configured, in particular Apache and Cloudflare logging.
- [ ] If the analytics provider ever changes from Cloudflare Web Analytics, update `src/pages/privacy.astro` and the Content Security Policy in `server/security-headers.mjs`.

## Accessibility and performance notes

- Semantic landmarks, a skip link, visible focus rings, and a keyboard-operable menu (Escape closes it).
- Copy buttons confirm visually and through a polite live region.
- Glass surfaces fall back to a near-opaque background where `backdrop-filter` is unsupported.
- `prefers-reduced-motion` removes the petals, reveals and transitions.
- Pages work without JavaScript; only the live status and copy buttons need it.

## Licence

MIT. See `LICENSE`.

Cherry Creek is an independent community project. It is not affiliated with or endorsed by Mojang or Microsoft.
