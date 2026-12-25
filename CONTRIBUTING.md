# Contributing

Use Node 24+. Run `npm ci`, `npm test` and `npm run build` before a change. Keep domain logic in `lib/engine.mjs`, validate it at the server boundary, and add meaningful regression coverage for changes to those rules. Inspect UI changes at 1440, 768 and 390 pixels, with keyboard and reduced motion. Do not commit `.data`, installed dependencies or generated private fixtures.

Run integration checks from the parent PracticalLab folder after starting all three apps with `node launch.mjs`. See its README for `tests/api.mjs`, `tests/browser.cjs` and `tests/release.mjs`. Individual source repositories include their own engine tests and CI. GitHub remotes are intentionally not invented; create a repository and set your own remote when publishing.
