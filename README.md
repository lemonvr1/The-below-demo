# THE BELOW – Demo 2 (WebXR prototype)
## Run locally
    npm install
    npm start        # http://localhost:3000
## Put it online (needed for Quest, WebXR requires HTTPS)
1. Push this folder to a GitHub repo.
2. Create a free "Web Service" on Render.com (or Railway / Fly.io) from the repo.
   Build command: `npm install`   Start command: `npm start`
3. Open the https URL in the Quest Browser, pick a mode, press **Enter VR**.
4. Friends open the same URL, choose Multiplayer, type the 4-letter room code, Join.
Note: free hosts sleep when idle (first load can take ~30s). Keep it a single instance (rooms live in memory).
Dev Mode code: 0911 (Single/Multiplayer menu → Dev Mode, unlock BEFORE starting a mode).

## Voice chat
Needs HTTPS and microphone permission. Uses WebRTC with a public STUN server only (no TURN), so a few strict networks may fail to connect voice.
