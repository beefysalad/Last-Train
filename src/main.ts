import { createAtmosphere } from './atmosphere'
import { createCrew, loadCrew } from './crew'
import Phaser from 'phaser'
import { assembleTrain } from './carriages'
import { createLandscape, loadLandscape, railY } from './landscape'

class Journey extends Phaser.Scene {
  private elapsed = 0
  private animateCrew!: (ms: number) => void
  private atmosphere!: (ms: number) => void
  private paused = false
  private travel!: (distance: number) => void
  private scroll!: (distance: number) => void

  preload() {
    loadLandscape(this)
    loadCrew(this)
    for (const name of ['engine', 'cars', 'props']) {
      this.load.image(name, 'assets/train/' + name + '.png')
    }
  }

  create() {
    this.scroll = createLandscape(this)
    this.scroll(0)
    const train = assembleTrain(this, railY)
    this.travel = train.travel
    this.travel(0)
    this.animateCrew = createCrew(this, train)
    this.animateCrew(0)
    this.atmosphere = createAtmosphere(this, train)
    this.atmosphere(0)
    this.input.keyboard?.on('keydown-SPACE', (event: KeyboardEvent) => {
      if (!event.repeat) this.paused = !this.paused
    })
  }

  update(_time: number, delta: number) {
    if (this.paused) return
    this.elapsed += Math.min(delta, 64)
    const distance = this.elapsed * 0.24
    this.travel(distance)
    this.animateCrew(this.elapsed)
    this.atmosphere(this.elapsed)
    this.scroll(distance)
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 1672,
  height: 941,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: Journey,
})
