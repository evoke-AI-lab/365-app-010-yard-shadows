import { $, btn, rect, pointer, line, dot, prepare, label, png, paper, download, sheet } from '../ui.js'
import { positions, reference, yearReview, otherFormation } from '../engines/formation.js'
import { calendar, hh, blocks } from '../engines/solar.js'

const dark = '#103c40',
  sea = '#005f58',
  warm = '#f9d79b',
  cream = '#fcfaf2',
  faint = '#446963'
const credit = '時間資料　香港天文台 SRS 2027　© 香港特別行政區政府及相關機構'
const color = (n) =>
  n === 0
    ? '#f2d69d'
    : n < 0.25
      ? '#cce5d3'
      : n < 0.5
        ? '#9cd4bf'
        : n < 0.75
          ? '#50b69d'
          : n < 1
            ? '#168573'
            : '#064f4b'
export const setting = (s) =>
  '(' +
  s.x +
  ', ' +
  s.y +
  ') m　' +
  (s.team ? s.team + ' 列 × ' + 24 / s.team + ' 排' : '單點') +
  '　右翼 ' +
  s.high +
  ' m　轉向 ' +
  s.rotation +
  '°'

function plan(c, s, data, i) {
  c.save()
  c.beginPath()
  c.rect(0, 0, 44, 34)
  c.clip()
  const result = i ? data.other : data.first
  rect(c, 0, 0, 44, 34, 0, '#ddd5be')
  rect(c, 7, 0, 30, 34, 0, '#e7b974')
  rect(c, 7.3, 7.5, 29.4, 19.0, 0.5, '#8abc9e')
  c.strokeStyle = '#fffff1'
  c.lineWidth = 0.16
  c.strokeRect(8.1, 9.5, 27.8, 15)
  c.beginPath()
  c.arc(22, 17, 2.1, 0, Math.PI * 2)
  c.stroke()
  for (const x of [8, 30]) c.strokeRect(x, 14, 6, 6)
  line(
    c,
    [
      [22, 9.5],
      [22, 24.5],
    ],
    '#fffdf0',
    0.16,
  )
  c.save()
  c.beginPath()
  for (const shade of result.shapes) {
    shade.forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y)))
    c.closePath()
  }
  c.fillStyle = '#183b60bc'
  c.fill()
  c.restore()
  for (const b of blocks(s)) {
    rect(c, b.x, b.y, b.w, b.d, 0.18, '#fff9e5')
    rect(c, b.x + 0.4, b.y + 0.4, b.w - 0.8, b.d - 0.8, 0.14, '#c6cbbf')
    for (let j = b.y + 1; j < b.y + b.d - 1; j += 2) rect(c, b.x + 1, j, b.w - 2, 0.58, 0, '#7b918d')
  }
  for (const seat of data.people) {
    const hit = i ? seat.b : seat.a
    const r = s.team ? 0.47 : 1.65
    dot(c, seat.x, seat.y, r, 'white')
    dot(c, seat.x, seat.y, r * 0.74, hit ? '#006554' : '#e64c1c')
    if (!s.team) dot(c, seat.x, seat.y, 0.4, 'white')
  }
  c.restore()
}
export function thumbnail(el, s, data, i) {
  const c = prepare(el, 44, 34, 9)
  plan(c, s, data, i)
}
const calendarPoint = (day) => {
  const v = calendar[day].date
  return [Number(v.slice(5, 7)), Number(v.slice(-2))]
}
function map(c, review, day) {
  rect(c, 0, 0, 1030, 462, 16, '#eef2ea')
  for (let m = 0; m < 12; m++) label(c, m + 1 + '月', 50, 61 + m * 33, 22, dark, 'right')
  for (let i of [1, 5, 10, 15, 20, 25, 31]) label(c, i + '日', 79 + (i - 1) * 30.8, 23, 20, faint, 'center')
  for (const [k, n] of review.counts.entries()) {
    const [m, d] = calendarPoint(k)
    const x = 79 + (d - 1) * 30.8,
      y = 61 + (m - 1) * 33
    rect(c, x - 13.6, y - 14.8, 27.2, 29.6, 4, color(n / review.total))
    if (k === day) {
      c.strokeStyle = '#c14a17'
      c.lineWidth = 4
      c.strokeRect(x - 15.2, y - 16.2, 30.4, 32.4)
      dot(c, x, y, 6, '#ffffff')
      dot(c, x, y, 3, '#b94211')
    }
  }
  label(c, '月', 36, 22, 19, faint, 'center')
}
function indexAt(canvas, e) {
  const box = canvas.getBoundingClientRect()
  const col = Math.round((((e.clientX - box.left) / box.width) * 1030 - 79) / 30.8) + 1
  const row = Math.round((((e.clientY - box.top) / box.height) * 462 - 61) / 33) + 1
  if (row < 1 || row > 12 || col < 1 || col > 31) return -1
  return calendar.findIndex((t) => +t.date.slice(5, 7) === row && +t.date.slice(-2) === col)
}
const caption = (r, n) => (r.total === 1 ? (n ? '有蔭' : '未能兩次都有蔭') : n + ' / 24')
function heading(s) {
  return '兩次都有蔭' + (s.team ? '的站位' : '')
}
function stat(r) {
  return r.total === 1
    ? '兩次都符合 ' + r.complete + ' 天'
    : '日均 ' +
        (r.counts.reduce((a, b) => a + b, 0) / r.counts.length).toFixed(1) +
        ' 人　全班 ' +
        r.complete +
        ' 天'
}
function fileCard(list, day) {
  const c = paper(1560, 285 + list.length * 650 + 175),
    current = list[0].s
  rect(c, 0, 0, c.canvas.width, c.canvas.height, 0, cream)
  label(c, 'DD365  /  010      地理探究', 60, 62, 27, sea)
  label(c, calendar[day].date, 1496, 62, 30, sea, 'right')
  label(c, '操場哪裏有遮蔭？', 60, 144, 62, dark, 'left', 740)
  label(c, hh(current.first) + '   ＋   ' + hh(current.other), 1496, 145, 41, dark, 'right')
  label(
    c,
    '每格代表一天。杏色表示所有站位都未能兩次有蔭，深綠色表示所有站位都能兩次有蔭。',
    60,
    224,
    29,
    faint,
  )
  for (const [j, { s, r, tag }] of list.entries()) {
    const top = 285 + 650 * j
    rect(c, 54, top, 1452, 626, 22, '#edf2ea')
    label(c, tag + '　' + setting(s), 89, top + 53, 30, dark, 'left', 640, 868)
    label(c, stat(r), 1462, top + 53, 34, sea, 'right', 710, 485)
    c.save()
    c.translate(75, top + 84)
    map(c, r, day)
    c.restore()
    const data = positions({ ...s, day })
    for (let i = 0; i < 2; i++) {
      const y = top + 94 + i * 260,
        x = 1140
      c.save()
      c.translate(x, y)
      c.scale(6.65, 6.65)
      plan(c, s, data, i)
      c.restore()
      const n = i ? data.b : data.a
      label(
        c,
        hh(i ? s.other : s.first) + '　' + (s.team ? n + ' / 24' : n ? '有蔭' : '有陽光'),
        x + 146,
        y + 242,
        22,
        dark,
        'center',
      )
    }
    label(c, '所選日期　' + heading(s) + '　' + caption(r, r.counts[day]), 94, top + 579, 30, sea)
  }
  label(
    c,
    '只比較兩個時刻的地面站位。校舍為虛構模型。全年包括假日，沒有計算整段小息的情況。',
    60,
    c.canvas.height - 102,
    27,
    dark,
  )
  label(c, credit, 60, c.canvas.height - 48, 23, faint)
  return c.canvas
}

export function annual(p, rec, onDate) {
  const saved = reference(p, rec),
    base = saved || otherFormation(p)
  const list = [p, base]
    .filter(Boolean)
    .map((s, i) => ({ s, r: yearReview(s), tag: i ? (saved ? '上次記錄' : '同位置換隊形') : '目前位置' }))
  let day = p.day
  const d = sheet(
    '全年遮蔭比較',
    `<div class="yearShade"><div class="between"><b>${hh(p.first)} 及 ${hh(p.other)}</b><input id="yearDate" aria-label="選擇比較日期" type="date" min="2027-01-01" max="2027-12-31"></div>
    <div class="sunKey"><span>${p.team ? '0 人' : '未符合'}</span>${(p.team ? [0, 0.15, 0.4, 0.65, 0.85, 1] : [0, 1]).map((v) => '<i style="background:' + color(v) + '"></i>').join('')}<span>${p.team ? '24 人' : '兩次有蔭'}</span></div>
    ${list
      .map(
        ({ s, r, tag }, i) => `<div><h3>${tag} <b>${stat(r)}</b></h3>
    <p class="muted">${setting(s)}</p><canvas id="heat${i}" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="365" aria-label="${tag} 2027 年逐日的雙時段遮蔭，左右鍵可逐日查看"></canvas><p class="yearResult" id="dayResult${i}" aria-live="polite"></p></div>`,
      )
      .join('')}
    <p class="muted">按方格或橫向拖動以逐日比較。每格只比較兩個時刻的地面站位，全年計入假日。${p.team ? '日均人數為每天兩次都有蔭的站位數總和除以 365。' : ''}${!base ? '先記錄位置，再移到另一處，便可比較兩張全年圖。' : !saved ? '兩幅圖的中心相同，只有隊形不同。' : ''}虛構校舍模型只供學習。${credit}</p></div>`,
    btn('yearCSV', '數據', 'Download') +
      btn('yearCard', '下載比較圖', 'Image') +
      btn('dateApply', '回到操場', 'Check', 'primary'),
    'annualSheet',
  )
  function show() {
    $('#yearDate', d).value = calendar[day].date
    list.forEach(({ s, r }, i) => {
      const heat = $('#heat' + i, d)
      map(prepare(heat, 1030, 462, 1.4), r, day)
      heat.setAttribute('aria-valuenow', day + 1)
      heat.setAttribute(
        'aria-valuetext',
        calendar[day].date + '，' + heading(s) + ' ' + caption(r, r.counts[day]),
      )
      $('#dayResult' + i, d).textContent =
        calendar[day].date + '　' + heading(s) + '　' + caption(r, r.counts[day])
    })
  }
  list.forEach((_, i) => {
    const c = $('#heat' + i, d)
    const jump = (t) => {
      if (Number.isInteger(t) && t >= 0 && t < calendar.length && t !== day) {
        day = t
        show()
      }
    }
    const pick = (e) => {
      const t = indexAt(c, e)
      jump(t)
      return t >= 0
    }
    pointer(c, pick, pick)
    c.onkeydown = (e) => {
      const t = {
        ArrowLeft: day - 1,
        ArrowDown: day - 1,
        ArrowRight: day + 1,
        ArrowUp: day + 1,
        Home: 0,
        End: calendar.length - 1,
        PageDown: Math.max(0, day - 7),
        PageUp: Math.min(calendar.length - 1, day + 7),
      }[e.key]
      if (Number.isInteger(t)) {
        e.preventDefault()
        jump(t)
      }
    }
  })
  $('#yearDate', d).onchange = (e) => {
    const i = calendar.findIndex((x) => x.date === e.target.value)
    if (i !== -1) day = i
    show()
  }
  $('[data-act=dateApply]', d).onclick = () => {
    d.close()
    onDate(day)
  }
  $('[data-act=yearCard]', d).onclick = () => png('2027-操場全年遮蔭比較', fileCard(list, day))
  $('[data-act=yearCSV]', d).onclick = () => {
    const lines = [
      '日期,方案,中心X m,中心Y m,每排人數,站位總數,右翼高 m,轉向 °,第一時刻,第二時刻,兩次都有蔭的站位數,資料來源',
    ]
    for (const t of calendar)
      for (const { s, r, tag } of list)
        lines.push(
          [
            t.date,
            tag,
            s.x,
            s.y,
            s.team || 1,
            r.total,
            s.high,
            s.rotation,
            hh(s.first),
            hh(s.other),
            r.counts[t.i],
            credit,
          ].join(','),
        )
    download('2027-操場全年遮蔭比較.csv', '\ufeff' + lines.join('\r\n'), 'text/csv')
  }
  show()
}
