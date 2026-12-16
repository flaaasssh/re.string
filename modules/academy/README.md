# Climate and strings

A topic-first Academy module linked from academy.html and the string catalogue. Data and decision logic are modular, with no external runtime dependency or location tracking.

- climate-data.mjs: sourced 2016 temperature test samples and qualitative material guidance. Historical sample IDs are distinct from catalogue IDs. The table's inconsistent cold cells and V-Torque material are called out; no missing values are imputed. Model links are references by recorded product name, not exact variant matches. 
- climate-core.mjs: estimated moist-air density with standard pressure vs elevation, separate from string mechanics; educational trial order (not measured product scores).
- climate.mjs: UI and catalogue integration, uses the published data/strings/models.json. 
- City presets are constructed teaching scenarios rather than climatological observations, forecasts or verified court elevations.
- No quantitative humidity or altitude response is attributed to any tennis string without a specific validated test. RH and wet exposure are separate.
- The 2025 combined-condition study is exploratory and not used for model recommendations; natural gut harp research only supports the qualitative mechanism.

Tests: `node tests/academy-climate.mjs` and `node tests/academy-climate-browser.cjs` (with Playwright and a static server at http://127.0.0.1:8200; set TEST_BASE_URL or CHROMIUM_PATH if needed). The GitHub Pages workflow already publishes modules/, academy.html and data/.
