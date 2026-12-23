import * as T from 'three'
import {
  v3,
  paint,
  rad,
  ink,
  atScreen,
  fitCamera,
  studio,
  rayToPlane,
  handleOrbit,
  glow,
} from './workshop.js'
import { shadow, solar, poleTrace, blocker, probe, hh, round1, calendar } from './solar.js'
import { schoolTeam, formationMark } from './school-team.js'
import { campusModel } from './campus-model.js'
import { surfacePaint } from './court.js'
import { prepare, rect, clamp, dot, label, line, poly, grad, reduce } from '../ui.js'
const W = 1000,
  H = 672
function tag(c, text, x, y, color = '#142e37', dark = false, sz = 20) {
  c.save()
  c.font = '650 ' + sz + 'px -apple-system,"PingFang HK",sans-serif'
  const w = c.measureText(text).width + sz * 1.46
  x = clamp(x, 10 + w / 2, W - 10 - w / 2)
  y = clamp(y, sz * 1.2, H - sz * 1.14)
  c.shadowColor = '#17354125'
  c.shadowBlur = 8
  c.shadowOffsetY = 3
  rect(c, x - w / 2, y - sz, w, sz * 2, sz * 0.56, color)
  c.shadowColor = 'transparent'
  label(c, text, x, y + 1, sz, dark ? '#18313a' : '#fff', 'center', 680, w - sz)
  c.restore()
}
function compass(c, yaw, rotation, small) {
  c.save()
  c.translate(58, 60)
  if (small) c.scale(1.19, 1.19)
  dot(c, 0, 0, 38, '#fffdf4e8')
  dot(c, 0, 0, 30, '#d8e5dd')
  dot(c, 0, 0, 28, '#ffffff')
  c.rotate(yaw - rotation * rad)
  poly(
    c,
    [
      [0, -26],
      [-8, 2],
      [8, 2],
    ],
    '#ce5131',
  )
  poly(
    c,
    [
      [0, 26],
      [-8, 2],
      [8, 2],
    ],
    '#183b47',
  )
  dot(c, 0, 0, 3, '#fcf7e7')
  const a = yaw - rotation * rad
  c.restore()
  label(
    c,
    'N',
    58 + Math.sin(a) * (small ? 54 : 46),
    60 - Math.cos(a) * (small ? 54 : 46),
    small ? 19 : 15,
    '#15363c',
    'center',
    750,
  )
}
function pin(c, point, color, small) {
  const [x, y] = point,
    z = small ? 1.14 : 1
  c.save()
  c.translate(x, y)
  c.scale(z, z)
  c.shadowColor = '#10202a66'
  c.shadowBlur = 8
  c.shadowOffsetY = 4
  c.beginPath()
  c.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2)
  c.fillStyle = '#092c374e'
  c.fill()
  c.strokeStyle = 'white'
  c.lineWidth = 2.3
  c.stroke()
  c.shadowBlur = 0
  c.shadowOffsetY = 0
  line(
    c,
    [
      [0, 0],
      [0, -33],
    ],
    '#fffbe9',
    4,
  )
  dot(c, 0, -39, 18, '#fffefa')
  dot(c, 0, -39, 14, color)
  dot(c, 0, -39, 5, '#fff')
  c.restore()
}
function dial(s) {
  const g = s.group(),
    stand = s.group(g)
  s.tube(g, '#315567', 0, -0.21, 0, 1, 0.36, 1, 128)
  s.tube(g, '#b78b58', 0, -0.065, 0, 1.01, 0.035, 1.01, 128)
  const pad = paint(1500, 1500),
    surface = s.pane(g, pad.tex, 0, 0.001, 0, 2, 2)
  surface.rotation.x = -Math.PI * 0.5
  surface.material.depthWrite = true
  const brass = new T.MeshStandardMaterial({ color: '#e9b167', roughness: 0.32, metalness: 0.28 })
  s.tube(stand, brass, 0, 0.5, 0, 0.017, 1, 0.012)
  s.ball(stand, '#e45b34', 0, 1, 0, 0.036)
  s.tube(stand, '#cb8c46', 0, 0.027, 0, 0.069, 0.054, 0.046)
  s.torus(g, brass, 0, 0.006, 0, 0.997, 0.013, 96).rotation.x = Math.PI * 0.5
  const camera = new T.OrthographicCamera(-1.69, 1.69, 1.137, -1.137, 0.001, 20)
  return {
    g,
    camera,
    render(p, c, orbit) {
      const { sun } = shadow(p),
        n = calendar[p.day].noon,
        r = Math.max(1.25, sun.len * 1.22),
        v = 1 / r
      const pen = pad.c,
        mm = 750
      pen.save()
      pen.clearRect(0, 0, 1500, 1500)
      pen.translate(mm, mm)
      pen.fillStyle = '#f6efdb'
      pen.beginPath()
      pen.arc(0, 0, mm, 0, Math.PI * 2)
      pen.fill()
      pen.clip()
      pen.strokeStyle = '#899b90'
      pen.lineWidth = 2
      for (let i = 1; i <= 6; i++) {
        pen.beginPath()
        pen.arc(0, 0, i * 120, 0, Math.PI * 2)
        pen.stroke()
      }
      for (let i = 0; i < 180; i++) {
        pen.rotate(Math.PI / 90)
        line(
          pen,
          [
            [0, 685],
            [0, i % 5 === 0 ? 726 : 702],
          ],
          '#452d1e',
          i % 5 === 0 ? 4 : 2,
        )
      }
      for (let i = 0; i < 4; i++) {
        const a = (i * 90 - p.rotation) * rad
        label(pen, 'NESW'[i], 635 * Math.sin(a), -635 * Math.cos(a), 44, '#6c5941', 'center', 720)
      }
      let pts = []
      for (let t = 450; t <= 1050; t += 3) {
        const a = solar(p.day, t, p.rotation)
        pts.push([mm * a.dx * v, mm * a.dy * v])
      }
      line(pen, pts, '#306e72', 5, [11, 9])
      for (let t = 480; t <= 1020; t += 60) {
        const a = solar(p.day, t, p.rotation)
        const [x, y] = [a.dx * mm * v, a.dy * mm * v]
        dot(pen, x, y, 12, '#0c807c')
        label(pen, t / 60, x, y - 37, 32, '#0f464d', 'center', 740)
      }
      const [x, y] = [sun.dx * mm * v, sun.dy * mm * v]
      line(
        pen,
        [
          [0, 0],
          [x, y],
        ],
        '#24425b',
        22,
      )
      dot(pen, x, y, 16, '#b13d21')
      dot(pen, x, y, 8, '#fffefa')
      pen.restore()
      pad.tex.needsUpdate = true
      stand.scale.y = v
      stand.scale.x = stand.scale.z = 0.88
      camera.zoom = orbit.zoom
      fitCamera(camera, v3(0, 0.12, 0), p.top ? 0 : orbit.a, p.top ? Math.PI / 2 - 0.0001 : orbit.el, 6)
      return { tip: atScreen(v3(0, v, 0), camera, W, H), end: atScreen(v3(x / mm, 0, y / mm), camera, W, H) }
    },
  }
}
export function heliograph(canvas, read, repaint, select, flatSelect) {
  const s = studio(1600, 1076, { shadows: true, repaint })
  if (!s) return
  const model = campusModel(s),
    { key, hemi } = s.lights(0xfffdf3, 0xb7d1e2, 2.06, 2.5)
  const d = dial(s)
  let showTeam,
    closeTeam = false,
    draggingTeam = null
  const bearing = (x) => clamp((22 - x) * 0.042, -0.25, 0.25)
  const fill = new T.DirectionalLight(0xdbf7ff, 0.74)
  fill.position.set(-10, 20, 40)
  s.scene.add(fill)
  const cam = new T.OrthographicCamera(-38, 38, 25.54, -25.54, 0.05, 260)
  const pov = new T.PerspectiveCamera(72, W / H, 0.014, 300)
  const start = () => ({ a: -0.27, el: 0.805, zoom: 1 })
  let flatView = false,
    orbit = start(),
    currentCam = cam,
    ground = false,
    path = true,
    previous = '',
    sightKey = '',
    lastMode = ''
  const direction = (sun) => v3(-sun.dx, 1, -sun.dy).normalize()
  const location = (p) => v3(p.x, 0, p.y)
  const make = (p, mobile) => {
    const scene = p.view === 'campus'
    if (!scene || p.top || p.both || p.team) ground = false
    if (!scene || p.top || !p.team) {
      closeTeam = false
      draggingTeam = null
    }
    if (p.team && !showTeam) showTeam = schoolTeam(model.world)
    model.baskets.visible = !p.team
    showTeam?.(p)
    if (lastMode !== p.view) {
      lastMode = p.view
      orbit = start()
    }
    const { sun, hit } = shadow(p)
    const current = scene && p.both ? shadow(p, p.first).hit && shadow(p, p.other).hit : hit
    const color = current ? '#066b65' : '#dc5c28'
    const sz = mobile ? 25 : 18
    const c = prepare(canvas, W, H, 1.6)
    const dusk = clamp(1 - sun.alt / 28, 0, 1)
    const bg = ground
      ? grad(c, 0, H, '#4475aa', '#8ac5e7', '#f5e9af')
      : grad(
          c,
          0,
          H,
          dusk > 0.5 ? '#ecd9bb' : '#add4d4',
          dusk > 0.5 ? '#fae9cf' : '#d9e9df',
          dusk > 0.5 ? '#e1d5c9' : '#c0d7d6',
        )
    rect(c, 0, 0, W, H, 0, bg)
    const dir = direction(sun)
    key.target.position.set(scene ? 22 : 0, 0, scene ? 17 : 0)
    key.target.updateMatrixWorld()
    key.position.copy(key.target.position).addScaledVector(dir, 65)
    key.color.set('#fff1ce').lerp(new T.Color('#ffac59'), dusk * 0.86)
    key.intensity = 2.48 - dusk * 0.62
    hemi.intensity = ground ? 2.5 : 2.18
    model.world.visible = scene
    d.g.visible = !scene
    const target = v3(22, 5.5, 17)
    let extras
    if (scene) {
      model.resize(p.high)
      const sig = [p.t, p.day, p.high, p.rotation, p.first, p.other, p.both].join()
      if (sig !== previous) {
        previous = sig
        surfacePaint(model.surface, p)
        model.refresh(p.t)
      }
      if (ground) {
        currentCam = pov
        const eye = location(p)
        eye.y = 0.036
        pov.position.copy(eye)
        pov.lookAt(eye.clone().add(dir))
        pov.updateMatrixWorld()
        glow(c, 500, 336, 240, '#ffe5a8bb')
        glow(c, 500, 336, 88, '#fffde599')
        dot(c, 500, 336, 34, '#fffdea')
      } else {
        const flat = p.top
        const a = flat ? 0 : closeTeam ? bearing(p.x) : orbit.a,
          el = flat ? Math.PI / 2 - 0.00001 : closeTeam ? 0.8 : orbit.el
        const near = Math.abs(Math.sin(a)),
          ac = Math.abs(Math.cos(a))
        const span = (48 * near + 39 * ac) * Math.sin(el) + (Math.max(p.high, 18) + 3.8) * Math.cos(el)
        const height = closeTeam
          ? p.team === 4
            ? 8.55
            : 7.2
          : Math.max(flat ? 42 : span * 0.99, (48 * ac + 39 * near) * 0.735)
        const width = (height * W) / H
        Object.assign(cam, {
          left: -width * 0.5,
          right: width * 0.5,
          top: height / 2,
          bottom: -height / 2,
          zoom: closeTeam ? 1 : orbit.zoom,
        })
        target.y = flat ? 0 : 5.7
        if (closeTeam) {
          // Move the camera with the group, with a short leash so the drag
          // direction is visible but no pupil can leave the stage for long.
          const dx = draggingTeam ? clamp((p.x - draggingTeam.x) * 0.5, -0.97, 0.97) : 0
          const dy = draggingTeam ? clamp((p.y - draggingTeam.y) * 0.5, -0.84, 0.84) : 0
          target.set(p.x - dx, 0.78, p.y - dy)
        }
        fitCamera(cam, target, a, el, 118)
        currentCam = cam
      }
    } else {
      extras = d.render(p, c, orbit)
      currentCam = d.camera
    }
    flatView = !s.frame(currentCam, c, W, H)
    if (flatView) {
      ground = false
      return false
    }
    if (scene) {
      const obstacle = blocker(p)
      if (ground) {
        if (!obstacle) {
          glow(c, 500, 336, 76, '#fff8a7aa')
          dot(c, 500, 336, 32, '#fffdeb')
        } else dot(c, 500, 336, 47, '#101d3922')
        c.beginPath()
        c.arc(500, 336, 48, 0, Math.PI * 2)
        c.strokeStyle = '#fff'
        c.lineWidth = 3
        c.stroke()
        for (const [x, y] of [
          [0, 1],
          [0, -1],
          [-1, 0],
          [1, 0],
        ])
          line(
            c,
            [
              [500 + x * 39, 336 + y * 39],
              [500 + x * 61, 336 + y * 61],
            ],
            '#ffffff',
            3,
          )
        tag(
          c,
          obstacle ? obstacle.name + '擋住太陽　·　離地 ' + round1(obstacle.h) + ' m' : '陽光直達地面',
          500,
          436,
          '#0e2b37e8',
          false,
          sz + 3,
        )
        tag(c, '模擬地面視角　·　仰角 ' + round1(sun.alt) + '°', 500, 606, '#f7fffee6', true, sz)
      } else {
        if (p.team) {
          formationMark(c, p, (x, z, h) => atScreen(v3(x, h, z), cam, W, H), mobile, closeTeam)
          compass(c, p.top ? 0 : closeTeam ? bearing(p.x) : orbit.a, p.rotation, mobile)
          return true
        }
        const here = location(p)
        const pt = atScreen(here, cam, W, H)
        if (path && !p.both && !p.top) {
          const maxHeight = obstacle ? obstacle.h : Math.min(18, 16 / (0.5 + sun.len))
          const end = location(p).addScaledVector(dir, maxHeight / dir.y)
          const endPt = atScreen(end, cam, W, H)
          const far = atScreen(end.clone().addScaledVector(dir, 18), cam, W, H)
          const beam = obstacle ? '#ffdb80' : '#ffdf75'
          line(c, [pt, endPt], '#1334485c', 6)
          line(c, [pt, endPt], beam, 3)
          if (obstacle) line(c, [endPt, far], '#fffbee96', 2, [7, 6])
          dot(c, endPt[0], endPt[1], 10, '#ffffff')
          dot(c, endPt[0], endPt[1], 7, '#e76d22')
          if (Math.hypot(pt[0] - endPt[0], pt[1] - endPt[1]) > 46) {
            const text = obstacle ? obstacle.name + '　' + round1(obstacle.h) + ' m' : '陽光直達'
            tag(c, text, endPt[0], endPt[1] - 37, '#183442ec', false, sz)
          }
        }
        pin(c, pt, color, mobile)
        if (p.both) {
          tag(
            c,
            current ? '兩次都有遮蔭' : '斜線區　·　兩次都有遮蔭',
            500,
            H - 37,
            '#0c3238eb',
            false,
            sz + 1,
          )
        } else {
          tag(c, hh(p.t) + '   ' + (hit ? '有蔭' : '有陽光'), 500, H - 38, '#103843ec', false, sz + 1)
        }
      }
    } else {
      const { tip, end } = extras
      if (!p.top && path)
        line(
          c,
          [
            [tip[0], tip[1]],
            [end[0], end[1]],
          ],
          '#df7036',
          3,
          [8, 5],
        )
      if (!p.top) tag(c, p.pole + ' m', tip[0], tip[1] - 32, '#193543e6', false, sz)
      tag(
        c,
        hh(p.t) + '  影長 ' + (sun.len * p.pole).toFixed(2) + ' m',
        500,
        H - 33,
        '#193543ed',
        false,
        sz + 2,
      )
    }
    if (!ground) compass(c, p.top ? 0 : orbit.a, p.rotation, mobile)
    return true
  }
  function home() {
    closeTeam = false
    ground = false
    orbit = start()
    repaint()
  }
  function zoom(f) {
    if (ground || flatView || closeTeam) return
    orbit.zoom = clamp(orbit.zoom * f, 0.78, 2.25)
    repaint()
  }
  function selectOnMap(e) {
    if (flatView) return flatSelect(e)
    const p = read()
    if (ground || p.view !== 'campus') return
    const q = rayToPlane(canvas, e, currentCam)
    if (q && q.x >= 6.5 && q.x <= 37.5 && q.z >= 2.5 && q.z <= 33) select(probe(q.x, q.z))
  }
  handleOrbit(canvas, {
    hit: selectOnMap,
    start(event) {
      if (flatView || !closeTeam) return
      const camera = currentCam.clone()
      const origin = rayToPlane(canvas, event, camera)
      const { x, y } = read()
      if (origin) draggingTeam = { camera, origin, x, y }
    },
    end() {
      if (draggingTeam) {
        draggingTeam = null
        repaint()
      }
    },
    drag(x, y, e) {
      if (flatView) return flatSelect(e)
      if (ground) return
      if (closeTeam) {
        if (!draggingTeam) return
        const { camera, origin, x, y } = draggingTeam
        const q = rayToPlane(canvas, e, camera)
        if (!q) return
        const next = probe(x + q.x - origin.x, y + q.z - origin.z)
        if (next.x !== read().x || next.y !== read().y) select(next)
        return
      }
      if (read().top) selectOnMap(e)
      else {
        orbit.a -= x * 4.28
        orbit.el = clamp(orbit.el + y * 2.2, 0.25, 1.53)
        repaint()
      }
    },
    zoom,
    home,
  })
  return {
    make,
    home,
    zoom,
    angle() {
      return orbit.a
    },
    get ground() {
      return ground
    },
    get path() {
      return path
    },
    get closeTeam() {
      return closeTeam
    },
    view() {
      if (read().team) {
        closeTeam = !closeTeam
        repaint()
        return
      }
      ground = !ground
      repaint()
    },
    route() {
      path = !path
      repaint()
    },
    dispose: s.dispose,
  }
}
