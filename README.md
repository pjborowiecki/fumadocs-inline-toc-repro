# Fumadocs: `InlineTOC` does not open before hydration or without JavaScript

A minimal Next.js docs site with `@fumadocs/base-ui` 16.20.4 (installed as `fumadocs-ui`, like `create-fumadocs-app` does). The docs page renders `<InlineTOC items={toc} />` under its title. `repro.mjs` starts the production server and taps **Table of Contents** in Chromium with Pixel 7 emulation: with JavaScript disabled, while the page's scripts are held back, and once the page has hydrated.

```sh
npm install
npx playwright install chromium
npm run build
npm run repro
```

## Output

```
JavaScript disabled
  loaded:         {"trigger":"button","open":"false","links":0,"trigger data-*":[],"chevron rotate":"none"}
  after a tap:    {"trigger":"button","open":"false","links":0,"trigger data-*":[],"chevron rotate":"none"}
Scripts held back
  after a tap:    {"trigger":"button","open":"false","links":0,"trigger data-*":[],"chevron rotate":"none"}
  once hydrated: {"trigger":"button","open":"false","links":0,"trigger data-*":[],"chevron rotate":"none"}
Hydrated
  after a tap:    {"trigger":"button","open":"true","links":4,"trigger data-*":["data-panel-open"],"chevron rotate":"none"}
```

- The server HTML has none of the list's links, and a tap does nothing until the page has hydrated. A tap before hydration is lost: the list is still closed once the scripts have run.
- Once open, the trigger has `data-panel-open`, the attribute Base UI sets on `Collapsible.Trigger`, while the chevron's class is `group-data-open:rotate-180`, so it does not turn.

## Screenshot

`screenshots/open-before-after.png`: the list open with 16.20.4, and with `InlineTOC` rendered as a native `<details>` (Pixel 7, light theme).
