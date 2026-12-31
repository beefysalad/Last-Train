import { expect, test } from 'vitest'
import { Simulation } from './simulation'

function play(sim: Simulation, ms: number, frameMs = 10) {
  for (let t = 0; t < ms; t += frameMs) sim.advance(frameMs)
}

function playHours(sim: Simulation, hours: number) {
  play(sim, hours * 60_000)
}

function stop(sim: Simulation) {
  sim.setTargetSpeed(0)
  play(sim, 5_000)
  expect(sim.state.speedKmh).toBe(0)
}

test('resupply adds finite positive fuel, food and kits', () => {
  const sim = new Simulation()
  sim.resupply({ fuelLiters: 12.5, food: 4, kits: 2 })
  expect(sim.state.fuelLiters).toBe(112.5)
  expect(sim.state.food).toBe(34)
  expect(sim.state.kits).toBe(7)
})

test.each([
  { fuelLiters: 0 },
  { fuelLiters: -1 },
  { fuelLiters: NaN },
  { fuelLiters: Infinity },
  { food: 1.5 },
  { kits: 0.5 },
  { food: -2 },
  {},
])('rejects an invalid resupply atomically: %j', request => {
  const sim = new Simulation()
  const before = sim.state
  expect(() => sim.resupply(request)).toThrow()
  expect(sim.state).toEqual(before)
})

test('an invalid field leaves every stock unchanged', () => {
  const sim = new Simulation()
  expect(() => sim.resupply({ fuelLiters: 10, food: 1.2, kits: 1 })).toThrow()
  expect(sim.state.fuelLiters).toBe(100)
  expect(sim.state.food).toBe(30)
  expect(sim.state.kits).toBe(5)
})

test('refueling after an empty tank needs a new speed command', () => {
  const sim = new Simulation()
  play(sim, 34 * 60_000)
  expect(sim.state.fuelLiters).toBe(0)
  expect(sim.state.speedKmh).toBe(0)
  const strandedKm = sim.state.distanceKm

  sim.resupply({ fuelLiters: 10 })
  play(sim, 2_000)
  expect(sim.state.speedKmh).toBe(0)
  expect(sim.state.distanceKm).toBe(strandedKm)

  sim.setTargetSpeed(10)
  play(sim, 1_000)
  expect(sim.state.speedKmh).toBeGreaterThan(0)
  expect(sim.state.speedKmh).toBeLessThan(10)
  expect(sim.state.distanceKm).toBeGreaterThan(strandedKm)
  const after = sim.state.distanceKm
  play(sim, 1_000)
  expect(sim.state.distanceKm - after).toBeLessThan(1)
})

test('a partial meal feeds the hungriest survivors first, then stable IDs', () => {
  const sim = new Simulation()
  stop(sim)
  playHours(sim, 72)
  sim.resupply({ food: 3 })
  playHours(sim, 12)

  const byId = Object.fromEntries(sim.state.crew.map(person => [person.id, person]))
  expect(byId.ellie.consecutiveMissedMeals).toBe(0)
  expect(byId.jack.consecutiveMissedMeals).toBe(0)
  expect(byId.marcus.consecutiveMissedMeals).toBe(0)
  expect(byId.riley.consecutiveMissedMeals).toBe(1)
  expect(byId.sam.consecutiveMissedMeals).toBe(1)
  expect(sim.state.food).toBe(0)
  expect(sim.state.morale).toBe(77)
  expect(sim.state.morale).toBeGreaterThanOrEqual(0)
  expect(sim.state.morale).toBeLessThanOrEqual(100)

  playHours(sim, 12)
  expect(byId.riley.health).toBe(100)
  expect(sim.state.crew.find(person => person.id === 'riley')!.health).toBe(75)
  expect(sim.state.crew.find(person => person.id === 'sam')!.health).toBe(75)
  expect(sim.state.crew.find(person => person.id === 'ellie')!.health).toBe(100)
  expect(sim.state.crew.find(person => person.id === 'ellie')!.consecutiveMissedMeals).toBe(1)

  sim.treat('riley')
  expect(sim.state.crew.find(person => person.id === 'riley')!.health).toBe(100)
  expect(sim.state.crew.find(person => person.id === 'riley')!.consecutiveMissedMeals).toBe(2)
})

test('a seven-day fixture processes 14 meals and 70 servings', () => {
  const sim = new Simulation()
  stop(sim)
  playHours(sim, 72)
  expect(sim.state.food).toBe(0)
  sim.resupply({ food: 40 })
  playHours(sim, 96)
  expect(sim.state.elapsedMs).toBeGreaterThanOrEqual(168 * 60_000)
  expect(sim.state.mealsProcessed).toBe(14)
  expect(sim.state.food).toBe(0)
  expect(sim.livingCrew()).toHaveLength(5)
  expect(sim.state.crew.every(person => person.health === 100)).toBe(true)
})
