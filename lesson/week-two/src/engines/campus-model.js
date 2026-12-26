// Architectural model, metres. x runs across the court, z is increasing y
// on the plan. Only the three labelled masses count for the daylight exercise.
import * as T from 'three'
import { v3, paint, rng, ink, rad, radialTexture } from './workshop.js'
import { blocks } from './solar.js'
const warm = '#f5e8cc',
  light = '#fff9e6',
  blue = '#30576a',
  shade = '#a8b2aa'
export function campusModel(s) {
  const { scene, group, box, tube, ball, rod, torus, pane, batch } = s
  const world = group(),
    site = group(world),
    play = group(world)
  const random = rng(89)
  const concrete = '#e3d9c2',
    cream = '#fffcf1',
    brick = '#c96b47',
    steel = '#617473'
  const outline = (col = '#a49b8b') =>
    new T.MeshStandardMaterial({ color: col, metalness: 0.42, roughness: 0.48 })
  const aluminium = outline('#b9ccc8'),
    enamel = outline('#5d9a95')
  // Three shallow lifts read like a model on a desk, not an infinite floor.
  box(site, '#486869', 22, -1.62, 17, 47.5, 0.7, 38, 0.32)
  box(site, '#f3ecda', 22, -0.86, 17, 48.15, 1.15, 38.6, 0.32)
  box(site, '#e7dbbe', 22, -0.3, 17, 47.9, 0.55, 38.1, 0.2)
  const trim = box(site, '#a9b698', 22, -0.124, 17, 47.65, 0.22, 37.95, 0.18)
  trim.receiveShadow = false
  // Seamless contact on the plinth. These soft details are outside the measuring area.
  const spot = radialTexture().tex
  function contact(g, x, z, w, d, opacity = 0.32, y = 0.014) {
    const m = new T.MeshBasicMaterial({
      map: spot,
      color: 0x163a41,
      transparent: true,
      opacity,
      depthWrite: false,
    })
    const o = pane(g, m, x, y, z, w, d)
    o.rotation.x = -Math.PI / 2
    return o
  }
  contact(site, 23, 18, 67, 54, 0.27, -2.1)
  contact(site, 22, 18, 62, 49, 0.36, -2.09)
  const ballGlass = ['#3f6571', '#2a475d', '#4d7685', '#294359', '#48747c']
  const blackGlass = new T.MeshStandardMaterial({ color: '#295267', metalness: 0.14, roughness: 0.25 })
  const solarPanel = paint(300, 200, (c, w, h) => {
    c.fillStyle = '#33495c'
    c.fillRect(0, 0, w, h)
    const k = c.createLinearGradient(0, 0, w, h)
    k.addColorStop(0, '#436688')
    k.addColorStop(0.5, '#1a3d58')
    k.addColorStop(1, '#294e72')
    c.fillStyle = k
    c.fillRect(3, 3, w - 6, h - 6)
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 8; j++) {
        c.strokeStyle = '#a3c7d396'
        c.lineWidth = 1.5
        c.strokeRect(i * 25, j * 25, 25, 25)
      }
    c.strokeStyle = '#ccdae8'
    c.lineWidth = 5
    c.strokeRect(2, 2, w - 4, h - 4)
  }).tex
  const roofTex = paint(90, 90, (c) => {
    c.fillStyle = '#e1d8c4'
    c.fillRect(0, 0, 90, 90)
    c.strokeStyle = '#b4ab9860'
    c.lineWidth = 2
    c.strokeRect(1, 1, 89, 89)
    c.strokeStyle = '#fff8dfae'
    c.strokeRect(3, 3, 85, 85)
  }).tex
  roofTex.wrapS = roofTex.wrapT = T.RepeatWrapping
  roofTex.repeat.set(3, 14)
  const fabric = paint(500, 156, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, '#dfeeec')
    grad.addColorStop(0.4, '#7493a2')
    grad.addColorStop(1, '#355764')
    c.fillStyle = grad
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#daf5fa46'
    for (let i = 0; i < 5; i++) {
      c.beginPath()
      c.moveTo(55 * i, 0)
      c.lineTo(55 * i + 46, 0)
      c.lineTo(55 * i + 166, h)
      c.lineTo(55 * i + 120, h)
      c.fill()
    }
  }).tex
  const makeWing = (index, block) => {
    const { x, y, w, d, h } = block,
      cx = x + w / 2,
      cz = y + d / 2
    const g = group(world)
    const edge = index === 0 ? 1 : -1,
      accent = index === 0 ? '#d76341' : '#338d88'
    box(g, concrete, cx, h / 2 - 0.15, cz, w - 0.05, h - 0.32, d - 0.06)
    const floors = Math.max(1, Math.round(h / 3)),
      fh = (h - 0.26) / floors
    for (const side of [-1, 1]) {
      const bx = cx + side * (w / 2)
      box(g, blackGlass, bx, h * 0.5 - 0.08, cz, 0.03, h - 0.35, d - 0.61)
      for (let j = 0; j < floors; j++) {
        const level = j * fh
        const z = cz + level * 0
        box(g, warm, bx + side * 0.12, level + 0.4, z, 0.37, 0.8, d + 0.08)
        box(g, j === 0 ? accent : light, bx + side * 0.16, level + 0.81, z, 0.45, 0.18, d + 0.2)
        box(g, shade, bx + side * 0.13, level + fh - 0.21, z, 0.34, 0.29, d - 0.12)
        box(g, cream, bx + side * 0.22, level + fh - 0.12, z, 0.8, 0.23, d + 0.38)
        const rows = 12,
          gap = (d - 0.42) / rows
        for (let i = 0; i < rows; i++) {
          const mid = cz - (d - 0.42) / 2 + gap * (i + 0.5)
          box(
            g,
            ballGlass[Math.floor(random() * 5)],
            bx + side * 0.05,
            level + 1.7,
            mid,
            0.094,
            1.55,
            gap - 0.14,
          )
          if (random() < 0.24) box(g, '#ddd2b4', bx + side * 0.106, level + 2.15, mid, 0.08, 0.75, gap - 0.1)
          box(g, cream, bx + side * 0.16, level + fh / 2, mid - gap / 2, 0.38, fh, 0.145)
          box(g, steel, bx + 0.124 * side, level + 1.84, mid, 0.08, 1.78, 0.065)
          if ((i + j * 3) % 6 === 1) {
            box(g, '#d4dacd', bx + 0.34 * side, level + 0.59, mid, 0.47, 0.62, 0.86, 0.03)
            const unit = tube(g, steel, bx + 0.59 * side, level + 0.59, mid, 0.23, 0.042, 0.23, 10)
            unit.rotation.z = Math.PI / 2
          }
        }
      }
      for (let m = 0; m < 5; m++)
        box(g, warm, bx + side * 0.14, h / 2 - 0.13, y + 0.08 + (m * (d - 0.16)) / 4, 0.45, h - 0.18, 0.21)
      box(g, accent, bx + side * 0.2, h / 2, cz - edge * (d / 2 - 3.6), 0.45, h - 0.02, 0.94)
      // Structural stairs visible from the court.
      const xx = bx + side * 0.47,
        zz = cz + edge * (d / 2 - 3.4)
      box(g, light, xx, h / 2 - 0.28, zz, 0.86, h - 0.58, 3.35)
      for (let i = 0; i < floors - 1; i++) {
        box(g, accent, xx + side * 0.5, (i + 1) * fh, zz, 0.34, 0.68, 3.55)
        for (let j = 0; j < 5; j++)
          box(g, blue, xx + side * 0.426, (i + 1) * fh - 0.94, zz + 0.49 * (j - 2), 0.16, 0.8, 0.26)
      }
    }
    for (const side of [-1, 1]) {
      const sz = cz + (side * d) / 2
      box(g, accent, cx, h * 0.5 - 0.1, sz, w + 0.22, h - 0.2, 0.24)
      box(g, light, cx - 1.95 * edge, h / 2, sz, 0.85, h, 0.6)
      for (let i = 0; i < floors; i++) {
        const y1 = fh * (i + 0.56)
        box(g, light, cx + 0.53 * edge, y1, sz + 0.12 * side, 4.1, 1.89, 0.25)
        box(g, blue, cx + 0.53 * edge, y1, sz + 0.26 * side, 3.7, 1.54, 0.25)
        for (let j = 0; j < 3; j++)
          box(g, warm, cx + 0.53 * edge + (j - 1) * 0.9, y1, sz + 0.4 * side, 0.094, 1.54, 0.18)
        box(g, light, cx, fh * (i + 1) - 0.11, sz + 0.13 * side, w + 0.5, 0.24, 0.57)
      }
    }
    box(g, '#e2dac8', cx, h - 0.24, cz, w + 0.7, 0.5, d + 0.72)
    const floor = pane(g, roofTex, cx, h + 0.012, cz, w + 0.16, d + 0.2, true)
    floor.rotation.x = -Math.PI / 2
    for (const side of [-1, 1]) {
      box(g, cream, cx + side * (w / 2 + 0.21), h + 0.1, cz, 0.2, 0.32, d + 0.54)
      box(g, cream, cx, h + 0.1, cz + side * (d / 2 + 0.23), w + 0.62, 0.32, 0.2)
    }
    // Solar array, access cabin and paired ventilation towers.
    for (let j = 0; j < 4; j++) {
      const z = cz + d / 2 - 2.41 - j * 3.59
      box(g, steel, cx, h + 0.22, z, 4.25, 0.27, 3)
      const panel = pane(g, solarPanel, cx, h + 0.46, z, 4.32, 3.22, true)
      panel.rotation.x = -Math.PI * 0.5 + 0.09
    }
    box(g, light, cx, h + 0.68, y + 4, 3.65, 1.44, 4, 0.095)
    box(g, enamel, cx, h + 1.44, y + 4, 3.9, 0.2, 4.12, 0.07)
    for (let j of [-1, 1]) {
      tube(g, aluminium, cx + j * 1.18, h + 0.6, y + 8.4, 0.95, 1.16)
      tube(g, blue, cx + j * 1.18, h + 1.2, y + 8.4, 0.75, 0.08)
      torus(g, aluminium, cx + j * 1.18, h + 1.26, y + 8.4, 0.56, 0.041).rotation.x = Math.PI / 2
    }
    batch(g)
    return g
  }
  const [a, b, c] = blocks({ high: 12 })
  makeWing(0, a)
  const right = makeWing(2, c)
  let high = 12
  box(site, warm, 22, 1.94, 1.7, 28, 3.95, 2.65)
  box(site, blue, 22, 2.06, 3, 27.6, 2.77, 0.07)
  for (let i = 0; i < 23; i++) box(site, cream, 22 + (i - 11) * 1.22, 1.92, 3.17, 0.14, 3.7, 0.28)
  box(site, brick, 22, 3.48, 3, 28.28, 0.42, 1.27)
  box(site, cream, 22, 4, 1.85, 28.6, 0.34, 3.37, 0.12)
  box(site, '#418487', 22, 4.19, 1.85, 27.7, 0.14, 2.84)
  box(site, warm, 22, 2.49, 3.5, 5, 5, 0.76, 0.13)
  const clock = paint(240, 240, (c) => {
    c.fillStyle = '#ffeecc'
    c.beginPath()
    c.arc(120, 120, 114, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = '#224953'
    c.lineWidth = 12
    c.stroke()
    c.translate(120, 120)
    for (let j = 0; j < 12; j++) {
      c.rotate(Math.PI / 6)
      c.fillStyle = '#26505c'
      c.fillRect(-4, 78, 8, 17)
    }
    c.rotate(-Math.PI / 3)
    c.fillRect(-7, -68, 14, 77)
    c.rotate(Math.PI / 3)
    c.fillRect(-5, -80, 10, 82)
  })
  pane(site, clock.tex, 22, 3.53, 3.923, 2.44, 2.44)
  box(site, blue, 22, 1.08, 3.94, 3.2, 2.11, 0.08)
  for (let j = 0; j < 3; j++) box(site, cream, 22 + (j - 1), 1.08, 4, 0.09, 2.1, 0.09)
  const byCourt = group(world)
  // Basketball poles and hoops are visual scale cues, outside the shade model.
  const baskets = group(world)
  for (const sign of [-1, 1]) {
    const byCourt = baskets
    const x = 22 + sign * 14.11
    tube(byCourt, blue, x, 1.7, 17, 0.14, 3.4)
    tube(byCourt, light, x, 0.33, 17, 0.32, 0.66)
    rod(byCourt, blue, v3(x, 3.04, 17), v3(x - sign * 1.16, 3.51, 17), 0.102)
    box(byCourt, light, x - sign * 1.14, 3.48, 17, 0.12, 1.18, 1.95, 0.042)
    box(byCourt, blue, x - sign * 1.21, 3.48, 17, 0.036, 0.63, 0.85)
    box(byCourt, warm, x - sign * 1.24, 3.48, 17, 0.03, 0.5, 0.69)
    torus(byCourt, '#fd6023', x - sign * 1.53, 3.05, 17, 0.35, 0.055).rotation.x = Math.PI / 2
  }
  // Garden and covered seating outside the measuring rectangle.
  const greens = ['#407e60', '#51855b', '#94b656', '#71a251', '#558947']
  function tree(x, z, h) {
    const y = 0.35,
      tall = 1.2 + random() * 0.65
    tube(site, '#785137', x, tall / 2 + y, z, 0.17, tall + 0.22, 0.12)
    for (let j = 0; j < 4; j++) {
      const t = (j * Math.PI * 2) / 3
      const size = j === 3 ? 1 : 0.85
      ball(
        site,
        greens[Math.floor(random() * greens.length)],
        x + Math.cos(t) * size * (j === 3 ? 0 : 0.58),
        tall + y + h * (j === 3 ? 0.89 : 0.34),
        z + Math.sin(t) * size * (j === 3 ? 0 : 0.58),
        size,
        h * 0.93,
        1,
        7,
      )
    }
    contact(site, x, z, 3.4, 3.3, 0.33, 0.41)
  }
  for (const x of [-0.85, 44.85]) {
    box(site, '#90b672', x, 0.19, 16.8, 1.8, 0.42, 34, 0.2)
    for (let i = 0; i < 10; i++) tree(x, 1.3 + 3.35 * i, 1.25 + random() * 0.9)
  }
  for (const x of [4, 40]) {
    box(site, '#9ac071', x, 0.17, 33.83, 9, 0.39, 2.98, 0.18)
    for (let i = 0; i < 3; i++) tree(x - 2.8 + i * 2.8, 33.7, 1.15 + random())
  }
  for (let i = 0; i < 7; i++) tree(5 + i * 5.7, -0.79, 1.32 + random())
  const stands = group(site)
  for (let i = 0; i < 3; i++) {
    const n = 2 - i
    box(stands, '#ede6cd', 22, 0.16 + 0.19 * n, 35.28 - 0.69 * i, 25, 0.3 + 0.38 * n, 0.75)
    for (const d of [-1, 1])
      box(
        stands,
        i === 2 ? '#e8955e' : '#cf6544',
        22 + d * 6.24,
        0.35 + 0.38 * n,
        35.28 - 0.69 * i,
        10.7,
        0.14,
        0.68,
      )
  }
  for (let j = 0; j < 5; j++) box(stands, '#fff6de', 22, 0.08 + j * 0.21, 32.94 + j * 0.57, 1.55, 0.16, 0.7)
  batch(site)
  batch(byCourt)
  // Keep the visual embellishments out of the measurement. They never cast onto the court.
  const surface = paint(1536, 1536),
    map = pane(play, surface.tex, 22, 0.007, 17, 31, 32, false)
  map.rotation.x = -Math.PI / 2
  map.material.transparent = false
  map.material.depthWrite = true
  const warmFloor = paint(1024, 1024, (c, w) => {
    c.fillStyle = '#e3dbbc'
    c.fillRect(0, 0, w, w)
    for (let i = 0; i < 96; i++) {
      c.fillStyle = i % 3 ? '#e6dfc3' : '#ede6c9'
      c.fillRect(0, i * 11, w, 10)
    }
  }).tex
  const apron = pane(play, warmFloor, 22, -0.02, 17, 47.4, 37.6, true)
  apron.rotation.x = -Math.PI / 2
  return {
    world,
    baskets,
    surface,
    resize(y) {
      if (high !== y) {
        right.scale.y = y / 12
        high = y
      }
    },
    clock: clock,
    refresh(t) {
      const c = clock.c
      c.save()
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.fillStyle = '#fff4d6'
      c.beginPath()
      c.arc(120, 120, 77, 0, Math.PI * 2)
      c.fill()
      c.translate(120, 120)
      c.rotate(((t % 720) / 720) * Math.PI * 2)
      c.fillStyle = '#173d49'
      c.fillRect(-7, -64, 14, 72)
      c.rotate(((t % 60) / 60) * Math.PI * 2 - ((t % 720) / 720) * Math.PI * 2)
      c.fillRect(-4, -79, 8, 86)
      c.restore()
      clock.tex.needsUpdate = true
    },
  }
}
