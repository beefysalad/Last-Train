import { expect, test } from 'vitest'
import {
  startingFood,
  startingFuelLiters,
  startingKits,
  startingMorale,
  startingHealth,
} from './config'
import { isLiving, newGame } from './state'
import { Simulation } from './simulation'

const crewIds = ['jack', 'riley', 'ellie', 'marcus', 'sam'] as const

test('a new run starts with the planned supplies, morale and five crew', () => {
  const state = newGame()
  expect(state.fuelLiters).toBe(startingFuelLiters)
  expect(state.food).toBe(startingFood)
  expect(state.kits).toBe(startingKits)
  expect(state.morale).toBe(startingMorale)
  expect(state.crew.map(person => person.id)).toEqual([...crewIds])
  for (const person of state.crew) {
    expect(person.health).toBe(startingHealth)
    expect(person.consecutiveMissedMeals).toBe(0)
    expect(isLiving(person)).toBe(true)
  }
})

test('starting stocks match the milestone 2.2 first-pass values', () => {
  expect(startingFuelLiters).toBe(100)
  expect(startingFood).toBe(30)
  expect(startingKits).toBe(5)
  expect(startingMorale).toBe(75)
  expect(startingHealth).toBe(100)
})

test('living status is derived from health', () => {
  expect(isLiving({ health: 1 })).toBe(true)
  expect(isLiving({ health: 0 })).toBe(false)
})

test('resource state survives a JSON round trip', () => {
  const state = newGame()
  expect(JSON.parse(JSON.stringify(state))).toEqual(state)
})

test('mutating a crew record from the public getter does not change the run', () => {
  const sim = new Simulation()
  const jack = sim.state.crew[0] as { health: number, consecutiveMissedMeals: number }
  jack.health = 1
  jack.consecutiveMissedMeals = 9
  expect(sim.state.crew[0]).toEqual({
    id: 'jack',
    health: 100,
    consecutiveMissedMeals: 0,
  })
})
