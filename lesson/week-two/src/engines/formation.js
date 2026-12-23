// A seat is a ground sample, not a heat/safety assessment of a pupil.
// Keep the whole rectangle on the same half-metre grid as single-point observations.
import { shadow, inside, calendar } from './solar.js'
const limit = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
export function anchor(s) {
  const w = s.team ? (s.team - 1) * 0.5 : 0,
    d = s.team ? (24 / s.team - 1) * 0.5 : 0
  return { x: limit(s.x, 7.5 + w, 36.5 - w), y: limit(s.y, 3.5 + d, 32.5 - d) }
}
export function seats(s) {
  const { x, y } = anchor(s)
  if (!s.team) return [{ x, y }]
  return Array.from({ length: 24 }, (_, i) => ({
    x: x + (i % s.team) - (s.team - 1) * 0.5,
    y: y + Math.floor(i / s.team) - (24 / s.team - 1) * 0.5,
  }))
}
const coverage = (shapes, seat) => shapes.some((shape) => inside(shape, seat.x, seat.y))
export function positions(s, detail = true) {
  const first = shadow(s, s.first),
    other = shadow(s, s.other)
  const current = !detail || s.both ? null : s.first === s.t ? first : s.other === s.t ? other : shadow(s)
  let a = 0,
    b = 0,
    count = 0,
    now = 0
  const people = seats(s)
  for (const seat of people) {
    seat.a = coverage(first.shapes, seat)
    seat.b = coverage(other.shapes, seat)
    seat.both = seat.a && seat.b
    seat.hit = current ? coverage(current.shapes, seat) : seat.both
    a += Number(seat.a)
    b += Number(seat.b)
    count += Number(seat.both)
    now += Number(seat.hit)
  }
  return { people, a, b, count, now, total: people.length, first, other }
}
export function yearReview(s) {
  const counts = calendar.map(({ i }) => positions({ ...s, day: i }, false).count)
  const total = s.team ? 24 : 1
  return { counts, total, complete: counts.filter((n) => n === total).length }
}
export function sameSetup(a, b) {
  return ['x', 'y', 'high', 'rotation'].every((k) => a[k] === b[k]) && (a.team || 0) === (b.team || 0)
}
export function reference(s, rec) {
  return (
    rec
      .slice()
      .reverse()
      .find(
        (r) =>
          r.view === 'campus' &&
          r.first === s.first &&
          r.other === s.other &&
          !!s.team === !!r.team &&
          !sameSetup(r, s),
      ) || null
  )
}

// Compare at the same centre only if both formations fit. Never silently
// translate a class at the edge of the court just to produce a second chart.
export function otherFormation(s) {
  if (!s.team) return null
  const next = { ...s, team: s.team === 6 ? 4 : 6 }
  const { x, y } = anchor(next)
  return x === s.x && y === s.y ? next : null
}
