import { shadow, blocks } from './solar.js'
import { rng } from './workshop.js'
function trace(c, points) {
  c.beginPath()
  for (const [x, z] of points) c.lineTo(x, z)
  c.closePath()
}
function court(c) {
  const rand = rng(8)
  c.save()
  c.fillStyle = '#d87754'
  c.fillRect(5, -1, 34, 36)
  c.fillStyle = '#ce6645'
  c.fillRect(6, 1, 32, 6.6)
  c.fillRect(6, 27.1, 32, 6)
  c.fillStyle = '#e68a61'
  c.fillRect(6, 30.9, 32, 2.1)
  c.fillStyle = '#40988a'
  c.fillRect(6.9, 7.6, 30.2, 19.5)
  c.fillStyle = '#329189'
  c.fillRect(8, 9.5, 28, 15)
  const arc = (x, y, r, a = 0, b = 2 * Math.PI) => {
    c.beginPath()
    c.arc(x, y, r, a, b)
    c.stroke()
  }
  c.lineCap = 'round'
  c.lineWidth = 0.105
  c.strokeStyle = '#ffeaca'
  for (let i = 0; i < 5; i++) {
    c.beginPath()
    c.moveTo(6.5, 27.3 + i * 1.26)
    c.lineTo(37.5, 27.3 + i * 1.26)
    c.stroke()
  }
  c.fillStyle = '#ffefcc'
  c.font = 'bold .78px Arial'
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  for (let i = 0; i < 4; i++) {
    c.fillText(i + 1, 12.6, 27.9 + i * 1.26)
    c.fillRect(13.7, 27.3, 0.11, 5)
  }
  for (const d of [1, -1]) {
    c.save()
    c.translate(22, 17)
    c.scale(d, 1)
    c.fillStyle = '#4785a0'
    c.beginPath()
    c.arc(-12.42, 0, 6.75, -Math.PI / 2, Math.PI / 2)
    c.lineTo(-14, 6.75)
    c.lineTo(-14, -6.75)
    c.fill()
    c.fillStyle = '#f2ac5c'
    c.fillRect(-14, -2.45, 5.8, 4.9)
    c.strokeStyle = '#fff9e9'
    c.strokeRect(-14, -2.45, 5.8, 4.9)
    arc(-8.2, 0, 1.8, -Math.PI / 2, Math.PI / 2)
    c.save()
    c.setLineDash([0.3, 0.25])
    arc(-8.2, 0, 1.8, Math.PI / 2, 1.5 * Math.PI)
    c.restore()
    arc(-12.42, 0, 6.75, -Math.PI / 2, Math.PI / 2)
    arc(-12.42, 0, 1.18, -Math.PI / 2, Math.PI / 2)
    for (const j of [1, -1]) {
      c.fillStyle = '#fff9e9'
      c.fillRect(-14, j * 6.75, 1.63, 0.1)
      for (let k = 0; k < 5; k++) c.fillRect(-12.4 + k * 0.82, j * 2.45, 0.089, 0.31 * j)
      c.fillRect(-3.2, j * 7.5, 0.082, 0.42 * j)
    }
    c.restore()
  }
  c.lineWidth = 0.124
  c.strokeStyle = '#fff9ed'
  c.strokeRect(8, 9.5, 28, 15)
  arc(22, 17, 1.84)
  c.fillStyle = '#fff9ed'
  c.fillRect(21.94, 9.4, 0.12, 15.2)
  for (let i = 0; i < 70000; i++) {
    c.fillStyle = i % 2 ? '#061e3318' : '#fff9e818'
    const n = 0.018 + rand() * 0.035
    c.fillRect(6.5 + rand() * 31, rand() * 33, n, n)
  }
  const wash = c.createLinearGradient(6, 0, 37, 0)
  for (const [k, t] of [
    [0, '#12325199'],
    [0.065, '#07353c1f'],
    [0.25, '#23463800'],
    [0.8, '#34424300'],
    [1, '#1123546e'],
  ])
    wash.addColorStop(k, t)
  c.fillStyle = wash
  c.fillRect(6, 0, 34, 35)
  c.restore()
}
let base
export function surfacePaint(surface, s) {
  let { canvas, c, tex } = surface
  const count = canvas.width
  if (!base) {
    base = document.createElement('canvas')
    base.width = base.height = count
    const pen = base.getContext('2d')
    pen.scale(count / 31, count / 32)
    pen.translate(-6.5, -1)
    court(pen)
  }
  c.save()
  c.drawImage(base, 0, 0)
  c.scale(count / 31, count / 32)
  c.translate(-6.5, -1)
  const actual = shadow(s)
  function add(shapes, color, offset = 0) {
    c.save()
    c.fillStyle = color
    c.beginPath()
    for (const pts of shapes) {
      pts.forEach(([x, y], i) => (i ? c.lineTo(x + offset, y) : c.moveTo(x + offset, y)))
      c.closePath()
    }
    c.fill()
    c.restore()
  }
  if (s.both) {
    const one = shadow(s, s.first),
      two = shadow(s, s.other)
    add(one.shapes, '#132e78a6')
    add(two.shapes, '#12685483')
    c.save()
    for (const z of [one, two]) {
      c.beginPath()
      for (const pts of z.shapes) {
        pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
        c.closePath()
      }
      c.clip()
    }
    c.fillStyle = '#0642565e'
    c.fillRect(6, 0, 33, 33)
    c.lineWidth = 0.145
    c.strokeStyle = '#faffd9e0'
    c.beginPath()
    for (let x = -28; x < 40; x += 0.8) {
      c.moveTo(x, 0)
      c.lineTo(x + 34, 34)
    }
    c.stroke()
    c.restore()
  } else {
    const evening = Math.max(0, 1 - actual.sun.alt / 36)
    if (evening > 0) {
      c.fillStyle = 'rgba(255,144,60,' + 0.35 * evening + ')'
      c.fillRect(5, 0, 34, 35)
    }
    add(actual.shapes, '#1029538d')
  }
  c.restore()
  tex.needsUpdate = true
}
