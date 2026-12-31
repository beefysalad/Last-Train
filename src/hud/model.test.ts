import { expect, test } from 'vitest'
import { Simulation } from '../simulation/simulation'
import { msPerGameMinute } from '../simulation/config'
import { hudModel, liters, route } from './model'

const hour = 60 * msPerGameMinute

test('stock rounding never hides a positive remainder', () => {
  expect(liters(0)).toBe('0 L')
  expect(liters(0.001)).toBe('<1 L')
  expect(liters(52.23)).toBe('52.2 L')
})

test('day rollover is separate from meal deadlines', () => {
  const sim = new Simulation()
  expect(hudModel(sim)).toMatchObject({ day: 1, time: '18:00', meal: 'Day 2 · 06:00', warning: '' })
  sim.advance(6 * hour)
  expect(hudModel(sim)).toMatchObject({ day: 2, time: '00:00', meal: 'Day 2 · 06:00' })
  sim.advance(6 * hour)
  expect(hudModel(sim)).toMatchObject({ food: 25, meal: 'Day 2 · 18:00' })
})

test('empty tank takes priority and refueling exposes next meal shortfall', () => {
  const sim = new Simulation()
  sim.advance(72 * hour)
  expect(hudModel(sim).warning).toMatch(/fuel/i)
  sim.resupply({ fuelLiters: 50, food: 3 })
  expect(hudModel(sim).warning).toContain('2 short')
  sim.resupply({ food: 10 })
  expect(hudModel(sim).warning).toBe('')
  expect(hudModel(sim).speed).toBe('0')
})

test('no servings for deceased survivors, no stale warnings after restart', () => {
  const sim = new Simulation()
  sim.advance(144 * hour)
  expect(hudModel(sim)).toMatchObject({ living: 0, shortfall: 0 })
  sim.restart()
  expect(hudModel(sim)).toMatchObject({ living: 5, warning: '', remaining: 1000 })
})

test('fuel reach and destination stay within the route', () => {
  expect(route(900, 200)).toMatchObject({ remaining: 100, reach: 1000 })
  expect(route(1001, 33)).toMatchObject({ remaining: 0, reach: 1000 })
  expect(route(999.99, 0).remaining).toBe(1)
})
