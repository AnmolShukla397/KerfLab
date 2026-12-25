# KerfLab

A practical cutting desk for sheet materials.

Plan rectangular parts on limited identical stock sheets, account for kerf and rotation, inspect 2D/3D layouts and export workshop documents.

![KerfLab interface](qa/public-1440.png)

## Run immediately

Install **Node.js 24 or newer**. The release includes a built frontend and server, so no package installation, API key, Python, Docker or external database is needed to run it:

```sh
cd kerflab
node server/dev.mjs
```

Open [http://localhost:9002](http://localhost:9002). Choose the example workspace or create an account through the interface. New accounts begin empty. Accounts and records survive restarts in `.data/workspace.sqlite3`. Keep that folder between runs; never commit it. The separate sample workspace uses invented data and cannot be signed back into after signing out.

Use the same hostname consistently: localhost and 127.0.0.1 have separate browser cookies. To change the port: `PORT=9102 node server/dev.mjs` (macOS/Linux); in PowerShell set `$env:PORT="9102"` first. `APP_DB` can point to an alternate SQLite path. The development server deliberately binds to loopback.

## Develop and verify

```sh
npm ci
npm test
npm run build
npm start
```

If npm has a root-owned cache, use `npm ci --cache /tmp/kerflab-npm-cache`; no global TypeScript installation is needed. Rebuild after source changes; the local server reloads the built worker. Included `dist/` files match this source. CI configuration in `.github/workflows/ci.yml` runs a clean install, tests and build on Node 24; a hosted GitHub run is not claimed.

## What works

- Landing page, motion, keyboard navigation and reduced-motion styles.
- Account creation, sign-in, persistent sessions, profile name editing, profile-contained sign-out and JSON workspace export.
- Private saved work, server-side input validation, version conflicts and retry-safe mutations.
- Plan rectangular parts on limited identical stock sheets, account for kerf and rotation, inspect 2D/3D layouts and export workshop documents.
- Standalone CLI and reproducible example inputs. Source, lockfile, tests, licenses and bundled dependency notices are included.

## CLI

Run from this project folder. No installed dependencies are required for the CLI:

```sh
node cli.mjs examples/cabinet.json /tmp/kerflab-sheet.svg > /tmp/kerflab-plan.json
```

Exit code 0 = successful matching/complete/valid result; 2 = differences, unplaced parts or validation issues; 1 = invalid input or runtime error. JSON is written to stdout; errors go to stderr. Output paths are explicitly supplied by the user.

## Engine rules and limits

All dimensions are millimetres; 1–10 identical stock sheets, 1–30 part types, at most 80 individual parts, dimensions 1–10,000 mm, kerf 0–20 mm. Rotation is explicitly allowed or forbidden for each part; disable it when grain direction matters.

Engine: expand quantities; try descending-area and descending-long-edge orderings; place each rectangle in its best-fit available guillotine region; split right and lower regions with kerf; open another sheet only when needed and available. Prefer fewer unplaced pieces, then fewer used sheets. The result is a deterministic heuristic, **not a proven optimum**. An unplaced result means this heuristic found no fit, not that all possible packings are infeasible.

Utilization = placed part area / area of used sheets. Remainder includes kerf and offcuts; unused stock sheets are excluded from that percentage. Cuts and coordinates are layout guides, not blade-centre CNC toolpaths. No allowances for defects, edge trim, clamps, machine travel, safe cutting order or grain beyond the rotation flag. Verify dimensions and machine constraints before cutting.

## Architecture

React 19 + React DOM, plain CSS and self-hosted OFL fonts, esbuild; React Three Fiber 9 + Three.js for the optional 3D view. Node 24 HTTP adapter + built-in SQLite + Web Crypto. `lib/engine.mjs` is a pure engine shared by UI, backend validation and CLI; `domain.mjs` controls the record shape and allowed mutations. `server/core.mjs` handles sessions, ownership, exports and optimistic concurrency. No cloud AI or paid services are used.

## Security and data

Passwords use a per-account salt and PBKDF2-HMAC-SHA256 with 600,000 iterations. Session tokens are random and stored as hashes; cookies are HttpOnly / SameSite=Strict, expire after seven days and use Secure on HTTPS. Authenticated writes require a CSRF token and a matching Origin where supplied. Prepared statements, request bounds, login rate limits, owner checks, request IDs and versioned updates are enforced. The HTTP adapter validates loopback Host headers.

Your input and saved results are stored in the local SQLite database. Treat that database and JSON backups as private. This is a working local application, not a managed hosted service. Email verification, password recovery delivery, shared-team access and a public deployment are outside this release. See [SECURITY.md](SECURITY.md) before adapting the HTTP adapter for hosting.

## Design and evidence

Warm physical workshop palette, a calculated 3D cutting table and a lift-apart interaction tied to actual placements. Motion pauses offscreen/when hidden in the WebGL views; DPR is capped at 1.5. Controls retain the native cursor and stable targets. Touch and keyboard alternatives do not depend on pointer effects. See [DESIGN.md](DESIGN.md), [QA.md](QA.md), and `qa/` for inspected screenshots and limits.

## License

Project code: MIT. Dependency notices: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Self-hosted font license files are in `web/fonts/` and the built assets. Sample inputs are invented for this project. The research references document relevant concepts; the project is not affiliated with their authors.

## Repository

[GitHub source](https://github.com/AnmolShukla397/KerfLab). Source, reproducible examples, tests and a runnable prebuilt distribution are included.
