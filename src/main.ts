import { createAtmosphere } from './atmosphere'
import { createCrew, loadCrew } from './crew'
import Phaser from 'phaser'
import { assembleTrain } from './carriages'
import { createLandscape, loadLandscape, railY } from './landscape'
import { devResupply, devResupplyKey } from './devResupply'
import { Simulation } from './simulation/simulation'
import { Hud } from './hud/Hud'

// 10 km/h scrolls the rail at 240 pixels per second at 1x.
const pixelsPerKm = 1440

class Journey extends Phaser.Scene {
  private simulation!: Simulation
  private animateCrew!: ReturnType<typeof createCrew>
  private atmosphere!: ReturnType<typeof createAtmosphere>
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
    this.simulation = new Simulation()
    this.scroll = createLandscape(this)
    this.scroll(0)
    const train = assembleTrain(this, railY)
    this.travel = train.travel
    this.travel(0)
    this.animateCrew = createCrew(this, train)
    this.animateCrew(0, this.simulation.state.crew)
    this.atmosphere = createAtmosphere(this, train)
    this.atmosphere(0, this.simulation.state)
    this.scene.launch('Hud', { sim: this.simulation, resetCamera: train.resetCamera })
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scene.stop('Hud'))
    if (import.meta.env.DEV) {
      this.input.keyboard?.on('keydown-' + devResupplyKey, (event: KeyboardEvent) => {
        if (!event.repeat) this.simulation.resupply(devResupply)
      })
    }
  }

  update(_time: number, delta: number) {
    this.simulation.advance(Math.min(delta, 64))
    const state = this.simulation.state
    if (state.paused) return
    const { elapsedMs, distanceKm } = this.simulation.view()
    const distance = distanceKm * pixelsPerKm
    this.travel(distance)
    this.animateCrew(elapsedMs, state.crew)
    this.atmosphere(elapsedMs, state)
    this.scroll(distance)
  }
}

export const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 1672,
  height: 941,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Journey, Hud],
})
