# Verification — 30 November 2026

Passed in this workspace on Node 24.20.0 and installed Chrome on macOS:

- Engine unit tests (`npm test`); see the test names for exact coverage.
- A clean temporary `npm ci`, tests and production build, with no inherited node_modules.
- Real API authentication, validation, ownership, CSRF/Origin checks, idempotency, conflicting edits, exports and re-login.
- Real Chrome public interactions, file handling, saved mutation and export, new account creation, reload persistence and sign-out/sign-in.
- Landing/workbench screenshots at 1440, 768 and 390 pixels; no document-level horizontal overflow. Native dialog Escape and profile flows.
- Reduced-motion phone layout and native cursor. WebGL projects also have live-frame, offscreen pause, stationary hover target and static reduced-motion frame checks.
- Prebuilt release without installed dependencies: new account and record, server restart preserving both, server-side session expiry, re-login and child-process shutdown.

Screenshots use invented demo data. `design-inspection/report.json` contains automated measurements and known warnings; DESIGN.md explains the judgments. Browser frame samples are headless measurements on this machine, not a guarantee of frame rate on every device. Tests do not constitute a security audit, public-hosting validation or user research.
