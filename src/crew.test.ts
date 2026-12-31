import { newGame } from './simulation/state'
import { expect, test, vi } from 'vitest'

// Phaser needs a browser on import. Crew code only uses its types.
vi.mock('phaser', () => ({ default: {} }))
import { createCrew } from './crew'

// Matches Phaser 3.90: adding a frame name twice returns null.
function fakeTextures() {
  const sheets = new Map<string, Map<string, object>>()
  return {
    get(key: string) {
      const frames = sheets.get(key) ?? new Map<string, object>()
      sheets.set(key, frames)
      return {
        getSourceImage: () => ({ width: 1774, height: 887 }),
        has: (name: string) => frames.has(name),
        get: (name: string) => frames.get(name),
        add(name: string, _source: number, cutX: number, _y: number, width: number) {
          if (frames.has(name)) return null
          const frame = { cutX, width }
          frames.set(name, frame)
          return frame
        },
      }
    },
  }
}

function startScene(textures: ReturnType<typeof fakeTextures>, parts: Record<string,unknown>[] = []) {
  const object = () => {
    const self: Record<string, unknown> = {}
    for (const m of ['setName', 'setScale', 'setFrame', 'setOrigin', 'setPosition', 'setFlipX']) {
      self[m] = () => self
    }
    parts.push(self)
    return self
  }
  const car = { add() {}, addAt() {} }
  const scene = { textures, add: { image: object, ellipse: object } }
  return createCrew(scene as never, { chassis: car, sleeper: car, workshop: car } as never)
}

test('the crew can be created again when the scene restarts', () => {
  const textures = fakeTextures()
  startScene(textures)(0, newGame().crew)
  expect(() => startScene(textures)(0, newGame().crew)).not.toThrow()
})

test('death hides the survivor and shadow, and fresh state restores them', () => {
  const parts: Record<string, unknown>[] = []
  const update = startScene(fakeTextures(), parts)
  const { crew } = newGame()
  update(0, crew.map(member => member.id === 'riley' ? { ...member, health: 0 } : member))
  expect(parts.filter(part => !part.visible)).toHaveLength(2)
  update(0, crew)
  expect(parts.every(part => part.visible)).toBe(true)
})
