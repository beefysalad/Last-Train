# Last Train roadmap

Product decisions and milestone status, shared by everyone working on the game. Working conventions live in [AGENT.md](../AGENT.md).

## The game

Reach Sanctuary, a rumored safe settlement 1,000 km away, with a small crew aboard a moving train.

- **Campaign:** procedurally generated stations and encounters, randomized resources and recruitment, and difficulty that rises with distance.
- **Endless mode:** unlocked by reaching Sanctuary.
- **Death:** survivors die permanently.
- **Defeat:** a run ends when everyone is dead or the train is irrecoverably stranded.

Train expansion is a main form of progression:

- **Early:** upgrade existing rooms, equipment and defenses.
- **Mid:** buy or salvage additional carriages.
- **Late:** run a fully developed mobile settlement.

The camera will scroll horizontally so train length is not limited by screen width.

## Phase 1: visual prototype (done)

The animated scene, captured in `milestone-1.png` to `milestone-6.png`.

## Phase 2: survival management

| Milestone | Feature | Status |
| --- | --- | --- |
| 2.1 | Simulation engine, game state, clock, speed, distance | Done |
| [2.2](MILESTONE-2.2.md) | Fuel, food, health, morale, resource consumption | Done |
| [2.3](MILESTONE-2.3.md) | Independent HUD matching the concept artwork | Done |
| [2.4](MILESTONE-2.4.md) | Crew selection, assignments, movement | Next |
| 2.5 | Stations and scavenging | Planned |
| 2.6 | Train upgrades and expansion, scrolling camera | Planned |
| 2.7 | Zombie encounters and combat | Planned |
| 2.8 | Campaign progression, saving, game over | Planned |

## Technical decisions

- **Simulation:** pure TypeScript in `src/simulation/`, independent of Phaser.
- **Tests:** Vitest.
- **Time controls:** pause, 1×, 2× and 4×.
- **HUD:** a separate Phaser scene with a responsive HTML overlay above the world. See [desktop](hud-desktop.png) and [phone](hud-portrait.png).
- **Saves:** local and versioned. Game state stays plain JSON data so it can be saved directly.
- **Content:** carriages, survivors, resources and encounters are defined as data.

## Balance values

The campaign target is 145–180 minutes at 1×, roughly seven game days including stops. These values are a first tuning pass and may change after playtesting.

| Value | In the game now |
| --- | --- |
| Clock at 1× | 1 real second = 1 game minute |
| Journey start | Day 1, 18:00, to match the dusk artwork |
| Cruise speed | 10 km/h, with 20 km/h reserved for upgrades |
| Acceleration and braking | 4 km/h per simulated second |
| Starting supplies | 100 L fuel, 30 rations, 5 kits, morale 75 |
| Fuel use | 0.3 L per km, no idle burn |
| Measured first tank | About 333.33 km, then the train stops and time continues |
| Meals | One ration per living survivor every 12 game hours |
| First meal | Day 2, 06:00 |
| Starvation | First miss causes hunger; each later consecutive miss costs 25 health |
| Treatment | One kit restores up to 25 health and does not clear hunger |

At 10 km/h, 1,000 km of nonstop travel takes 100 game hours, or 100 real minutes at 1×. Station design still needs to offer fuel before the first tank runs out. Until 2.5, development resupply and test fixtures stand in for scavenging.

## Open questions

- What counts as irrecoverably stranded? (2.8)
