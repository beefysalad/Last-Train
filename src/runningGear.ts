import Phaser from 'phaser'

// Wheel faces rotate behind the fixed suspension and bearing caps.
// Dimensions and axle offsets are in pixels of the engine atlas.
const radius = 98
function prepareWheels(scene: Phaser.Scene) {
  if (scene.textures.exists('wheel')) return
  const atlas = scene.textures.get('engine')
  atlas.add('suspension', 0, 410, 770, 720, 161)
  atlas.add('bearing', 0, 524, 901, 55, 52)
  const wheel = scene.add.graphics()
  for (const [r, color] of [
    [98, 0x100e18], [90, 0x886357], [83, 0x503b3b], [72, 0x181523],
    [65, 0x362e38], [46, 0x191720], [32, 0x504049],
  ]) {
    wheel.fillStyle(color).fillCircle(radius, radius, r)
  }
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4
    const x = radius + 56 * Math.cos(angle)
    const y = radius + 56 * Math.sin(angle)
    wheel.fillStyle(0x15121b).fillCircle(x, y, 10)
    wheel.fillStyle(0x946c54).fillCircle(x, y, 5)
  }
  // Uneven polished patches make the turning rim visible at normal zoom.
  for (const [angle, length] of [[0, 0.35], [1.2, 0.16], [3.1, 0.48], [5.5, 0.2]]) {
    wheel.lineStyle(9, 0xc59671).beginPath()
      .arc(radius, radius, 84, angle, angle + length).strokePath()
  }
  wheel.generateTexture('wheel', radius * 2, radius * 2)
  wheel.destroy()
}

export function runningGear(scene: Phaser.Scene, center: number, rail: number,
                            spacing: number, scale: number) {
  prepareWheels(scene)
  const axles: Phaser.GameObjects.Image[] = []
  for (const x of [center - spacing, center + spacing]) {
    const truck = scene.add.container(x, rail).setDepth(0.95).setScale(scale)
    // Spring seat bridges the gap to the sprung body through its full travel.
    truck.add(scene.add.rectangle(0, -228, 509, 64, 0x191721))
    for (const offset of [-214, 211]) {
      const wheel = scene.add.image(offset, -radius, 'wheel')
      truck.add(wheel)
      axles.push(wheel)
    }
    truck.add(scene.add.image(0, -240, 'engine', 'suspension').setOrigin(0.5, 0))
    for (const offset of [-219, 215]) {
      truck.add(scene.add.image(offset, -83, 'engine', 'bearing'))
    }
  }
  return (distance: number) => {
    const angle = distance / (radius * scale)
    axles.forEach((wheel, index) => wheel.rotation = angle + index * 1.7)
    // Wheelsets encounter the same uneven rail at different times.
    const track = distance + center
    return 1.25 * Math.sin(track / 41) + 0.42 * Math.sin(track / 13)
  }
}
