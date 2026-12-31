import { runningGear } from './runningGear'
import Phaser from 'phaser'
import { createLocomotive } from './locomotive'

const rooms = {
  sleeper: [
    ['bunks', 76, 118, 380, 360, 232, 307],
    ['stove', 656, 128, 226, 350, 601, 146],
    ['cupboard', 1110, 60, 336, 425, 1054, 242],
  ],
  workshop: [
    ['generator', 58, 630, 414, 314, 222, 296],
    ['bench', 525, 734, 464, 230, 630, 371],
    ['crates', 1053, 616, 434, 337, 1024, 296],
  ],
} as const

function createCar(scene: Phaser.Scene, room: keyof typeof rooms, x: number, railY: number) {
  const car = scene.add.container(x, railY).setDepth(1)
  // Coupler center lines up with the locomotive's drawbar.
  for (const side of [-1, 1]) {
    const reach = side === 1 && room === 'workshop' ? 280 : 269
    car.add(scene.add.image(reach * side, -66, 'engine', 'coupler')
      .setScale(0.58, 0.32).setFlipX(side > 0))
  }

  const cars = scene.textures.get('cars')
  cars.add(room, 0, 0, room === 'sleeper' ? 60 : 656, 1254, 564)
  const interior = scene.add.container(-263.34, -288).setScale(0.42)
  const shell = scene.add.image(0, 0, 'cars', room).setOrigin(0)
  interior.add(shell)
  car.add(interior)

  const props = scene.textures.get('props')
  for (const [name, left, top, width, height, center, size] of rooms[room]) {
    props.add(name, 0, left, top, width, height)
    const shadow = scene.add.ellipse(center, 485, size, 23, 0x100b12, 0.62)
    const item = scene.add.image(center, 489, 'props', name).setName(name)
      .setOrigin(0.5, 1).setScale(size / width)
    interior.add([shadow, item])
  }
  shell.setInteractive({ useHandCursor: true })
  return { car, shell }
}

export function assembleTrain(scene: Phaser.Scene, railY: number) {
  const { train, chassis } = createLocomotive(scene, 1354, railY)
  train.setScale(0.32).setDepth(1)

  const camera = scene.cameras.main
  camera.setBounds(0, 0, scene.scale.width, scene.scale.height)
  let focus: number | undefined
  function inspect(x?: number) {
    focus = focus === x ? undefined : x
    camera.pan(focus ?? camera.width / 2, focus ? railY - 144 : camera.height / 2,
      360, 'Sine.easeInOut', true)
    camera.zoomTo(focus ? 2.35 : 1, 360, 'Sine.easeInOut', true)
  }
  const sleeper = createCar(scene, 'sleeper', 294, railY)
  const workshop = createCar(scene, 'workshop', 838, railY)
  for (const { car, shell } of [sleeper, workshop]) {
    shell.on('pointerdown', () => inspect(car.x))
  }
  scene.input.keyboard?.on('keydown-ESC', () => inspect())
  const suspension = [
    { body: train, roll: runningGear(scene, train.x + 5.6, railY, 92, 0.2496) },
    ...[sleeper, workshop].map(({ car }) => ({
      body: car, roll: runningGear(scene, car.x, railY, 162, 0.24),
    })),
  ]
  const travel = (distance: number) => {
    for (const { body, roll } of suspension) body.y = railY + roll(distance)
  }
  return { travel, chassis, sleeper: sleeper.car, workshop: workshop.car }
}
