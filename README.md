# THE BELOW — Patch 17 integration test build
Version 1.2.17. Extract into the repository root; back up Patch 16 first. Node 20+, npm install, npm start. Deploy over HTTPS for WebXR and microphone access. Render configuration included.

Includes cumulative checkpoints 1–11. See PATCH17_STATUS.md for feature history and PATCH17_TEST.md for release gates. This is not a verified production release. Browser media exports are downloads, not direct Meta gallery saves. Room state is temporary; voice uses STUN without TURN.

Patch 18 checkpoint 01: crafting wing moved east of security, with existing door ID and blueprint bench. Kitchen and other planned changes pending. Syntax checked; headset test pending.

Patch 18 checkpoint 09: avatar facial details, hair, forward-facing shoes and headset-derived body yaw shared with peers. Headset verification pending.

Patch 18 checkpoint 11: distance-driven deer and rabbit footsteps, stereo direction and distance attenuation. Live audio verification pending.

Checkpoint 19: HUD updates capped at 10 Hz, item label textures shared by kind, security feed cadence reduced on Low/Medium. Quest performance not measured.

Patch 18.1 checkpoint 7: cache security monitor status changes, clear pending pickup claims on join, limit incoming WebSocket messages to 128 KiB. Syntax checks passed; live multiplayer and Quest performance not tested. Wildlife checkpoint deferred.

## Patch 18.1 test candidate
Package version 1.2.19. See PATCH18_1_TEST.md and PATCH18_1_VERIFICATION.md. Wildlife uses non-graphic forage progress, not realistic hunting. Deploy the cumulative archive over HTTPS with Node 20+ and npm install.
