import * as T from 'three'
import { positions } from './formation.js'
import { hh } from './solar.js'
import { rect, label, line, dot } from '../ui.js'

// Instanced scale figures: the base of each pupil coincides with one sample.
// The hats show its classification. The clothes and figures never cast model shadows.
export function schoolTeam(parent) {
  const group = new T.Group()
  parent.add(group)
  const matrix = new T.Object3D(),
    color = new T.Color()
  const parts = []
  const ball = new T.SphereGeometry(1, 14, 10)
  const tube = new T.CylinderGeometry(0.81, 1, 1, 12)
  function part(geo, ink, x, y, z, w, h, d, rot = 0, signal = false) {
    const mat = signal
      ? new T.MeshBasicMaterial({ color: 0xffffff })
      : new T.MeshStandardMaterial({ color: ink, roughness: 0.62 })
    const mesh = new T.InstancedMesh(geo, mat, 24)
    mesh.frustumCulled = false
    group.add(mesh)
    parts.push({ mesh, x, y, z, w, h, d, rot, signal })
  }
  const navy = '#163853',
    skin = '#db9454',
    white = '#fff4dc'
  // Contact at the feet anchors the figures. This decorative spot does not
  // enter the solar model, which tests only the low, left and right buildings.
  for (const [radius, opacity] of [
    [0.32, 0.13],
    [0.215, 0.16],
  ]) {
    const shade = new T.InstancedMesh(
      ball,
      new T.MeshBasicMaterial({ color: 0x142e37, transparent: true, opacity, depthWrite: false }),
      24,
    )
    shade.frustumCulled = false
    group.add(shade)
    parts.push({ mesh: shade, x: 0, y: 0.025, z: 0.04, w: radius, h: 0.009, d: radius * 0.75, rot: 0 })
  }
  for (const side of [-1, 1]) {
    part(ball, navy, 0.104 * side, 0.073, 0.045, 0.092, 0.069, 0.143)
    part(tube, skin, 0.097 * side, 0.29, 0, 0.06, 0.39, 0.063)
    part(tube, white, 0.097 * side, 0.16, 0, 0.065, 0.145, 0.066)
    part(ball, white, 0.225 * side, 0.812, 0, 0.088, 0.129, 0.106, 0.27 * side)
    part(ball, skin, 0.248 * side, 0.692, 0.05, 0.058, 0.135, 0.056, 0.21 * side)
    part(ball, navy, 0.085 * side, 1.146, 0.192, 0.018, 0.025, 0.012)
  }
  part(tube, navy, 0, 0.5, 0, 0.216, 0.218, 0.17)
  part(tube, white, 0, 0.765, 0, 0.22, 0.358, 0.172)
  part(ball, '#b54131', 0, 0.812, 0.157, 0.03, 0.095, 0.02)
  part(ball, skin, 0, 1.16, 0.007, 0.244, 0.262, 0.215)
  part(ball, '#33211e', 0, 1.227, -0.058, 0.255, 0.253, 0.215)
  part(ball, white, 0, 1.32, 0, 0.272, 0.097, 0.258)
  part(ball, white, 0, 1.41, 0, 0.279, 0.155, 0.255, 0, true)
  part(ball, white, 0, 1.335, 0.19, 0.233, 0.035, 0.173, 0, true)
  // A white disc on a shaded seat remains recognisable without hue.
  part(ball, '#fffefa', 0, 1.558, 0, 0.094, 0.036, 0.094)
  parts.at(-1).marker = true
  part(ball, '#512a21', 0, 1.085, 0.213, 0.043, 0.01, 0.01)
  part(ball, '#d59d60', 0, 1.129, 0.22, 0.028, 0.028, 0.026)
  let sig = ''
  return function move(p, supplied = null) {
    group.visible = !!p.team
    if (!p.team) return
    const n = [p.x, p.y, p.team, p.t, p.first, p.other, p.both, p.day, p.rotation, p.high].join()
    if (!supplied && sig === n) return
    sig = n
    const data = supplied || positions(p)
    for (const part of parts) {
      for (const [i, seat] of data.people.entries()) {
        const height = 1 + ((i % 5) - 2) * 0.018
        matrix.position.set(seat.x + part.x, part.y * height, seat.y + part.z)
        if (part.marker && !seat.hit) matrix.scale.setScalar(0.001)
        else matrix.scale.set(part.w, part.h * height, part.d)
        matrix.rotation.set(0, 0, part.rot)
        matrix.updateMatrix()
        part.mesh.setMatrixAt(i, matrix.matrix)
        if (part.signal) part.mesh.setColorAt(i, color.set(seat.hit ? '#02aa95' : '#ff832d'))
      }
      part.mesh.instanceMatrix.needsUpdate = true
      if (part.signal) part.mesh.instanceColor.needsUpdate = true
    }
  }
}
export function formationMark(c, p, map, mobile, close = false) {
  const data = positions(p)
  const points = data.people.map((t) => map(t.x, t.y, 0))
  const corner = [points[0], points[p.team - 1], points[23], points[24 - p.team]]
  c.save()
  if (!close) line(c, [...corner, corner[0]], '#f7fff4da', 3, [5, 4])
  if (!close) {
    for (const [i, q] of data.people.entries()) {
      const [x, y] = map(q.x, q.y, 1.39)
      dot(c, x, y, 6.45, '#fff9ee')
      dot(c, x, y, 5, q.hit ? '#006a61' : '#ee6c23')
      if (q.hit) dot(c, x, y, 1.7, '#fff')
    }
  }
  const caption = (p.both ? '兩次都有蔭　' : hh(p.t) + ' 有蔭　') + data.now + ' / 24'
  c.font = (mobile ? '680 29px ' : '680 22px ') + 'sans-serif'
  const w = c.measureText(caption).width + 48
  rect(c, 500 - w / 2, 599, w, 56, 21, '#08373df2')
  label(c, caption, 500, 628, mobile ? 29 : 22, '#ffffff', 'center', 680)
  c.restore()
}
