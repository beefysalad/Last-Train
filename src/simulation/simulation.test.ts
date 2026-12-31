import { expect, test } from 'vitest'
import { Simulation } from './simulation'

function play(sim: Simulation, ms: number, frameMs = 10) {
  for (let t = 0; t < ms; t += frameMs) sim.advance(frameMs)
}

test('the train starts at zero distance, already cruising', () => {
  expect(new Simulation().state).toMatchObject({
    elapsedMs: 0, distanceKm: 0, speedKmh: 40, targetSpeedKmh: 40,
  })
})

test('cruising for one game hour covers 40 km', () => {
  const sim = new Simulation()
  play(sim, 60_000)
  expect(sim.state.elapsedMs).toBe(60_000)
  expect(sim.state.distanceKm).toBeCloseTo(40, 6)
})

test('pausing freezes time and distance until resumed', () => {
  const sim = new Simulation()
  play(sim, 1000)
  const before = { state: { ...sim.state, paused: true }, view: sim.view() }
  sim.togglePause()
  play(sim, 1000)
  expect({ state: sim.state, view: sim.view() }).toEqual(before)
  sim.togglePause()
  play(sim, 1000)
  expect(sim.state.elapsedMs).toBe(2000)
})

test.each([1, 2, 4] as const)('%i× speed multiplies elapsed game time', scale => {
  const sim = new Simulation()
  sim.setTimeScale(scale)
  play(sim, 1000)
  expect(sim.state.elapsedMs).toBe(1000 * scale)
})

test('changing time scale never makes the view jump', () => {
  const sim = new Simulation()
  play(sim, 1030)
  const before = sim.view()
  sim.setTimeScale(4)
  expect(sim.view()).toEqual(before)
})

test('the train brakes gradually to a stop and never reverses', () => {
  const sim = new Simulation()
  sim.setTargetSpeed(0)
  play(sim, 1000)
  expect(sim.state.speedKmh).toBeGreaterThan(0)
  expect(sim.state.speedKmh).toBeLessThan(40)
  play(sim, 20_000)
  const stopped = sim.state.distanceKm
  play(sim, 5000)
  expect(sim.state.speedKmh).toBe(0)
  expect(sim.state.distanceKm).toBe(stopped)
})

test('the train accelerates to a new target and holds it', () => {
  const sim = new Simulation()
  sim.setTargetSpeed(60)
  play(sim, 20_000)
  expect(sim.state.speedKmh).toBe(60)
})

test.each([-1, NaN, Infinity])('rejects a target speed of %d', speed => {
  expect(() => new Simulation().setTargetSpeed(speed)).toThrow(RangeError)
})

test('results do not depend on frame rate', () => {
  const runs = [5, 20, 64].map(frameMs => {
    const sim = new Simulation()
    sim.setTargetSpeed(15)
    play(sim, 16_000, frameMs)
    return sim.state
  })
  expect(runs[1]).toEqual(runs[0])
  expect(runs[2]).toEqual(runs[0])
})

test('the view moves smoothly between simulation ticks', () => {
  const sim = new Simulation()
  play(sim, 500)
  let last = sim.view().distanceKm
  for (let i = 0; i < 20; i++) {
    sim.advance(10)
    const next = sim.view().distanceKm
    expect(next - last).toBeCloseTo(40 * 10 / 60_000, 9)
    last = next
  }
})

test('game state survives a JSON round trip', () => {
  const sim = new Simulation()
  play(sim, 1234)
  expect(JSON.parse(JSON.stringify(sim.state))).toEqual(sim.state)
})
