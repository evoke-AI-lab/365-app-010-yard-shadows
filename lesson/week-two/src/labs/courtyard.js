import { $, $$, paper, rect, label, download, png, press, say, files, line, dot } from '../ui.js'
import { mount, ic, fire, txt, chip, panel, range, dataFile, readFile, lim, bindDrag } from './room.js'
import {
  sceneNames,
  zones,
  size,
  planStart,
  legal,
  validPlan,
  evaluate,
  review,
  search,
  project,
  winterSummer,
  twoDates,
} from '../engines/shade-plan.js'
import { calendar, hh, begin } from '../engines/solar.js'
import { shortlist, campusFrom, decodeChoices, findTwins } from '../engines/shade-choices.js'
import { canopyView } from './awning.js'
const projectId = 'dd365-canopy'
const seasons = [9, 79, 171, 265, 355]
const meta = {
  name: '遮蔭設計場',
  lab: '日影觀測',
  icon: 'Compass',
  notes: [
    [
      '兩座篷，三個攤位',
      '每處有八個固定站位。篷頂是離地 3.2 m 的 6 m × 4 m 薄板，可以轉向。移動前先猜篷應該放在隊伍的哪一方。兩篷不可重疊。',
    ],
    [
      '先預測，再用俯視圖驗證',
      '點選甲或乙，拖動標記或點一下操場。俯視圖的彩色框是篷頂的正下方，白色虛線是此刻投影。畫面左上顯示時間和太陽高度角。播放一天時，右邊兩次小息的比較保持不變。',
    ],
    [
      '誰兩次都有蔭？',
      '大數字計算相同站位在兩次時刻都受蔭的數量，並非兩次人數的較小值。地圖上的綠色白點則表示目前時刻受蔭。點按小息時間可切換。',
    ],
    [
      '比較和反例',
      '先儲存甲案，再移動篷。用全年數據檢查一月的優勢能否延續至六月。開啟「還能多遮多少？」只會重新安排所選的一座篷，固定另一座。最佳數值可能有多個解法。',
    ],
    [
      '冬夏兩天的取捨',
      '在「全年比較」按「冬夏挑戰」，檢查同一份配置在 1 月 10 日和 6 月 21 日的成效。兩座篷均可移動。請先預測兩天能否各有 16 個站位兩次都受蔭，再選擇願意採用的折衷方案。這兩天只是取樣，未能代表全年的表現。從第二週入口開啟時，可將幾種配置送到 013，讓全班先看總數，再看分區，分兩次投票。',
    ],
    [
      '資料及限制',
      '採用香港天文台 2027 年日中天時間，配合太陽位置的近似公式。計算校舍和水平篷頂在地面的幾何陰影。忽略支柱、天氣、樹木和人體高度。這是教學模型，不能作為安全或工程評估。',
    ],
  ],
}
const pretty = (p) => calendar[p.day].date.slice(5).replace('-', ' / ')
const summary = (p, d) =>
  [pretty(p), hh(p.first) + '、' + hh(p.other), '兩次都有蔭 ' + d.count + ' / 24'].join('　·　')
const sameDay = (p, old) => ({ ...old, day: p.day, t: p.t })
const different = (p, old) =>
  !!old && ['mode', 'first', 'other', 'rotation', 'high'].some((k) => old[k] !== p[k])
const annualMean = (rows) => (rows.reduce((t, m) => t + m.sum, 0) / 365).toFixed(1)
const describe = (r) => `(${r.x}, ${r.y})　${size(r).join(' × ')} m`
function report(p, first, can) {
  const out = paper(1440, 2052)
  rect(out, 0, 0, 1440, 2052, 0, '#f4f6eb')
  label(out, '我們的遮蔭方案', 56, 78, 47, '#15443f', 'left', 770)
  label(out, 'DD365   /   010       ' + sceneNames[p.mode], 1384, 78, 25, '#286559', 'right')
  out.drawImage(can, 56, 140, 1328, 885)
  label(
    out,
    '圖中時間　' + hh(p.t) + '　　甲篷 ' + describe(p.awnings[0]) + '　　乙篷 ' + describe(p.awnings[1]),
    56,
    1068,
    23,
    '#456158',
    'left',
    640,
    1330,
  )
  const plans = first ? [p, sameDay(p, first)] : [p],
    colors = ['#08786a', '#c77433']
  plans.forEach((a, i) => {
    const r = evaluate(a),
      left = 56 + i * 682
    label(
      out,
      [i ? '先前方案' : '目前方案', sceneNames[a.mode]].join('　　　／　'),
      left,
      1150,
      24,
      colors[i],
    )
    label(out, summary(a, r), left, 1197, 26, '#1c3c37', 'left', 700, 642)
    label(
      out,
      '未加篷 ' +
        r.before +
        '　　分區 ' +
        r.groups.join('、') +
        '　　右樓 ' +
        a.high +
        ' m　　轉角 ' +
        a.rotation +
        '°',
      left,
      1243,
      21,
      '#445b57',
    )
    const months = review(a)
    const [jan, jun] = winterSummer(a)
    rect(out, left, 1286, 642, 114, 12, i ? '#f9e5d3' : '#d8ede2')
    label(out, '1 月 10 日', left + 18, 1317, 20, colors[i])
    label(out, '6 月 21 日', left + 233, 1317, 20, colors[i])
    label(out, '全年平均', left + 454, 1317, 20, colors[i])
    for (const [n, x] of [
      [jan, 18],
      [jun, 233],
      [annualMean(months), 454],
    ])
      label(out, n + ' 個站位', left + x, 1366, 29, '#173d31')
    for (let j = 0; j < 12; j++) {
      let x = 95 + j * 110,
        top = 1822 - months[j].mean * 12
      rect(out, x - 30 + 34 * i, top, 30, 1822 - top, 6, colors[i])
      label(out, months[j].mean.toFixed(1), x - 15 + 34 * i, top - 15, 16, colors[i], 'center')
      if (!i) label(out, j + 1 + ' 月', x, 1860, 20, '#40564f', 'center')
    }
  })
  label(out, '2027 年逐月平均　/　兩次均受蔭的站位數（包括假期）', 56, 1480, 24, '#3a5f52')
  label(
    out,
    different(p, first)
      ? '兩案的校舍、站位或小息設定不同，不能把全部變化歸因於篷的位置。'
      : '同一站位在兩次小息均受蔭才計一次。冬夏兩天的數值並不代表全年的平均數。',
    56,
    1940,
    23,
    '#274d42',
  )
  label(
    out,
    '香港天文台 2027 年日中天資料　·　模擬校舍和水平篷頂的地面陰影，不能作為工程或安全評估。',
    56,
    1990,
    21,
    '#526865',
  )
  return out.canvas
}
export function openCourt() {
  mount(meta, (api) => {
    const linked = Boolean(process.env.NEXT_PUBLIC_BASE_PATH)
    const incoming = linked && location.hash.startsWith('#pitch-')
    let p = (incoming && campusFrom(location.hash)) || planStart(),
      a = 1,
      view = 0,
      baseline = null,
      timer,
      drag,
      needDraw,
      history = [],
      lastKey = '',
      state,
      initial = true
    const { host } = api
    host.innerHTML = `<div class="rTopline"><div><div class="rMeta">${ic('Sun', 16)} 香港　/　校園設計挑戰</div><h2>兩座遮陽篷，放在哪裏？</h2></div>${fire('site', '調整校園', 'SlidersHorizontal')}</div>
 <div class="rSplit"><div class="rStack">
 <div class="rFrame courtFrame"><canvas width="1440" height="960" id="ct" tabindex="0" aria-label="移動所選的篷，可按方向鍵或拖動標記"></canvas>
 <div class="ctV">${chip('view:0', '近看', true) + chip('view:1', '俯視', false) + chip('view:2', '全景', false)}</div>
 <div class="ctTime">${fire('play', '播放一天', 'Play', 'rIcon')}<div><input type="range" min="480" max="1020" id="ctTime" step="1" aria-label="時間"><div class="rBetween"><span>08:00</span><b id="ctClock"></b><span>17:00</span></div></div></div></div>
 <div class="rFoot">${ic('Hand', 17)}<span id="ctDrag">拖動甲或乙，或點按場地移動所選的篷。白點表示目前有蔭。</span></div>
 </div>
 <div class="rStack">
 <div class="rCard rStack ctCard">
 <div class="rBetween"><div><div class="rTag" id="ctTask"></div><h3>兩次小息都有遮蔭</h3></div><div class="ctScore"><b id="ctN" aria-live="polite"></b> / 24</div></div>
 <div class="ctPeople" id="ctPeople"></div>
 <div class="ctBreaks rGroup">${[0, 1].map((i) => fire('time:' + i, '小息 ' + (i + 1), 'Clock3')).join('')}</div>
 <hr>
 <div class="rBetween"><div class="rGroup">${chip('pick:0', '甲篷', false) + chip('pick:1', '乙篷', true)}</div>${fire('turn', '轉向', 'RotateCw', 'rSm') + fire('undo', '復原', 'Undo2', 'rIcon rSm')}</div>
 <div class="ctDate"><label><span id="ctDay">日期</span><input type="date" id="ctDate" aria-label="日期" min="2027-01-01" max="2027-12-31"></label>
 <div class="rGroup">${['一月', '春分', '夏至', '秋分', '冬至'].map((w, i) => chip('season:' + i, w, !i)).join('')}</div></div>
 <div class="rGroup">${fire('store', '保留方案', 'CopyPlus') + fire('year', '全年比較', 'CalendarDays', 'rMain')}</div></div>
 <div id="ctSaved"></div><div class="rBetween ctSolve"><span id="ctGeometry"></span>${fire('coach', '還能多遮多少？', 'Lightbulb', 'rLink')}</div>
 <p class="rFoot">${ic('Info', 15)} 以 2027 年香港天文台資料推算地面陰影。每區八個固定站位，全年計算包括假期。</p></div></div>`
    const can = $('#ct')
    const graphics = canopyView(can, () => requestAnimationFrame(render))
    if (!graphics.supported()) view = 1
    $('#ctTime').oninput = (e) => {
      stop()
      p.t = +e.target.value
      render()
    }
    $('#ctDate').onchange = (e) => {
      let d = calendar.find((t) => t.date === e.target.value)
      if (!d) {
        e.target.value = calendar[p.day].date
        return
      }
      update((v) => (v.day = d.i))
    }
    const low = (v, lo, hi) => lim(Math.round(v * 2) / 2, lo, hi)
    function move(x, y) {
      const r = p.awnings[a],
        [w, d] = size(r)
      const nv = { ...r, x: low(x, 7.5 + w / 2, 36.5 - w / 2), y: low(y, 3.5 + d / 2, 32.5 - d / 2) }
      if (!legal(nv, p.awnings[1 - a])) {
        $('#ctDrag').textContent = '兩座篷不能重疊。請選擇旁邊的位置。'
        return false
      }
      p.awnings[a] = nv
      render(true)
      return true
    }
    function remember() {
      const s = JSON.stringify({ p, baseline })
      if (s !== history.at(-1)) history = [...history.slice(-29), s]
    }
    function update(fn) {
      stop()
      const n = structuredClone(p)
      fn(n)
      if (!validPlan(n)) return say('位置超出場地或與另一座篷重疊。請先移動。')
      remember()
      p = n
      render()
    }
    function stop() {
      clearInterval(timer)
      timer = null
      let b = $('[data-do=play]', host)
      b.innerHTML = ic('Play')
      b.setAttribute('aria-label', '播放一天')
    }
    function render(fast = false) {
      if (!api.alive()) return
      state = evaluate(p)
      if (!graphics.supported()) view = 1
      const updateView = () => {
        needDraw = 0
        graphics.draw(p, state, view, a)
      }
      if (fast === true) {
        if (!needDraw) needDraw = requestAnimationFrame(updateView)
      } else {
        cancelAnimationFrame(needDraw)
        updateView()
      }
      const r = p.awnings[a]
      $('#ctClock').textContent = hh(p.t)
      $('#ctTime').value = p.t
      $('#ctTime').setAttribute('aria-valuetext', hh(p.t))
      $('#ctDate').value = calendar[p.day].date
      $('#ctDay').textContent =
        +calendar[p.day].date.slice(5, 7) + ' 月 ' + +calendar[p.day].date.slice(8) + ' 日'
      $('#ctTask').textContent = sceneNames[p.mode] + '　/　未加篷 ' + state.before + ' 人'
      $('#ctN').textContent = state.count
      $('#ctDrag').textContent = '拖動甲或乙，或點按場地移動所選的篷。白點表示目前有蔭。'
      $('#ctGeometry').textContent = '甲乙'[a] + ' ' + describe(r)
      $('[data-do=undo]', host).disabled = !history.length
      $$('[data-do^="pick:"]', host).forEach((b, i) => press(b, i === a))
      $$('[data-do^="view:"]', host).forEach((b, i) => {
        press(b, i === view)
        b.hidden = !graphics.supported() && i !== 1
      })
      $$('[data-do^="season:"]', host).forEach((b, i) => press(b, seasons[i] === p.day))
      $$('[data-do^="time:"]', host).forEach((b, i) => {
        let v = i ? state.b : state.a
        press(b, v.t === p.t)
        $('span', b).textContent = hh(v.t) + '　' + v.n + ' 人'
        b.setAttribute('aria-label', hh(v.t) + ' 有 ' + v.n + ' 人')
      })
      let hash = [state.a.mask, state.b.mask, p.mode].join()
      if (hash !== lastKey) {
        lastKey = hash
        $('#ctPeople').innerHTML =
          state.groups
            .map(
              (z, k) =>
                `<div aria-label="${'ABC'[k]} 區有 ${z} 人兩次都有蔭"><b>${'ABC'[k]}</b><div>${state.people
                  .filter((h) => h.k === k)
                  .map(
                    (h) =>
                      `<i class="${h.both ? 's2' : h.a || h.b ? 's1' : 's0'}">${h.both ? '✓' : h.a ? '1' : h.b ? '2' : '·'}</i>`,
                  )
                  .join('')}</div><small>${z}/8</small></div>`,
            )
            .join('') + '<span>✓ 兩次都有　 1 或 2 只有一次　 · 兩次都沒有</span>'
      }
      $('#ctSaved').hidden = !baseline
      if (baseline) {
        const ref = sameDay(p, baseline)
        $('#ctSaved').innerHTML =
          `<div class="rBetween rFoot"><span>先前方案 · 同一天　${evaluate(ref).count} / 24${different(p, ref) ? '<br>兩案的小息、站位或校舍設定不同。' : ''}</span>${fire('restore', '取回', '', 'rSm')}</div>`
      }
    }
    bindDrag(
      can,
      (x, y, e) => {
        stop()
        let at = graphics.locate(x, y, e)
        if (!at) return false
        const k = p.awnings.findIndex((t, i) => {
          const [w, h] = size(t),
            [X, Y] = graphics.handles[i]
          return (
            Math.hypot(x - X, y - Y) < 65 || (Math.abs(t.x - at.x) <= w / 2 && Math.abs(t.y - at.y) <= h / 2)
          )
        })
        if (k >= 0) a = k
        remember()
        const r = p.awnings[a]
        drag = k < 0 ? { x: 0, y: 0 } : { x: r.x - at.x, y: r.y - at.y }
        if (k < 0) move(at.x, at.y)
        else render(true)
      },
      (x, y, e) => {
        const pt = graphics.locate(x, y, e)
        if (pt && drag) move(pt.x + drag.x, pt.y + drag.y)
      },
      () => {
        drag = null
        if (JSON.stringify({ p, baseline }) === history.at(-1)) history.pop()
        render()
      },
    )
    can.onkeydown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        stop()
        e.preventDefault()
        remember()
        let r = p.awnings[a]
        move(
          r.x + ({ ArrowLeft: -0.5, ArrowRight: 0.5 }[e.key] || 0),
          r.y + ({ ArrowUp: -0.5, ArrowDown: 0.5 }[e.key] || 0),
        )
      }
    }
    function timeline() {
      if (timer) return stop()
      if (p.t >= 1020) p.t = 480
      const b = $('[data-do=play]', host)
      b.innerHTML = ic('Pause')
      b.setAttribute('aria-label', '暫停')
      timer = setInterval(() => {
        p.t = Math.min(1020, p.t + 5)
        render(true)
        if (p.t === 1020) stop()
      }, 92)
    }

    function configure() {
      stop()
      const d = panel(
        '調整校園',
        `<div class="rStack"><div class="rGroup">${sceneNames.map((t, i) => chip('zone:' + i, t, p.mode === i)).join('')}</div>
  <p>選擇三組站位。每組八人，各組位置固定。</p>
  ${range('ctA', '第一次小息', p.first, 480, 1015, 1, hh(p.first))}${range('ctB', '第二次小息', p.other, 485, 1020, 1, hh(p.other))}
  ${range('ctRotation', '校舍方向（北為 0°）', p.rotation, 0, 355, 5, p.rotation + '°')}
  ${range('ctHigh', '右方校舍高度', p.high, 3, 21, 1, p.high + ' m')}
  <p class="rFoot">校舍為簡化模型。篷頂長 6 m、闊 4 m，離地 3.2 m。位置以左上方為起點，向右和向下量度。</p><div role="status" id="ctError"></div></div>`,
        fire('@close', '取消') + fire('apply', '套用', 'Check', 'rMain'),
      )
      let mode = p.mode
      const options = $$('[data-do^="zone:"]', d)
      options.forEach(
        (b, i) =>
          (b.onclick = () => {
            mode = i
            options.forEach((o, j) => press(o, i === j))
          }),
      )
      for (const k of ['A', 'B', 'Rotation', 'High'])
        $('#ct' + k).oninput = (e) =>
          ($('#ct' + k + 'Val').textContent =
            k.length === 1 ? hh(+e.target.value) : e.target.value + (k === 'High' ? ' m' : '°'))
      $('[data-do=apply]', d).onclick = () => {
        const vals = {
          mode,
          first: +$('#ctA').value,
          other: +$('#ctB').value,
          high: +$('#ctHigh').value,
          rotation: +$('#ctRotation').value,
        }
        if (vals.first >= vals.other) {
          $('#ctError').textContent = '第二次小息須較第一次遲。'
          return
        }
        d.close()
        update((v) => Object.assign(v, vals, { t: vals.first }))
      }
    }
    function coach() {
      stop()
      const m = search(p, a),
        r = m.result
      const d = panel(
        '只移動' + '甲乙'[a] + '篷',
        `<div class="rStack"><div class="ctPair"><div><small>目前</small><strong>${state.count}</strong></div>${ic('ArrowRight', 24)}<div><small>最高</small><strong>${m.best}</strong></div></div>
  <p>固定另一座篷，每隔 0.5 m 檢查兩種方向，共 ${m.checked.toLocaleString('en-US')} 種合法擺法。其中 ${m.equal} 種能達到這個數目。</p>
  <p>${state.count < m.best ? '在同一天，先猜應往哪個方向移動，然後再揭曉。' : '固定另一座時已達最高值。若兩座都可以移動，會有更好的方案嗎？'}</p>
  <details><summary>查看其中一個位置</summary><div class="rStack rPad"><b>${'甲乙'[a]}篷中心　${describe(r)}</b><p>橫向和縱向分別向右、向下增加。這項測試只考慮所選日期的兩次小息。</p>${fire('accept', '試放在這裏', 'LocateFixed', 'rMain')}</div></details></div>`,
        fire('@close', '再試一次'),
      )
      $('[data-do=accept]', d).onclick = () => {
        if (!baseline) baseline = structuredClone(p)
        d.close()
        update((v) => (v.awnings[a] = { ...r }))
      }
    }
    async function compromise(owner) {
      const [jan, jun] = winterSummer(p)
      const d = panel(
        '兩座篷，冬夏兩天如何取捨？',
        `<div class="rStack">
  <p>固定同一對篷的位置和方向。每天在 ${hh(p.first)} 和 ${hh(p.other)} 都有遮蔭的站位有多少個？</p>
  <div class="ctBounds">
   <span>現有配置</span><b>1 月 10 日</b><b>6 月 21 日</b>
   <strong>共 24 個</strong><strong>${jan}</strong><strong>${jun}</strong>
  </div>
  <div id="ctSolveGrid" role="status">正在比較兩座篷的位置……</div>
  </div>`,
      )
      const host = $('#ctSolveGrid', d)
      const set = await twoDates(p, async (t) => {
        if (!d.open) return false
        host.textContent = '正在比較兩座篷的位置…… ' + Math.round(t * 100) + '%'
        await new Promise((ok) => setTimeout(ok, 0))
        return d.open
      })
      if (!set || !d.open) return
      host.innerHTML = `<p>請先估計。兩天都至少有多少個站位可以受蔭？</p>
   ${range('ctWant', '我估計至少有', Math.min(jan, jun), 0, 24, 1, Math.min(jan, jun) + ' 個')}
   ${fire('ctReveal', '驗證我的估計', 'ScanEye', 'rMain rWide')}
   <div id="ctFindings"></div>`
      const code = linked ? shortlist(p, set) : ''
      const options = code && decodeChoices(code)
      const want = $('#ctWant', d),
        result = $('#ctFindings', d)
      want.oninput = () => {
        $('#ctWantVal', d).textContent = want.value + ' 個'
        result.innerHTML = ''
      }
      $('[data-do=ctReveal]', d).onclick = () => {
        const low = +want.value,
          limit = Math.min(set.balanced.jan, set.balanced.jun)
        result.innerHTML = `<div class="rStack">
   <p role="status"><b>${low <= limit ? '可以做到。' : '這個目標暫時達不到。'}</b> 以較少的一天計，最高可有 ${limit} 個站位兩次都受蔭。兩天受蔭的未必是同一批人。</p>
   <div class="ctBounds"><span>選擇配置</span><b>1 月 10 日</b><b>6 月 21 日</b></div>
   <div class="ctOptions">${set.best.map((v, i) => `<button type="button" class="ctPick" aria-label="試看配置 ${i + 1}，一月 ${v.jan} 個，六月 ${v.jun} 個"><span>${v === set.balanced ? '兼顧兩天' : '配置 ' + (i + 1)}</span><b style="--value:${(100 * v.jan) / 24}%">${v.jan}</b><b style="--value:${(100 * v.jun) / 24}%">${v.jun}</b></button>`).join('')}</div>
   <div id="ctConfig"></div>
    ${options ? `<section class="ctCouncil"><b>${findTwins(options).length ? '總數相同，受惠的是同一批人嗎？' : '你想優先照顧哪一區的同學？'}</b><p>現有配置及其他方案，共 ${options.length} 項。先看總數投票，揭曉分區後再投一次。</p><a class="rBtn rWide" id="ctVote" target="_blank" rel="noopener" href="/last-ballot#shade-${code}">${ic('Vote', 18)}送到 013 全班投票 ${ic('ArrowUpRight', 16)}</a></section>` : ''}
   <details><summary>這些配置是怎樣找出來的？</summary>
   <p>按 0.5 m 方格試放兩座篷，連同轉向，共有 ${set.checked.toLocaleString('en-US')} 組合法擺法。相互交換甲乙篷只計一次。若另一組擺法有一天較好，另一天也不差，便刪去較差的一組。表中每行代表一種留下來的結果。</p><p>「兼顧兩天」會先比較各方案中受蔭站位較少的一天，再取最高值。請用全年圖核對其他月份。</p></details></div>`
        const buttons = $$('.ctPick', result)
        function show(i) {
          buttons.forEach((b, j) => press(b, i === j))
          const v = set.best[i]
          $('#ctConfig', d).innerHTML = `<p>甲篷 ${describe(v.roofs[0])}<br>乙篷 ${describe(v.roofs[1])}</p>
    ${fire('ctTry', '在操場試放', 'MapPin', 'rMain rWide')}`
          $('[data-do=ctTry]', d).onclick = () => {
            if (!baseline) baseline = structuredClone(p)
            d.close()
            owner.close()
            update((n) => {
              n.awnings = structuredClone(v.roofs)
              n.day = 9
              n.t = n.first
            })
            say('已保留先前方案。切換「夏至」比較另一日。')
          }
        }
        buttons.forEach((b, i) => (b.onclick = () => show(i)))
        show(set.best.indexOf(set.balanced))
        result.scrollIntoView({ block: 'start' })
      }
    }
    function year() {
      stop()
      const rows = review(p),
        old = baseline ? review(baseline) : null
      const ref = old ? '先前方案' : '未加篷'
      const refScore = old ? annualMean(old) : (rows.reduce((a, b) => a + b.before, 0) / 365).toFixed(1)
      let high = 0,
        low = 0
      rows.forEach((x, i) => {
        if (x.mean > rows[high].mean) high = i
        if (x.mean < rows[low].mean) low = i
      })
      const d = panel(
        '全年比較 · 2027',
        `<div class="rStack"><div class="ctPair"><div><small>目前方案</small><strong>${annualMean(rows)}</strong></div><div><small>${ref}</small><strong>${refScore}</strong></div></div>
  <p>全年每日平均有多少個站位在兩個時刻都有遮蔭？</p>
  ${fire('winter', '1 月 10 日與 6 月 21 日　冬夏挑戰', 'Sun', 'ctWinter rWide')}
  <div class="ctYear">${rows
    .map((r, i) => {
      const m = old ? old[i].mean : r.base
      return `<button data-do="month:${i}" aria-label="${i + 1} 月，本案 ${r.mean.toFixed(1)}，${ref} ${m.toFixed(1)}"><b>${i + 1} 月</b><div><i style="width:${(r.mean / 24) * 100}%"></i><i style="width:${(m / 24) * 100}%"></i></div><span>${r.mean.toFixed(1)}</span><small>${m.toFixed(1)}</small></button>`
    })
    .join('')}</div>
  <p>綠色為本案，橙色為${ref}。${high === low ? '各月的平均數相同。' : '本案在 ' + (high + 1) + ' 月的月均數最高，在 ' + (low + 1) + ' 月最低。'}點按月份，返回該月十五日觀察。</p>
  <small>本案　${sceneNames[p.mode]}　${hh(p.first)} 及 ${hh(p.other)}　樓高 ${p.high} m　轉角 ${p.rotation}°${baseline ? '<br>先前　' + sceneNames[baseline.mode] + '　' + hh(baseline.first) + ' 及 ' + hh(baseline.other) + '　樓高 ' + baseline.high + ' m　轉角 ' + baseline.rotation + '°' : ''}</small>
  ${different(p, baseline) ? '<p>兩個方案的條件不同，結果差異可能受多於一個因素影響。</p>' : ''}<small>包括所有假期，沒有計及天氣。資料取自香港天文台的日中天時間，校舍和篷頂均為模擬。</small></div>`,
        fire('print', '下載方案圖', 'Download', 'rMain'),
      )
      $('[data-do=winter]', d).onclick = () => compromise(d).catch(() => say('暫時未能比較。請重試。'))
      $$('[data-do^="month:"]', d).forEach(
        (b, i) =>
          (b.onclick = () => {
            d.close()
            update(
              (n) =>
                (n.day = calendar.findIndex((l) =>
                  l.date.endsWith('-' + String(i + 1).padStart(2, '0') + '-15'),
                )),
            )
          }),
      )
    }
    function snap() {
      stop()
      render()
      png('我們的遮蔭方案', report(p, baseline, can))
    }
    function rowsCSV() {
      const head = [
        '日期',
        '條件',
        '小息一',
        '小息二',
        '校舍原有',
        '第一節',
        '第二節',
        '兩次均有',
        'A',
        'B',
        'C',
      ]
      const rows = [head]
      for (let [k, v] of [p, baseline].entries())
        if (v)
          for (let date of calendar) {
            const q = evaluate({ ...v, t: v.first, day: date.i })
            rows.push([
              date.date,
              k ? '先前' : '目前',
              hh(v.first),
              hh(v.other),
              q.before,
              q.a.n,
              q.b.n,
              q.count,
              ...q.groups,
            ])
          }
      download(
        '每日兩次小息.csv',
        '\ufeff' + rows.map((w) => w.join(',')).join('\r\n'),
        'text/csv;charset=utf-8',
      )
    }
    const actions = {
      site: configure,
      play: timeline,
      pick(k) {
        stop()
        a = +k
        render()
      },
      view(k) {
        view = +k
        render()
      },
      time(k) {
        stop()
        p.t = +k ? p.other : p.first
        render()
      },
      season(k) {
        update((v) => (v.day = seasons[+k]))
      },
      turn() {
        update((v) => (v.awnings[a].turn = !v.awnings[a].turn))
      },
      undo() {
        if (history.length) {
          stop()
          ;({ p, baseline } = JSON.parse(history.pop()))
          render()
        }
      },
      store() {
        stop()
        remember()
        baseline = structuredClone(p)
        render()
        say('已保留比較方案。請移動遮陽篷，然後按「全年比較」。')
      },
      restore() {
        if (!baseline) return
        stop()
        remember()
        ;[p, baseline] = [sameDay(p, baseline), p]
        render()
      },
      coach,
      year,
      print: snap,
    }
    return {
      actions,
      pause: stop,
      leave: stop,
      enter() {
        if (initial && incoming)
          say(
            campusFrom(location.hash)
              ? '已載入 013 的配置，可切換一月和夏至核對分區。'
              : '配置連結無效，已開啟原來的校園。',
          )
        initial = false
        render()
      },
      files: () => [
        ['遮蔭方案圖', 'PNG · 包括每月平均數、時刻和配置', 'Image', snap],
        ['每日數據', 'CSV · 逐日對照，另附三區數據', 'FileDown', rowsCSV],
        ['儲存方案', 'JSON · 保留兩案', 'Save', () => dataFile(projectId, { p, baseline }, '小息遮蔭設計')],
        [
          '讀取方案',
          '取代目前兩案',
          'FolderOpen',
          () =>
            readFile(
              projectId,
              (s) => s && validPlan(s.p) && (s.baseline === null || validPlan(s.baseline)),
              (v) => {
                stop()
                p = v.p
                baseline = v.baseline
                history = []
                render()
              },
            ),
        ],
        [
          '用日影觀測核對',
          '帶入兩次時間、校舍設定及選定的篷中心。只顯示校舍陰影。',
          'Compass',
          () => {
            let r = p.awnings[a],
              v = { ...begin('S01'), x: r.x, y: r.y }
            for (let k of ['day', 't', 'first', 'other', 'high', 'rotation']) v[k] = p[k]
            const { rec } = api.read()
            api.lab()
            api.write({ p: v, rec })
          },
        ],
      ],
    }
  })
}
