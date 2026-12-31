import { expect, test } from 'vitest'
import { gameClock } from './clock'
import { Simulation } from './simulation'
import { isLiving } from './state'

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

function hungryIds(sim: Simulation) {
  return sim.state.crew
    .filter(person => person.consecutiveMissedMeals > 0)
    .map(person => person.id)
    .sort()
}

test('midnight alone does not trigger a meal', () => {
  const sim = new Simulation()
  playHours(sim, 6)
  expect(gameClock(sim.state.elapsedMs)).toEqual({ day: 2, hour: 0, minute: 0 })
  expect(sim.state.food).toBe(30)
  expect(sim.state.mealsProcessed).toBe(0)
})

test('the first meal is 12 elapsed hours after departure', () => {
  const sim = new Simulation()
  playHours(sim, 12)
  expect(gameClock(sim.state.elapsedMs)).toMatchObject({ day: 2, hour: 6, minute: 0 })
  expect(sim.state.food).toBe(25)
  expect(sim.state.mealsProcessed).toBe(1)
  expect(sim.state.morale).toBe(76)
})

test('pausing across a meal boundary freezes time and resources', () => {
  const sim = new Simulation()
  playHours(sim, 11)
  sim.togglePause()
  const before = sim.state
  playHours(sim, 2)
  expect(sim.state).toEqual(before)
  sim.togglePause()
  playHours(sim, 1)
  expect(sim.state.food).toBe(25)
  expect(sim.state.mealsProcessed).toBe(1)
})

test('a stopped crew eats five rations in 12 hours without moving', () => {
  const sim = new Simulation()
  stop(sim)
  const stopped = { distanceKm: sim.state.distanceKm, fuelLiters: sim.state.fuelLiters }
  playHours(sim, 12)
  expect(sim.state.food).toBe(25)
  expect(sim.state.distanceKm).toBe(stopped.distanceKm)
  expect(sim.state.fuelLiters).toBe(stopped.fuelLiters)
})

test('six meals empty the starting rations, then hunger, injury and death follow', () => {
  const sim = new Simulation()
  stop(sim)
  playHours(sim, 72)
  expect(sim.state.food).toBe(0)
  expect(sim.state.mealsProcessed).toBe(6)
  expect(sim.state.crew.every(person => person.health === 100)).toBe(true)
  expect(hungryIds(sim)).toEqual([])

  playHours(sim, 12)
  expect(sim.state.elapsedMs).toBeGreaterThanOrEqual(84 * 60_000)
  expect(hungryIds(sim)).toEqual(['ellie', 'jack', 'marcus', 'riley', 'sam'])
  expect(sim.state.crew.every(person => person.health === 100)).toBe(true)
  expect(sim.state.morale).toBe(71)

  playHours(sim, 12)
  expect(sim.state.crew.every(person => person.health === 75)).toBe(true)

  playHours(sim, 36)
  expect(sim.state.crew.every(person => person.health === 0 && !isLiving(person))).toBe(true)
  expect(sim.livingCrew()).toEqual([])
})

test('treatment restores health without clearing hunger or reviving the dead', () => {
  const sim = new Simulation()
  stop(sim)
  playHours(sim, 96)
  expect(sim.state.crew[0].health).toBe(75)
  expect(sim.state.crew[0].consecutiveMissedMeals).toBe(2)

  sim.treat('jack')
  const jack = sim.state.crew.find(person => person.id === 'jack')!
  expect(jack.health).toBe(100)
  expect(jack.consecutiveMissedMeals).toBe(2)
  expect(sim.state.kits).toBe(4)

  expect(() => sim.treat('jack')).toThrow()
  expect(sim.state.kits).toBe(4)
  expect(() => sim.treat('nobody')).toThrow()
  expect(sim.state.kits).toBe(4)

  playHours(sim, 36)
  expect(sim.state.crew.find(person => person.id === 'jack')!.health).toBe(25)
  expect(sim.state.crew.filter(person => person.id !== 'jack')
    .every(person => person.health === 0)).toBe(true)
  expect(() => sim.treat('riley')).toThrow()
  expect(sim.state.kits).toBe(4)
})

test('treatment is rejected when no kits remain', () => {
  const sim = new Simulation()
  stop(sim)
  playHours(sim, 96)
  for (const id of ['jack', 'riley', 'ellie', 'marcus', 'sam'] as const) sim.treat(id)
  expect(sim.state.kits).toBe(0)
  playHours(sim, 12)
  expect(sim.state.crew.find(person => person.id === 'jack')!.health).toBe(75)
  expect(() => sim.treat('jack')).toThrow()
  expect(sim.state.kits).toBe(0)
})

test('a new run clears shortages, crew records and meal deadlines', () => {
  const sim = new Simulation()
  stop(sim)
  playHours(sim, 96)
  sim.treat('jack')
  sim.restart()
  expect(sim.state).toMatchObject({
    elapsedMs: 0,
    distanceKm: 0,
    speedKmh: 10,
    targetSpeedKmh: 10,
    fuelLiters: 100,
    food: 30,
    kits: 5,
    morale: 75,
    mealsProcessed: 0,
  })
  expect(sim.state.crew.every(person =>
    person.health === 100 && person.consecutiveMissedMeals === 0)).toBe(true)
  playHours(sim, 12)
  expect(sim.state.mealsProcessed).toBe(1)
  expect(sim.state.food).toBe(25)
})

test('living crew and shortage readings follow the current stocks', () => {
  const sim = new Simulation()
  expect(sim.livingCrew()).toHaveLength(5)
  expect(sim.shortage()).toMatchObject({
    fuelEmpty: false,
    nextMealServings: 5,
    foodShortfall: 0,
  })
  stop(sim)
  playHours(sim, 72)
  expect(sim.shortage()).toMatchObject({
    nextMealServings: 5,
    foodShortfall: 5,
  })
})
