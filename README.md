# Last Train

A browser survival game built with Phaser 3, TypeScript and Vite.
Click either carriage to inspect it. Click again or press Escape to return. Press Space to pause or resume. Press 1, 2 or 3 for 1×, 2× or 4× speed. Press H or click the engine body to toggle the headlight. In development only, press U to add 50 L of fuel, 15 rations and 3 medical kits.

## Survival HUD

[Desktop view](docs/hud-desktop.png) · [Phone view](docs/hud-portrait.png)

- **Crew** shows health, hunger and morale. Treat spends one kit on an injured survivor and restores up to 25 HP. Hunger persists until a meal.
- **Supplies** shows fuel range, stock and the next meal. Shortage warnings open this panel.
- **Map** shows remaining distance to Sanctuary, fuel reach and train speed. Brake stops the train while time and hunger continue. Depart accelerates after a stop or refueling.
- **Pause** freezes the simulation. Use the speed buttons to change the clock. Smaller screens have one cycling speed button. Opening a panel leaves time running. Escape closes the panel first, then exits carriage inspection.
- **Build** is locked until 2.6. Resupply is development-only until stations exist. The production preview will eventually run out of fuel.

The HUD uses the locally bundled Jersey 10 font from The Soft Type Project Authors under the [SIL Open Font License](public/assets/fonts/jersey-10-OFL.txt).

## Development

Use Node.js 22.20 or compatible and npm.

- `npm ci` installs the locked dependencies on a fresh checkout.
- `npm run dev` starts the local development server.
- `npm test` runs the automated tests.
- `npm run build` type-checks and builds into `dist/`.
- `npm run preview` serves the production build locally.

See the [roadmap](docs/ROADMAP.md) for planned gameplay.

## Art checkpoints

- [Original concept](docs/last-train-concept.png)
- [Milestone 1 browser capture](docs/milestone-1.png)

- [Milestone 2 browser capture](docs/milestone-2.png)
- [Milestone 3 browser capture](docs/milestone-3.png)

The 1672 × 941 test track has its rail at y=666. The locomotive container
is anchored at rail height. Its chassis, rear coupler, window tint, light
and two bogies are composed in src/locomotive.ts. The wheel assemblies are built separately in src/runningGear.ts.

Seven layers in src/landscape.ts share one travel distance. The railway uses the lower strip of the original test track. The sky and clouds move together.

The sleeper and workshop use shared wheel and coupler frames. The six furniture sprites in src/carriages.ts can be positioned separately. Lamps and wall fixtures are part of the shells.

## Milestone 4

[Full crew browser capture](docs/milestone-4.png)

Each PNG in public/assets/crew has four activity poses above four walking
poses. The shared simulation clock drives Jack at the controls, Riley at
the bench, Ellie reading, Marcus drinking coffee and Sam hauling boxes.
Space freezes both the crew and scenery. Only Sam currently walks. These
are looping visual routines with no inventory or job simulation.

## Milestone 5

[Storm browser capture](docs/milestone-5.png)

Press R to toggle rain, puddle ripples, haze and lightning. Reduced motion
disables lightning. The locomotive exhaust, stove steam and wrench sparks
continue in clear weather. All effects use the same pause clock as the crew.
The painted rain marks on the carriage roofs and windows remain in both modes.

## Milestone 6

[Assembled train in Chrome](docs/milestone-6.png)

The 12 wheel faces turn by distance divided by rolling radius. Each body
samples the track at its own position while the wheelsets remain on the rail.
Cabin lamps and the stove cast warm light. Passing zombie silhouettes are
scenery only.

## Milestone 2.2

A new run starts with five survivors, 100 L of fuel, 30 rations, 5 medical
kits and morale 75. The train cruises at 10 km/h and spends 0.3 L per km.
The scenery still scrolls at the old visual pace. An empty tank stops the
train; time and meals continue. Living survivors eat one ration every 12
game hours, starting on Day 2 at 06:00. Missed meals cause hunger, then
health loss, then death. There is still no HUD, job assignment, station
stop, combat or save system.
