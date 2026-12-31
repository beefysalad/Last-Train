import { cruiseSpeedKmh } from './config'

export type TimeScale = 1 | 2 | 4

/** Everything a save needs. Keep it plain JSON data. */
export interface GameState {
  /** Simulated milliseconds since the journey began. */
  elapsedMs: number
  paused: boolean
  timeScale: TimeScale
  speedKmh: number
  targetSpeedKmh: number
  distanceKm: number
}

export function newGame(): GameState {
  return {
    elapsedMs: 0,
    paused: false,
    timeScale: 1,
    speedKmh: cruiseSpeedKmh,
    targetSpeedKmh: cruiseSpeedKmh,
    distanceKm: 0,
  }
}
