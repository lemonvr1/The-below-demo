# THE BELOW — Quest VR Update

This build is focused exclusively on Meta Quest VR. Desktop movement, keyboard gameplay, pointer-lock look controls, and the desktop Sandbox panel have been removed from the player experience. Three.js is served locally by the Node server instead of being downloaded from a public CDN at runtime.

## Deploy to Render
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Keep the `public` folder lowercase.
- Upload the contents of this ZIP into the repository root, preserving the `public/` folder structure.

## Quest startup
1. Open the Render game URL in Meta Quest Browser.
2. Choose Single Player or Multiplayer.
3. Choose Endless or Sandbox.
4. Wait for the world to load.
5. Select the **ENTER VR** button to start the immersive experience. WebXR requires this explicit user action; the game cannot force the headset into VR after an asynchronous network connection.

## VR controls
- Left thumbstick: move
- Right thumbstick: turn (snap or smooth, selected in Settings)
- Grip: grab / release
- Trigger: interact / use held item
- Left controller X: phone
- Left controller Y: Sandbox panel (Sandbox Mode)
- Right controller A: microphone mute
- Right controller B: flashlight

## Assets
- `public/assets/images/title-screen.png`
- `public/assets/audio/main-menu-theme.ogg`

Menu music plays only on the main menu and stops when the world loads. Browsers may require a first user interaction before audio playback.

## Notes
- Existing game systems and the WebSocket multiplayer server are retained from the prior build.
- This update adds clearer Quest startup feedback and hides desktop-only debug panels.
- Multiplayer, movement, and frame rate still require testing on two actual Quest headsets. No headset test is claimed by this package.
- Graphics default to Medium; use Low if performance is poor.
