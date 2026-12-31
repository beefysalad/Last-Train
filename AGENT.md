# Last Train project guide

Last Train is a side-view browser survival game built with Phaser 3, strict TypeScript and Vite. Preserve the contrast between warm, inhabited train interiors and the cold, ruined landscape outside.

## Current state

Milestone 6 is a visual prototype. Five survivors follow scripted animation loops. Cargo transfers, repairs and passing zombies are visual effects. Inventory, combat, resource consumption, saves and the management HUD are still future work. Check the source before relying on a milestone description.

- Use `docs/last-train-concept.png` for the intended art direction and HUD.
- Use `docs/milestone-6.png` as the baseline for the assembled scene.
- Keep the train and scenery independently rendered. Reference images belong in `docs/` and should never replace the live scene.

## Run and verify

Use npm and Node.js 22.20 or a compatible version. Run commands from the repository root.

- `npm ci` installs locked dependencies on a fresh checkout.
- `npm run dev` starts Vite. Use the URL it prints.
- `npm run build` checks types and produces the production bundle in `dist/`.
- `npm run preview` serves the last production build locally.

There is no automated test or lint script yet. Run the build after code changes. For changes to rendering or input, also check the affected behavior in a browser and report what you verified.

## Where to work

| File | Responsibility |
| --- | --- |
| `src/main.ts` | Journey scene, loading, pause and simulation clock |
| `src/landscape.ts` | Rail height, parallax, track, foreground silhouettes |
| `src/carriages.ts` | Train assembly, interior props, couplers, inspection camera |
| `src/locomotive.ts` | Engine atlas frames, cab, headlight and its input |
| `src/runningGear.ts` | Wheel rotation and suspension |
| `src/crew.ts` | Sprite frames, foot anchors and crew routines |
| `src/atmosphere.ts` | Rain, lightning, smoke, steam, sparks and lighting |
| `public/assets/` | Runtime images loaded by Phaser |

## Implementation conventions

- Use the shared elapsed time and travel distance for simulation and animation. Space should freeze the world while camera inspection and controls remain usable.
- The game fits a 1672 × 941 scene into the viewport. Use `railY` from the landscape module. Wheels stay on the rail while suspended bodies move. Attach occupants and props to their parent car and transform moving attachment points into world coordinates for external effects.
- Atlas crops and anchors are hand-aligned. If an image changes size or layout, update the corresponding frame coordinates and check both zoom levels. Reuse textures and objects in the update loop.
- Keep future gameplay state separate from sprite poses. A repeated animation should never independently grant supplies or apply repairs. Keep HUD elements fixed to the viewport and prevent HUD clicks from reaching the carriage underneath.
- Keep reduced-motion support for lightning. Preserve the existing npm lockfile workflow and leave generated builds, dependencies and secrets out of Git.

## Browser smoke check

1. Confirm all three vehicles, five crew members and scenery render without missing textures or console errors.
2. Watch the rail contact, couplers and exhaust during travel. Check for seams as the landscape repeats.
3. Click each carriage to zoom. Click it again or press Escape to return. Check furniture and crew alignment.
4. Press Space to pause and resume. Toggle the storm with R and the headlight with H or a click on the engine body.
5. For layout changes, resize the viewport and verify the train and controls remain accessible.

Update this guide when commands, architecture or controls change. Keep other agent entry files short and refer to this guide for shared instructions.
