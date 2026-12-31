import { isLiving, type GameState } from './simulation/state'
import { cruiseSpeedKmh } from './simulation/config'
import Phaser from 'phaser'
import type { assembleTrain } from './carriages'

type Train = ReturnType<typeof assembleTrain>

// Bake streaks once. Moving the two textures avoids creating hundreds of
// particles per frame and the fixed world coordinates follow camera zoom.
function rainSheet(scene: Phaser.Scene, key: string, length: number, count: number) {
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, 512, 512)!
    const ctx = texture.context
    ctx.strokeStyle = '#c2e4ff'
    ctx.lineWidth = length / 13
    for (let i = 0; i < count; i++) {
      const x = Math.random() * 512
      const y = Math.random() * 512
      const size = length * (0.5 + Math.random())
      ctx.globalAlpha = 0.08 + Math.random() * 0.25
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x - size * 0.36, y + size)
      ctx.stroke()
    }
    texture.refresh()
  }
  return scene.add.tileSprite(0, 0, scene.scale.width, scene.scale.height, key)
    .setOrigin(0).setDepth(0.8)
}

function createStorm(scene: Phaser.Scene) {
  const { width, height } = scene.scale
  const far = rainSheet(scene, 'drizzle', 13, 230)
  const near = rainSheet(scene, 'rain', 24, 108)
  const ripples = scene.add.graphics().setDepth(0.9)
  const drops = Array.from({ length: 50 }, () => ({
    x: Math.random() * width, y: 762 + Math.random() * 79, phase: Math.random(),
  }))
  const haze = scene.add.rectangle(0, 0, width, height, 0x7090c0, 0.12)
    .setOrigin(0).setDepth(0.6)
  const flash = scene.add.rectangle(0, 0, width, height, 0xb9d9ff)
    .setOrigin(0).setDepth(0.7).setAlpha(0)
  const bolt = scene.add.graphics().setDepth(-1)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let storm = true
  let strike = -1
  scene.input.keyboard?.on('keydown-R', (event: KeyboardEvent) => {
    if (event.repeat) return
    storm = !storm
    for (const layer of [far, near, ripples, haze, flash, bolt]) layer.setVisible(storm)
  })

  return (ms: number) => {
    if (!storm) return
    far.setTilePosition(ms * 0.16, -ms * 0.45)
    near.setTilePosition(ms * 0.33, -ms * 0.92)
    ripples.clear()
    for (const drop of drops) {
      const age = (ms / 640 + drop.phase) % 1
      const x = (drop.x - age * 154 + width) % width
      ripples.lineStyle(1.5, 0xb4dfff, 0.52 * (1 - age))
        .strokeEllipse(x, drop.y, 4 + age * 32, 1 + age * 5, 10)
    }
    const clock = ms + 7500
    const cycle = Math.floor(clock / 12000)
    const age = clock % 12000
    if (cycle !== strike) {
      strike = cycle
      const x = 250 + Math.random() * (width - 500)
      const points = Array.from({ length: 20 }, (_, i) =>
        new Phaser.Math.Vector2(x - i * 5 + Math.random() * 48, i * 23))
      bolt.clear().lineStyle(12, 0x9abaff, 0.3).strokePoints(points)
        .lineStyle(3, 0xe3faff).strokePoints(points)
    }
    const intensity = reduced.matches ? 0 : Math.max(0, 1 - age / 650)
    flash.setAlpha(intensity ** 2 * 0.32)
    bolt.setAlpha(intensity ** 3)
  }
}

// Paint a small stepped silhouette once and reuse it for each plume.
function smokeTexture(scene: Phaser.Scene) {
  if (scene.textures.exists('soot')) return
  const texture = scene.textures.createCanvas('soot', 32, 32)!
  const ctx = texture.context
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const r = Math.hypot(x - 16, y - 16) + Math.random() * 3
      ctx.fillStyle = r < 10 ? '#111524' : r < 13 ? '#161b2bc0' : '#1c213156'
      if (r < 16) ctx.fillRect(x, y, 1, 1)
    }
  }
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST)
  texture.refresh()
}

function lightCabins(scene: Phaser.Scene, train: Train) {
  if (!scene.textures.exists('pool')) {
    const texture = scene.textures.createCanvas('pool', 128, 128)!
    const ctx = texture.context
    const pool = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    pool.addColorStop(0, '#ffbd56')
    pool.addColorStop(0.42, '#ed76225c')
    pool.addColorStop(1, '#c75c0b00')
    ctx.fillStyle = pool
    ctx.fillRect(0, 0, 128, 128)
    texture.refresh()
  }
  const glow = (x: number, y: number) => scene.add.image(x, y, 'pool')
    .setBlendMode(Phaser.BlendModes.ADD)
  for (const car of [train.sleeper, train.workshop]) {
    for (const x of [-101, 106]) car.add(glow(x, -220).setAlpha(0.33))
  }
  const stove = glow(-11, -122).setScale(0.82)
  train.sleeper.add(stove)
  return stove
}

export function createAtmosphere(scene: Phaser.Scene, train: Train) {
  const weather = createStorm(scene)
  const stove = lightCabins(scene, train)
  smokeTexture(scene)
  const stack = new Phaser.Math.Vector2()
  const steam = scene.add.graphics()
  train.sleeper.add(steam)
  const sparks = scene.add.graphics()
  train.workshop.add(sparks)
  const smoke = Array.from({ length: 64 }, (_, i) => ({
    sprite: scene.add.image(0, 0, 'soot').setDepth(0.5),
    phase: i / 64, lift: Math.random() * 50, radius: 12 + Math.random() * 18,
  }))

  return (ms: number, state: GameState) => {
    weather(ms)
    stove.setAlpha(0.42 + 0.08 * Math.sin(ms / 127) + 0.04 * Math.sin(ms / 57))
    train.chassis.getWorldTransformMatrix().transformPoint(576, 24, stack)
    for (const puff of smoke) {
      const age = (ms / 2100 + puff.phase) % 1
      const x = stack.x - (25 + 445 * state.speedKmh / cruiseSpeedKmh) * age ** 1.4
      const y = stack.y - Math.sqrt(age) * (100 + puff.lift) + Math.sin(ms / 300 + age * 14) * 16 * Math.sqrt(age)
      puff.sprite.setPosition(x, y).setScale(0.7 + puff.radius * Math.sqrt(age) / 10)
        .setAlpha(0.69 * (1 - age) ** 2)
    }
    steam.clear()
    for (let i = 0; i < 22; i++) {
      const age = (ms / 1350 + i / 22) % 1
      const drift = Math.sin(age * 9 - ms / 460) * age * 14
      steam.fillStyle(0xffecd6, 0.23 * (1 - age))
        .fillCircle(-11 + drift, -175 - age * 65, 2 + age * 6)
    }

    // One short burst as Riley lowers the wrench onto the engine.
    sparks.clear()
    const t = (ms % 1860 - 465) / 360
    if (t >= 0 && t < 1 && state.crew.some(member => member.id === 'riley' && isLiving(member))) {
      for (let i = 0; i < 10; i++) {
        const vx = Math.sin(i * 11) * 33
        const vy = 38 + (i * 17 % 58)
        const x = 2 + vx * t
        const y = -145 - vy * t + 78 * t * t
        sparks.lineStyle(2, i % 2 ? 0xffbe53 : 0xfff5ae, 1 - t)
          .lineBetween(x, y, x + vx * 0.1, y + (156 * t - vy) * 0.1)
      }
    }
  }
}
