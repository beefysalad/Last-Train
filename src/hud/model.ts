import { gameClock } from '../simulation/clock'
import { lowFuelKm, mealIntervalHours, msPerGameMinute, sanctuaryKm } from '../simulation/config'
import type { Simulation } from '../simulation/simulation'

function clock(ms: number) {
  const { day, hour, minute } = gameClock(ms)
  return { day, time: [hour, minute].map((n) => String(n).padStart(2, '0')).join(':') }
}

export function liters(n: number) {
  return n > 0 && n < 1 ? '<1 L' : Number(n.toFixed(1)) + ' L'
}

export function route(distance: number, range: number) {
  return {
    remaining: Math.max(0, Math.ceil(sanctuaryKm - distance)),
    reach: Math.min(sanctuaryKm, distance + range),
  }
}

export function hudModel(sim: Simulation) {
  const state = sim.state
  const { fuelEmpty, nextMealServings: living, foodShortfall: shortfall } = sim.shortage()
  const range = sim.fuelRangeKm()
  const next = clock((state.mealsProcessed + 1) * mealIntervalHours * 60 * msPerGameMinute)
  let warning = ''
  if (fuelEmpty) warning = 'Out of fuel · Train stopped'
  else if (shortfall)
    warning = state.food + ' rations for ' + living + ' survivors · ' + shortfall + ' short'
  else if (range < lowFuelKm) warning = 'Low fuel · Under ' + lowFuelKm + ' km left'
  else if (!state.kits) warning = 'No medical kits left'
  return {
    ...state,
    ...clock(state.elapsedMs),
    ...route(state.distanceKm, range),
    living,
    shortfall,
    warning,
    range,
    fuel: liters(state.fuelLiters),
    speed: String(Number(state.speedKmh.toFixed(1))),
    meal: 'Day ' + next.day + ' · ' + next.time,
  } as const
}
