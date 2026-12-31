# Milestone 2.3 — Survival HUD

**Status** — Implemented on milestone-2.3. See [desktop](hud-desktop.png) and [portrait](hud-portrait.png). The Crew panel also supports treatment and Map supports braking and departure. The clock and time controls depend on 2.1. Resource displays and crew status depend on [Milestone 2.2](MILESTONE-2.2.md). Layout and input work can start while those rules are being implemented.

**Player goal** — See how far the train can travel, whether everyone can eat at the next meal and how to pause. Keep the carriage interiors visible during ordinary play.

## Screen layout

Use the [original concept](last-train-concept.png) for visual direction and the [current train](milestone-6.png) for placement. The sketch shows example values from the proposed starting balance. Read the actual values from the simulation.

```text
 [Day 1  18:00]       [100 L] [30 food] [5 kits] [5 crew] [75 morale]       [Ⅱ] [1×] [2×] [4×]

                              One contextual warning, when needed


                   Sleeper                  Workshop                  Engine
 ════════════════════════════════════════════════════════════════════════════════════════════

 [10 km/h]                 [Crew]   [Build]   [Map]   [Supplies]          [Sanctuary 1,000 km]
```

- Use compact charcoal panels, stepped metal borders, warm cream pixel lettering and distinct fuel, ration, medical, crew and morale icons. Give numbers stable widths. Pair every warning color with a symbol and text.
- Keep the upper controls in the sky and the lower controls below the tracks. At the 1672 × 941 reference size, start with 16 px edge insets, a 64 px top row and a 96 px bottom dock. Keep the center clear except for intentional detail views.
- Show actual train speed in km/h separately from simulation speed. A stopped train at 4× still advances time and consumes food. A paused train keeps its selected time scale.
- Show remaining distance to Sanctuary until there is a real next stop in 2.5. Never invent a station or encounter for the readout.

## What works in 2.3

| Input | Result |
| --- | --- |
| Pause or play, Space | Toggle simulation pause. Show a persistent Paused label and a clear resume action. |
| 1×, 2×, 4× or keys 1, 2, 3 | Select time scale. Highlight the selection. Changing scale while paused keeps the game paused. |
| Crew or crew and morale counters | Show living count, group morale and individual health, hunger and vital status. Assignments come in 2.4. |
| Supplies or fuel, ration and kit counters | Show exact stocks, estimated range, next meal time, required servings and shortfall. Treatment controls can follow once there is a player-facing treatment flow. |
| Map or destination | Show a simple route strip with distance traveled, remaining distance and estimated fuel reach. Add station choices in 2.5. |
| Build | Reserve the position in the layout. Display a visibly locked tile labeled “Build · Later” until 2.6. Expose no working-looking upgrade action. |
| Same tab, close button or Escape | Close the current panel. A subsequent Escape returns from carriage inspection. |

Open one panel at a time. Opening or closing a panel preserves the player's pause and speed choices. Keep the clock and pause control accessible. The HUD must work by tap without hover. Keep R for weather, H for headlights and clicks on unobstructed train parts for inspection.

## Values and warnings

- Format Day and HH:MM using the existing game clock. Use whole rations and kits. Show fuel below 1 L to sufficient precision or as “<1 L” so nonzero fuel never looks empty.
- Use simulation selectors for range, living crew and meal requirements. Show both the quantity and consequence of a shortage. For example, “3 rations for 5 survivors · 2 short”.
- Prioritize empty fuel, then a next-meal shortfall, then other low supplies. Show one compact warning at a time. Keep details in the associated panel and clear warnings when the condition resolves.
- Zero fuel means stopped. Defeat is a later campaign rule. With no living crew, show zero required meals and avoid division by zero. Clamp the destination display at zero.
- Keep warning thresholds in simulation configuration. Display a dash for unavailable data during initialization. Do not ship hardcoded resource values or a second clock.

## Implementation sequence

1. **Viewport and baseline.** Fix the document scrollbars in `index.html`. Check canvas sizing and pointer alignment before adding overlays. Capture the existing scene at desktop and phone sizes.
2. **HUD data.** Add a typed, read-only HUD view model and formatting helpers in `src/hud/`. Write Vitest cases for time rollover, rounding, low supplies, crew deaths and route limits. Keep changes to game state behind simulation commands.
3. **Scene lifecycle.** Register a separate Phaser HUD scene above Journey. Launch it with the current simulation or a narrow adapter after Journey creates a run. Journey alone advances time. Refresh the HUD while paused and after commands. Stop or rebind on restart and remove listeners on shutdown.
4. **Controls and input.** Implement the top bar and shared command handlers first. Route each key through one owner. Consume pointer events on HUD targets and panels so taps cannot toggle the engine or zoom a carriage underneath. Let the world receive clicks through empty space.
5. **Bottom dock.** Add route progress, detail panels, close controls and shortage warnings. Reuse text and icon objects and refresh only changed values. Keep UI assets separate from the world sprites.
6. **Small screens.** Base compact mode on displayed CSS dimensions. Collapse secondary counters into Supplies and Crew, combine speed choices into one cycling button and move route details into Map. Target 44 CSS px touch controls. If the fitted canvas is too short in portrait, reserve screen space outside the world viewport for controls rather than shrinking labels further.
7. **Handoff.** Update the README controls and milestone status in `docs/ROADMAP.md`. Save desktop and compact screenshots alongside the visual checkpoints.

## Acceptance checks

- [x] `npm test` and `npm run build` pass. The HUD imports no development-only replenishment commands.
- [x] Clock, supplies, health and route progress match simulation state through a meal, fuel depletion, refueling and a restart. Each click or keypress triggers one command after repeated restarts.
- [x] Pause freezes consumption and movement. Time-scale buttons and keyboard stay synchronized. Detail views and controls still work while paused.
- [x] Zoom both carriages. HUD size and placement remain fixed. Clicking the HUD never affects the underlying train. Escape closes the topmost view only.
- [x] Check 1672 × 941, 1280 × 720, 844 × 390 and 390 × 844 in a browser. Verify readable text, touch targets, no scrollbars or clipping, and correct pointer coordinates after resize.
- [x] Compare the final screen with the concept. All counters show live values and every enabled control works. No station generation, assignments, building, combat or save system is required for this milestone.
