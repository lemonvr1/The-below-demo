# THE BELOW — Demo 2 / Update 1 Patch

This is an incremental patch to the existing Demo 2 project. It keeps the Node + WebSocket server and Three.js browser client.

## Run locally

- Node.js 18 or newer
- `npm install`
- `npm start`
- Open `http://localhost:3000`

For Meta Quest, deploy behind HTTPS (for example, your existing Render HTTPS service) and open the service URL in Quest Browser. WebXR requires a compatible browser and secure context.

## Current controls

### Desktop
- WASD: move
- Mouse: look
- E: grab / interact
- Q: drop left-hand item
- F: use left-hand item
- P: phone, L: flashlight, M: mute microphone
- Tab: toggle the Sandbox world panel while in Sandbox Mode

### Meta Quest VR
- Left thumbstick: move
- Right thumbstick: turn (snap or smooth, selected in Settings)
- Grip: grab / release held object
- Trigger: interact / use held object
- Left controller Y (secondary face button): open/close the in-world Sandbox menu in Sandbox Mode
- Left controller X: phone
- Right controller A: microphone mute; right controller B: flashlight

The VR menu is a world-space panel attached to the view. Point a controller at a row and press its trigger.

## Patch contents

- Improved procedural ground, bark, foliage and concrete surface textures.
- More layered low-poly forest tree crowns.
- Procedural full-body player rigs with torso, pelvis, head, upper/lower arms, hands, thighs, shins and feet. Remote player limbs follow synchronized hand positions; local VR arms follow the tracked controllers.
- In-world Sandbox panel with controller-ray selection and desktop Tab toggle.
- Existing WebXR entry point, movement, server rooms, room codes, shared world snapshots, pickups, creature state, and voice-chat WebRTC signaling retained.
- Medium graphics remains the default.

## Multiplayer and testing notes

The server supports host/create and join-by-four-character-code rooms with up to four players and broadcasts shared snapshots. Voice chat still depends on browser microphone permissions and WebRTC connectivity. Test with two separate devices on the deployed HTTPS service. This patch has been syntax-checked, but actual Quest controller tracking, headset frame rate, multiplayer connectivity and microphone behavior must be tested on the devices.

Monster appearance intentionally remains unchanged for this patch. The player body rig is procedural IK-style posing, not a production skeletal animation system.

### Main menu presentation
The selected Site 09 concept-art image is used as the menu background. The supplied audio loops only on the main menu; music playback begins after the first menu interaction due to browser autoplay restrictions and fades out when gameplay starts. Menu music volume and mute are available in Settings. Verify the audio license before public/commercial distribution.
