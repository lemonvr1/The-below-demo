# Patch 21 — test candidate
Based on cumulative Patch 20. Adds terrain massifs and Site 09 mountain cover, removes B1 kitchen/workshop wings and relocates purifier to B2, floor hatch transitions, settlement interiors, forgiving NPC targeting, sandbox time controls and host-authorized car spawning. Existing multiplayer position synchronization used for hatch transitions. Terrain and portal geometry, NPC interaction, vehicle persistence and multiplayer need live testing. No measured performance claims. Existing world saves should be backed up.

Patch 21 revision: enhanced shared procedural surface textures at existing 512px resolution; Screecher now requests a single Wanderer spawn instead of alerting nearby creatures. Surface-only, 18-second cooldown, eight-monster cap. Server validates host requests and broadcasts one shared spawn. Syntax checked; live VR and multiplayer untested.

Patch 22: terrain triangle sampling, jump and B building controls, roof ceiling, shared sandbox power and vehicle access, map markers, remote phone and light, aquatic lurker, network backpressure and distant creature culling. Cooking interaction range adjusted. Headset and multiplayer tests pending.

## Patch 22 checkpoint 1
Sandbox weather menu: clear, rain, storm, fog; manual selection locks weather until automatic mode is enabled. Multiplayer host controls shared weather; solo saves retain selection. Headset and live multiplayer tests pending.

## Patch 22 checkpoint 2
- Empty-hand fictional wildlife interaction takes priority over building toggles.
- Ignore health-bar sprites during wildlife selection.
- Save local resource collection state; copy server drop coordinates.
- Existing server-authoritative resource award and weather controls retained.
- Headset and multiplayer testing pending.

## Patch 22 checkpoint 3 — Surface graphics
- Enhanced procedural surface detail and subtle material-specific color variation.
- Shared 256px linear relief maps, disabled on Low; existing 512px color textures retained.
- Water relief and secret shelter rock texture; Medium default for new settings.
- No gameplay or server changes; existing saves retain their chosen quality.
- Syntax checked; headset visual and performance testing pending.

## Patch 22 checkpoint 4 — adaptive performance
Local adaptive render range, tree LOD, shadow updates and security feed refresh. Network backpressure skips replaceable pose snapshots only. Adaptive performance toggle in Settings. Quest and multiplayer runtime tests pending.

Checkpoint 5: seeded 32-cell connected cave layout, rock texture, decorative pools, crystals and stalactites. Uses existing fixed world seed; new-world seed selection pending.

## Checkpoint 6
Added sandbox pickaxe, cave wall deposits, three trigger interactions per deposit, generic ore pickups, saved depletion and shared server mining state. Server validates proximity and cooldown, not held-tool ownership. Quest testing pending.

## Patch 22 checkpoint 7
Five deterministic ore types, colored deposits and pickups, sandbox entries and typed multiplayer mining drops. Existing deposit IDs retained. Smelting pending.

## Patch 22 checkpoint 8
Seeded cave expansion adds connected outer tunnels and chambers, with a bounded generation loop and shared geometry/mining layout. The original entrance and first 32 cells remain stable. Opening a new passage may remove a former wall deposit; existing mining saves should be backed up. New-world seed selection remains a later checkpoint.

## Patch 22 checkpoint 9 (partial)
Shared seeded river, lake and mountain variation; shared forest exclusion rules. Fixed active seed and existing city/settlement anchors retained for compatibility. Back up saves: water and tree availability may change. Quest and live multiplayer not tested.

## Checkpoint 9 revised
Seeded regional city and settlement placement; new single-player and hosted worlds receive random 32-bit seeds. Joining a different seed reloads the client before admission. Local and server saves carry the seed; legacy saves use 903. City loot, archive signs, vehicles, trees and mining use matching layout rules. Site 09 and other fixed POIs remain fixed. Quest and live networking not tested.

## Patch 22 checkpoint 10
Custom numeric seeds for solo and hosted worlds, random seed button, seed display, and seed-matched local save restoration. Multiplayer room state remains in memory; no server restart persistence.

## Patch 22 checkpoint 11
Downstairs furnace, coal fuel, iron/copper/gold ingots, timed shared smelting, solo save state. Multiplayer claim checks do not validate original item kind; headset testing pending.

## Patch 22 checkpoint 12 (partial)
Single-player pickaxe condition decreases by 4 per successful mining interaction. A worn pickaxe cannot mine. Hold a repair kit in the opposite hand and trigger it to restore condition. Loose/held item saves retain condition; backpack storage and multiplayer durability are not implemented.

Checkpoint 12 revision: condition records for backpack contents, expanded equipment wear, multiplayer condition events. Live testing pending.

## Patch 22 checkpoint 13
Added seeded cave hatches to three underground POIs, shared loot caches, and item-mounted labels. Quest and live multiplayer testing pending.

## Patch 22 checkpoint 14
- Local procedural cave rumble, randomized dripping and distant creature-like tones with echo and stereo variation.
- Remote player overhead name labels, depth-tested and limited to 30 meters.
- No server changes. Quest audio and multiplayer visual testing pending.

## Checkpoint 15
Seeded regional terrain color blending and snow/swamp tree tint. Existing collision, tree IDs and water retained. Frozen lakes, reeds, biome-specific density and weather pending.

Checkpoint 15 revised: seeded extra lakes, walkable ice, instanced swamp reeds, density thinning, regional deterministic weather and snow particles. Live VR/network tests pending; tree availability and lake layout change for existing saves.

## Patch 22 checkpoint 16
Camera-local spatial cell selection and bounded idle terrain GPU buffer eviction (20 seconds idle, four per sweep). CPU geometry, collision and gameplay state remain resident. Full asynchronous world generation and streaming of buildings/vegetation assets are not implemented. Quest and live multiplayer testing pending.

Checkpoint 16 revision: cooperative asynchronous initial terrain/tree/city construction, expanded static mesh render culling and velocity lookahead. CPU world and collision retained. Not full on-demand asset generation; instanced vegetation and live headset tests pending.

## Checkpoint 17 (partial)
Server pickup claim guard, proximity check for server-known items, finite spawn positions, host-only sandbox power and door key validation. Deterministic client loot IDs still need server validation. Live multiplayer untested.

## Patch 22 checkpoint 18
Seeded cave mushrooms, plants and decorative animated beetles and pool fish. Shared geometry/materials; hidden outside cave. Wildlife is cosmetic, not network-authoritative or collectible. Quest testing pending.

Checkpoint 19: deterministic regional terrain snow tint, recalculated every five game minutes. Roofs, vegetation, manual weather accumulation and headset testing pending.

Checkpoint 20: bounded instanced snow/mud footprints, local and remote pose-derived tracks, weather accelerated expiry. Sand and authoritative replication pending.

Checkpoint 21: rear B1 habitat extension with six signed rooms, furniture, beds, lighting, floor height and collision. New room-specific gameplay and live headset tests pending.

## Checkpoint 22
Swimming: Space/right A ascends, C/right crouch descends, neutral buoyancy, reduced movement speed, biome underwater fog and ambient mix. Existing oxygen retained. Live VR/network testing pending.

## Checkpoint 25 — Dynamic seasons
Ten in-game days per season, seasonal regional weather and snow melt, HUD season label. Live Quest and multiplayer testing pending. No seasonal foliage models.

## Checkpoint 26
Seeded industrial ruins, accessible factories, warehouses, power stations, road ruins and dry bridge remnants; map markers and pickups. Live Quest and multiplayer testing pending.

## Patch 22 checkpoint 27
Short positional effects now use HRTF, sampled obstruction and a single underground echo. Continuous ambience, creature footsteps and voice remain unchanged. Headset testing pending.

Checkpoint 28: tree and ore regeneration after 5 and 10 game days, respectively. Quest and multiplayer integration untested.

Checkpoint 29: preserved existing FPS, frame-time, RTT and render-range monitor and adaptive performance. Suppress unavailable/stale readings; add diagnostic regression tests. Live Quest and multiplayer testing pending.

## Checkpoint 30
Remote player labels include session ID suffix, host and downed status. Labels refresh on state changes and host departure. Headset testing pending.

## Checkpoint 31
Automatic local browser error and rejection capture, bounded session log, review/export/clear controls. No remote submission, persistent logs or immersive VR UI. Redaction is best effort. Quest testing pending.

## Patch 22 checkpoint 32 — Voice bug reporting
Browser diagnostics panel supports explicit microphone recording (60 second limit), playback, local audio export and deletion. No automatic upload or transcription. Requires secure context and browser microphone/MediaRecorder support. Immersive XR panel integration and headset testing remain pending.

## Checkpoint 33
Room-specific procedural furniture and appliance props in B1: dining/kitchen, medical, workshop, storage and recreation. Appliances are decorative; no new power or interaction logic. Existing bedrooms retained.

## Checkpoint 34
Procedural surface footsteps, powered bunker hum and ventilation tones, underwater effect filtering and ambient master volume. Existing cave and bush audio retained. Quest audio testing pending; surface classification approximate.

## Patch 22 checkpoint 36
Room lighting circuits, menu switches and breakers, host-authoritative multiplayer controls and modeled fuel demand. Physical wall switches and appliance loads pending.

## Checkpoint 37
Animated sliding world doors and hinged constructed doors. Existing state synchronization retained. Built-door collision remains approximate; direct hand dragging and headset testing pending.

## Checkpoint 38
Timed B1/B2 platform travel, power interruption and resume, save blocked during travel. Local prototype; shaft geometry, remote rider sync and headset testing pending.

## Checkpoint 39
Offline vehicle repair using held repair kits, persistent condition, driving wear, truck cargo classification. Multiplayer repair and wear not enabled; headset testing pending.

## Patch 22 checkpoint 40
Wristwatch shows simulated ambient and body temperatures, season, time and survival meters; desktop HUD mirrors temperature. Thermal model is approximate, no clothing effects or headset testing yet.

## Checkpoint 41
Physical backpack: labeled selectable slots, existing capacities 4/8/16, selective retrieval and save calls. Slots compact after retrieval. Quest and multiplayer testing pending.

## Checkpoint 42 — Wildlife migration
Deer and rabbits seek deterministic seasonal destinations, including Sandbox overrides. Host movement and existing replication retained. Local obstacle detours, no full pathfinding. Quest and multiplayer untested.

## Checkpoint 43
Farm plots now pause halfway through growth for a second watering; soil color and growth feedback updated. Existing saves retain plot state. Watering remains interaction-based, not inventory-based.

## Checkpoint 44
Solo rainwater collection tank, weather-dependent refill, raw-water carry limit and save persistence. Multiplayer rain collection disabled pending synchronization.

## Checkpoint 45 — Shared rainwater collection
Server-owned tank, weather accumulation and proximity-checked collection; solo unchanged. Live multiplayer and Quest tests pending.

## Checkpoint 46
Sandbox clothing pickups, trigger equip near estimated body slots, solo save and thermal insulation. Multiplayer, avatar garment rendering and Quest testing pending.

## Checkpoint 47 — Reactive vegetation
Nearby instanced shrubs bend away from the local player and recover smoothly. Existing rustling retained. Visual reactions are local; headset testing and falling leaves pending.

## Checkpoint 48
Gust-driven precipitation, wind ambience, subtle sky brightening (weather effects toggle), delayed procedural thunder. Local effects; headset testing pending.

## Checkpoint 49
Seeded hospital ruins, medical loot, and proximity-triggered Watcher encounters outside Sandbox. Placement depends on terrain clearance. Quest and multiplayer runtime untested.

## Checkpoint 50
Recessed railway station, tracks, platform, loot and Watcher encounter. Terrain and VR traversal require gameplay testing.

## Checkpoint 51
Sandbox binoculars: held optical preview at 2x/4x, 256x160 at 8 Hz. Quest runtime untested.

## Checkpoint 52 — NPC interactions
Survivor status, trust, completed resource runs and next event countdown; trust speeds resource runs and rewards rotate. Solo Sandbox NPC reset and status menu. Shared rules used by server. Final acceptance requirement: audit every applicable added feature for discoverable Sandbox spawn, teleport, toggle or test controls; document exceptions. Quest and live multiplayer untested.

## Checkpoint 53
Articulated knees and blended local walk/run/crouch/jump/swim poses; remote walk/idle and downed pose. Arms retain existing controller tracking. Quest testing and full IK pending. Sandbox coverage audit remains pending.

## Checkpoint 54
Dedicated Sandbox Screecher placement shortcut; natural Screecher cap of two, enforced by client and server. Manual spawning remains available. Quest and live multiplayer tests pending.

## Checkpoint 55
Validated local save rotation and automatic backup selection; recovery toast. Structural checks are not full world validation. Quest and Sandbox audit pending.

## Checkpoint 56 — Discoverable clothing
Surface caches now have a deterministic 35% bonus garment roll, shared by solo and server loot generation. Existing loot and journal rolls remain unchanged. All four garments remain available in Sandbox. Multiplayer equipping remains unsupported; headset testing pending.

## Checkpoint 57 — Clothing crafting
Four solo clothing recipes at the crafting bench; fabric bundles in surface caches and Sandbox spawnables; Sandbox bunker crafting test. One bundle per garment, 45% deterministic bonus threshold. Multiplayer crafting and headset testing pending. Final Sandbox audit remains pending.

## Checkpoint 58
Ten additional survival blueprints, multi-material solo crafting, paginated XR recipes, and Sandbox material grants. Multiplayer and headset testing pending.

## Checkpoint 59
Rare airfields (two candidate rolls, 10% each), repairable solo arcade aircraft, existing truck 30 and aircraft 40 cargo slots, Sandbox travel under Water / Resources. Aircraft not synchronized; headset testing and complete Sandbox audit pending. Flight is simplified and not a real aircraft simulation.
