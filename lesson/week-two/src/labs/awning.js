import * as T from 'three'
import { studio, v3, atScreen, fitCamera, rayToPlane } from '../engines/workshop.js'
import { campusModel } from '../engines/campus-model.js'
import { schoolTeam } from '../engines/school-team.js'
import { surfacePaint } from '../engines/court.js'
import { size, roofH, project, zones } from '../engines/shade-plan.js'
import { label, rect, dot, line, paper } from '../ui.js'
import { hh } from '../engines/solar.js'
const W = 1440,
  H = 960
const colors = [
  ['#e27140', '#ffd78b', '#94361b'],
  ['#2a68c8', '#b8e5ff', '#164587'],
]
function addShadow(surface, p, data) {
  surfacePaint(surface, p)
  const { canvas, c, tex } = surface
  c.save()
  c.scale(canvas.width / 31, canvas.height / 32)
  c.translate(-6.5, -1)
  for (const [i, r] of p.awnings.entries()) {
    const roof = project(r, data.now.sun)
    c.setLineDash([0.27, 0.15])
    c.lineWidth = 0.084
    c.strokeStyle = '#fff9c8'
    c.fillStyle = '#152749bd'
    c.fillRect(roof.x - roof.w / 2, roof.y - roof.d / 2, roof.w, roof.d)
    c.strokeRect(roof.x - roof.w / 2, roof.y - roof.d / 2, roof.w, roof.d)
  }
  c.restore()
  tex.needsUpdate = true
}
function tents(s, m) {
  return [0, 1].map((i) => {
    const g = s.group(m.world),
      col = colors[i]
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        let x = 2.94 * a,
          z = 1.94 * b
        s.tube(g, '#ffffe9', x, roofH / 2, z, 0.051, roofH)
        s.tube(g, col[0], x, 0.23, z, 0.077, 0.46)
        s.rod(g, '#ffeacd', v3(x, 2.47, z), v3(x - a * 0.74, 3.14, z), 0.036)
      }
    for (let j = 0; j < 12; j++) {
      s.box(g, j % 3 === 0 ? col[1] : col[0], j * 0.5 - 2.75, roofH, 0, 0.501, 0.083, 4, 0.026)
      for (const k of [-1, 1])
        s.box(
          g,
          j % 3 === 0 ? '#fcf2cb' : col[0],
          j * 0.5 - 2.75,
          roofH - 0.12,
          1.99 * k,
          0.5,
          0.23,
          0.06,
          0.027,
        )
    }
    for (let k of [-1, 1]) s.box(g, col[1], 3 * k, roofH - 0.08, 0, 0.058, 0.18, 4)
    return g
  })
}
function paintGround(c, canvas, projected, people, p, active, both = false) {
  c.fillStyle = '#cfe2d9'
  c.fillRect(0, 0, W, H)
  const map = (x, y) => [720 + (x - 22) * 29, 480 + (y - 17) * 29],
    [x, y] = map(6.5, 1)
  rect(c, x - 10, y - 10, 31 * 29 + 20, 32 * 29 + 20, 16, '#faf1cc')
  c.drawImage(canvas, x, y, 31 * 29, 32 * 29)
  for (let i = 0; i < 3; i++) {
    const [u, v, a, b] = [
      [7, 3, 0, 28],
      [37, 4, 0, 27],
      [8, 1, 28, 0],
    ][i]
    let [k, j] = map(u, v)
    rect(c, k - (i ? 0 : 124), j - (i === 2 ? 0 : 0), a * 29 || 124, b * 29 || 56, 5, '#6a938c')
    for (let z = 0; z < 9; z++)
      rect(
        c,
        k + (i === 2 ? 12 + z * 91 : i === 0 ? -99 : 26),
        j + (i === 2 ? 13 : 12 + z * 88),
        67,
        i === 2 ? 28 : 45,
        4,
        '#afcac1',
      )
  }
  for (let [i, r] of p.awnings.entries()) {
    const [x, y] = map(r.x, r.y),
      [w, h] = size(r)
    c.save()
    c.setLineDash([14, 7])
    c.lineWidth = 7
    c.strokeStyle = colors[i][1]
    c.fillStyle = colors[i][2] + '5c'
    c.fillRect(x - w * 14.5, y - h * 14.5, w * 29, h * 29)
    c.strokeRect(x - w * 14.5, y - h * 14.5, w * 29, h * 29)
    c.restore()
  }
  for (const a of people) {
    const [u, v] = map(a.x, a.y)
    dot(c, u, v, 14, '#fffcdb')
    dot(c, u, v, 11, (both ? a.both : a.hit) ? '#006c59' : '#ed6921')
    if (both ? a.both : a.hit) dot(c, u, v, 5, 'white')
  }
  return map
}
export function canopyView(can, notify) {
  const c = can.getContext('2d')
  let model, scene, team, light, canopies, cam, surface, flat, camMap
  try {
    scene = studio(W, H, { shadows: true, repaint: notify })
    if (scene) {
      model = campusModel(scene)
      model.baskets.visible = false
      team = schoolTeam(model.world)
      canopies = tents(scene, model)
      light = scene.lights(0xfff5e6, 0xb3d5ef, 2.34, 2.4)
      cam = new T.OrthographicCamera(-27, 27, 18, -18, 0.1, 220)
      surface = model.surface
    }
  } catch {
    scene = null
  }
  if (!surface) {
    const painter = paper(1536, 1536)
    surface = { c: painter, canvas: painter.canvas, tex: {} }
  }
  function draw(p, data, mode, active) {
    const sun = data.now.sun,
      small = can.clientWidth < 560
    addShadow(surface, p, data)
    flat = mode === 1 || !scene?.available()
    if (!flat) {
      model.resize(p.high)
      model.refresh(p.t)
      team({ ...p, team: 4 }, data)
      canopies.forEach((g, i) => {
        let r = p.awnings[i]
        g.position.set(r.x, 0, r.y)
        g.rotation.y = r.turn ? Math.PI / 2 : 0
      })
      let { hemi, key } = light
      const direct = v3(-sun.dx, 1, -sun.dy).normalize()
      key.target.position.set(22, 0, 17)
      key.target.updateMatrixWorld()
      key.position.copy(key.target.position).addScaledVector(direct, 74)
      key.color.set('#fff6d9').lerp(new T.Color('#ff9261'), Math.max(0, 1 - sun.alt / 29) * 0.86)
      const fill = c.createLinearGradient(0, 0, 0, H)
      fill.addColorStop(0, sun.alt > 16 ? '#abcfcb' : '#ebc39e')
      fill.addColorStop(1, '#e8e3cd')
      c.fillStyle = fill
      c.fillRect(0, 0, W, H)
      const full = mode === 2
      cam.zoom = full ? 0.84 : 1.41
      fitCamera(cam, v3(22, full ? 5.5 : 1.65, 17.8), full ? -0.36 : -0.14, full ? 0.88 : 0.99, 110)
      if (!scene.frame(cam, c, W, H)) flat = true
      else camMap = (x, y, z = 0) => atScreen(v3(x, z, y), cam, W, H)
    }
    if (flat) camMap = paintGround(c, surface.canvas, null, data.people, p, active)
    for (let [i, r] of p.awnings.entries()) {
      const [x, y] = camMap(r.x, r.y, roofH + 0.36),
        a = i === active,
        s = small ? 38 : 28
      let boxY = Math.max(s + 4, y - (flat ? 100 : 55))
      line(
        c,
        [
          [x, y],
          [x, boxY],
        ],
        '#fffde9',
        3,
      )
      dot(c, x, y, 7, '#fffde9')
      dot(c, x, boxY, s + 5, '#fff9dd')
      dot(c, x, boxY, s, colors[i][2])
      if (a) {
        c.beginPath()
        c.arc(x, boxY, s + 10, 0, Math.PI * 2)
        c.lineWidth = 6
        c.strokeStyle = '#ffe371'
        c.stroke()
      }
      label(c, '甲乙'[i], x, boxY + 1, s * 1.16, '#fff', 'center', 800)
      handles[i] = [x, boxY]
    }
    for (let [k, [zx, zy]] of zones[p.mode].entries()) {
      const [x, y] = camMap(zx, zy, 1.1)
      const off = zx > 29 ? 1 : -1
      const px = x + off * (flat ? 95 : 115),
        py = y - 16
      const bubble = small ? 31 : 22
      rect(c, px - bubble, py - bubble, bubble * 2, bubble * 2, 11, '#102e37db')
      label(c, 'ABC'[k], px, py, bubble * 1.28, 'white', 'center', 800)
    }
    const sz = small ? 37 : 24
    rect(c, 22, 22, sz * 6.2, sz * 1.78, 14, '#102c36e3')
    label(
      c,
      hh(p.t) + '  ' + Math.round(sun.alt) + '°',
      22 + sz * 3.1,
      22 + sz * 0.9,
      sz,
      '#fffbe4',
      'center',
      680,
    )
    const origin = camMap(22, 17, 1),
      north = camMap(
        22 + Math.sin((p.rotation * Math.PI) / 180),
        17 - Math.cos((p.rotation * Math.PI) / 180),
        1,
      )
    c.save()
    c.translate(W - 68, 74)
    dot(c, 0, 0, small ? 51 : 43, '#fafff0e8')
    c.rotate(Math.atan2(north[1] - origin[1], north[0] - origin[0]) + Math.PI / 2)
    c.fillStyle = '#b33920'
    c.beginPath()
    c.moveTo(0, -33)
    c.lineTo(12, -5)
    c.lineTo(-12, -5)
    c.fill()
    label(c, '北', 0, 15, small ? 26 : 21, '#193d32', 'center', 780)
    c.restore()
    if (flat) {
      label(c, '俯視圖', 137, H - 88, sz, '#194e47', 'center', 700)
    }
  }
  const handles = []
  function locate(x, y, e, height = roofH) {
    if (flat) return { x: 22 + (x - 720) / 29, y: 17 + (y - 480) / 29 }
    const at = rayToPlane(can, e, cam, new T.Plane(v3(0, 1, 0), -height))
    return at ? { x: at.x, y: at.z } : null
  }
  return { locate, draw, handles, supported: () => !!scene?.available() }
}
