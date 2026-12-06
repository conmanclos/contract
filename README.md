# CONTRACT

A browser-based, third-person, single-player open-world crime sandbox prototype set in San Amaro.

> **Prototype status:** 0.1 — playable systems blockout. This is an early vertical slice, not the finished game. The current world uses deliberately simple procedural geometry so gameplay can be tested before commissioning professional models, rigs, textures, animation and audio.

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Controls

- **W A S D / arrows:** move or drive
- **Shift:** run
- **E:** interact / enter or exit a vehicle / progress a contract
- **P:** phone
- **M:** map
- **J:** contract journal
- **Right mouse button + drag:** rotate camera
- **F11:** browser fullscreen

## Current prototype systems

- Third-person 3D camera and controllable character
- An authored San Amaro city plan with eight distinct districts, a mainland/bay/barrier-island layout, wetlands, a causeway, bridges, parks and district-specific street patterns
- Drivable and enterable street vehicles with basic building collision
- Ambient pedestrians moving along sidewalk routes
- Visible contract target characters at active objectives
- Contract board with three authored starter contracts
- Objective marker, target interaction and safehouse return loop
- Cash, notoriety and completed-contract tracking
- In-game phone, district map, profile appearance colors, vehicle register, settings and local save manager
- Local browser save with JSON export/import

## Save data

Progress is stored in this browser's local storage under `contract.save.v1`. Clearing site data can delete the save. Use the phone's Save Data screen to export a backup before moving devices. There is no account, server, multiplayer or cloud save dependency.

## Project structure

- `src/main.js` — application bootstrap, input and render loop
- `src/world.js` — streamed San Amaro terrain, roads, bridges, districts and building massing
- `src/player.js` — third-person character controller and camera
- `src/vehicles.js` — vehicle creation and driving
- `src/missions.js` — contracts, objectives, rewards and notoriety
- `src/save.js` — versioned local save and backup
- `src/ui.js` — HUD, phone, map, contract and profile interfaces
- `src/style.css` — interface and presentation
- `docs/GAME_DESIGN.md` — design pillars and scope
- `docs/PRODUCTION_SPEC.md` — architecture, production pipeline and acceptance criteria

## Art production rule

Do not ship the current primitive meshes as final art. The prototype intentionally separates gameplay systems from the future art pipeline. Production assets should be licensed or commissioned, stylistically consistent, optimized GLB/glTF, with proper topology, PBR materials, LODs, collision proxies, rigs, animation sets and documented source files. No AI-generated image should be used as a substitute for a real 3D asset.

## Build

```bash
npm run build
npm run preview
```
