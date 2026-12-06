# Repository Guidelines (`madeintheshade`)

## Overview
- Public commercial landing page for SunShade Systems (`madeintheshade.wtf`), showcasing 12U Pelican Flypack hardware, Peplink SpeedFusion multi-WAN failover, environmental telemetry, Makerverse civic microservices, and The Digital Canopy ecosystem bridge.
- Design tokens and UI audit tooling are sourced from `@digitalcanopy/ui` (strictly use the `@digitalcanopy/*` namespace; never `@sunshade/*`).

## Preservation Rules
- Preserve all B2B Peplink hardware, 12U Pelican Flypack, telemetry, and Digital Canopy bridge copy intact unless a task explicitly modifies copy.
- Never insert mock metrics or placeholder data.

## Definition of Done (UI Tasks)
Prior to moving any UI task to `in_review`, all of the following gates MUST exit `0` locally:
1. **TypeScript & Static Validation:** `npx tsc --noEmit`
2. **Build & Asset Integrity:** `npm run build`
3. **Headless UI Layout & A11y Audit (`@digitalcanopy/ui`):**
   - Start the local server on port `3000`: `npm start`
   - Run `npm run dod:ui` (executes `sunshade-ui-audit --url http://localhost:3000 --routes / --viewports compact:320x568,mobile:375x667,desktop:1280x800`)
   - Run `npm run dod:ui:overflow` (verifies `el.scrollWidth <= el.clientWidth + 1` on visible buttons and links across all 3 viewports)
