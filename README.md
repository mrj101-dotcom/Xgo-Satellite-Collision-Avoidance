# Xgo Satellite Collision Avoidance — v1000.0

**Simulated satellites and debris on orbit rings — spot conjunction
warnings, plan a toy delta-v manoeuvre, and export your scenario.**

© 2026 Joel Garland / Xgo — All rights reserved. Do not copy,
redistribute or use commercially without permission.

Suggested price: **US$19**

> **Honest limits: simulation only.** No real satellite tracking, no TLE
> data, no live positions, and no flight control. Nothing here can move a
> real spacecraft. The 2D orbit rings flatten real 3D orbits and the
> manoeuvre maths is a simplified teaching model.

## What it does

- **Orbit map** — canvas with Earth, labelled altitude rings
  (400–2000 km), your fleet, other satellites and debris, dashed
  conjunction lines, tap-to-select, play/pause and +1/+10/+60 minute
  timeline steps
- **Conjunction warnings** — every pair projected 120 simulated minutes
  ahead, sorted by miss distance, with TCA (time of closest approach),
  CRITICAL / HIGH / WATCH levels and a toy risk score; filter by all,
  my fleet only, or critical/high
- **Manoeuvre planner** — pick a fleet satellite, burn direction
  (prograde / retrograde / radial) and delta-v; fuel cost from the rocket
  equation, toy altitude and phase shift, projected miss distance before
  and after, smallest-useful-burn suggestion, apply in simulation, undo
- **Objects** — add/remove simulated satellites and debris, crossing-path
  debris, reset the demo fleet
- **Timeline** — steps, warnings, manoeuvres and your own notes
- **Export / import JSON** — generate, copy, download, print, or import a
  saved scenario
- **Settings** — accent colour, text size, warning threshold, map labels
  and rings; saved on-device only
- Dark terminal style, left-hand scrolling icon rail, phone-first,
  everything in line, every button works
- **Offline / local only** — no external scripts, links or network calls

## How to run

Open `index.html` in any modern browser — phone or desktop. No install,
no account, no internet needed. Everything runs on your device.

## Tests

159/159 automated tests pass.

```
NODE_PATH=~/workspace/test-v130/node_modules node test.js
```

## Contributing

Ask first, PR-only, and moelzy merges — see `CONTRIBUTING.md`,
`CODEOWNERS` and `BRANCH-PROTECTION.md`.
