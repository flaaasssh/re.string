# re.string development

Main owns shared branding, navigation, deployment and integration. Feature branches own their respective modules. Sync main before development and merge tested changes through pull requests.

| Branch | Scope |
|---|---|
| feature/discover | Homepage, discovery, visual design and featured content |
| feature/pro-tour | ATP/WTA/legends, searchable profiles, dated rankings and equipment observations |
| feature/database | Manufacturers, models, gauges, materials and source-backed specifications |
| feature/string-lab | Tension conversion, comparisons, hybrids and recommendations |
| feature/stringers | Verified professional directory, qualifications and services |
| feature/academy | Educational guides and glossary |
| feature/my-locker | Personal rackets, string jobs and history |
| feature/analytics | Coverage, tour trends and aggregate statistics |

Use stable player and string IDs; separate dated ranking snapshots from equipment observations. Preserve source URLs, observation dates and uncertainty. Unknown values must remain null; never invent lab measurements. Keep user data private. Use modular files rather than competing edits to index.html. Update the Pages workflow to publish new public assets when integrating modules. Test navigation, search, mobile layouts and data validation before merging.

`feature/strings` is a legacy branch retained to preserve existing work; use `feature/database` for new string catalogue development.

## Shared architecture
Use assets/site.css for global styles, assets/site.js for shell behavior and assets/data.js for starter data. New feature modules should use separate files under assets/ and avoid replacing the shell. Pages publishes index.html and assets/.

## Data contracts (proposed for integration)
- Player: id, name, tour, nationality; ranking snapshots: playerId, rank, date, sourceUrl, rankingType (current or careerHigh).
- String model: id, brand, model, material, variants (gaugeMm, colour), sourceUrl.
- Setup observation: id, playerId, racket, mainsStringId, crossesStringId, mainsGaugeMm, crossesGaugeMm, mainsKg, crossesKg, observedAt, sourceUrl, verificationStatus. Null for unknown fields.
- Lab measurement: stringId, variant, metric, value, unit, testMethod, sourceUrl.
- Locker job: id, racket, mainsStringId, crossesStringId, mainsKg, crossesKg, strungAt, playingHours, notes. Existing localStorage records must remain readable.

These contracts are integration targets, not claims that all existing branch data conforms. Do not publish personal data or credentials in static assets.
