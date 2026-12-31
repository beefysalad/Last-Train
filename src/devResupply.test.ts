import { expect, test } from 'vitest'
import { devResupply, devResupplyKey } from './devResupply'
import { Simulation } from './simulation/simulation'

test('the development resupply uses an unused key and valid amounts', () => {
  expect(['SPACE', 'R', 'H', 'ESC', 'ONE', 'TWO', 'THREE']).not.toContain(devResupplyKey)
  const sim = new Simulation()
  sim.resupply(devResupply)
  expect(sim.state.fuelLiters).toBe(150)
  expect(sim.state.food).toBe(45)
  expect(sim.state.kits).toBe(8)
})
