# Update 1 — VR, Player IK, Sandbox and Environment

This patch keeps the Demo 2 project and its existing server/client structure.

## Added / improved
- Quest WebXR reference space set to `local-floor` and retained the VR entry button.
- VR thumbstick movement and turning retained; tracked controllers now drive the local arm/hand rig.
- Procedural full-body player rig: torso, pelvis, head, upper/lower arms, hands, thighs, shins and feet. Remote player arms follow synchronized hand positions and legs animate from movement.
- In-world Sandbox panel: left controller Y opens/closes it; point at a menu row and press trigger. The panel has pages for creatures, all spawnable items, weather/time, healing, survival needs and friendly-fire toggle. Desktop players can use Tab to hide/show the Sandbox panel.
- Layered low-poly tree crowns and procedural bark, foliage, ground, rock and concrete textures.
- Medium graphics remains the default.

## Retained
- Existing WebSocket room server, four-character room codes, up to four players, shared snapshots, player movement and hand position synchronization, pickups, creatures, survival, weather/day-night, bunker interactions, phone, voice signaling and desktop fallback.
- Existing monster appearances intentionally remain unchanged.

## Controls
- Quest: left stick move, right stick turn, grip grab/drop, trigger use/interact, left Y Sandbox, left X phone, right A mic mute, right B flashlight.
- Desktop: WASD, mouse look, E grab/interact, Q drop, F use, Tab hide/show Sandbox panel.

## Validation
JavaScript syntax checks passed for `public/main.js` and `server.js`. The Node WebSocket dependency is declared in `package.json` and `package-lock.json`; run `npm install` before starting the server. Device-specific WebXR, IK appearance, frame rate, multiplayer and microphone behavior still require testing on actual Quest headsets and a second player.

## Main menu art and music addition
- Added the selected Site 09 forest concept-art image as the main menu background.
- Kept the menu controls and Settings accessible in a dark translucent panel.
- Added the supplied menu audio as a looping main-menu-only track.
- Added menu music volume and mute controls in Settings.
- Music begins after the first user interaction (browser autoplay restrictions) and fades/stops when gameplay starts.
- The supplied audio's license has not been independently verified. Confirm permission for redistribution and commercial game use before any public release.
