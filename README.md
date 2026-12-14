# THE BELOW — Demo 3 / Update 02

Incremental visual update built on Demo 3 Update 01. This update focuses on readable item silhouettes, a deliberately simple black player stick figure, more recognizable creature designs, and extra SITE 09 detail.

## Update 02 changes
- **Player:** simple black stick-figure silhouette; no separate/floating hand meshes.
- **Watcher:** straightforward green humanoid with arms, legs, and glowing red eyes.
- **Stalker:** tall, thin black humanoid with long limbs, a white featureless head, and red eyes.
- **Brute:** much larger black hulking creature with exaggerated shoulders, arms, and visible muscle masses.
- **Screecher:** distorted, asymmetrical variant of the Wanderer, with a stretched screaming mouth and irregular limbs.
- **Wanderer:** clearer humanoid scavenger-like silhouette.
- **Items:** food, water, medkit, fuel, and flare launcher now have different shapes and colors instead of identical placeholder cubes. The same item builder is used for world pickups and Sandbox spawns.
- **SITE 09:** added entrance trim, warning details, vents, interior control desk, consoles, pipework, and floor markings.

## Run locally
Requires Node.js 20 or newer.

```bash
npm install
npm start
```

Open `http://localhost:3000`. For Quest WebXR, deploy behind HTTPS and open the HTTPS address in the Quest browser. WebXR support depends on browser/device permissions.

## Render
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/health`

The server reads `process.env.PORT`, serves `public`, and exposes the multiplayer WebSocket endpoint at `/multiplayer`.

## Desktop controls
- WASD: move
- Shift: sprint
- Mouse: look (click to lock pointer)
- E: interact / collect
- P: phone
- F: sandbox placement
- Escape: pause
- Arrow keys: turn

## Honest prototype status
This is a visual prototype update, not a finished game. Creature models are procedural Three.js geometry, not imported sculpted/rigged production assets. Creature behavior remains simple pursuit rather than distinct advanced AI. Multiplayer synchronizes basic player state and selected world events; proximity voice is not implemented. Full five-chapter missions, ending sequences, robust cloud saves, advanced inventory/crafting, and final Quest performance testing remain future work.

Browser saves remain local to the current browser/device. Clearing browser storage can remove them. Start with Low graphics on Quest 3S; higher presets are not guaranteed to perform well.

## Dependency lockfile note
`package-lock.json` is not included because the npm registry could not be reached while preparing this update. Run `npm install` in the project root on a machine with registry access; npm will generate the matching lockfile automatically. Do not use a hand-written or fabricated lockfile.
