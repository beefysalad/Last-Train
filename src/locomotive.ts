import Phaser from 'phaser'

// All offsets use original atlas pixels. The container origin sits on the rail.
export function createLocomotive(scene: Phaser.Scene, x: number, railY: number) {
  const atlas = scene.textures.get('engine')
  if (!atlas.has('body')) {
    atlas.add('body', 0, 140, 0, 1396, 720)
    atlas.add('coupler', 0, 0, 580, 140, 110)
  }
  const train = scene.add.container(x, railY)
  const chassis = scene.add.container(-768, -840)
  train.add(chassis)

  const body = scene.add.image(140, 0, 'engine', 'body').setOrigin(0)
  const coupler = scene.add.image(0, 580, 'engine', 'coupler').setOrigin(0)
  const glass = scene.add.graphics().fillStyle(0x10233d, 0.57)
  glass.fillRect(770, 147, 68, 130).fillRect(880, 146, 226, 155)
  const light = createLight(scene)
  chassis.add([glass, body, coupler, light])

  function toggleLight() {
    light.setVisible(!light.visible)
  }
  body.setInteractive({ useHandCursor: true, pixelPerfect: true })
  body.on('pointerdown', toggleLight)
  scene.input.keyboard?.on('keydown-H', toggleLight)
  return { train, chassis, light }
}

function createLight(scene: Phaser.Scene) {
  if (!scene.textures.exists('beam')) {
    const texture = scene.textures.createCanvas('beam', 650, 320)!
    const ctx = texture.context
    ctx.translate(120, 160)
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 118)
    glow.addColorStop(0, '#fff8ce')
    glow.addColorStop(0.23, '#ffa53caa')
    glow.addColorStop(1, '#ff953000')
    ctx.fillStyle = glow
    ctx.fillRect(-120, -120, 240, 240)
    const beam = ctx.createLinearGradient(0, 0, 530, 0)
    beam.addColorStop(0, '#ffcd72cf')
    beam.addColorStop(1, '#ffb45700')
    ctx.fillStyle = beam
    ctx.beginPath()
    ctx.moveTo(0, -24)
    ctx.lineTo(530, -160)
    ctx.lineTo(530, 160)
    ctx.lineTo(0, 24)
    ctx.fill()
    texture.refresh()
  }
  return scene.add.image(1398 - 120, 343 - 160, 'beam')
    .setOrigin(0).setBlendMode(Phaser.BlendModes.ADD)
}
