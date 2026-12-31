import {
  accelerationKmhPerSecond,
  fuelLitersPerKm,
  maxHealth,
  maxMorale,
  mealIntervalHours,
  minHealth,
  minMorale,
  moraleGainForFullMeal,
  moraleLossPerMissedServing,
  msPerGameMinute,
  starvationHealthLoss,
  treatmentHealth,
} from './config'
import { isLiving, newGame, type CrewId, type CrewMember, type GameState, type TimeScale } from './state'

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

  resupply(request: { fuelLiters?: number, food?: number, kits?: number }) {
    const fuelLiters = request.fuelLiters
    const food = request.food
    const kits = request.kits
    const amounts = [fuelLiters, food, kits].filter(amount => amount !== undefined)
    if (amounts.length === 0) throw new RangeError('Resupply needs a positive amount')
    if (fuelLiters !== undefined && (!Number.isFinite(fuelLiters) || fuelLiters <= 0)) {
      throw new RangeError('Invalid fuel resupply: ' + fuelLiters)
    }
    if (food !== undefined && (!Number.isInteger(food) || food <= 0)) {
      throw new RangeError('Invalid food resupply: ' + food)
    }
    if (kits !== undefined && (!Number.isInteger(kits) || kits <= 0)) {
      throw new RangeError('Invalid kit resupply: ' + kits)
    }
    if (fuelLiters !== undefined) this.current.fuelLiters += fuelLiters
    if (food !== undefined) this.current.food += food
    if (kits !== undefined) this.current.kits += kits
  }

  treat(id: string) {
    const person = this.current.crew.find(member => member.id === id)
    if (!person) throw new RangeError('Unknown crew member: ' + id)
    if (!isLiving(person)) throw new RangeError('Cannot treat a dead crew member: ' + id)
    if (person.health >= maxHealth) throw new RangeError('Crew member is already at full health: ' + id)
    if (this.current.kits < 1) throw new RangeError('No medical kits remaining')
    this.current.kits -= 1
    person.health = Math.min(maxHealth, person.health + treatmentHealth)
  }

  restart() {
    this.current = newGame() as MutableGameState
    this.pendingMs = 0
    this.previous = { elapsedMs: 0, distanceKm: 0 }
  }

  livingCrew() {
    return this.state.crew.filter(isLiving)
  }

  shortage() {
    const living = this.livingCrew().length
    return {
      fuelEmpty: this.current.fuelLiters <= 0,
      nextMealServings: living,
      foodShortfall: Math.max(0, living - this.current.food),
      hungry: this.current.crew.filter(person => isLiving(person) && person.consecutiveMissedMeals > 0)
        .map(person => person.id as CrewId),
    }
  }

  fuelRangeKm() {
    return this.current.fuelLiters / fuelLitersPerKm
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
    this.resolveMeals()
  }

  private resolveMeals() {
    const state = this.current
    const intervalMs = mealIntervalHours * 60 * msPerGameMinute
    while (state.mealsProcessed < Math.floor(state.elapsedMs / intervalMs)) {
      this.serveMeal()
      state.mealsProcessed += 1
    }
  }

  private serveMeal() {
    const state = this.current
    const diners = state.crew
      .filter(isLiving)
      .sort((a, b) => b.consecutiveMissedMeals - a.consecutiveMissedMeals || a.id.localeCompare(b.id))
    let missed = 0
    for (const person of diners) {
      if (state.food >= 1) {
        state.food -= 1
        person.consecutiveMissedMeals = 0
      } else {
        missed += 1
        person.consecutiveMissedMeals += 1
        if (person.consecutiveMissedMeals >= 2) {
          person.health = Math.max(minHealth, person.health - starvationHealthLoss)
        }
      }
    }
    if (missed > 0) {
      state.morale = Math.max(minMorale, state.morale - missed * moraleLossPerMissedServing)
    } else if (diners.length > 0) {
      state.morale = Math.min(maxMorale, state.morale + moraleGainForFullMeal)
    }
  }
}
