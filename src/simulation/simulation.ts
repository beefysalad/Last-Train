import { accelerationKmhPerSecond, fuelLitersPerKm, msPerGameMinute } from './config'
import { newGame, type CrewMember, type GameState, type TimeScale } from './state'

// Fixed ticks give the same result at any frame rate.
const tickMs = 50

type MutableCrewMember = { -readonly [K in keyof CrewMember]: CrewMember[K] }
type MutableGameState = {
  -readonly [K in keyof GameState]: K extends 'crew' ? MutableCrewMember[] : GameState[K]
}

export class Simulation {
  private current: MutableGameState = newGame() as MutableGameState
  private pendingMs = 0
  private previous = { elapsedMs: 0, distanceKm: 0 }

  get state(): GameState {
    return {
      ...this.current,
      crew: this.current.crew.map(person => ({ ...person })),
    }
  }

  advance(realMs: number) {
    if (this.current.paused) return
    this.pendingMs += realMs * this.current.timeScale
    while (this.pendingMs >= tickMs) {
      this.pendingMs -= tickMs
      this.tick()
    }
  }

  togglePause() {
    this.current.paused = !this.current.paused
  }

  setTimeScale(scale: TimeScale) {
    this.current.timeScale = scale
  }

  setTargetSpeed(kmh: number) {
    if (!Number.isFinite(kmh) || kmh < 0) throw new RangeError('Invalid target speed: ' + kmh)
    if (this.current.fuelLiters <= 0) return
    this.current.targetSpeedKmh = kmh
  }

  /** Time and distance blended between the last two ticks for smooth rendering. */
  view() {
    const { previous, current } = this
    const blend = this.pendingMs / tickMs
    return {
      elapsedMs: previous.elapsedMs + (current.elapsedMs - previous.elapsedMs) * blend,
      distanceKm: previous.distanceKm + (current.distanceKm - previous.distanceKm) * blend,
    }
  }

  private tick() {
    const state = this.current
    this.previous = { elapsedMs: state.elapsedMs, distanceKm: state.distanceKm }
    const change = accelerationKmhPerSecond * tickMs / 1000
    const before = state.speedKmh
    if (state.fuelLiters <= 0) {
      state.speedKmh = 0
      state.targetSpeedKmh = 0
    } else {
      state.speedKmh = before < state.targetSpeedKmh
        ? Math.min(before + change, state.targetSpeedKmh)
        : Math.max(before - change, state.targetSpeedKmh)
    }
    const proposedKm = (before + state.speedKmh) / 2 * tickMs / (msPerGameMinute * 60)
    const maxKm = state.fuelLiters / fuelLitersPerKm
    const traveledKm = Math.min(proposedKm, maxKm)
    state.distanceKm += traveledKm
    state.fuelLiters -= traveledKm * fuelLitersPerKm
    if (traveledKm < proposedKm || state.fuelLiters <= 1e-12) {
      state.fuelLiters = 0
      state.speedKmh = 0
      state.targetSpeedKmh = 0
    }
    state.elapsedMs += tickMs
  }
}
