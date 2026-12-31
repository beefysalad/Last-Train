import { isLiving, type GameState } from './simulation/state'
import Phaser from 'phaser'

export function loadCrew(scene: Phaser.Scene) {
  for (const name of ['riley', 'sam', 'jack', 'ellie', 'marcus']) {
    scene.load.image(name, 'assets/crew/' + name + '.png')
  }
}

// Each sheet has four job poses above four walking poses. Register the
// planted foot positions in source pixels to avoid jitter during work.
function actor(scene: Phaser.Scene, name: string, height: number, anchors: number[], baseline: number) {
  const texture = scene.textures.get(name)
  const { width, height: h } = texture.getSourceImage()
  const cell = width / 4
  const row = Math.floor(h / 2)
  const frames = Array.from({ length: 8 }, (_, i) => {
    // Textures outlive the scene, so a restart finds its frames already cut.
    if (texture.has(String(i))) return texture.get(String(i))
    const x = Math.round((i % 4) * cell)
    return texture.add(String(i), 0, x, i < 4 ? 0 : row,
      Math.round((i % 4 + 1) * cell) - x, row)!
  })
  const sprite = scene.add.image(0, 0, name, '0').setName(name).setScale(height / row)
  function pose(i: number) {
    const frame = frames[i]
    const foot = i < 4 ? anchors[i] - frame.cutX : frame.width / 2
    sprite.setFrame(frame).setOrigin(foot / frame.width, i < 4 ? baseline / row : 0.95)
  }
  return { sprite, pose }
}

type Car = Phaser.GameObjects.Container

export function createCrew(scene: Phaser.Scene, cars: { chassis: Car, sleeper: Car, workshop: Car }) {
  const riley = actor(scene, 'riley', 130, [214, 647, 1083, 1535], 416)
  const ellie = actor(scene, 'ellie', 122, [215, 652, 1092, 1546], 416)
  const marcus = actor(scene, 'marcus', 137, [203, 648, 1090, 1535], 416)
  const sam = actor(scene, 'sam', 120, [199, 636, 1078, 1525], 417)
  const jack = actor(scene, 'jack', 286, [225, 666, 1110, 1557], 416)

  // The driver sits between the tinted glass and the metal cab frame.
  cars.chassis.addAt(jack.sprite.setPosition(985, 410), 1)

  function stand(car: Car, person: ReturnType<typeof actor>, x: number, y = -80) {
    const shadow = scene.add.ellipse(x, y - 2, 52, 8, 0x110d13, 0.5)
    car.add([shadow, person.sprite.setPosition(x, y)])
    return shadow
  }
  const notebookShadow = stand(cars.sleeper, ellie, -84)
  const guardShadow = stand(cars.sleeper, marcus, 79)
  marcus.sprite.setFlipX(true)
  const mechanicShadow = stand(cars.workshop, riley, -47)
  const cargoShadow = stand(cars.workshop, sam, 55, -76)

  const figures = {
    jack: [jack.sprite], riley: [riley.sprite, mechanicShadow],
    ellie: [ellie.sprite, notebookShadow], marcus: [marcus.sprite, guardShadow],
    sam: [sam.sprite, cargoShadow],
  }
  const routines = [
    { person: riley, tick: 155, frames: [0,0,1,2,2,1,3,3,0,0,0,0] },
    { person: jack, tick: 330, frames: [0,0,0,0,1,2,1,3,3,3,3,3,3] },
    { person: ellie, tick: 380, frames: [0,0,1,1,2,1,0,0,0,3,3,3] },
    { person: marcus, tick: 420, frames: [3,3,3,0,1,2,2,1,0,3,3,3,3,3] },
  ]
  return (ms: number, crew: GameState['crew']) => {
    for (const person of crew) {
      for (const part of figures[person.id]) part.visible = isLiving(person)
    }
    for (const { person, tick, frames } of routines) {
      person.pose(frames[Math.floor(ms / tick) % frames.length])
    }
    // Carry to the stack, unload, then return with empty hands.
    const leg = 1440
    const cycle = (ms + 570) % 4800
    const returning = cycle >= 2400
    const time = cycle % 2400
    const progress = Math.min(time / leg, 1)
    sam.sprite.x = cargoShadow.x = 53 + 132 * (returning ? 1 - progress : progress)
    sam.sprite.setFlipX(returning)
    const stride = time < leg ? Math.floor(time / 180) % 4 : 1
    sam.pose(stride + (returning || time > leg + 450 ? 4 : 0))
  }
}
