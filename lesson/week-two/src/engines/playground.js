import { formationMark } from './school-team.js'
import { blocks, calendar, solar, shadow, hh, poleTrace, round1 } from './solar.js'
import { dot, rect, poly, line, grad, clamp, prepare, label, paper, roundedClip } from '../ui.js'
const W = 1000,
  H = 672,
  pi = Math.PI
export function camera(top) {
  const map = (x, y, z = 0) => {
    if (top) return [500 + (x - 22) * 18.3, 25 + y * 18.3]
    const d = 1 - 0.009 * y - 0.005 * z
    return [500 + ((x - 22) * 14.55) / d, 192 + (8.1 * y - 8.3 * z) / d]
  }
  const inverse = ([u, v]) => {
    if (top) return [(u - 500) / 18.3 + 22, (v - 25) / 18.3]
    const y = (v - 192) / (8.1 + 0.009 * (v - 192))
    return [22 + ((u - 500) * (1 - 0.009 * y)) / 14.55, y]
  }
  return { map, inverse }
}
function pseudo(x) {
  const v = Math.sin(x * 1984 + 11.6) * 51712
  return v - Math.floor(v)
}
function cloud(c, x, y, w) {
  c.save()
  c.translate(x, y)
  c.scale(w / 120, w / 150)
  c.fillStyle = '#fffcead4'
  c.beginPath()
  c.moveTo(-77, 0)
  c.quadraticCurveTo(-62, -12, -40, -13)
  c.bezierCurveTo(-36, -34, -16, -29, -13, -26)
  c.bezierCurveTo(6, -63, 37, -45, 39, -21)
  c.quadraticCurveTo(64, -18, 73, 0)
  c.closePath()
  c.fill()
  c.restore()
}
function skyline(c, sun) {
  const dawn = clamp((sun.alt - 8) / 25, 0, 1)
  rect(c, 0, 0, W, H, 0, grad(c, 0, 340, '#67b2da', '#d8f0ec', '#c5dfd0'))
  if (dawn < 1) rect(c, 0, 0, W, H, 0, 'rgba(255,184,119,' + (1 - dawn) * 0.62 + ')')
  cloud(c, 383, 87, 148)
  cloud(c, 672, 78, 82)
  cloud(c, 966, 99, 92)
  for (let i = 0; i < 2; i++) {
    const ps = [[0, 300]]
    for (let j = 0; j <= 64; j++) {
      const t = j / 64
      ps.push([
        W * t,
        130 + i * 34 + 22 * Math.sin(t * 16 + i) + Math.sin(t * 35) * 10 + pseudo(j + 333 * i) * 9,
      ])
    }
    ps.push([W, 300])
    poly(c, ps, i ? '#6faba7' : '#95c6c1')
  }
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 35; j++) {
      const x = j * 32 - i * 22,
        y = 114 + 67 * i + pseudo(i * 132 + j) * 50,
        z = 17 + pseudo(j * 2) * 39
      const col = i ? ['#9ac1bf', '#abcac0', '#93aeb1'] : ['#e4decd', '#afcbd4', '#e0d7bf']
      rect(c, x, y, z, 220, 0, col[j % 3])
      rect(c, x, y, z * 0.22, 190, 0, i ? '#82adaf' : '#9cbabb')
      for (let w = 0; w + 4 < z; w += 7)
        for (let f = 0; f < 14; f++) rect(c, x + 2 + w, y + 4 + f * 7, 4, 3, 0, '#527e894e')
      rect(c, x + z * 0.3, y - 6, z * 0.4, 8, 1, '#a7c4bc')
    }
  rect(c, 0, 239, W, H - 239, 0, grad(c, 239, 420, '#9fcaa8', '#82b99a', '#73a380'))
  for (let j = 0; j < 140; j++) {
    let x = 1 + pseudo(313 * j) * 1003,
      y = 202 + pseudo(122 + j) * 400,
      r = 11 + pseudo(j + 233) * 21
    if (y < 276 || x < 140 || x > 860) {
      dot(c, x, y, r, '#387e70')
      dot(c, x - r * 0.22, y - r * 0.27, r * 0.82, '#5c9f75')
      dot(c, x - r * 0.15, y - r * 0.49, r * 0.52, '#83b970')
    }
  }
}
function flat(map, x, y, w, d, h = 0) {
  return [
    [x, y],
    [x + w, y],
    [x + w, y + d],
    [x, y + d],
  ].map((a) => map(...a, h))
}
function school(c, map, b, j, top, sun) {
  const { x, y, w, d, h } = b,
    sideColor = j === 2 ? (sun.dx >= 0 ? '#ffedc3' : '#b5cecc') : sun.dx <= 0 ? '#ffeac3' : '#b6d0ce',
    panel = j === 2 ? '#d4704b' : '#418d8d'
  const face = (a, p, q, r, color) => poly(c, [a, p, q, r], color)
  if (!top) {
    const end = y + d,
      levels = Math.max(1, Math.round(h / 3)),
      side = j === 0 ? x + w : x
    const wall = (x1, x2, h1, h2, col) =>
      face(map(x1, end, h1), map(x2, end, h1), map(x2, end, h2), map(x1, end, h2), col)
    const east = (a, z, y1, y2, col) =>
      face(map(side, y1, a), map(side, y2, a), map(side, y2, z), map(side, y1, z), col)
    east(0, h, y, end, sideColor)
    wall(x, x + w, 0, h, '#f1ddb5')
    for (let i = 0; i < levels; i++) {
      let a = (i * h) / levels,
        q = h / levels
      east(a, a + 0.24, y, end, panel)
      let bays = Math.round(d / 2.9)
      for (let k = 0; k < bays; k++) {
        let y1 = y + ((k + 0.11) * d) / bays,
          y2 = y + ((k + 0.9) * d) / bays
        east(a + 0.7, a + q - 0.33, y1, y2, '#154956')
        east(a + 0.75, a + q - 0.48, y1 + 0.17, (y1 + y2) / 2 - 0.04, '#40788a')
        east(a + 1.3, a + q - 0.43, (y1 + y2) / 2 + 0.1, y2 - 0.1, '#789d9f')
        east(a + q - 0.4, a + q - 0.23, y1 - 0.23, y2 + 0.23, '#719994')
      }
      east(a + 0.53, a + 0.7, y, end, '#f4efcc')
      if (j !== 1) {
        wall(x, x + w, a, a + 0.35, panel)
        wall(x + 0.46, x + w - 0.46, a + 0.89, a + q - 0.5, '#f5f2dc')
        for (let k = 0; k < 3; k++) {
          const u = x + 0.68 + 1.6 * k
          wall(u, u + 1.37, a + 1, a + q - 0.61, '#20516a')
          wall(u + 0.06, u + 0.62, a + 1.18, a + q - 0.72, '#6ca3a9')
        }
        wall(x + 0.62, x + w - 0.62, a + 0.78, a + 0.96, '#b57650')
      } else {
        for (let l = 0; l < 11; l++) {
          const u = x + 0.5 + l * 2.51
          wall(u, u + 2.2, 0, h - 0.56, l === 5 ? '#456575' : '#2d5e6b')
          wall(u + 0.15, u + 1.95, 1.44, h - 0.7, '#8cbdc1')
        }
        const [cx, cy] = map(22, end, h * 0.58)
        dot(c, cx, cy, 17, '#235059')
        dot(c, cx, cy, 14, '#fffbdf')
        const angle = ((sun.minute % 720) * Math.PI) / 360,
          minute = ((sun.minute % 60) * Math.PI) / 30
        line(
          c,
          [
            [cx + 8 * Math.sin(angle), cy - 8 * Math.cos(angle)],
            [cx, cy],
            [cx + 11 * Math.sin(minute), cy - 11 * Math.cos(minute)],
          ],
          '#163342',
          2,
        )
      }
    }
    if (j !== 1) wall(x + 0.2, x + 0.42, 0, h, '#f8f0d4')
  }
  poly(c, flat(map, x, y, w, d, h), '#fff5d9')
  poly(c, flat(map, x + 0.25, y + 0.25, w - 0.5, d - 0.5, h), '#9eb9b7')
  poly(c, flat(map, x + 0.37, y + 0.44, w - 0.63, d - 0.77, h), '#c8d8ce')
  if (j !== 1) {
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 2; k++) {
        let X = x + 0.7 + k * 2.4,
          Y = y + 1.7 + i * 3.1
        poly(c, flat(map, X, Y, 2.1, 2.76, h), '#49717f')
        for (let r = 0; r < 4; r++)
          line(c, [map(X, Y + 0.22 + r * 0.67, h), map(X + 2.1, Y + 0.22 + r * 0.67, h)], '#83a6ac', 0.9)
      }
    for (let k = 0; k < 2; k++) {
      const cx = x + 0.8 + k * 2.4,
        cy = y + d - 4
      poly(c, flat(map, cx, cy, 2, 2, h), '#eae6ce')
      const [a, b] = map(cx + 1, cy + 1, h)
      dot(c, a, b, 10, '#6c8e8f')
      dot(c, a, b, 6, '#b3c5b7')
    }
  }
}
function court(c, map) {
  poly(c, flat(map, 0, 0, 44, 34), '#eee1bd')
  poly(c, flat(map, 7, 3, 30, 30), '#c97958')
  for (let k = 0; k <= 3; k++) {
    const y = 4 + k * 0.71
    line(c, [map(7, y), map(37, y)], '#f2d6ba', 1.6)
    line(c, [map(7, 32 - k * 0.71), map(37, 32 - k * 0.71)], '#f2d6ba', 1.6)
  }
  poly(c, flat(map, 7.2, 7, 29.6, 21), '#398e85')
  const color = '#fffae1'
  const oval = (X, Y, r, a = 0, b = 2 * pi) =>
    Array.from({ length: 55 }, (_, i) =>
      map(X + r * Math.cos(a + ((b - a) * i) / 54), Y + r * Math.sin(a + ((b - a) * i) / 54)),
    )
  const loop = (p) => line(c, p.concat([p[0]]), color, 2)
  poly(c, flat(map, 8.5, 10, 27, 15), '#529fa0')
  loop(flat(map, 8.5, 10, 27, 15))
  line(c, [map(22, 10), map(22, 25)], color, 2)
  loop(oval(22, 17.5, 1.8))
  for (let j of [0, 1]) {
    const x = [8.5, 30.5][j],
      cx = [13.5, 30.5][j]
    poly(c, flat(map, x, 15, 5, 5), '#257678')
    loop(flat(map, x, 15, 5, 5))
    loop(oval(cx, 17.5, 1.8))
    line(c, oval([9.6, 34.4][j], 17.5, 6.7, (j ? 0.5 : -0.5) * pi, (j ? 1.5 : 0.5) * pi), color, 2)
  }
  for (let j of [0, 1])
    for (let i = 0; i < 5; i++) {
      const x = [7.2, 35.9][j],
        y = 5.6 + i * 5.9
      poly(c, flat(map, x, y, 0.86, 2.75), '#c5ae76')
      for (let k = 0; k < 3; k++) poly(c, flat(map, x + k * 0.29, y, 0.22, 2.55), '#874b32')
    }
}
function baskets(c, map, top) {
  for (const j of [-1, 1]) {
    const x = 22 + j * 13.15
    const [u, v] = map(x, 17.5, 3.05)
    if (!top) {
      line(c, [map(x + j * 0.7, 17.5), map(x + j * 0.7, 17.5, 3.4), [u, v]], '#173b46', 5)
      poly(c, [map(x, 16.5, 2.9), map(x, 18.5, 2.9), map(x, 18.5, 4.15), map(x, 16.5, 4.15)], '#fffbdf')
    }
    c.beginPath()
    c.ellipse(u - j * 5, v, 5, 3, 0, 0, 2 * pi)
    c.strokeStyle = '#e36230'
    c.lineWidth = 2.4
    c.stroke()
  }
}
function pathOf(c, p) {
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.closePath()
}
function pin(c, x, y, ink, large = false) {
  const k = large ? 1.23 : 1
  c.save()
  c.translate(x, y)
  c.scale(k, k)
  c.beginPath()
  c.ellipse(0, 2, 19, 9, 0, 0, 2 * pi)
  c.strokeStyle = '#fffde3'
  c.lineWidth = 3
  c.stroke()
  c.shadowColor = '#10243680'
  c.shadowBlur = 12
  c.fillStyle = ink
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(-4, -10, -20, -19, -20, -34)
  c.arc(0, -34, 20, pi, 2 * pi)
  c.bezierCurveTo(20, -19, 4, -10, 0, 0)
  c.closePath()
  c.fill()
  c.stroke()
  c.shadowBlur = 0
  dot(c, 0, -34, 8, '#fffde4')
  c.restore()
}
function compass(c, s) {
  const x = 66,
    y = 65
  dot(c, x, y, 45, '#102e3bcb')
  c.save()
  c.translate(x, y)
  c.rotate((-s.rotation * pi) / 180)
  poly(
    c,
    [
      [-8, 0],
      [0, -22],
      [8, 0],
    ],
    '#ffb16b',
  )
  poly(
    c,
    [
      [-8, 0],
      [0, 17],
      [8, 0],
    ],
    '#cee6e1',
  )
  c.rotate((s.rotation * pi) / 180)
  label(
    c,
    'N',
    -Math.sin((s.rotation * pi) / 180) * 31,
    -Math.cos((s.rotation * pi) / 180) * 31,
    15,
    '#ffead6',
    'center',
  )
  c.restore()
}
function playground(c, s, active, mobile) {
  const { map } = camera(s.top),
    { sun, hit, shapes } = active
  if (!s.top) skyline(c, sun)
  else rect(c, 0, 0, W, H, 0, '#b3cabb')
  if (!s.top) poly(c, [map(0, 34), map(44, 34), map(44, 34, -1.4), map(0, 34, -1.4)], '#b3926c')
  court(c, map)
  c.save()
  c.beginPath()
  pathOf(c, flat(map, 0, 0, 44, 34))
  c.clip()
  function shade(p, col) {
    c.beginPath()
    for (const h of p)
      pathOf(
        c,
        h.map(([x, y]) => map(x, y)),
      )
    c.fillStyle = col
    c.fill()
  }
  if (!s.both) shade(shapes, '#10265182')
  else {
    const p = shadow(s, s.first).shapes,
      q = shadow(s, s.other).shapes
    shade(p, '#1b2e6555')
    shade(q, '#15234c55')
    c.save()
    for (const group of [p, q]) {
      c.beginPath()
      for (const h of group)
        pathOf(
          c,
          h.map(([x, y]) => map(x, y)),
        )
      c.clip()
    }
    rect(c, 0, 0, W, H, 0, '#0d4449b0')
    for (let i = -H; i < W; i += 16)
      line(
        c,
        [
          [i, 0],
          [i + H, H],
        ],
        '#9bfde8bd',
        3,
      )
    c.restore()
  }
  c.restore()
  const b = blocks(s)
  for (const i of [1, 0, 2]) school(c, map, b[i], i, s.top, sun)
  baskets(c, map, s.top)
  if (s.team) {
    formationMark(c, s, map, mobile)
    return
  }
  let [x, y] = map(s.x, s.y)
  const insideBoth = s.both && shadow(s, s.first).hit && shadow(s, s.other).hit
  pin(c, x, y, (s.both ? insideBoth : hit) ? '#006c62' : '#ff7735', mobile)
  if (!s.top) {
    rect(c, 354, 598, 292, 49, 22, '#0c303ac4')
    label(
      c,
      s.both ? '斜線　兩次都有遮蔭' : hh(s.t) + '    ' + (hit ? '這裏有遮蔭' : '這裏有陽光'),
      500,
      623,
      mobile ? 27 : 23,
      '#f6fff4',
      'center',
      650,
    )
  }
}

function pole(c, s, active, mobile) {
  const { sun } = active,
    trace = poleTrace(s),
    k = clamp(
      Math.max((Math.abs(sun.dx) * s.pole) / 4.1, (Math.abs(sun.dy) * s.pole) / 3.4, s.pole / 3, 1),
      1,
      20,
    )
  let step = 98 / k
  const map = (x, y, z = 0) => [
    500 + (x - 22) * step,
    (s.top ? 340 : 381) + (y - 17) * step * (s.top ? 1 : 0.73) - z * step * (s.top ? 0 : 0.8),
  ]
  rect(c, 0, 0, W, H, 0, grad(c, 0, H, '#0e3c52', '#155966', '#1f7776'))
  const unit = k > 6 ? 5 : k > 2 ? 2 : 1
  for (let i = -12; i <= 12; i++) {
    const w = i === 0 ? 2 : 1,
      ink = i === 0 ? '#d4eeda77' : '#efffff30'
    line(c, [map(22 + i * unit, 17 - unit * 15), map(22 + i * unit, 17 + unit * 15)], ink, w)
    line(c, [map(22 - unit * 15, 17 + i * unit), map(22 + unit * 15, 17 + i * unit)], ink, w)
  }
  const [x0, y0] = map(22, 17),
    [u, v] = map(22 + s.pole * sun.dx, 17 + s.pole * sun.dy),
    [x, y] = map(22, 17, s.pole)
  for (let j = 1; j <= 3; j++) {
    c.beginPath()
    c.ellipse(x0, y0, step * j * unit, step * j * unit * (s.top ? 1 : 0.73), 0, 0, pi * 2)
    c.strokeStyle = '#f2fada42'
    c.setLineDash([4, 8])
    c.stroke()
    c.setLineDash([])
  }
  line(
    c,
    trace.map(({ x, y }) => map(x, y)),
    '#e5f6decc',
    3,
    [5, 7],
  )
  for (let i = 2; i < trace.length; i += 4) {
    const p = trace[i],
      [a, b] = map(p.x, p.y)
    dot(c, a, b, 5, '#b7ead9')
    if (i % 8 === 2 && a >= 48 && a <= 955 && b > 85 && b < 570)
      label(c, hh(p.sun.minute), a, b + 25, 18, '#d4fff1', 'center', 540)
  }
  c.lineCap = 'round'
  line(
    c,
    [
      [x0, y0],
      [u, v],
    ],
    '#051b30bb',
    21,
  )
  dot(c, u, v, 15, '#ffbd54')
  dot(c, u, v, 6, '#fff3ad')
  if (!s.top) {
    line(
      c,
      [
        [u, v],
        [x, y],
        [x + (x - u) * 6, y + (y - v) * 6],
      ],
      '#fad0739f',
      3,
      [10, 6],
    )
    line(
      c,
      [
        [x0, y0],
        [x, y],
      ],
      '#a46e32',
      19,
    )
    line(
      c,
      [
        [x0 - 3, y0],
        [x - 3, y],
      ],
      '#ffe8a6',
      12,
    )
    dot(c, x, y, 10, '#fffade')
  }
  dot(c, x0, y0, 5, '#fff5bf')
  const fmt =
    sun.len * s.pole < 1
      ? round1(sun.len * s.pole * 100) + ' cm'
      : Math.round(sun.len * s.pole * 100) / 100 + ' m'
  label(
    c,
    '桿高 ' + s.pole + ' m    /    每格 ' + unit + ' m',
    mobile ? 380 : 496,
    59,
    mobile ? 25 : 23,
    '#d0efe2',
    'center',
  )
  rect(c, 315, 586, 370, 63, 27, '#082a36e6')
  label(c, '影長   ' + fmt, 500, 619, 33, '#ffe9b9', 'center', 640)
}
export function drawCampus(canvas, s, mobile = false) {
  const ctx = prepare(canvas, W, H, 1.6)
  ctx.save()
  const active = shadow(s)
  if (s.view === 'pole') pole(ctx, s, active, mobile)
  else playground(ctx, s, active, mobile)
  compass(ctx, s)
  ctx.restore()
}
