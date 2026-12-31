# Milestone 2.2 — Survival resources and campaign pacing

**Status** — Implementation plan. Depends on the local Milestone 2.1 simulation and Vitest setup. This document does not change the game.

**Goal** — A new run starts with five survivors and limited supplies. Driving spends fuel. Time passing costs food even at a stop. Shortages have measurable consequences, and a stranded train can recover. The next HUD milestone can read those results directly from the simulation.

## Pacing to playtest

Keep the 1,000 km route to Sanctuary. Aim for **145–180 minutes at 1×**, roughly seven elapsed game days, including stops. This is a first tuning pass. The existing 40 km/h setting is the baseline to replace.

| Setting | Proposed first pass |
| --- | --- |
| Clock | Start Day 1 at 18:00. One real second at 1× advances one game minute. |
| Cruise | 10 km/h initially. Reserve 20 km/h for later upgrades. |
| Fuel | 100 L initially, 0.3 L per km, no idle burn |
| Food | 30 whole rations initially, one per living survivor every 12 game hours |
| Medical supplies | Five kits initially, one per successful treatment |
| Health | 100 per survivor, bounded to 0–100 |
| Morale | Shared score starting at 75, bounded to 0–100 |

At 10 km/h, uninterrupted travel takes 100 game hours or 100 real minutes at 1×. Seven days allow 68 more game hours for stops. Paused menus consume no game time. An upgraded engine shortens travel, so retest the target when stations and upgrades exist.

With five survivors, the first tank lasts about 333.33 km or 33 hours 20 minutes. Six meals cover 72 hours. For a seven-day run at constant crew size, the train needs 300 L and 70 rations in total, including starting supplies. **Station design must offer fuel before the first tank runs out.** Until 2.5, use test fixtures to model resupply.

## Implementation order

### 1. Establish the baseline and data model

- [ ] Keep the 2.1 implementation separate from this work. Run `npm test` and `npm run build` before changing rules. Preserve existing coverage. Check tests that assume 40 km/h.
- [ ] Write failing Vitest cases alongside each rule in `src/simulation/` before implementing it. Keep tuning constants in `config.ts` and keep Phaser and browser APIs outside this directory.
- [ ] Extend `GameState` and `newGame()` in `state.ts` with fuel, food, kits, morale and a fresh crew array. Use stable IDs for Jack, Riley, Ellie, Marcus and Sam. Track health and consecutive missed meals per person. Derive living status from health.
- [ ] Keep state JSON-serializable. Never mutate nested crew records through the public state getter. Expose read-only types for nested state. Commands and fixed ticks own mutations.

### 2. Make travel fuel-limited

- [ ] In `Simulation.tick()`, compute proposed travel from the existing average of the before and after speeds. Cap travel by available fuel divided by consumption per km. Deduct fuel only for actual distance traveled.
- [ ] On depletion, finish the fractional distance, clamp fuel to zero and clear current and target speed. Avoid floating-point residue. Block acceleration while empty. Refueling allows a new speed command without automatically departing.
- [ ] Keep the 50 ms ticks, interpolation and time scales. Advance the clock while the train is stopped. Pause freezes both clock and consumption.
- [ ] In `src/main.ts`, preserve the current visual pace of 240 pixels per second at initial cruise. With the proposed clock and speed, set the display conversion to 1,440 pixels per km. Never recompute it from live speed. Pass the same interpolated distance to scenery and wheels.

### 3. Resolve meals, health and morale

The following penalties are proposed test defaults. Tune after measuring the first runs.

- [ ] Schedule the first meal 12 elapsed hours after departure, Day 2 at 06:00. Process each crossed 12-hour boundary once using elapsed simulation time. Midnight alone does not trigger a meal.
- [ ] Feed living survivors in order of most consecutive misses, breaking ties by stable ID. Spend one ration per served survivor and reset their miss counter. Skip anyone at zero health.
- [ ] First missed meal adds hunger. Each consecutive miss from the second onward costs 25 health, so an untreated survivor at full health dies on the fifth. Clamp at zero. A dead survivor cannot eat or receive treatment. Death remains permanent within a run.
- [ ] Deduct 2 shared morale points per missed serving. Restore 1 point for a fully fed meal with at least one living survivor. Apply this once per meal. Reserve productivity effects for jobs in 2.4.
- [ ] Add a treatment command. Spend one kit to restore up to 25 health to one living injured survivor. Reject unknown IDs, full health, death and empty supplies without consuming a kit. Treatment does not reset hunger.
- [ ] Expose shortage and living-crew information for later UI. Leave defeat rules and end screens to 2.8. Empty fuel alone is recoverable.

### 4. Support testing and the next HUD

- [ ] Add a validated resupply command for finite, positive amounts. Food and kits must be whole units. Reject invalid requests atomically.
- [ ] Add a development-only shortcut in the scene guarded by `import.meta.env.DEV`. Route it through the command. Document the key and amounts in the README and verify the production preview has no cheat binding.
- [ ] Let the future HUD read actual stock, morale, survivor health and hunger, speed and estimated fuel range. Keep resource rules independent of animation loops, camera zoom and rendering frequency.
- [ ] Check a stop and restart in Chrome. Confirm wheel and scenery motion stop together and resume without a jump. Track stopped exhaust separately for 2.5.

## Acceptance checks

| Scenario | Expected result |
| --- | --- |
| One real minute at 1× at initial cruise | One game hour, 10 km traveled, 97 L remaining, no meal |
| Same elapsed simulation time at 1×, 2× and 4× with different frame sizes | Equivalent state except chosen scale, within numeric tolerance |
| Paused across a meal boundary | No elapsed time or resource changes until resumed |
| Stopped for 12 game hours with the initial crew | Five rations used, no additional distance or fuel spent |
| Continuous travel to empty tank | Stops at approximately 333.33 km, no negative fuel, time continues |
| Refuel, then set target speed | Smooth acceleration from rest without a distance jump |
| Six meals with five living crew and no resupply | Zero rations at 72 hours, first hunger at 84 hours, first health loss at 96 hours, starvation deaths at 132 hours without treatment |
| Partial meal, repeated starvation, treatment and death | Deterministic allocation, bounded scores, no free healing or resurrection |
| New run after shortages | Clean crew records, full starting stocks, normal speed, no duplicated deadlines |
| Seven-day fixture with scheduled resupply | 14 meals processed exactly once, 70 servings for five living crew |

## Handoff

Run `npm test`, `npm run build` and the browser checks in `AGENT.md`. Record measured range, meal timings and any changed tuning in `docs/ROADMAP.md`. Update the README and agent guide to reflect implemented behavior. Keep the existing visual reference in `docs/milestone-6.png`.

**Following milestones** — Fix viewport scrollbars before the separate HUD scene in 2.3. Check small screens and keep HUD input independent of carriage zoom. Add crew jobs in 2.4, scavenging in 2.5, expansion in 2.6, combat in 2.7 and saves, campaign completion and defeat in 2.8. The exact definition of an irrecoverably stranded train remains open.
