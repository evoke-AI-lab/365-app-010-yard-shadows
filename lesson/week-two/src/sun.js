// icons: RotateCw ScanEye ZoomIn ZoomOut Focus Orbit Sun CloudSun MapPin Map Locate Rotate3d ArrowUpDown PanelTop Clock3 History CalendarDays Move3d Building2 SunDim Moon Layers3 Compass Waves SunMedium
import {
  $,
  $$,
  btn,
  ico,
  tabs,
  sheet,
  board,
  tasks,
  shell,
  clamp,
  say,
  taskId,
  press,
  pointer,
  coords,
  shareImage,
  download,
  paper,
  label,
  rect,
  esc,
} from './ui.js'
import {
  hh,
  shadow,
  solar,
  calendar,
  spans,
  begin,
  scenarios,
  round1,
  probe,
  validSolar,
} from './engines/solar.js'
import { anchor, positions } from './engines/formation.js'
import { annual, thumbnail } from './labs/term.js'
import { heliograph } from './engines/heliograph.js'
import { blocker } from './engines/solar.js'
let globe,
  attempt = false
import { drawCampus, camera } from './engines/playground.js'
let p = begin(taskId()),
  rec = [],
  last = '',
  ranges = [],
  running = false,
  clock
const body = `<div class="lead"><div class="flex"><span id="dayTask" class="kicker"></span><h2 id="sunQ"></h2></div>${tabs(
  [
    ['campus', '選點'],
    ['team', '全班'],
    ['pole', '量影'],
  ],
  p.view,
  'view',
)}</div>
<div class="work"><div class="scene panel">
<div class="canview"><canvas id="school" tabindex="0" aria-label="示範校舍，觸摸操場選點或用方向鍵移動"></canvas></div>
<div class="view">${btn('ground', '地面視角', 'ScanEye')}${btn('top', '俯視', 'Map')}${btn('reset', '還原', 'RotateCcw', 'square icon-sm')}</div>
<div class="orbitBar" hidden>${btn('in', '放大', 'ZoomIn', 'square')}${btn('out', '縮小', 'ZoomOut', 'square')}${btn('home', '回到起始角度', 'Focus', 'square')}</div>
<div class="timebar">${btn('run', '播放日影', 'Play', 'square primary')}<span id="now" class="readtime"></span><div class="timeline"><input type="range" id="minutes" min="450" max="1050" step="1" aria-label="香港時間"><div class="rangeEnds"><span>07:30</span><span>12:30</span><span>17:30</span></div></div>${btn('step', '早一分鐘', 'Minus', 'square icon-sm', 'data-k="-1"')}${btn('step', '遲一分鐘', 'Plus', 'square icon-sm', 'data-k="1"')}</div>
</div>
<aside class="sunDay card"><div class="sectionA details">
<div class="sunHead between"><h3 id="pointState"></h3>${btn('settings', '調整模型', 'SlidersHorizontal', 'small')}</div>
<div id="placeDesc"></div>
<div id="campusOnly" class="details"><div class="agenda">${[0, 1].map((i) => `<button data-act="period" data-k="${i}"></button>`).join('')}</div>
<div class="between">${btn('both', '重疊兩個時段', 'Layers3', 'small soft flex')}${btn('settings', '改時間', 'Clock3', 'small')}</div>
<div id="teamPanel" hidden><div class="between"><span id="teamCaption"></span>${btn('turnClass', '轉換隊形', 'RotateCw', 'small')}</div><div class="teamKey"><span>綠色代表符合條件</span><span>橙色代表未符合</span></div></div>
<div id="timeInfo"><div class="smut"><b>此處的遮蔭時段</b><span id="minutesTotal"></span></div><div id="shadeStrip"></div><div class="smut"><span>07:30</span><span>17:30</span></div><p class="muted" id="strips"></p></div></div>
<div id="poleOnly" class="details"><div class="hint" id="poleHint"></div><label for="poleHeight" class="between"><b>桿高</b><input class="flex" type="range" id="poleHeight" min=".5" max="5" step=".5"><span id="poleVal"></span></label></div>
</div>
<div class="sectionB details divider"><div class="dateLine"><input id="sdate" type="date" min="2027-01-01" max="2027-12-31" aria-label="2027 年日期">${btn('noon', '前往日中天', 'Sun', 'soft')}</div>
<div class="rapid">${['春分', '夏至', '秋分', '冬至'].map((v, i) => btn('date', v, '', '', `data-k="${[79, 171, 265, 355][i]}"`)).join('')}</div>
<div class="tracking"><div><small class="muted">太陽仰角</small><span class="trackVal" id="alt"></span></div><div><small class="muted">太陽方位角</small><span class="trackVal" id="az"></span></div></div>
<div class="solarArc"><svg id="sunCurve" viewBox="0 0 336 55" role="img"></svg><div id="rises" class="weatherstrip"></div></div>
</div><div class="sectionC btnrow">${btn('record', '記錄', 'Plus', 'primary')}${btn('history', '比較', 'History')}${btn('year', '全年比較', 'CalendarDays', 'soft')}</div>
</aside></div>
<p class="footnote">${ico('Info', 15)}香港天文台 2027 年日出、日中天及日落資料。校舍為虛構模型，只計三幢建築物在平地上的投影。</p>`
function showArc() {
  const { rise, noon, set } = calendar[p.day]
  const pt = (t) => [
    12 + (312 * (t - rise)) / (set - rise),
    46 - 0.39 * Math.max(0, solar(p.day, t, p.rotation).alt),
  ]
  const d =
    'M' + Array.from({ length: 73 }, (_, i) => pt(rise + ((set - rise) * i) / 72).join(',')).join(' L')
  const [x, y] = pt(p.t),
    [n] = pt(noon)
  const curve = $('#sunCurve')
  curve.setAttribute('aria-label', '太陽仰角隨時間改變。香港時間 ' + hh(p.t) + '。')
  curve.innerHTML = `<defs><linearGradient id="solarGlow" x1="0" x2="0" y1="0" y2="1">
   <stop stop-color="#ffcc68" stop-opacity=".62"/><stop offset="1" stop-color="#ffebbb" stop-opacity=".2"/></linearGradient></defs>
   <path d="${d} L324 46 L12 46 Z" fill="url(#solarGlow)"/>
   <path d="${d}" fill="none" stroke="#b05221" stroke-dasharray="3 3" stroke-width="1.5"/>
   <path d="M4 46H332 M${n} 46V${pt(noon)[1]}" stroke="#7f695144" fill="none"/>
   <path d="M${x} ${y} V46" stroke="#be6423" stroke-width="1.5"/>
   <circle cx="${x}" cy="${y}" r="8" fill="#ffad27" stroke="#fff9ea" stroke-width="2"/>
   <circle cx="12" cy="46" r="3" fill="#bd8f5d"/><circle cx="324" cy="46" r="3" fill="#bd8f5d"/>`
}
function question() {
  return scenarios.find((t) => t[0] === p.key)
}
const key = (k) => $('[data-act="' + k + '"]')
const az = (x) => ['北', '東北', '東', '東南', '南', '西南', '西', '西北'][Math.round(x / 45) % 8]
const shadeText = (h) => (h ? '有蔭' : '有陽光')
const poleLength = (a, x) => {
  const n = a.len * x.pole
  return n < 1 ? round1(n * 100) + ' cm' : Math.round(n * 100) / 100 + ' m'
}
const phase = (x) =>
  x.view === 'pole'
    ? '桿高 ' + x.pole + ' m，影長 ' + poleLength(shadow(x).sun, x)
    : x.team
      ? '中心 (' + x.x + ', ' + x.y + ') · 每排 ' + x.team + ' 人 · 有蔭 ' + positions(x).now + ' / 24'
      : '位置 (' + x.x + ', ' + x.y + ') · ' + shadeText(shadow(x).hit)
let planSignature = ''
function draw() {
  if (p.team) Object.assign(p, anchor(p))
  const group = p.view === 'campus' && !!p.team
  const campus = p.view === 'campus',
    cal = calendar[p.day],
    active = shadow(p),
    { sun } = active
  const [id, name, q] = question()
  $('#dayTask').textContent = id + '　/　香港 ' + cal.date + '　·　' + name
  $('#sunQ').textContent = group
    ? hh(p.first) + ' 和 ' + hh(p.other) + '，24 人可以在哪裏集合，讓更多站位兩次都有遮蔭？'
    : id === 'S01' && campus
      ? hh(p.first) + ' 和 ' + hh(p.other) + '，站在哪裏兩次都有遮蔭？'
      : question()[8] === p.view
        ? q
        : campus
          ? '兩幢翼樓之間，哪裏有遮蔭？'
          : '同一根直桿的影長和方向怎樣改變？'
  if (!attempt) {
    attempt = true
    try {
      globe = heliograph(
        $('#school'),
        () => p,
        draw,
        (q) => {
          Object.assign(p, q)
          draw()
        },
        locate,
      )
    } catch (e) {
      console.warn('3D view unavailable', e.message)
    }
  }
  let interactive = false
  if (globe) {
    try {
      interactive = globe.make(p, innerWidth < 640)
    } catch (e) {
      console.warn('Switching to plan view', e.message)
      globe.dispose()
      globe = null
      pointer($('#school'), locate, locate)
    }
  }
  if (!interactive) drawCampus($('#school'), p, innerWidth < 640)
  const ground = interactive && globe.ground
  const obs = campus ? blocker(p) : null
  const close = group && interactive && globe.closeTeam
  $('.orbitBar').hidden = !interactive || ground || close
  key('ground').hidden = !interactive || !campus || (p.both && !group)
  press(key('ground'), group ? close : ground)
  const focusName = group ? (close ? '返回全景' : '近看隊伍') : ground ? '返回立體圖' : '地面視角'
  $('span', key('ground')).textContent = focusName
  key('ground').setAttribute('aria-label', focusName)
  $('#school').style.cursor = ground
    ? 'default'
    : interactive && !p.top
      ? 'grab'
      : campus
        ? 'crosshair'
        : 'default'
  $('#minutes').value = p.t
  $('#minutes').setAttribute('aria-valuetext', hh(p.t))
  $('#now').textContent = hh(p.t)
  $('#sdate').value = cal.date
  $('#campusOnly').hidden = !campus
  $('#poleOnly').hidden = campus
  const first = shadow(p, p.first),
    other = shadow(p, p.other)
  const team = campus ? positions(p) : null
  $('#pointState').textContent = group
    ? '兩次有蔭 ' + team.count + ' / 24'
    : campus
      ? p.both
        ? first.hit && other.hit
          ? '兩次都有遮蔭'
          : '試選另一點'
        : shadeText(active.hit)
      : '影長 ' + poleLength(sun, p)
  $('#placeDesc').textContent = group
    ? (close ? '拖動隊伍，或按地面選位。' : '按操場移動全班，俯視時可拖動。') +
      '中心 (' +
      p.x +
      ', ' +
      p.y +
      ') m'
    : campus
      ? (p.both
          ? '斜線標示兩次都有遮蔭的地方。'
          : ground
            ? obs
              ? obs.name + '擋住直射光。'
              : '太陽方向無阻擋。'
            : interactive && !p.top
              ? '拖動以旋轉，按操場選點。'
              : '按操場選擇另一點。') +
        '位置 (' +
        p.x +
        ', ' +
        p.y +
        ') m' +
        (p.high !== 12 || p.rotation ? '　右翼 ' + p.high + ' m · 順轉 ' + p.rotation + '°' : '')
      : '虛線連接影子的末端，相鄰兩個圓點相隔一小時。'
  key('settings').hidden = !campus
  $('#teamPanel').hidden = !group
  $('#timeInfo').hidden = group
  key('year').hidden = !campus
  if (group) $('#teamCaption').textContent = '每排 ' + p.team + ' 人，共 ' + 24 / p.team + ' 排'
  if (campus) {
    const planKey = [p.day, p.first, p.other, p.rotation, p.high, p.x, p.y, p.team].join()
    if (planSignature !== planKey) {
      planSignature = planKey
      $$('[data-act=period]').forEach((b, i) => {
        const covered = i ? team.b : team.a
        b.classList.toggle('inshadow', !!covered)
        b.innerHTML = `<canvas aria-hidden="true"></canvas><b>${hh(i ? p.other : p.first)}</b><span>${group ? covered + ' 人有蔭' : shadeText(!!covered)}</span>`
        thumbnail($('canvas', b), p, team, i)
      })
    }
    $$('[data-act=period]').forEach((b, i) => press(b, p.t === (i ? p.other : p.first) && !p.both))
    const sig = [p.day, p.x, p.y, p.high, p.rotation].join()
    if (!group && sig !== last) {
      ranges = spans(p)
      last = sig
      $('#minutesTotal').textContent = ranges.reduce((n, [a, b]) => n + b - a, 0) + ' 分鐘'
      $('#strips').textContent =
        ranges.map(([a, b]) => hh(a) + ' – ' + hh(b)).join('　/　') || '這段時間都有陽光直射。'
      $('#shadeStrip').innerHTML =
        ranges.map(([a, b]) => `<i style="left:${(a - 450) / 6}%;width:${(b - a) / 6}%"></i>`).join('') +
        '<b></b>'
    }
    if (!group) $('#shadeStrip b').style.left = (p.t - 450) / 6 + '%'
    press(key('both'), p.both)
    $('span', key('both')).textContent = p.both ? '返回單一時間' : '重疊兩個時段'
  } else {
    $('#poleHeight').value = p.pole
    $('#poleVal').textContent = p.pole + ' m'
    $('#poleHint').textContent =
      p.key === 'S07'
        ? p.t !== 900 || p.day !== 32
          ? '按「還原」返回 2 月 2 日下午三時。'
          : p.pole === 3
            ? '結果吻合！將 3.91 m 除以一米直桿的影長，可推算出桿高約為 3 m。'
            : '先量度一米直桿的影長，再推算多高的直桿才會投下 3.91 m 長的影子。可用下方的滑桿驗證。'
        : '日中天 ' +
          hh(cal.noon) +
          '，影長約 ' +
          poleLength(solar(p.day, cal.noon, p.rotation), p) +
          '。' +
          (sun.len * p.pole < 0.015
            ? '太陽接近頭頂，影向對細小差異敏感。'
            : '現時影子指向' + az(sun.az + 180) + '面。')
  }
  $('#alt').textContent = round1(sun.alt) + '°'
  $('#az').textContent = sun.len < 0.01 ? '近天頂' : (round1(sun.az) % 360) + '° ' + az(sun.az)
  showArc()
  $('#rises').innerHTML = [
    ['日出', cal.rise],
    ['日中天', cal.noon],
    ['日落', cal.set],
  ]
    .map(([k, v]) => `<div><small>${k}</small><b>${hh(v)}</b></div>`)
    .join('')
  $$('[data-act=date]').forEach((b) => press(b, +b.dataset.k === p.day))
  $$('[data-act=view]').forEach((b) => press(b, b.dataset.k === (group ? 'team' : p.view)))
  $('span', key('top')).textContent = p.top ? '立體' : '俯視'
  key('top').setAttribute('aria-label', p.top ? '立體' : '俯視')
  key('run').innerHTML = ico(running ? 'Pause' : 'Play')
  key('run').setAttribute('aria-label', running ? '暫停' : '播放日影')
  $('span', key('record')).textContent = group ? '記錄位置' : p.both ? '記錄兩次' : '記錄'
  key('record').setAttribute('aria-label', $('span', key('record')).textContent)
  $('span', key('history')).textContent = '比較 ' + rec.length
}
function stop() {
  running = false
  cancelAnimationFrame(clock)
  if (key('run')) {
    key('run').innerHTML = ico('Play')
    key('run').setAttribute('aria-label', '播放日影')
  }
}
function run() {
  if (running) return stop()
  running = true
  p.both = false
  const t0 = performance.now(),
    m = p.t >= 1050 ? 450 : p.t
  function go(t) {
    if (!running) return
    const n = clamp(m + Math.floor((t - t0) / 27), 450, 1050)
    if (n !== p.t || n === m) {
      p.t = n
      if (n === 1050) stop()
      draw()
    }
    if (running) clock = requestAnimationFrame(go)
  }
  clock = requestAnimationFrame(go)
}
function config() {
  stop()
  const lo = anchor({ ...p, x: 7.5, y: 3.5 }),
    hi = anchor({ ...p, x: 36.5, y: 32.5 })
  const d = sheet(
    '調整校園模型',
    `<div class="flow">
<p class="muted">${p.team ? '每個站位前後及左右相距一米。' : ''}校地 44 × 34 m。上方預設向北，左翼高 18 m，後方走廊高 4 m。平面位置由左上角起，向右、向下量。</p>
<div id="timeSelect">${['第一個時間', '第二個時間'].map((t, i) => `<label>${t}<input type="time" id="period${i}" value="${hh(i ? p.other : p.first)}" step="60" min="07:30" max="17:30"></label>`).join('')}</div>
${[
  ['high', '右翼高度', 3, 21, 1, ' m'],
  ['rotation', '校舍順時針轉向', 0, 355, 5, '°'],
  ['x', p.team ? '隊形中心 X' : '位置 X', lo.x, hi.x, 0.5, ' m'],
  ['y', p.team ? '隊形中心 Y' : '位置 Y', lo.y, hi.y, 0.5, ' m'],
]
  .map(
    ([id, title, a, b, z, u]) =>
      `<label for="v${id}"><div class="between">${title}<b id="out${id}">${p[id]}${u}</b></div><input id="v${id}" type="range" data-dim="${id}" data-unit="${u}" min="${a}" max="${b}" step="${z}" value="${p[id]}" class="stretch"></label>`,
  )
  .join('')}
<div class="muted">遮蔭時段按 07:30 至 17:30 每分鐘取樣，未計籃球架、樹、周邊大廈、天氣及地面高差。</div><p class="warm" role="alert" id="problem"></p></div>`,
    btn('use', '套用', 'Check', 'primary'),
  )
  $$('[data-dim]', d).forEach(
    (r) => (r.oninput = () => ($('#out' + r.dataset.dim).textContent = r.value + r.dataset.unit)),
  )
}
function setDay(day) {
  stop()
  const isNoon = p.t === calendar[p.day].noon
  p.day = day
  if (isNoon) p.t = calendar[p.day].noon
  if (!p.team) p.both = false
  draw()
}
function history() {
  sheet(
    '比較觀察',
    rec.length
      ? rec
          .map(
            (r, i) =>
              `<div class="noteRow between"><div><b>${calendar[r.day].date}　${hh(r.t)}</b><p>${phase(r)}</p><small class="muted">仰角 ${round1(shadow(r).sun.alt)}°　${r.view === 'campus' ? '右翼 ' + r.high + ' m，轉向 ' + r.rotation + '°' : az(shadow(r).sun.az + 180) + '面'}</small></div>${btn('recall', '重看', 'Eye', 'small', `data-k="${i}"`)}</div>`,
          )
          .join('')
      : '<p>選好時間和位置，再按「記錄」。試改變季節或加高校舍，然後返回這裏比較。</p>',
    rec.length ? btn('csv', '下載紀錄', 'Download', 'primary') : '',
  )
}
function seen() {
  return p.both ? [p.first, p.other].map((t) => ({ ...p, both: false, t })) : [{ ...p }]
}
function csv() {
  download(
    '日影觀察.csv',
    '\ufeff日期,香港時間,模式,位置X m,位置Y m,右翼高 m,轉向 °,有蔭點或人數,桿高 m,桿影長 m,仰角 °,太陽方位 °,日中天,時間資料來源及權屬\r\n' +
      (rec.length ? rec : seen())
        .map((r) => {
          const { sun, hit } = shadow(r)
          return [
            calendar[r.day].date,
            hh(r.t),
            r.view,
            ...(r.view === 'campus'
              ? [
                  r.x,
                  r.y,
                  r.high,
                  r.rotation,
                  r.team ? positions(r).now + '/24（每排' + r.team + '人）' : hit ? '有' : '無',
                  '',
                  '',
                ]
              : ['', '', '', r.rotation, '', r.pole, (sun.len * r.pole).toFixed(3)]),
            round1(sun.alt),
            round1(sun.az) % 360,
            hh(calendar[r.day].noon),
            '香港天文台 SRS 2027 © 香港特別行政區政府及相關機構。校舍為 DD365 教學模型。',
          ].join(',')
        })
        .join('\r\n'),
    'text/csv',
  )
}
function snap() {
  shareImage(
    $('#school'),
    calendar[p.day].date +
      '　' +
      (p.both
        ? hh(p.first) +
          ' ＋ ' +
          hh(p.other) +
          '　(' +
          p.x +
          ', ' +
          p.y +
          ') m　' +
          (p.team
            ? '兩次有蔭 ' + positions(p).count + '/24'
            : shadow(p, p.first).hit && shadow(p, p.other).hit
              ? '兩次都有遮蔭'
              : '未能兩次都有遮蔭')
        : hh(p.t) + '　' + phase(p)),
    p.view === 'campus'
      ? '示範校舍　右翼高 ' +
          p.high +
          ' m　轉向 ' +
          p.rotation +
          '°' +
          (p.both ? '　斜線代表共同遮蔭範圍' : '')
      : '太陽仰角 ' + round1(shadow(p).sun.alt) + '°　日中天 ' + hh(calendar[p.day].noon),
    '時間資料　香港天文台 SRS 2027　© 香港特別行政區政府及相關機構',
  )
}
function timing(t) {
  stop()
  p.t = clamp(t, 450, 1050)
  p.both = false
  draw()
}
function choose(i) {
  p = begin(i)
  draw()
}
shell({
  body,
  draw,
  before: stop,
  demo: [
    'S01',
    (actions) => {
      actions.view('team')
      p.x = 33
      p.y = 12
      draw()
      if (globe) actions.ground()
    },
  ],
  choices: () => tasks('日影探究', scenarios, p.key, choose, '更換題目會保留已記錄的觀察結果。'),
  project: () =>
    board(
      p.key,
      p.team ? '24 人在操場集合，怎樣排隊可讓更多站位在兩次小息都有遮蔭？' : question()[2],
      p.team
        ? '先選「全班」，選定位置再轉換隊形。預測哪種站法較好，然後按「全年比較」驗證。'
        : '先預測影子的方向，再選擇兩個時間或日期。記下你用作證據的兩個畫面。',
    ),
  actions: {
    top() {
      p.top = !p.top
      if (globe) globe.home()
      else draw()
    },
    home() {
      globe?.home()
    },
    in() {
      globe?.zoom(1.18)
    },
    out() {
      globe?.zoom(1 / 1.18)
    },
    ground() {
      p.top = false
      globe?.view()
    },
    reset() {
      stop()
      choose(p.key)
      globe?.home()
    },
    run,
    step(k) {
      timing(p.t + Number(k))
    },
    settings: config,
    use(k, b, d) {
      const a = ['#period0', '#period1'].map((t) => {
        const [h, m] = $(t).value.split(':')
        return 60 * Number(h) + Number(m)
      })
      if (!a.every((t) => Number.isInteger(t) && t >= 450 && t <= 1050) || a[0] === a[1]) {
        $('#problem').textContent = '請在 07:30 至 17:30 之間選擇兩個不同的時間。'
        return
      }
      for (let el of $$('[data-dim]', d)) p[el.dataset.dim] = +el.value
      if (p.t === p.first) p.t = a[0]
      else if (p.t === p.other) p.t = a[1]
      p.first = a[0]
      p.other = a[1]
      if (!p.team) p.both = false
      d.close()
      draw()
    },
    date(k) {
      setDay(+k)
    },
    noon() {
      timing(calendar[p.day].noon)
    },
    view(k) {
      stop()
      p.view = k === 'team' ? 'campus' : k
      p.team = k === 'team' ? 6 : 0
      p.both = !!p.team
      if (p.team) {
        p.top = false
        Object.assign(p, anchor(p))
      }
      if (globe) globe.home()
      else draw()
    },
    turnClass() {
      stop()
      p.team = p.team === 6 ? 4 : 6
      draw()
    },
    year() {
      stop()
      annual(p, rec, (day) => {
        setDay(day)
        p.both = true
        draw()
      })
    },
    period(k) {
      timing(+k ? p.other : p.first)
    },
    both() {
      stop()
      p.both = !p.both
      draw()
    },
    record() {
      stop()
      if (rec.length >= 45) return say('最多 45 組。請先匯出。')
      const additions = seen().filter((s) => !rec.some((r) => JSON.stringify(s) === JSON.stringify(r)))
      if (!additions.length) return say('已記錄這組觀察結果。')
      if (rec.length + additions.length > 45) return say('兩組時間要兩個空位，請先匯出。')
      rec.push(...additions)
      draw()
      say(additions.length > 1 ? '已記錄兩個時間。' : '已記錄第 ' + rec.length + ' 組。')
    },
    history() {
      stop()
      history()
    },
    recall(k, b, d) {
      p = { ...rec[k] }
      d.close()
      draw()
    },
    csv(k, b, d) {
      d.close()
      csv()
    },
  },
  save: () => ({ p, rec }),
  load: (x) => {
    if (!validSolar(x.p) || !Array.isArray(x.rec) || x.rec.length > 45 || !x.rec.every(validSolar))
      throw Error()
    p = x.p
    rec = x.rec
    draw()
  },
  outputs: () => [
    ['日影圖', 'PNG · 模型、日期及時間', 'Image', snap],
    ['觀察紀錄', 'CSV · 如未有紀錄，則使用目前畫面上的時間', 'FileDown', csv],
  ],
  help: [
    [
      '全班在操場集合',
      '按「全班」，將 24 個站位移到操場不同位置。每個站位前後及左右相距 1 m。全班模式收起裝飾用的籃球架，只考慮三幢校舍的陰影。綠帽有白色圓點，表示該地面點符合目前的遮蔭條件。橙帽沒有白點，表示不符合。兩個時刻重疊時，必須兩次都有遮蔭才顯示綠帽。按「近看隊伍」直接拖動，或按「轉換隊形」比較每排四人和每排六人的分別。',
    ],
    [
      '全年比較',
      '按「記錄位置」後再移動隊伍，使用「全年比較」觀察兩個地方在 365 天內的差異。優先比較兩個時刻相同的最近一組不同設定。沒有合適紀錄而兩種隊形都能放在同一中心時，會比較兩種隊形。影子只按腳下地面點判斷，不代表整個身體或全段小息都有遮蔭。',
    ],
    [
      '同一位置，不同角度',
      '拖動畫面可旋轉校舍，按操場選點，用兩指開合可縮放。地面視角從標記位置望向太陽。也可切換至俯視圖，拖動標記。圖中光線與校舍相交的高度按主體外牆計算。如無法顯示立體圖，可用平面圖完成練習。',
    ],
    [
      '尋找遮蔭位置',
      '在示範操場選一點，觀察兩次小息的情況，再按「重疊兩個時段」。斜線標示陰影重疊的範圍。按「俯視」可看清校舍邊界。立體圖突出建築物的高度，量度方向時請使用俯視圖。',
    ],
    [
      '獨立量影',
      '「量影」模式在空曠平地放置一根直桿，不計算校舍的陰影。選擇冬至，按「前往日中天」和「記錄」。再選夏至，畫面會自動跳至當天的日中天。中午 12:00 與日中天可能出現時差。',
    ],
    [
      '比較校舍',
      '在「調整模型」可改變時間、右翼高度、方向和觀察點。上方預設為北方，右方為東方。座標從校地左上角量起。模型只計算三幢長方體的投影，其餘圖像純屬裝飾。',
    ],
    [
      '香港天文台公開資料',
      '日出、日中天、日落採用香港天文台 SRS 2027 年全 365 日快照，資料經 DATA.GOV.HK 提供，知識產權屬香港特別行政區政府及相關機構。全部時間為香港時間。',
    ],
    [
      '運算限制',
      '以北緯 22.3° 及日中天分鐘為基準，按太陽赤緯和時角估算光線方向。未計大氣折射、附近環境及能見度。接近頭頂時，方位角對時間非常敏感。只供課堂模擬。',
    ],
  ],
})
$('#minutes').oninput = (e) => timing(+e.target.value)
$('#sdate').onchange = (e) => {
  const day = calendar.findIndex((t) => t.date === e.target.value)
  if (day >= 0) setDay(day)
  else {
    draw()
    say('請選擇 2027 年的日期。')
  }
}
$('#poleHeight').oninput = (e) => {
  p.pole = +e.target.value
  draw()
}
const can = $('#school')
function locate(e) {
  if (p.view !== 'campus') return
  const box = can.getBoundingClientRect(),
    factor = Math.min(box.width / 1000, box.height / 672)
  const q = [
    (e.clientX - box.x - box.width / 2) / factor + 500,
    (e.clientY - box.y - box.height / 2) / factor + 336,
  ]
  const [x, y] = camera(p.top).inverse(q)
  if (x < 6.5 || x > 37.5 || y < 2.5 || y > 33) return
  Object.assign(p, probe(x, y))
  draw()
  return true
}
if (!globe) pointer(can, locate, locate)
can.onkeydown = (e) => {
  const step = { ArrowUp: [0, -0.5], ArrowDown: [0, 0.5], ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0] }[e.key]
  if (step && p.view === 'campus') {
    e.preventDefault()
    Object.assign(p, probe(p.x + step[0], p.y + step[1]))
    draw()
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})

import { openCourt } from './labs/courtyard.js'
openCourt()
