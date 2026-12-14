# THE BELOW — Demo 3 Update 03

## What's new
- Quest WebXR locomotion: left thumbstick movement, right thumbstick smooth/snap turning, trigger interaction, grip interaction. No visible controller hands are created.
- New default spawn inside Site 09's main habitat. Interior is enabled at startup and expanded with connected operations/security, medical, storage and generator areas.
- Main menu reorganized into Single Player, Multiplayer and Settings; single-player expands to New Survival, Continue, Chapter Select and Sandbox.
- Fogbound Facility menu artwork included at `public/assets/images/menu-fogbound.png`.
- Original procedural ambient menu score is generated locally through Web Audio; press the menu ambience button to enable it (browsers require a user gesture).
- Added dedicated `phone.js`, `voice.js`, `multiplayer.js`, `inventory.js`, `settings.js`, and `menu-audio.js` modules.
- Proximity voice uses WebRTC peer connections and the existing WebSocket signaling relay. Requires HTTPS, microphone permission, and two or more connected players; STUN-only networking may not work on every restrictive network.

## Deploy
Root contains `package.json`, `server.js`, `render.yaml`, and `public/`. On Render use build command `npm install` and start command `npm start`. The host must serve HTTPS for WebXR and microphone access.

## Quest controls
- Left thumbstick: move / strafe.
- Right thumbstick: turn (smooth or snap based on Settings).
- Trigger: interact / use selected action.
- Grip: grab/interact.
- Desktop fallback: WASD, mouse look, E interact, P phone, Escape pause.

## Testing status
JavaScript syntax and ZIP integrity should be checked locally before upload. This archive has not been tested on a physical Quest headset or with two remote devices in this environment. WebRTC voice is implemented but still needs real network testing.
