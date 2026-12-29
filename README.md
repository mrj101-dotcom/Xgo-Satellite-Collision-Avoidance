# Xgo Satellite Collision Avoidance — v1000.0

**Simulated satellites and debris on realistic 3D-style tilted orbits — spot conjunction
warnings, plan a toy delta-v manoeuvre, and export your scenario.**

© 2026 Joel Garland / Xgo — All rights reserved. Do not copy,
redistribute or use commercially without permission.

Subscription: A$20/month

> **Honest limits: simulation only.** No real satellite tracking, no TLE
> data, no live positions, and no flight control. Nothing here can move a
> real spacecraft. The 3D-style orbital map is a stylised projection — tilts, sizes and speeds are not to scale and are not real positions — and the
> manoeuvre maths is a simplified teaching model.

## What it does

- **Realistic 3D orbital map** — animated canvas (no external images):
  realistic procedural Earth (no external images): detailed continent
  outlines projected on a sphere with Australia and Asia in view first,
  rotating with limb foreshortening, ocean shading and sun glint, biome
  detail, mountain ranges, swirling clouds, Arctic/Antarctic ice caps,
  night-side terminator with city lights, specular highlight and
  atmosphere rim, starfield, 3D tilted orbit
  rings in perspective, satellites with solar panels and debris moving
  along their orbits with depth scaling and far-side occlusion behind
  Earth, labels, dashed conjunction lines, tap a satellite to track it, animation
  pause/resume and 0.5×–4× speed controls, reduced-motion support, plus
  play/pause and +1/+10/+60 minute timeline steps
- **Zoom, pan & track/follow** — pinch, mouse-wheel, double-tap or
  +/− buttons to zoom (60%–500%, smooth animated camera), drag to pan,
  Reset view; tap a satellite (or Track selected) and the camera follows
  it while zoomed, with a dashed trail path and a live simulated readout
  (altitude, speed km/s, period, position, angle, near/far side).
  Stop tracking releases the camera; dragging also releases follow.
  Simulated tracking only — not real satellite tracking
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

242/242 automated tests pass.

```
NODE_PATH=~/workspace/test-v130/node_modules node test.js
```

## Contributing

Ask first, PR-only, and moelzy merges — see `CONTRIBUTING.md`,
`CODEOWNERS` and `BRANCH-PROTECTION.md`.


## Style + picture guide
- Big transparent 3D realistic icon (`icon.webp`, AI-generated illustration) behind the title writing, spacey 3D icon buttons, smaller clearer font.
- Labelled SVG picture diagram in Guide/Help: Watch orbits → Spot warning → Plan manoeuvre → Export plan.

## 👑 Subscribe — A$20/month (Stripe or PayPal, subscription only)

- **Subscribe with Stripe — A$20/month:** live now — [subscribe safely on Stripe](https://buy.stripe.com/7sY14nbvdgUp8IebJM33W00) (pay only on Stripe checkout).
- **Subscribe with PayPal — A$20/month:** checkout being set up by the owner (not live yet, no payment taken here).
- Subscription only — no one-off purchase. Software package + app included; cancel any time with Stripe (or PayPal once live).
- Pay only on Stripe or PayPal checkout — never by bank transfer, gift card or code. No card details are entered in this app.
- PayPal subscription checkout is still being set up by the owner; the Stripe link above is the live checkout. Owner bank/tax setup stays inside Stripe/PayPal only — never in chat or this repo.

