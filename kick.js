// A schematic pitch. Positions and curves are interpretive, never tracking data.
export function freeKick(host, pt) {
  const copy = (en, por) => (pt ? por : en)
  const labels = [
    copy('Set', 'Posição'),
    copy('Over the wall', 'A barreira'),
    copy('Equaliser', 'O empate'),
  ]
  const notes = [
    copy(
      'The wall covers the near side. Ronaldo starts his run from the left of the ball.',
      'A barreira cobre o lado mais próximo. Ronaldo parte da esquerda da bola.',
    ),
    copy(
      'The shot clears the wall and bends back toward the corner.',
      'A bola passa por cima da barreira e descreve uma curva em direção ao canto.',
    ),
    copy(
      'The ball drops inside the post. Portugal draw level at 3–3.',
      'A bola desce junto ao poste. Portugal empata a três golos.',
    ),
  ]
  const target = document.createElement('section')
  target.className = 'kickStudy'
  target.innerHTML = `
    <div class="label">${copy('The free kick · Tactical sketch', 'O livre · Esquema tático')}</div>
    <svg viewBox="0 0 540 241" aria-hidden="true">
     <defs>
      <pattern id="net" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M7 0H0V6" fill="none" stroke="#fffde5" opacity=".58"/></pattern>
     </defs>
     <g fill="none" stroke="#fffde5" stroke-width="1.25" opacity=".58">
      <path d="M5 35H535M99 35L48 172H492L441 35M175 35L166 84H374L365 35M199 172Q270 225 341 172"/>
      <path d="M219 35L222 12H318L321 35Z" fill="url(#net)" stroke-width="2.5"/>
      <circle cx="270" cy="127" r="2" fill="#fffde5"/>
     </g>
     <g fill="#fffde5"><circle cx="286" cy="44" r="6"/>
      ${[0, 1, 2, 3, 4].map((i) => '<circle cx="' + (193 + i * 14) + '" cy="' + (129 - i * 2) + '" r="6"/>').join('')}
     </g>
     <path id="flight" d="M186 221C203 158 251 69 231 29" fill="none" stroke="#ffca3b" stroke-width="2.5" stroke-dasharray="5 5"/>
     <path id="trace" d="M186 221C203 158 251 69 231 29" fill="none" stroke="#ffca3b" stroke-width="3.5"/>
     <circle id="spot" r="7" fill="#ffca3b" stroke="#171816" stroke-width="2"/>
     <text x="390" y="215" font-family="Anton,sans-serif" fill="#fffde5" font-size="46">88′</text>
    </svg>
    <div class="phases">${labels.map((v, i) => '<button data-phase="' + i + '">' + v + '</button>').join('')}</div>
    <div class="explanation" aria-live="polite"></div>
    <small>${copy('Illustrative path. Select a phase to follow the shot.', 'Trajetória ilustrativa. Selecione uma fase do remate.')}</small>`
  host.querySelector('.score').after(target)
  const path = target.querySelector('#trace'),
    ball = target.querySelector('#spot'),
    length = path.getTotalLength()
  const steps = [...target.querySelectorAll('button')]
  let frame = 0,
    progress = 0
  function place(t) {
    progress = t
    const p = path.getPointAtLength(length * t)
    ball.setAttribute('cx', p.x)
    ball.setAttribute('cy', p.y)
    path.setAttribute('stroke-dasharray', length * t + ' ' + length)
  }
  function select(index) {
    cancelAnimationFrame(frame)
    const start = performance.now(),
      from = progress,
      to = [0, 0.53, 1][index]
    const update = (now) => {
      if (!target.isConnected) return
      const t = Math.min(1, (now - start) / 650)
      place(from + (to - from) * t * t * (3 - 2 * t))
      if (t < 1) frame = requestAnimationFrame(update)
    }
    if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) place(to)
    else frame = requestAnimationFrame(update)
    steps.forEach((s, i) => s.setAttribute('aria-pressed', i === index))
    target.querySelector('.explanation').textContent = notes[index]
  }
  steps.forEach((s, i) => (s.onclick = () => select(i)))
  select(0)
}
