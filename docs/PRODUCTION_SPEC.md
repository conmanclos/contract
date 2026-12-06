# CONTRACT — Technical & Production Specification

## 1. Prototype baseline

The first prototype is a browser-first 3D vertical slice. It proves the core interaction loop and project architecture before expensive art production. It is not a final visual benchmark.

### Prototype 0.1 acceptance targets
- Vite project boots locally with a documented Node version.
- Three.js scene renders a navigable city blockout.
- Third-person character moves and camera follows.
- Player can enter, drive and exit a parked vehicle.
- Phone opens a contract list.
- Player accepts a contract, reaches an objective, interacts, returns to a safehouse and receives payment.
- Cash, notoriety and completion persist in local browser storage.
- Save can be exported and imported as JSON.
- Main UI remains usable at desktop and narrow mobile viewport sizes, while the actual 3D game is desktop-first.

## 2. Proposed production architecture

### Runtime
- TypeScript for new production modules; current prototype is JavaScript for iteration speed.
- Vite for development and production bundling.
- Three.js for WebGL/WebGPU-capable rendering layer.
- GLTF/GLB as runtime model format.
- Web Audio API or an audio middleware layer for spatial and layered sound.
- IndexedDB for larger save/state and asset metadata if localStorage becomes insufficient. Local-only remains the product decision.
- Web Workers for non-render-critical procedural generation or asset processing where profiling justifies it.

### Module boundaries
- **Game bootstrap:** lifecycle, renderer, clock, resize, input routing.
- **World:** district streaming, environment, navigation data, weather and time.
- **Entity layer:** player, NPC, vehicle, interaction components.
- **Gameplay:** missions, dialogue, inventory, economy, police attention, progression.
- **UI:** HUD, phone, map, menus, accessibility.
- **Persistence:** versioned schema, migrations, import/export, recovery.
- **Content:** JSON/data assets for missions, vehicles, shops, NPC schedules and tuning.
- **Presentation:** models, materials, animation, audio and VFX.

Avoid a monolithic main file. Systems communicate through explicit interfaces or a small event bus. Do not let UI directly mutate world state except through gameplay commands.

## 3. Rendering and performance strategy

The browser is the target platform; frame stability and memory are release requirements.

- Use instanced meshes for repeated street props, vegetation and distant building modules.
- Use frustum culling, distance-based LOD and impostors for distant skyline.
- Stream district chunks around the player; unload safely behind the active region.
- Compress textures (KTX2/Basis where supported) and geometry (Meshopt/Draco where appropriate).
- Bake static lighting/AO where it improves quality and reduces runtime cost.
- Keep dynamic shadow casters local and limit shadow map update cost.
- Use simplified collision proxies; never use detailed render meshes for general collision.
- Profile GPU, CPU, memory and draw calls on representative integrated graphics.
- Respect reduced-motion and quality settings.
- Provide WebGL capability detection and a clear unsupported-device message.
- Use adaptive resolution/quality only after measured thresholds; never silently degrade important UI.

### Initial performance goals (to validate, not promises)
- 60 FPS target on a modern mid-range desktop at 1080p with medium/high settings.
- Stable 30 FPS fallback on supported lower-tier hardware.
- Initial scene should avoid long blocking loads; show a real loading state for streamed content.
- Keep first playable download lean; high-resolution art packs can be loaded on demand later.

## 4. World and navigation

The final large city should be divided into streaming cells. Each cell owns:
- Static render assets.
- Collision proxies.
- Navigation graph / pedestrian paths.
- Vehicle lanes and traffic metadata.
- Spawn and ambient-event points.
- Interior entrances and destination links.
- District tags and time-of-day rules.

NPC and vehicle simulation uses tiers:
1. Near: full steering, animation, interaction and perception.
2. Mid: simplified path progression and state.
3. Far: schedule/state simulation without per-frame entities.

A deterministic seed and authored override system should make world behavior reproducible for tests.

## 5. Character and animation pipeline

Final character requirements:
- Professionally authored topology and UVs.
- PBR skin, eye, hair and cloth materials.
- Modular clothing compatible with the chosen body rig.
- Consistent skeleton and retargeting rules.
- Locomotion blend space: idle, walk, jog, sprint, start/stop, turns, slopes and transitions.
- Interaction, vehicle enter/exit, seated and phone animations.
- Facial rig and lip sync only if narrative production warrants the cost.
- LOD meshes and animation update throttling.

Blockout capsules are not shippable.

## 6. Vehicle pipeline

Each vehicle needs:
- Original or licensed exterior and interior model.
- Wheel and suspension pivots.
- Steering wheel, doors, lights and glass materials.
- Collision hull and damage zones.
- Audio set: idle, acceleration, deceleration, tire, impact and interior mix.
- Handling data asset with mass, torque curve, gearing, grip, braking and steering response.
- LODs and texture budgets.
- Enter/exit points and camera anchors.

The prototype's primitive cars are temporary only.

## 7. Mission content pipeline

Mission definitions should be data-driven and schema-validated. A mission includes:
- Stable ID and version.
- Briefing, client, target, location and reward.
- Required objectives and optional objectives.
- Objective dependencies and completion conditions.
- Available approaches and relevant world affordances.
- Failure and recovery rules.
- Spawn/streaming cell references.
- Dialogue and cinematic references.
- Reward and consequence tuning.

Generated contracts select from curated compatible sets. Add validation that checks location reachability, target schedule, objective dependencies, reward bounds, duplicate content and softlock conditions. Seed generation for reproducible bug reports.

## 8. Save format and data integrity

Confirmed: local browser saves only.

Proposed schema:
```json
{
  "schemaVersion": 1,
  "profile": {},
  "career": { "money": 0, "notoriety": 0, "completedContracts": [] },
  "world": { "time": 0, "discoveredLocations": [] },
  "vehicles": { "owned": [], "activeVehicleId": null },
  "properties": [],
  "businesses": [],
  "story": { "chapter": 0, "flags": {} },
  "settings": {},
  "updatedAt": "ISO-8601"
}
```

Requirements:
- Validate imported files before applying.
- Migrate known older schema versions.
- Keep a rolling recovery copy before major writes.
- Debounce writes and avoid writing every frame.
- Handle quota errors and private browsing limitations gracefully.
- Provide explicit export/import and reset confirmation.
- Never claim cloud backup; there is none in the confirmed design.
- Warn that browser data clearing can remove local saves.

## 9. Security and browser boundaries

- Treat imported save JSON as untrusted input; validate types, sizes and allowed keys.
- Do not use eval or execute imported content.
- No server secrets in the browser.
- No network dependency for core gameplay.
- Third-party assets and packages must be pinned/audited and license-reviewed.
- Sanitize user-controlled profile strings before DOM rendering; prefer textContent or safe templates.
- Use a restrictive Content Security Policy compatible with chosen asset hosting.
- Keep save data local and explain that it is not encrypted or synced.

## 10. Testing strategy

### Automated
- Unit tests for mission state transitions and reward calculation.
- Unit tests for save schema validation and migrations.
- Deterministic tests for contract generation.
- Build checks and lint/type checks in CI.
- Browser smoke test for startup, resize, menu, controls and save round-trip.

### Manual
- Keyboard-only navigation through every menu.
- Character movement in crowded geometry.
- Vehicle enter/drive/exit edge cases.
- Mission accept, objective, fail/retry, complete, reload.
- Save import/export, corrupted file, quota failure, reset.
- 30-minute play session for memory growth and performance.
- Test on Chrome, Edge and Firefox desktop; Safari if support is committed.
- Test integrated graphics and low-power laptop profile.

## 11. Milestones

### M0 — Repository foundation
Build scripts, folder layout, coding conventions, CI, design docs.

### M1 — Playable movement slice
Character controller, camera, collision, one street block, input settings.

### M2 — Vehicle slice
Vehicle enter/exit, handling, collision, traffic lane prototype, camera transition.

### M3 — Contract slice
Phone, briefing, mission state machine, objectives, rewards, save persistence.

### M4 — City vertical slice
One polished district, pedestrian schedules, storefronts, interiors, ambient audio and day/night.

### M5 — Campaign production
Narrative bible, cast, mission scripts, dialogue, cinematics and branching state.

### M6 — Art production
Final hero character, vehicle set, modular architecture, props, environment materials, animation and audio.

### M7 — Content complete
Remaining districts, contracts, businesses, properties, side activities and collectibles.

### M8 — Optimization and release
Performance budget, accessibility, compatibility, localization readiness, QA, save migration and release packaging.

## 12. Quality gates

A milestone is not complete because a screen looks convincing. It must meet:
- Functional acceptance criteria.
- No known progression softlocks.
- No save corruption in supported flows.
- Performance within measured target on declared hardware.
- Art review against the visual bible.
- License/source provenance for every final asset.
- Input/accessibility review.
- Automated regression coverage for the systems changed.

## 13. Production risks

| Risk | Mitigation |
|---|---|
| Open-world scope exceeds browser budget | Streaming cells, vertical-slice-first, tiered simulation |
| Generic asset look | Commissioned hero assets, cohesive art bible, asset review |
| Procedural missions feel repetitive | Hand-authored campaign and curated generation grammar |
| Local saves are lost | Export/import, recovery copy, clear warning |
| NPC/traffic cost too high | Simulation tiers, pooling, measured density |
| Vehicle physics feel cheap | Dedicated handling iteration and reference testing |
| Large map feels empty | Density and activity targets per district before expansion |
| Content production overwhelms team | Lock asset budgets, reuse modular authored kits, prioritize hero locations |

## 14. Definition of complete release

A complete release requires a finished campaign with a resolved ending, meaningful free roam, all core economy and vehicle loops, a substantial set of authored and repeatable contracts, multiple fully realized districts, final-quality player and vehicle assets, polished animation and audio, local save export/import and recovery, accessibility options, browser compatibility testing, performance budgets, and complete content/license provenance.

A beautiful prototype is not a complete game. A large map is not a complete game. The release gate is a cohesive, stable, fully playable product whose systems and art meet the quality bar.
