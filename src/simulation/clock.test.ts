import { expect, test } from 'vitest'
import { gameClock } from './clock'

test('a new journey starts on day 1 at 18:00', () => {
  expect(gameClock(0)).toEqual({ day: 1, hour: 18, minute: 0 })
})

test('one second of play is one minute on the clock', () => {
  expect(gameClock(42_999)).toEqual({ day: 1, hour: 18, minute: 42 })
})

test('the day changes at midnight', () => {
  expect(gameClock(6 * 60_000 - 1)).toEqual({ day: 1, hour: 23, minute: 59 })
  expect(gameClock(6 * 60_000)).toEqual({ day: 2, hour: 0, minute: 0 })
})
