import Phaser from 'phaser'
import './hud.css'
import { cruiseSpeedKmh, maxHealth, sanctuaryKm, treatmentHealth } from '../simulation/config'
import { crewIds, type TimeScale } from '../simulation/state'
import type { Simulation } from '../simulation/simulation'
import { icon } from './icons'
import { hudModel } from './model'

const scales: TimeScale[] = [1, 2, 4]
const roles = { jack: 'Engineer', riley: 'Mechanic', marcus: 'Guard', ellie: 'Medic', sam: 'Scavenger' }
const value = (key: string) => `<span data-value="${key}">–</span>`
const panel = (name: string, content: string) => `
  <section class="plate panel" data-panel="${name}" hidden aria-label="${name}">
    <header>${name}<button aria-label="Close" data-action="close">×</button></header>
    ${content}
  </section>`
const rows = (items: Record<string, string>) =>
  Object.entries(items)
    .map(([key, label]) => `<div class="stat">${label}${value(key)}</div>`)
    .join('')

function markup() {
  const counts = (['fuel', 'food', 'kits', 'crew', 'morale'] as const)
    .map(
      (key, i) =>
        `<button class="plate count" data-open="${i < 3 ? 'Supplies' : 'Crew'}" title="${key}">
      ${icon(key)}${value(key)}</button>`,
    )
    .join('')
  const tabs = (['crew', 'lock', 'map', 'supplies'] as const)
    .map((key, i) => {
      const label = ['Crew', 'Build', 'Map', 'Supplies'][i]
      return `<button class="plate" ${i === 1 ? 'disabled' : 'data-open="' + label + '"'}>${icon(key)}
      <span>${label}${i === 1 ? '<small> · Later</small>' : ''}</span></button>`
    })
    .join('')
  const portraits = crewIds
    .map(
      (id) => `<span class="portrait"><i style="background-image:url('/assets/crew/${id}.png')"></i>
    <span>${id}</span>${value(id + 'Hp')}</span>`,
    )
    .join('')
  const people = crewIds
    .map(
      (id) => `<div class="person">
    <i style="background-image:url('/assets/crew/${id}.png')"></i>
    <div><strong>${id}</strong><small>${roles[id]}</small></div>
    ${value(id)}
    <button data-treat="${id}" aria-label="Treat ${id}" title="Use one kit to restore up to ${treatmentHealth} health">Treat</button>
  </div>`,
    )
    .join('')
  return `
    <div class="top">
      <div class="plate clock">${icon('day')}Day ${value('day')}<b></b>${value('time')}</div>
      <div class="counts">${counts}</div>
      <div class="controls">
        <button class="plate" data-action="pause">${icon('pause')}${icon('play')}</button>
        ${scales.map((n) => `<button class="plate rate" data-rate="${n}">${n}×</button>`).join('')}
        <button class="plate cycle" data-action="cycle" title="Change time scale">${value('scale')}</button>
      </div>
    </div>
    <div class="alerts" role="status"><span class="plate" data-paused hidden>Paused</span>
      <button class="plate" data-open="Supplies" data-warning hidden>! ${value('warning')}</button></div>
    <button class="journey" data-open="Map">
      <span class="routeLabels">Fuel range ${value('range')}</span>
      <span class="route"><i class="reach"></i><i class="progress"></i></span>
      <span class="routeLabels">Next meal ${value('meal')}</span>
    </button>
    <button class="portraits" data-open="Crew">${portraits}</button>
    <div class="bottom">
      <button class="plate velocity" data-open="Map">${icon('speed')}${value('velocity')}</button>
      <nav>${tabs}</nav>
      <button class="plate destination" data-open="Map">${icon('rail')}Sanctuary ${value('left')}</button>
    </div>
    ${panel('Crew', rows({ wellbeing: 'Morale', kitsLeft: 'Medical kits' }) + people)}
    ${panel(
      'Supplies',
      rows({
        stock: 'Fuel',
        range: 'Fuel range',
        food: 'Rations',
        kits: 'Medical kits',
        meal: 'Next meal',
        servings: 'Servings needed',
        shortfall: 'Shortfall',
      }),
    )}
    ${panel(
      'Map',
      `<div class="routeLabels"><span>Origin</span>Sanctuary</div>
      <div class="route"><i class="reach"></i><i class="progress"></i></div>
      ${rows({ traveled: 'Traveled', left: 'Remaining', range: 'Fuel range', velocity: 'Train speed' })}
      <button class="drive" data-action="drive"></button>`,
    )}`
}

// The Phaser scene owns a DOM overlay so controls stay touch-sized even
// when Scale.FIT letterboxes the game on a portrait screen.
export class Hud extends Phaser.Scene {
  constructor() {
    super('Hud')
  }
  private renderHud!: () => void
  private nextRefresh = 0

  create({ sim, resetCamera }: { sim: Simulation; resetCamera: () => void }) {
    const root = document.createElement('aside')
    root.id = 'hud'
    root.innerHTML = markup()
    document.body.append(root)
    const get = (selector: string) => root.querySelector<HTMLElement>(selector)!
    const fields = root.querySelectorAll<HTMLElement>('[data-value]')
    const rates = root.querySelectorAll<HTMLButtonElement>('[data-rate]')
    const panels = root.querySelectorAll<HTMLElement>('[data-panel]')
    const tabs = root.querySelectorAll<HTMLButtonElement>('nav [data-open]')
    const treatments = root.querySelectorAll<HTMLButtonElement>('[data-treat]')
    const routes = root.querySelectorAll<HTMLElement>('.reach')
    const markers = root.querySelectorAll<HTMLElement>('.progress')
    const drive = root.querySelector<HTMLButtonElement>('.drive')!
    const pause = get('[data-action="pause"]')
    const paused = get('[data-paused]')
    const warning = get('[data-warning]')
    let active = ''
    const open = (name: string) => {
      active = active === name ? '' : name
      panels.forEach((p) => (p.hidden = p.dataset.panel !== active))
      tabs.forEach((tab) => tab.setAttribute('aria-expanded', String(tab.dataset.open === active)))
    }

    this.renderHud = () => {
      const m = hudModel(sim)
      const data: Record<string, number | string> = {
        day: m.day,
        time: m.time,
        fuel: m.fuel,
        food: m.food,
        kits: m.kits,
        crew: m.living,
        morale: m.morale,
        warning: m.warning,
        scale: m.timeScale + '×',
        velocity: m.speed + ' km/h',
        stock: m.fuelLiters > 0 && m.fuelLiters < 0.01 ? '<0.01 L' : m.fuelLiters.toFixed(2) + ' L',
        range: m.range.toFixed(1) + ' km',
        meal: m.meal,
        servings: m.living,
        shortfall: m.shortfall,
        left: m.remaining.toLocaleString('en-US') + ' km',
        traveled: m.distanceKm.toFixed(1) + ' km',
        wellbeing: m.morale + ' / 100',
        kitsLeft: m.kits,
      }
      for (const person of m.crew) {
        const status = person.consecutiveMissedMeals ? 'Hungry' : 'Fed'
        data[person.id + 'Hp'] = person.health ? person.health + ' HP' : 'Lost'
        data[person.id] = person.health ? person.health + ' HP · ' + status : 'Deceased'
      }
      treatments.forEach((button) => {
        const person = m.crew.find((c) => c.id === button.dataset.treat)!
        button.disabled = !person.health || person.health >= maxHealth || !m.kits
      })
      fields.forEach((el) => {
        const text = String(data[el.dataset.value!])
        if (el.textContent !== text) el.textContent = text
      })
      paused.hidden = !m.paused
      warning.hidden = !m.warning
      pause.setAttribute('aria-label', m.paused ? 'Resume' : 'Pause')
      rates.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.rate) === m.timeScale)))
      routes.forEach((el) => (el.style.width = (100 * m.reach) / sanctuaryKm + '%'))
      markers.forEach((el) => (el.style.width = Math.min(100, (100 * m.distanceKm) / sanctuaryKm) + '%'))
      drive.disabled = !m.fuelLiters
      const label = drive.disabled ? 'Fuel required' : m.targetSpeedKmh ? 'Brake to a stop' : 'Depart'
      if (drive.textContent !== label) drive.textContent = label
    }
    root.querySelectorAll('.count').forEach((el) => {
      const label = el.getAttribute('title')
      el.setAttribute('aria-label', 'Show ' + label + ' details')
    })
    // Phaser also listens on window. Block presses here but let releases
    // through so a drag from the world cannot leave the pointer down.
    for (const type of ['mousedown', 'touchstart', 'pointerdown']) {
      root.addEventListener(type, (event) => event.stopPropagation())
    }
    root.onclick = (event) => {
      const button = (event.target as Element).closest('button')
      if (!button || button.disabled) return
      const { action, rate, treat, open: name } = button.dataset
      if (name) open(name)
      if (action === 'close') open('')
      if (action === 'pause') sim.togglePause()
      if (action === 'cycle')
        sim.setTimeScale(scales[(scales.indexOf(sim.state.timeScale) + 1) % scales.length])
      if (rate) sim.setTimeScale(Number(rate) as TimeScale)
      if (action === 'drive') sim.setTargetSpeed(sim.state.targetSpeedKmh ? 0 : cruiseSpeedKmh)
      if (treat) {
        // A meal can resolve between the last display refresh and the click.
        this.renderHud()
        if (!button.disabled) sim.treat(treat)
      }
      this.renderHud()
    }
    const keydown = (event: KeyboardEvent) => {
      if (event.metaKey || event.altKey || event.ctrlKey) return
      if (event.code === 'Space') event.preventDefault()
      if (event.repeat) return
      if (event.code === 'Escape') active ? open('') : resetCamera()
      if (event.code === 'Space') sim.togglePause()
      const scale = scales[Number(event.key) - 1]
      if (scale) sim.setTimeScale(scale)
      this.renderHud()
    }
    window.addEventListener('keydown', keydown)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('keydown', keydown)
      root.remove()
    })
    this.nextRefresh = 0
    this.renderHud()
  }

  update(time: number) {
    if (time < this.nextRefresh) return
    this.nextRefresh = time + 100
    this.renderHud()
  }
}
