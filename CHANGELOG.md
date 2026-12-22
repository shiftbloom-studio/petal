# Changelog

All notable changes to this project are listed here.

## Unreleased

### Added
- `links=0` in the overlay link, or "Show messages with links" on the start page, hides chat messages that contain a link.

## 1.1.1 - 2026-12-17

### Changed
- Relicensed under the MIT License.
- pnpm, Biome, Nitro, SolidStart and the other dependencies updated to their latest versions; Node.js 26 is required.
- `robots.txt` allows AI training crawlers.
- Workers real-time issues are turned on.

### Fixed
- The operator `.env` check accepts CRLF line endings.
- Sorting uses an explicit compare function.
- The Homies badge fetch no longer holds up the page.
- Code quality findings from SonarQube resolved.
