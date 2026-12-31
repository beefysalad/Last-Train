import Phaser from 'phaser'

export const railY = 666

export function loadLandscape(scene: Phaser.Scene) {
  for (const key of ['sky', 'valley', 'roadside', 'walkers']) {
    scene.load.image(key, 'assets/environment/' + key + '.png')
  }
  scene.load.image('track', 'assets/test-track.png')
}

export function createLandscape(scene: Phaser.Scene) {
  const valley = scene.textures.get('valley')
  valley.add('ruins', 0, 0, 90, 1254, 274)
  valley.add('hills', 0, 0, 485, 1254, 290)
  valley.add('pines', 0, 0, 850, 1254, 364)
  const roadside = scene.textures.get('roadside')
  roadside.add('pole', 0, 670, 38, 196, 740)
  roadside.add('grass', 0, 0, 840, 1536, 184)
  scene.textures.get('track').add('rail', 0, 6, 659, 1656, 282)

  const movers: ((distance: number) => void)[] = []
  // Alternate original and reflected strips so each edge meets its own pixels.
  function strip(key: string, frame: string | undefined, top: number, height: number,
                 speed: number, offset = 0, depth = 0, overlap = 0) {
    const width = scene.scale.width
    // Overlap transparent vegetation to break up repeated silhouettes.
    const mirror = !overlap && key !== 'track'
    const step = width - overlap
    const tiles = (overlap ? [false, false, false, false] : [false, mirror, false]).map(flip =>
      scene.add.image(0, top, key, frame).setOrigin(0).setFlipX(flip)
        .setDisplaySize(width, height).setDepth(depth)
    )
    movers.push(distance => {
      const phase = (distance * speed + offset) % (mirror ? 2 * step : step)
      tiles.forEach((tile, i) => tile.x = (i - (overlap ? 1 : 0)) * step - phase)
    })
  }

  strip('sky', undefined, -110, 570, 0.02, 0, -2)
  strip('valley', 'ruins', 130, 317, 0.12, 70)
  strip('valley', 'hills', 305, 300, 0.2, 190)
  strip('valley', 'pines', 270, 395, 0.4, 125, 0, 180)
  const span = 1460
  const poles = Array.from({ length: 4 }, () => {
    const pole = scene.add.image(0, 0, 'roadside', 'pole').setOrigin(0.5, 0).setScale(0.72)
    const wires = scene.add.graphics().lineStyle(3, 0x0b1527, 0.95)
    for (const [x, y, sag] of [[-42, 19, 112], [43, 64, 92]]) {
      const cable = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(x, y),
        new Phaser.Math.Vector2(x + span / 2, y + sag * 2),
        new Phaser.Math.Vector2(x + span, y)
      )
      cable.draw(wires, 60)
    }
    return scene.add.container(0, 131, [wires, pole])
  })
  movers.push(distance => {
    const phase = (distance * 0.75 + span - 216) % span + 80
    poles.forEach((pole, i) => pole.x = i * span - phase)
  })
  strip('track', 'rail', railY - 7, 282, 1)
  const walkers = scene.textures.get('walkers')
  const figures = [
    [0, 540, 430, 0.46], [550, 405, 729, 0.32], [1010, 510, 1370, 0.41],
  ]
  figures.forEach(([left, w, start, scale], i) => {
    const key = String(i)
    walkers.add(key, 0, left, 215, w, 570)
    const silhouette = scene.add.image(start, 930, 'walkers', key)
      .setOrigin(0.5, 1).setScale(scale).setDepth(1.5)
    movers.push(distance => {
      silhouette.x = Phaser.Math.Wrap(start - distance * 1.18, -160, 3370)
    })
  })
  strip('roadside', 'grass', 761, 180, 1.25, 390, 2, 100)

  return (distance: number) => movers.forEach(move => move(distance))
}
