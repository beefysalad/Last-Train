import {
  cruiseSpeedKmh,
  startingFood,
  startingFuelLiters,
  startingHealth,
  startingKits,
  startingMorale,
} from './config'

export type TimeScale = 1 | 2 | 4

export const crewIds = ['jack', 'riley', 'ellie', 'marcus', 'sam'] as const
export type CrewId = typeof crewIds[number]

export interface CrewMember {
  readonly id: CrewId
  readonly health: number
  readonly consecutiveMissedMeals: number
}

/** Everything a save needs. Keep it plain JSON data. */
export interface GameState {
  /** Simulated milliseconds since the journey began. */
  readonly elapsedMs: number
  readonly paused: boolean
  readonly timeScale: TimeScale
  readonly speedKmh: number
  readonly targetSpeedKmh: number
  readonly distanceKm: number
  readonly fuelLiters: number
  readonly food: number
  readonly kits: number
  readonly morale: number
  readonly mealsProcessed: number
  readonly crew: readonly CrewMember[]
}

export function isLiving(person: { health: number }) {
  return person.health > 0
}

export function newGame(): GameState {
  return {
    elapsedMs: 0,
    paused: false,
    timeScale: 1,
    speedKmh: cruiseSpeedKmh,
    targetSpeedKmh: cruiseSpeedKmh,
    distanceKm: 0,
    fuelLiters: startingFuelLiters,
    food: startingFood,
    kits: startingKits,
    morale: startingMorale,
    mealsProcessed: 0,
    crew: crewIds.map(id => ({
      id,
      health: startingHealth,
      consecutiveMissedMeals: 0,
    })),
  }
}
