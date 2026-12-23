import data from './content.js'
import { freeKick } from './kick.js'
const $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)]
let pt = false
try {
  pt = localStorage.getItem('btg-lang') === 'pt'
} catch {}
const t = (en, por) => (pt ? por : en)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const low =
  new URLSearchParams(location.search).has('static') ||
  navigator.connection?.saveData ||
  navigator.deviceMemory <= 2
const media = (path) => window.BTG?.[path] || path
const img = (name) => media('assets/' + name + '.webp')
const clamp = (v) => Math.min(1, Math.max(0, v))
const svg = (s) => '<svg aria-hidden="true"><use href="#' + s + '"/></svg>'
const intro = $('#tunnel')
function finish() {
  intro.hidden = true
}
if (!low && !motion.matches && !location.hash && !scrollY) {
  try {
    if (!sessionStorage.getItem('btg-intro')) {
      sessionStorage.setItem('btg-intro', 'seen')
      intro.hidden = false
      setTimeout(finish, 1100)
    }
  } catch {}
}
$('#skipIntro').onclick = finish
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' || e.key === 'Tab') finish()
})
addEventListener('scroll', finish, { once: true, passive: true })
const modal = $('dialog'),
  inside = $('#inside')
function show(title, html) {
  $('#dialogLabel').textContent = title
  inside.innerHTML = html
  modal.setAttribute('aria-label', title)
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  $('#close').focus({ preventScroll: true })
}
$('#close').onclick = () => modal.close()
modal.onclick = (e) => {
  if (e.target === modal) {
    const b = modal.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      modal.close()
  }
}
$('#menu').onclick = () =>
  show(
    'Menu',
    $$('nav a')
      .map((a) => '<a class="menuLink" href="' + a.hash + '">' + a.textContent + '</a>')
      .join(''),
  )
inside.addEventListener('click', (e) => {
  if (e.target.closest('.menuLink')) modal.close()
})
let cover = 0
function portrait(index) {
  cover = index
  const el = $('#cover img')
  $('#cover source').srcset = img('cover' + index + '-m')
  el.srcset = img('cover' + index + '-1680') + ' 1680w, ' + img('cover' + index + '-2400') + ' 2400w'
  el.src = img('cover' + index + '-1680')
  el.alt =
    t('Stadium composite. Cristiano Ronaldo, ', 'Composição de estádio. Cristiano Ronaldo, ') +
    [
      t('Portugal captain, 2026', 'capitão de Portugal, 2026'),
      t('in profile, 2026', 'de perfil, 2026'),
      'Sochi, 2018',
    ][index]
  $('.count strong').textContent = '0' + (index + 1)
  $$('.covers button').forEach((btn, i) => btn.setAttribute('aria-pressed', i === index))
}
$$('.covers button').forEach((btn, i) => {
  btn.onclick = () => portrait(i)
  btn.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    portrait((i + (e.key === 'ArrowRight' ? 1 : 2)) % 3)
    $$('.covers button')[cover].focus()
  }
})
let ctx,
  gain,
  playing = false
function soundLabel() {
  $('#sound span').textContent = playing ? t('Sound on', 'Som ligado') : t('Sound off', 'Som desligado')
  $('#sound').setAttribute('aria-pressed', playing)
  $('#volume').hidden = !playing
}
function volume() {
  gain.gain.setTargetAtTime(Number($('#volume input').value) / 250, ctx.currentTime, 0.08)
}
$('#volume input').oninput = volume
$('#sound').onclick = async () => {
  if (!ctx) {
    ctx = new AudioContext()
    gain = ctx.createGain()
    gain.connect(ctx.destination)
    volume()
    // Two diffuse bands of noise with different swells form a distant stand.
    for (const [hz, rate, pan] of [
      [420, 0.097, -0.48],
      [910, 0.153, 0.48],
      [158, 0.071, 0],
    ]) {
      const n = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate),
        data = n.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        amp = ctx.createGain()
      const lfo = ctx.createOscillator(),
        depth = ctx.createGain(),
        stereo = ctx.createStereoPanner()
      src.buffer = n
      src.loop = true
      filter.type = 'bandpass'
      filter.frequency.value = hz
      filter.Q.value = 1.6
      lfo.frequency.value = rate
      depth.gain.value = 0.29
      amp.gain.value = 0.55
      stereo.pan.value = pan
      lfo.connect(depth).connect(amp.gain)
      src.connect(filter).connect(amp).connect(stereo).connect(gain)
      lfo.start()
      src.start()
    }
  }
  playing = !playing
  soundLabel()
  await (playing ? ctx.resume() : ctx.suspend())
}
function languages() {
  document.documentElement.lang = pt ? 'pt' : 'en'
  $('#lang span').textContent = pt ? 'PT' : 'EN'
  $('#lang').ariaLabel = t('EN · Language', 'PT · Idioma')
  $('.scroll').ariaLabel = t('Scroll to discover', 'Deslize para descobrir')
  $('#menu').ariaLabel = t('Open menu', 'Abrir menu')
  $('#close').ariaLabel = t('Close', 'Fechar')
  $('#next').ariaLabel = t('Next chapter', 'Capítulo seguinte')
  $('#prev').ariaLabel = t('Previous chapter', 'Capítulo anterior')
  $('.printStudy img').alt = t(
    'Ronaldo lines up a free kick against Liverpool, 2009.',
    'Ronaldo prepara um livre frente ao Liverpool em 2009.',
  )
  $('#model img').alt = t(
    'Ivory and black football with a gold seven.',
    'Bola preta e marfim com um sete dourado.',
  )
  $$('.covers button').forEach(
    (el, i) => (el.ariaLabel = t('Cover portrait ', 'Retrato de capa ') + (i + 1)),
  )
  for (const el of $$('[data-pt]')) {
    el.dataset.en ??= el.textContent
    el.textContent = pt ? el.dataset.pt : el.dataset.en
  }
  soundLabel()
}
function languageMenu(open) {
  $('#lang').setAttribute('aria-expanded', open)
  $('#options').hidden = !open
}
$('#lang').onclick = () => languageMenu($('#options').hidden)
document.addEventListener('click', (e) => {
  if (!e.target.closest('.language')) languageMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('#options').hidden) {
    languageMenu(false)
    $('#lang').focus()
  }
})
for (const b of $$('[data-locale]'))
  b.onclick = () => {
    pt = b.dataset.locale === 'pt'
    try {
      localStorage.setItem('btg-lang', pt ? 'pt' : 'en')
    } catch {}
    languages()
    languageMenu(false)
    $('#lang').focus()
    document.dispatchEvent(new Event('translated'))
  }
languages()
const words = $$('.words p'),
  mast = $('header')
function layout() {
  mast.classList.toggle('solid', scrollY > 45)
  const bounds = $('.words').getBoundingClientRect()
  const p = clamp((innerHeight - bounds.top) / (innerHeight * 0.62 + bounds.height * 0.55))
  words.forEach((word, i) => {
    const progress = motion.matches || low ? 1 : clamp(p * 2.35 - i * 0.405)
    word.style.setProperty('--alpha', 0.56 + 0.44 * progress)
    word.style.setProperty('--move', (progress - 1) * 0.14 + 'em')
  })
}
let frame
function queue() {
  if (!frame)
    frame = requestAnimationFrame(() => {
      frame = 0
      layout()
    })
}
addEventListener('scroll', queue, { passive: true })
addEventListener('resize', queue)
motion.addEventListener('change', queue)
layout()
let printed = false
function updatePrint() {
  $('#printToggle').setAttribute('aria-pressed', printed)
  $('#printToggle').textContent = printed
    ? t('Photograph −', 'Fotografia −')
    : t('Newsprint +', 'Jornal +')
  $('.printStudy img').src = img(printed ? 'press' : 'freekick')
}
$('#printToggle').onclick = () => {
  printed = !printed
  updatePrint()
}
document.addEventListener('translated', updatePrint)

const { chapters, photos, competitions, citations } = data
const local = (pair) => pair[Number(pt)]
const two = (n) => String(n).padStart(2, '0')
if (low) document.documentElement.classList.add('low')
const flat = matchMedia('(max-width:980px),(max-height:670px),(prefers-reduced-motion:reduce)')
const track = $('#track'),
  career = $('#career'),
  pin = $('.pinned'),
  steps = $('#steps')
const pointKeys = chapters.map((c) => c.point)
let distance = 0,
  active = -1,
  selected = 0,
  isList = false,
  category = 'all',
  visible = [],
  currentPhoto = -1,
  lab
function ledger(i) {
  if (i === 2)
    return (
      '<div class="ledger"><strong>26′</strong><span>' +
      t('Opening goal', 'Primeiro golo') +
      '<br>Moscow · 2008</span></div>'
    )
  if (i === 3)
    return (
      '<div class="ledger totals"><strong>451</strong><span>' +
      t('Goals', 'Golos') +
      '</span><strong>438</strong><span>' +
      t('Games', 'Jogos') +
      '</span></div>'
    )
  if (i === 6)
    return '<div class="worlds"><span>2006</span><i></i><span>2010</span><i></i><span>2014</span><i></i><span>2018</span><i></i><span>2022</span></div>'
  return ''
}
function buildChapters() {
  steps.innerHTML = chapters
    .map(
      (c, i) =>
        '<a href="#' +
        c.slug +
        '" aria-label="' +
        two(i + 1) +
        ' ' +
        local(c.title) +
        '">' +
        two(i + 1) +
        '</a>',
    )
    .join('')
  track.innerHTML = chapters
    .map((c, i) => {
      const photo = photos[c.photo]
      return (
        '<article class="era" data-i="' +
        i +
        '" id="' +
        c.slug +
        '"><figure><img data-file="' +
        c.photo +
        '" loading="lazy" alt="' +
        local(photo.caption) +
        '"><figcaption>' +
        photo.year +
        ' · ' +
        local(photo.caption) +
        '</figcaption></figure><div><div class="folio">' +
        svg('bars') +
        ' ' +
        c.range +
        ' / ' +
        c.team +
        '</div><h3>' +
        local(c.title) +
        '</h3><p>' +
        local(c.text) +
        '</p>' +
        ledger(i) +
        '<button class="chapterLink" data-detail="' +
        i +
        '">' +
        t('Open record', 'Ver registo') +
        svg('east') +
        '</button></div></article>'
      )
    })
    .join('')
  active = -1
}
function measure() {
  distance = flat.matches || low ? 0 : Math.max(0, track.scrollWidth - $('.window').clientWidth)
  career.style.height = flat.matches || low ? 'auto' : pin.offsetHeight + distance + 'px'
  page()
}
function goToChapter(i, instant = false) {
  const el = track.children[i]
  const top =
    career.offsetTop +
    (flat.matches || low
      ? el.getBoundingClientRect().top + scrollY - career.offsetTop - mast.offsetHeight
      : el.offsetLeft)
  scrollTo({ top, behavior: instant || motion.matches ? 'instant' : 'smooth' })
}
function jump(i) {
  const n = Math.max(0, Math.min(i, chapters.length - 1))
  history.pushState({ chapter: n }, '', '#' + chapters[n].slug)
  goToChapter(n)
}
steps.onclick = (e) => {
  const a = e.target.closest('a')
  if (a) {
    e.preventDefault()
    jump([...steps.children].indexOf(a))
  }
}
$('#prev').onclick = () => jump(active - 1)
$('#next').onclick = () => jump(active + 1)
track.addEventListener('focusin', (e) => {
  if (!flat.matches && !low && e.target.matches(':focus-visible'))
    goToChapter(+e.target.closest('.era').dataset.i, true)
})
function setActive(i) {
  if (active === i) return
  active = i
  ;[...steps.children].forEach((a, k) => {
    if (k === i) a.setAttribute('aria-current', 'step')
    else a.removeAttribute('aria-current')
  })
  $('#prev').disabled = i === 0
  $('#next').disabled = i === 6
}
const destinations = $$('nav a').map((a) => [a, $(a.hash)])
let pageFrame = 0
function page() {
  pageFrame = 0
  const y = scrollY - career.offsetTop
  const progress = distance ? clamp(y / distance) : 0
  if (distance) {
    track.style.transform = 'translate3d(' + -progress * distance + 'px,0,0)'
    setActive(Math.round(progress * 6))
  } else {
    track.style.transform = ''
    setActive(
      Math.max(
        0,
        [...track.children].findLastIndex((el) => el.getBoundingClientRect().top <= innerHeight * 0.45),
      ),
    )
  }
  const on = destinations.findLast(([, s]) => s.getBoundingClientRect().top <= innerHeight * 0.25)
  for (const [a] of destinations) {
    if (on?.[0] === a) {
      if (!a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'location')
    } else a.removeAttribute('aria-current')
  }
  if (lab) {
    const b = $('#studio').getBoundingClientRect()
    lab.update(clamp((innerHeight - b.top) / (innerHeight + b.height)))
  }
}
function pageTick() {
  if (!pageFrame) pageFrame = requestAnimationFrame(page)
}
addEventListener('scroll', pageTick, { passive: true })
addEventListener('resize', measure)
flat.addEventListener('change', measure)
function deep() {
  const i = chapters.findIndex((c) => '#' + c.slug === location.hash)
  if (i >= 0) goToChapter(i, true)
}
addEventListener('hashchange', deep)
function creditPhoto(p) {
  return (
    '<a target="_blank" rel="noopener" href="' +
    p.url +
    '">' +
    p.author +
    '</a> · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/' +
    p.license +
    '/">CC ' +
    p.license.replace('/', ' ').toUpperCase() +
    '</a>'
  )
}
function reading(keys) {
  return (
    '<ul>' +
    keys
      .map(
        (k) =>
          '<li><a target="_blank" rel="noopener" href="' +
          citations[k].url +
          '">' +
          citations[k].title +
          ' ↗</a></li>',
      )
      .join('') +
    '</ul>'
  )
}
function record(i) {
  const c = chapters[i],
    p = photos[c.photo]
  let body =
    '<div class="folio">' +
    c.team +
    ' / ' +
    c.milestone +
    '</div><h2>' +
    local(c.title) +
    '</h2><p>' +
    local(c.text) +
    '</p><p class="score">' +
    local(c.note) +
    '</p>'
  if (i === 3)
    body +=
      '<div class="chart"><h3>451 ' +
      t('goals', 'golos') +
      '</h3><small>' +
      t(
        'Competitive club matches only · Real Madrid’s count, 2009–2018',
        'Apenas jogos oficiais · Contagem do Real Madrid, 2009–2018',
      ) +
      '</small>' +
      competitions
        .map(
          ([name, total]) =>
            '<div>' + name + '<i style="width:' + (total / 312) * 100 + '%"></i>' + total + '</div>',
        )
        .join('') +
      '</div>'
  body +=
    '<figure><img src="' +
    img(c.photo) +
    '" alt="' +
    local(p.caption) +
    '"><figcaption>' +
    p.year +
    ' · ' +
    local(p.caption) +
    '<br>' +
    creditPhoto(p) +
    '</figcaption></figure><h3>' +
    t('Sources', 'Fontes') +
    '</h3>' +
    reading(c.sources)
  show(t('Career record', 'Registo') + ' / ' + two(i + 1), body)
  if (i === 5) freeKick(inside, pt)
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-detail]')
  if (a) record(+a.dataset.detail)
})
const length = pointKeys.reduce(
  (acc, p, i) => {
    if (i)
      acc.push(
        acc.at(-1) + Math.hypot((p[0] - pointKeys[i - 1][0]) * 10, (p[1] - pointKeys[i - 1][1]) * 6.4),
      )
    return acc
  },
  [0],
)
function pitch() {
  for (const el of [$('#route'), $('#routeBase')])
    el.setAttribute('points', pointKeys.map(([x, y]) => x * 10 + ',' + y * 6.4).join(' '))
  $('#points').innerHTML = chapters
    .map(
      (c, i) =>
        '<button data-point="' +
        i +
        '" style="left:' +
        c.point[0] +
        '%;top:' +
        c.point[1] +
        '%" aria-label="' +
        two(i + 1) +
        ' ' +
        local(c.title) +
        '">' +
        two(i + 1) +
        '</button>',
    )
    .join('')
  $('#matchList').innerHTML = chapters
    .map(
      (c, i) =>
        '<button data-point="' +
        i +
        '">' +
        two(i + 1) +
        ' / ' +
        local(c.title) +
        ' <span>' +
        c.milestone +
        '</span></button>',
    )
    .join('')
  listMode()
  choose(selected)
}
function choose(i) {
  selected = i
  const c = chapters[i],
    p = photos[c.photo]
  $$('[data-point]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.point === i))
  $('#route').style.strokeDashoffset = 100 - (length[i] / length.at(-1)) * 100
  $('#selected').innerHTML =
    '<img loading="lazy" src="' +
    img(c.photo + '-sm') +
    '" alt="' +
    p.year +
    ' · ' +
    local(p.caption) +
    '"><div class="folio">' +
    c.milestone +
    '</div><h3>' +
    local(c.title) +
    '</h3><p>' +
    local(c.text) +
    '</p><button class="line" data-detail="' +
    i +
    '">' +
    t('Full story', 'História') +
    ' ↗</button><button class="line" data-jump="' +
    i +
    '">' +
    t('Go to chapter', 'Ir ao capítulo') +
    '</button>'
  $('#which').textContent = two(i + 1) + ' / 07'
}
function listMode() {
  $('#pitch').hidden = isList
  $('#matchList').hidden = !isList
  $('#list').textContent = isList ? t('Pitch view', 'Ver campo') : t('List view', 'Ver lista')
  $('#list').setAttribute('aria-pressed', isList)
}
$('#list').onclick = () => {
  isList = !isList
  listMode()
}
$('#milestones').onclick = (e) => {
  const b = e.target.closest('[data-point]'),
    a = e.target.closest('[data-jump]')
  if (b) choose(+b.dataset.point)
  if (a) jump(+a.dataset.jump)
}
$('#milestones').onkeydown = (e) => {
  const b = e.target.closest('[data-point]')
  if (!b || !['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) return
  e.preventDefault()
  const n = (+b.dataset.point + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : 6)) % 7
  choose(n)
  b.parentElement.children[n].focus()
}

const categories = () => [
  ['all', t('All years', 'Todos')],
  ['first', '2008 — 09'],
  ['middle', '2016 — 18'],
  ['now', '2022 — 26'],
  ['national', 'Portugal'],
  ['club', t('Clubs', 'Clubes')],
]
function gallery() {
  visible = Object.values(photos).filter(
    (p) =>
      ({
        all: true,
        first: p.year < 2010,
        middle: p.year >= 2016 && p.year <= 2018,
        now: p.year >= 2022,
        club: p.era === 'club',
        national: p.era === 'national',
      })[category],
  )
  $('#total').textContent = two(visible.length) + ' ' + t('photographs', 'fotografias')
  $('#filters').innerHTML = categories()
    .map(
      ([key, title]) =>
        '<button data-filter="' +
        key +
        '" aria-pressed="' +
        (key === category) +
        '">' +
        title +
        '</button>',
    )
    .join('')
  $('#gallery').innerHTML = visible
    .map(
      (p, i) =>
        '<button class="photo" data-image="' +
        i +
        '"><img loading="lazy" src="' +
        img(p.name + '-sm') +
        '" alt="' +
        local(p.caption) +
        '"><span class="folio">' +
        p.year +
        '<span>' +
        p.nameshort +
        '</span></span></button>',
    )
    .join('')
}
for (const p of Object.values(photos))
  p.nameshort = {
    united: 'Glasgow',
    freekick: 'Old Trafford',
    euro: 'Euro 2016',
    russia: 'Russia',
    madrid: 'Madrid',
    sochi: 'Sochi',
    doha: 'Qatar',
    fist: 'Qatar',
    riyadh: 'Tehran',
    portugal: 'Portugal',
    captain: 'Portugal',
  }[p.name]
$('#filters').onclick = (e) => {
  const key = e.target.dataset.filter
  if (!key) return
  category = key
  gallery()
  $('[data-filter="' + key + '"]').focus({ preventScroll: true })
}
$('#gallery').onclick = (e) => {
  const b = e.target.closest('.photo')
  if (b) openPhoto(+b.dataset.image)
}
function openPhoto(i) {
  const focus = document.activeElement?.dataset?.browse
  currentPhoto = (i + visible.length) % visible.length
  const p = visible[currentPhoto]
  show(
    t('Archive', 'Arquivo') + ' / ' + p.year,
    '<figure><img src="' +
      img(p.name) +
      '" alt="' +
      local(p.caption) +
      '"><figcaption>' +
      local(p.caption) +
      '<br>' +
      creditPhoto(p) +
      '</figcaption></figure><div class="lightTools"><button aria-label="' +
      t('Previous photo', 'Fotografia anterior') +
      '" data-browse="-1">←</button><span>' +
      two(currentPhoto + 1) +
      ' / ' +
      two(visible.length) +
      '</span><button aria-label="' +
      t('Next photo', 'Fotografia seguinte') +
      '" data-browse="1">→</button></div>',
  )
  if (focus) $('[data-browse="' + focus + '"]').focus({ preventScroll: true })
}
inside.addEventListener('click', (e) => {
  if (e.target.dataset.browse) openPhoto(currentPhoto + Number(e.target.dataset.browse))
})
modal.onclose = () => (currentPhoto = -1)
modal.onkeydown = (e) => {
  if (currentPhoto < 0 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
  e.preventDefault()
  openPhoto(currentPhoto + (e.key === 'ArrowRight' ? 1 : -1))
}
let startX
inside.ontouchstart = (e) => (startX = e.touches[0].clientX)
inside.ontouchend = (e) => {
  const dx = e.changedTouches[0].clientX - startX
  if (currentPhoto >= 0 && Math.abs(dx) > 60) openPhoto(currentPhoto + Math.sign(-dx))
}
$('#credit').onclick = () =>
  show(
    t('Sources and credits', 'Fontes e créditos'),
    '<h2>Beyond the game</h2><p>' +
      t('Developed by Marsel Otska.', 'Desenvolvido por Marsel Otska.') +
      '</p><p>' +
      t(
        'An independent editorial tribute. Photograph selection through 2 July 2026. Historical match records are dated individually. The pitch represents a reading order, not measured player positions.',
        'Homenagem editorial independente. Seleção de imagens até 2 de julho de 2026. Os registos históricos têm datas individuais. O campo representa uma ordem de leitura.',
      ) +
      '</p><h3>' +
      t('Photography', 'Fotografia') +
      '</h3><p>' +
      t(
        'The covers combine press portraits with an illustrated stadium. Frames one and two are by Bryan Berlin. Frame three is by Анна Нэсси. Crops, retouching and print adaptations retain the linked licenses.',
        'As capas juntam retratos de imprensa e um estádio ilustrado. As duas primeiras são de Bryan Berlin e a terceira de Анна Нэсси. As adaptações mantêm as licenças indicadas.',
      ) +
      '</p><ul>' +
      Object.values(photos)
        .map((p) => '<li>' + p.year + ' · ' + local(p.caption) + ' ' + creditPhoto(p) + '</li>')
        .join('') +
      '</ul><h3>' +
      t('Reading', 'Leituras') +
      '</h3>' +
      reading(Object.keys(citations)),
  )
const near = new IntersectionObserver(
  (entries) => {
    for (const item of entries) {
      if (!item.isIntersecting) continue
      const el = item.target
      if (!el.hasAttribute('src'))
        el.src = img(el.dataset.file + (low && el.dataset.file !== 'freekick' ? '-sm' : ''))
      near.unobserve(el)
    }
  },
  { rootMargin: '390px 1300px' },
)
function editorial() {
  near.disconnect()
  buildChapters()
  pitch()
  gallery()
  measure()
  $$('img[data-file]').forEach((el) => near.observe(el))
}
editorial()
document.addEventListener('translated', () => {
  editorial()
  portrait(cover)
})
new ResizeObserver(measure).observe($('.window'))
document.fonts.ready.then(() => {
  measure()
  deep()
})
let mode = motion.matches ? 'photo' : 'print',
  fallback = false
const modeText = () => ({
  print: t(
    'Move or tap the lens. Arrow keys move it too.',
    'Mova ou toque na lente. Pode usar as setas.',
  ),
  photo: t(
    'Original archive design, inspired by a size five football.',
    'Design original, inspirado numa bola de tamanho cinco.',
  ),
  model: t(
    'Drag or use the arrow keys to rotate. Home resets.',
    'Arraste ou use as setas para rodar. Home repõe a posição.',
  ),
})
function studioMode(next) {
  mode = next
  $$('.modes button').forEach((b) => b.setAttribute('aria-pressed', mode === b.dataset.mode))
  $('#modeHint').textContent = fallback
    ? t('Static edition · Original studio render.', 'Edição estática · Imagem do estúdio.')
    : modeText()[next]
  lab?.select(next)
}
function studioStill() {
  lab = null
  fallback = true
  $('#model img').hidden = false
  $('.modes').hidden = true
  $('#controls').hidden = true
  $('#model canvas')?.remove()
  $('.studioLeft>p').textContent = t(
    'A 32-panel study of the number seven, rendered in the studio.',
    'Um estudo de 32 painéis sobre o número sete, criado em estúdio.',
  )
  studioMode('photo')
}
for (const btn of $$('.modes button')) btn.onclick = () => studioMode(btn.dataset.mode)
document.addEventListener('translated', () => (fallback ? studioStill() : studioMode(mode)))
studioMode(mode)
const loadStudio = new IntersectionObserver(
  async (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return
    loadStudio.disconnect()
    if (low || !window.WebGL2RenderingContext) return studioStill()
    try {
      const { inspect } = await import('./assets/viewer.js')
      lab = await inspect($('#model'), $('#controls'), modeText, (n) => media('assets/' + n), studioStill)
      studioMode(mode)
      page()
    } catch {
      studioStill()
    }
  },
  { rootMargin: '650px' },
)
loadStudio.observe($('#studio'))
