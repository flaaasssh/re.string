# Climate and strings

A topic-first Academy module linked from academy.html and the string catalogue. Data and decision logic are modular, with no mandatory external runtime dependency or location tracking. Optional weather and place search use Open-Meteo only on request.

- climate-data.mjs: sourced 2016 temperature test samples and qualitative material guidance. Historical sample IDs are distinct from catalogue IDs. The table's inconsistent cold cells and V-Torque material are called out; no missing values are imputed. Model links are references by recorded product name, not exact variant matches. 
- climate-core.mjs: estimated moist-air density with standard pressure vs elevation, separate from string mechanics; educational trial order (not measured product scores).
- climate.mjs: UI and catalogue integration, uses the published data/strings/models.json. 
- City presets are constructed teaching scenarios rather than climatological observations, forecasts or verified court elevations.
- No quantitative humidity or altitude response is attributed to any tennis string without a specific validated test. RH and wet exposure are separate.
- The 2025 combined-condition study is exploratory and not used for model recommendations; natural gut harp research only supports the qualitative mechanism.

Tests: `node tests/academy-climate.mjs` and `node tests/academy-climate-browser.cjs` (with Playwright and a static server at http://127.0.0.1:8200; set TEST_BASE_URL or CHROMIUM_PATH if needed). The GitHub Pages workflow already publishes modules/, academy.html and data/.


## World Explorer v2

- `world-land.svg` is projected from Natural Earth 1:110m public-domain land geometry, cropped to 85°N–60°S; city markers are rounded city-centre coordinates. Map location selection does not imply measured court conditions.
- `world-data.mjs` holds 14 tournament scenarios, sourced event metadata from the 2026 ATP calendar. Environmental values are constructed examples, not historical weather averages or measurements. The Madrid scenario uses ATP's published altitude context.
- `world-core.mjs` validates current weather and location payloads. Open-Meteo current outdoor model fields (temperature, relative humidity, wind, precipitation, terrain elevation) load only on explicit request. Searches use GeoNames via Open-Meteo. Timestamps use UTC; manual overrides clear live provenance. No automatic GPS, wet-ball or storage flag. The free Open-Meteo endpoint is for non-commercial use only; **before any commercial launch**, configure an appropriate licensed endpoint via a server/proxy (never expose a private key in static assets). Manual scenarios continue to work without the external API.
- `journal-core.mjs` and `journal.mjs` support full-bed and hybrid playing experiences, kg/lb entry, matching racket and gauge comparisons, export/import, and an optional public report. Journal entries are localStorage version 1; backups contain private notes and may contain personal data. Do not commit them. No server/account syncing.
- Personal comparison uses the same recorded racket, main/cross model and known gauges, with a transparent illustrative proximity rule for climate variables. Only user-confirmed actual sessions are used. No numerical universal tension correction or measured product rating is created.
- Community contributor chooses a saved session and sees the standardised preview. Explicit opt-in opens a public GitHub issue draft; **submission is manual**, not sent by the site. A username may appear publicly. Exact dates, locations, identities, notes and racket are excluded. Illustrative or unconfirmed sessions are ineligible for review.

### Review and publication

`community-reports.json` starts empty. A maintainer should review issues titled “Climate experience: …”, confirm explicit consent, ensure the submitted JSON matches `validateReport`, verify catalogue main/cross IDs, reject test/illustrative, duplicate, unsafe or personally identifiable entries, and append only the standardised JSON object to `reports` through a tested PR. Do not publish issue URLs/usernames in the dataset. These are self-reports, not controlled measurements or independently verified results. Contributors can ask maintainers to remove a report. Do not represent report counts as unique users. No automated ingestion.

Tests: `node tests/academy-climate-world.mjs` (data, weather validation, journal and report contracts), `node tests/academy-climate-world-browser.cjs` (desktop/mobile interactions with deterministic weather API mocks). Both are included in the Academy CI workflow.
