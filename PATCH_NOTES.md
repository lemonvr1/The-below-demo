# Quest VR Update — Patch Notes

## VR-only player experience
- Removed desktop keyboard movement, mouse-look/pointer-lock gameplay, and desktop Sandbox/Dev side panels from the player experience.
- Kept the browser-based title/menu because Meta Quest Browser is the launch surface for the WebXR game.
- Added a clear post-load instruction to select **ENTER VR**. WebXR immersive sessions require a direct user gesture, so the game cannot automatically enter VR after the asynchronous room connection completes.
- Kept the Quest controller movement, turning, grabbing, interacting, phone, flashlight, mic, and in-world Sandbox controls.

## Startup and deployment diagnostics
- Added visible connection status and a 10-second WebSocket connection timeout.
- Added error handling around server messages and world startup so failures are shown instead of silently leaving an unresponsive screen.
- Added asset MIME types for images, audio, and 3D model formats.
- Added cache handling to reduce stale HTML during deployment.
- Added Three.js as a local npm dependency and serve its modules locally, removing the runtime dependency on a public CDN.

## Menu assets
- Moved the selected title artwork to `public/assets/images/title-screen.png`.
- Moved the selected menu-only music to `public/assets/audio/main-menu-theme.ogg`.
- Menu music remains menu-only and fades/stops when the world loads.

## Preserved
- Existing world, survival, phone, creature, multiplayer server, WebSocket room flow, player avatar/IK, graphics presets, and in-world Sandbox panel.

## Testing status
- JavaScript syntax and ZIP integrity checks are performed on this package.
- This package has not been tested on a physical Quest headset. Confirm WebXR entry, movement, and multiplayer on-device after deployment.
