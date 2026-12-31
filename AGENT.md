# Last Train project guide

Last Train is a side-view browser survival game built with Phaser 3, strict TypeScript and Vite. Preserve the contrast between warm, inhabited train interiors and the cold, ruined landscape outside.

## Current state

Phase 1, the visual prototype, is complete. Phase 2 adds survival management. [docs/ROADMAP.md](docs/ROADMAP.md) holds the product decisions, milestone status and open questions; read it before gameplay work and update it when a milestone or decision changes.

Milestone 2.3 is in place. The HUD displays live resources, health, time, shortages and route progress. Treatment and brake/depart commands work. The simulation owns time, pause, time scale, speed, distance, fuel, food, kits, morale and five crew records. Driving spends fuel. Meals, hunger, health, treatment and resupply are simulation commands and ticks. Crew routines, cargo transfers, repairs and passing zombies are still scripted visuals driven by the clock. Assignments, stations, combat and saves are future work. Check the source before relying on a milestone description.

- Use `docs/last-train-concept.png` for the intended art direction and HUD.
- Use `docs/milestone-6.png` as the baseline for the assembled scene.
- Keep the train and scenery independently rendered. Reference images belong in `docs/` and should never replace the live scene.

## Run and verify

Use npm and Node.js 22.20 or a compatible version. Run commands from the repository root.

- `npm ci` installs locked dependencies on a fresh checkout.
- `npm run dev` starts Vite. Use the URL it prints.
- `npm test` runs the Vitest suite once.
- `npm run build` checks types and produces the production bundle in `dist/`.
- `npm run preview` serves the last production build locally.

There is no lint script yet. Run the tests and the build after code changes. Write simulation rules test first. For changes to rendering or input, also check the affected behavior in a browser and report what you verified.

## Where to work

| File | Responsibility |
| --- | --- |
| `src/main.ts` | Journey scene, loading, km-to-pixel scale, development resupply key |
| `src/hud/` | Phaser HUD scene, DOM overlay, time and Escape controls, simulation readout, styles and icons |
| `src/devResupply.ts` | Development-only resupply key and amounts |
| `src/simulation/` | Game state and rules, with tests alongside |
| `src/simulation/config.ts` | Tunable balance values |
| `src/landscape.ts` | Rail height, parallax, track, foreground silhouettes |
| `src/carriages.ts` | Train assembly, interior props, couplers, inspection camera |
| `src/locomotive.ts` | Engine atlas frames, cab, headlight and its input |
| `src/runningGear.ts` | Wheel rotation and suspension |
| `src/crew.ts` | Sprite frames, foot anchors and crew routines |
| `src/atmosphere.ts` | Rain, lightning, smoke, steam, sparks and lighting |
| `public/assets/` | Runtime images loaded by Phaser |

## Implementation conventions

- Keep `src/simulation/` free of Phaser and browser APIs. State is plain JSON data, changed only by simulation ticks and commands. Rules run in fixed 50 ms ticks so results don't depend on frame rate.
- Drive animation from the time and distance returned by `Simulation.view()`, which smooths between ticks. Never derive distance from elapsed time: speed changes. Space should freeze the world while camera inspection and controls remain usable.
- The game fits a 1672 × 941 scene into the viewport. Use `railY` from the landscape module. Wheels stay on the rail while suspended bodies move. Attach occupants and props to their parent car and transform moving attachment points into world coordinates for external effects.
- Scenes must survive a restart. Textures outlive a scene and `texture.add` returns `null` for an existing frame, so check `has` before using its result. Reset scene fields in `create`.
- Atlas crops and anchors are hand-aligned. If an image changes size or layout, update the corresponding frame coordinates and check both zoom levels. Reuse textures and objects in the update loop.
- Keep gameplay state separate from sprite poses. A repeated animation should never independently grant supplies or apply repairs. Keep HUD elements fixed to the viewport and prevent HUD clicks from reaching the carriage underneath.
- Keep reduced-motion support for lightning. Preserve the existing npm lockfile workflow and leave generated builds, dependencies and secrets out of Git.

## Browser smoke check

1. Confirm all three vehicles, five crew members and scenery render without missing textures or console errors.
2. Watch the rail contact, couplers and exhaust during travel. Check for seams as the landscape repeats.
3. Click each carriage to zoom. Click it again or press Escape to return. Check furniture and crew alignment.
4. Press Space to pause and resume. Press 1, 2 and 3 for 1×, 2× and 4× speed. Toggle the storm with R and the headlight with H or a click on the engine body. In development, U adds 50 L of fuel, 15 rations and 3 kits. Confirm the production preview ignores U.
5. Open Crew, Supplies and Map over a zoomed carriage. Confirm clicks stay in the panel and Escape closes it before resetting zoom. Check Brake and Depart while time advances.
6. For layout changes, resize the viewport and verify the train and controls remain accessible.

Update this guide when commands, architecture or controls change. Keep other agent entry files short and refer to this guide for shared instructions.
