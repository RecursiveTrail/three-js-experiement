# three-js-experiement

A Vite + React gym for WebGL / React Three Fiber experiments.

## Run

```bash
npm install
npm run dev
```

- `/` — experiment list
- `/cat-world` — backyard cat. Mash the keyboard.
- `/dahi-handi` — little Krishna smashes hanging dahi handis.
- `/mushika-run` — Mushika runs three festive lanes. Portrait-first.
- `/fish-tank` — a bright aquarium. Any key makes something happen.

```bash
npm test
```

Live site: https://recursivetrail.com/three-js-experiement/

Pushes to `main` build and deploy via `.github/workflows/deploy-pages.yml`. Local `npm run dev` still uses `/`.

## Cat World

Stylized Quaternius cat in a Polyhaven yard.

- WASD and arrow keys walk a short step that way, then idle.
- Space always jumps.
- Other keys still surprise the cat (weighted nudge). `A` is left, not meow.
- Facts appear after each reaction.

Assets live under `public/assets/cat-world`.

Assets and licenses: `public/assets/cat-world/ATTRIBUTION.md`.

## Dahi Handi

Stylized mesh Krishna in a dollhouse room.

- Space or click: run under the pot, jump, always smash.
- Crack + clap on smash, then ~2 s of empty ceiling, then a new pot elsewhere.
- Count stays on screen.

Assets: `public/assets/dahi-handi`. Licenses: `public/assets/dahi-handi/ATTRIBUTION.md`.

## Mushika Run

Procedural mesh mouse on a recycled Ganesh-night street.

- Auto-run, swipe to change lane, swipe up or tap to jump.
- Eat modaks to keep Hunger back. Bhuk is the only fail.
- Five named pandal gates. The pilgrimage list is this run only.

Assets: `public/assets/mushika-run`. Licenses: `public/assets/mushika-run/ATTRIBUTION.md`.

## Fish Tank

A glass aquarium for a toddler. Fish are already swimming when the page opens.

- Any key or a click cycles feed, bubbles, a visitor, then a water tint.
- Five friends (Bub, Gold, Dot, Zip, Pip) can earn up to three stars. Stars only go up, and a reload clears them.
- Mute is a button. Keys never mute the tank.
- Look, beside Mute, jumps to the next view. The camera also eases on its own. Keys do not move it.
- Nine cartoon fish stay: the five friends plus four others. Twenty-one photo fish swim with them and are not friends.

Assets: `public/assets/fish-tank`. Licenses: `public/assets/fish-tank/ATTRIBUTION.md`.

## Roadmap

Next experiments (shader pond → particles → glass → Rapier → scroll): [docs/roadmap](docs/roadmap/README.md).
