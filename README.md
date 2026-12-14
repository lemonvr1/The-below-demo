# THE BELOW — Patch 15 integration candidate
Full source tree for GitHub/Render. Extract into repository root, replacing matching files. Keep a backup of the previous version. Render uses npm install and npm start; HTTPS is required for WebXR and microphone access.

Included: previous cooking and crafting code, backpack prototype, generator fuel timer, shared FIFO storage, three powered security camera feeds, and individual audio call prototype using the existing WebRTC mesh. Storage holds 32 items; fuel adds 120 seconds. These are provisional balancing choices.

Not verified on Quest or a live multiplayer server. Video calls, wildlife food collection, separate kitchen/crafting rooms, backpack item retrieval and persistence across players, and robust atomic inventory transactions remain incomplete. WebRTC uses STUN only; some connections require TURN. Do not treat this as a finished release.

## Test checklist
- Host and join from two devices; verify player poses, disconnects and lobby switching.
- Cook raw food for 10 seconds per side; flip, collect, eat; verify shared output and crafting.
- Equip, retrieve and drop backpacks; verify capacity and remote visibility.
- Deposit and withdraw shared storage from both clients; check simultaneous actions for item loss or duplication.
- Fuel generator; verify charging, security feeds, and door behavior on depletion.
- Ring, accept, decline and end calls; check distance-independent audio and microphone permission.
- Check Quest comfort, frame rate, controller interactions, and existing survival systems.
