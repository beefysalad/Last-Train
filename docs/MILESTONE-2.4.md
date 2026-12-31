# Milestone 2.4 — Crew assignments and movement

**Proposed scope for review** — Choose a survivor, send them to a different carriage and see the job take effect on arrival. Keep the existing 2.3 commands and survival balance intact until a specific job effect is agreed.

## First playable slice

1. Start with Sam, the existing walking and carrying sprites, and two destinations. Use a stable room ID for the sleeper and workshop. Define the walking path in train coordinates with stops at the shared doors. Keep pixel positions out of saved state.
2. Add a simulation command for assigning a living survivor. Store current room, destination, assignment and elapsed travel time as plain data. Derive task status from the simulation. Reject unknown or unavailable destinations without changing state.
3. In Crew, select Sam and choose a destination. Show current task and progress in that same panel. Allow reassignment once the transition is complete. Use the existing controls to pause, accelerate and inspect the trip.
4. Render movement with the existing four walking poses. Keep the sprite and shadow attached to the correct carriage and transfer them together at the coupling. Test both directions with suspension and inspection zoom.
5. On arrival, switch from travel to the assigned activity. Carrying a box is visual. It must never generate inventory simply because the animation loops.

## Extend after the first trip works

- Define role and job metadata in one place shared by simulation and HUD. Decide whether the driver can leave a moving locomotive before enabling reassignment for Jack.
- Choose one measurable job effect and record its balance values before implementing it. A proposed first job is a medic tending to an injured passenger with the existing treatment command. Decide how players authorize automatic kit use.
- Drive tool effects from the active task. Riley's sparks should stop immediately when she leaves the bench. Dead survivors must lose pending work and never trigger a completion reward.
- Leave map encounters, scavenging and carriage construction for later milestones.

## Checks

- Write tests first for assignments, pause, time scale, arrival, invalid orders, death in transit, restart and plain JSON state.
- Verify no duplicate jobs or inventory changes at different frame rates. Test that independent passengers cannot claim the same exclusive job.
- Check the Crew panel on desktop and phone, including zoom underneath it, Escape, touch input and long task names.
- Run `npm test` and `npm run build`. Update the project guide and roadmap with what was actually shipped.
