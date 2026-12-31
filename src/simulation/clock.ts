import { msPerGameMinute, startMinuteOfDay } from './config'

export function gameClock(elapsedMs: number) {
  const minutes = startMinuteOfDay + Math.floor(elapsedMs / msPerGameMinute)
  return {
    day: Math.floor(minutes / 1440) + 1,
    hour: Math.floor(minutes / 60) % 24,
    minute: minutes % 60,
  }
}
