/**
 * The listening room's controls (dev only): toggle chips and slider cards that change a value in the
 * code while the loop plays. Every control has a key, the code path it changes
 * ("dampTune.pickMs"), so the room can show what was changed from the code and keep A / B
 * snapshots of all of them.
 */

type Value = number | boolean

interface Control {
  key: string
  get: () => Value
  set: (v: Value) => void
  /** Puts a value into the control and the code, without a change event. */
  show: (v: Value) => void
  /** A trick: "All tricks off / on" switches it. */
  trick: boolean
}

export interface Controls {
  /** A switch: a toggle chip inline with the others. `trick`: switched by "All tricks off / on" (default true). */
  box(key: string, text: string, get: () => boolean, set: (v: boolean) => void, trick?: boolean): void
  slider(key: string, text: string, min: number, max: number, step: number, get: () => number, set: (v: number) => void): void
  /** A heading between groups of controls. */
  heading(text: string): void
}

export interface ControlSet extends Controls {
  /** Every control's value now, by key. */
  snapshot(): Record<string, Value>
  /** Puts these values into the controls and the code (keys not known are skipped). */
  apply(values: Record<string, Value>): void
  /** The tricks all on or all off. */
  allTricks(on: boolean): void
  hasTricks(): boolean
}

export function controlSet(root: HTMLElement, changed: () => void): ControlSet {
  const list: Control[] = []
  // Chips and slider cards wrap side by side; a heading starts a new group.
  let group: HTMLElement
  const newGroup = () => {
    group = document.createElement('div')
    group.className = 'wrap'
    root.append(group)
  }
  newGroup()
  return {
    box(key, text, get, set, trick = true) {
      const chip = document.createElement('button')
      chip.type = 'button'
      chip.className = 'chip'
      chip.textContent = text
      const paint = () => chip.setAttribute('aria-pressed', String(get()))
      paint()
      chip.onclick = () => { set(!get()); paint(); changed() }
      group.append(chip)
      list.push({ key, get, set: (v) => set(Boolean(v)), show: (v) => { set(Boolean(v)); paint() }, trick })
    },
    slider(key, text, min, max, step, get, set) {
      const card = document.createElement('label')
      card.className = 'slider'
      const name = document.createElement('span')
      name.className = 'name'
      name.textContent = text
      const input = document.createElement('input')
      input.type = 'range'
      input.min = String(min); input.max = String(max); input.step = String(step); input.value = String(get())
      const out = document.createElement('span')
      out.className = 'out'
      out.textContent = String(get())
      input.oninput = () => { set(Number(input.value)); out.textContent = input.value; changed() }
      card.append(name, input, out)
      group.append(card)
      const show = (v: Value) => { input.value = String(v); out.textContent = String(v); set(Number(v)) }
      list.push({ key, get, set: (v) => set(Number(v)), show, trick: false })
    },
    heading(text) {
      const h = document.createElement('h2')
      h.textContent = text
      root.append(h)
      newGroup()
    },
    snapshot: () => Object.fromEntries(list.map((c) => [c.key, c.get()])),
    apply(values) {
      for (const c of list) if (c.key in values) c.show(values[c.key])
      changed()
    },
    allTricks(on) {
      for (const c of list) if (c.trick) c.show(on)
      changed()
    },
    hasTricks: () => list.some((c) => c.trick),
  }
}
