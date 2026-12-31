# Last Train: Claude Code guide

@AGENT.md

AGENT.md is the source of truth shared with Codex. It holds the commands, file map, conventions and smoke check. This file adds only what Claude Code needs on top. If the two disagree, follow AGENT.md and point out the conflict.

## Phase status

- **Phase 1, visual prototype: done.** Everything on screen is presentation. No resource, job, need, threat or destination exists as data.
- **Phase 2, survival management: in progress.** `docs/ROADMAP.md` has the milestones, decisions and open questions. The concept image shows the intended HUD: day and clock, fuel, food, medkits, crew count, pause and fast-forward, Crew/Build/Map/Supplies, and next stop. Its numbers and names are illustrative, not a spec.

Don't describe a planned system as working, and don't invent game rules (drain rates, death, combat, win conditions) to fill a gap. Ask, or propose values and label them as proposals.

## Extending the architecture

Visual modules follow one pattern: `createX(scene, ...)` builds the objects once and returns an update function, which `Journey.update` calls with shared elapsed time or distance. Follow it for new visuals. Update functions derive poses from their input and don't accumulate their own time.

Phase 2 keeps these boundaries:

- **Simulation:** `src/simulation/` owns every rule and all game state. Add new systems to its tick, with their data in `GameState`.
- **World view:** the existing modules read simulation state and choose poses and effects. State never flows back from a sprite.
- **HUD:** a separate Phaser scene running above `Journey`. The `Journey` camera pans and zooms, so HUD objects placed there would move with it. The HUD displays state and sends commands; it holds no rules.

Things that will catch you out:

- Phaser stops pointer input from reaching lower scenes only when an interactive object in the upper scene is hit. Give HUD panels an interactive background, not just their buttons.
- Keyboard events reach every scene. Space, R, H, Escape and 1 to 3 are taken. Decide what Escape does when a panel is open and the camera is zoomed.
- Riley's sparks in `atmosphere.ts` are timed to her 1860 ms loop in `crew.ts`. Change them together.
- `main.ts` exports `game` so browser checks can reach the live scene. Game code shouldn't import it.

## Art direction

Compare against both reference images before and after visual work. The concept sets the mood and HUD style; milestone 6 is the quality floor.

- Keep detailed pixel art with dark outlines, amber light inside and desaturated blue outside. Train yellow and rust red are the strongest accents, so don't compete with them.
- HUD panels are near-black with thin, worn, light borders, cream pixel lettering and small colored icons. Avoid default web styling, gradients, emoji and smooth vector icons.
- Keep the train and crew readable. The HUD belongs in the top and bottom margins, clear of the carriages.
- Don't ship placeholder art silently. If an asset is missing, say so and agree on the source.

## Working and verifying

- Read the modules you will touch in full; they are short, and their coordinates depend on each other.
- Keep changes within the request. Ask before adding a dependency.
- Passing tests and a passing build say nothing about how the game looks.
- For rendering or input changes, run the relevant parts of AGENT.md's smoke check in a real browser. Take screenshots at normal and inspection zoom, look at them, and check the console. For HUD work, also test clicks over the train, pause, and a small viewport.
- Vite allows one dev server per project. If one is already running, use its URL. Don't kill it or pass `--bypass-lock`; Codex or the user may be using it.
- Report what you checked and what you didn't. If no browser was available, say so.

## Working alongside Codex

- Check `git status` and recent commits before editing. Treat uncommitted changes you didn't make as someone else's work: don't revert, reformat or commit them.
- Avoid editing the same files as Codex at the same time. `main.ts` is the likeliest collision, so keep edits there small and put new systems in their own modules.
- Put anything both agents need in AGENT.md, not here. Leave AGENTS.md as a short pointer.
- When handing off, state what changed, what was verified and what is unfinished.
