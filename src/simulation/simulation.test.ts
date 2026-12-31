import { expect, test } from 'vitest'
import { Simulation } from './simulation'

function play(sim: Simulation, ms: number, frameMs = 10) {
  for (let t = 0; t < ms; t += frameMs) sim.advance(frameMs)
}

test('the train starts at zero distance, already cruising', () => {
  expect(new Simulation().state).toMatchObject({
    elapsedMs: 0, distanceKm: 0, speedKmh: 10, targetSpeedKmh: 10,
  })
})

test('one real minute at 1× covers one game hour, 10 km and 3 L of fuel', () => {
  const sim = new Simulation()
  play(sim, 60_000)
  expect(sim.state.elapsedMs).toBe(60_000)
  expect(sim.state.distanceKm).toBeCloseTo(10, 6)
  expect(sim.state.fuelLiters).toBeCloseTo(97, 6)
  expect(sim.state.food).toBe(30)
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
  expect(sim.state.speedKmh).toBeLessThan(10)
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
    expect(next - last).toBeCloseTo(10 * 10 / 60_000, 9)
    last = next
  }
})

test('game state survives a JSON round trip', () => {
  const sim = new Simulation()
  play(sim, 1234)
  expect(JSON.parse(JSON.stringify(sim.state))).toEqual(sim.state)
})

test.each([
  { scale: 1 as const, frameMs: 8 },
  { scale: 2 as const, frameMs: 16 },
  { scale: 4 as const, frameMs: 32 },
])('the same simulated time at $scale× matches other scales', ({ scale, frameMs }) => {
  const reference = new Simulation()
  play(reference, 12_000, 10)
  const sim = new Simulation()
  sim.setTimeScale(scale)
  play(sim, 12_000 / scale, frameMs)
  const { timeScale: _scale, ...rest } = sim.state
  const { timeScale: _refScale, ...expected } = reference.state
  expect(rest).toEqual(expected)
})

test('a stopped train spends no fuel while the clock continues', () => {
  const sim = new Simulation()
  sim.setTargetSpeed(0)
  play(sim, 5_000)
  expect(sim.state.speedKmh).toBe(0)
  const stopped = { distanceKm: sim.state.distanceKm, fuelLiters: sim.state.fuelLiters }
  play(sim, 60_000)
  expect(sim.state.distanceKm).toBe(stopped.distanceKm)
  expect(sim.state.fuelLiters).toBe(stopped.fuelLiters)
  expect(sim.state.elapsedMs).toBe(65_000)
})

test('continuous travel stops near 333.33 km with no negative fuel', () => {
  const sim = new Simulation()
  play(sim, 34 * 60_000)
  expect(sim.state.distanceKm).toBeCloseTo(100 / 0.3, 6)
  expect(sim.state.fuelLiters).toBe(0)
  expect(sim.state.speedKmh).toBe(0)
  expect(sim.state.targetSpeedKmh).toBe(0)
  const stoppedAt = sim.state.elapsedMs
  play(sim, 60_000)
  expect(sim.state.elapsedMs).toBe(stoppedAt + 60_000)
  expect(sim.state.distanceKm).toBeCloseTo(100 / 0.3, 6)
  expect(sim.state.fuelLiters).toBe(0)
})

test('an empty tank blocks acceleration until fuel returns', () => {
  const sim = new Simulation()
  play(sim, 34 * 60_000)
  expect(sim.state.fuelLiters).toBe(0)
  sim.setTargetSpeed(10)
  play(sim, 5_000)
  expect(sim.state.speedKmh).toBe(0)
  expect(sim.state.distanceKm).toBeCloseTo(100 / 0.3, 6)
})
