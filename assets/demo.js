const tour = document.querySelector('[data-tour]')

if (tour) {
  const films = {
    batch: {
      label: 'Batch analysis',
      shots: [
        { scene: 'browse', length: 1900, title: 'One Zillow page, four possible deals', caption: 'See the homes Zillow has already loaded and analyze them together.' },
        { scene: 'scan', length: 3500, title: 'Scan the current page', caption: 'Click Analyze this page. In-place loading shows which listings are being checked.',
          cues: [{ at: 0, focus: 'analyze', pointer: 'analyze' }, { at: 720, focus: 'analyze', pointer: 'analyze', click: true },
            { at: 1240, loading: true }] },
        { scene: 'results', length: 2900, title: 'Read the cash flow on each card', caption: 'Positive and negative estimates appear alongside homes that still need data.', estimated: true },
        { scene: 'filter', length: 5500, title: 'Turn the list into a shortlist', caption: 'Set a maximum of $80,000 cash needed and a minimum of $200 monthly cash flow. One home meets both targets.',
          cues: [{ at: 0, focus: 'budget', pointer: 'budget' }, { at: 690, focus: 'budget', pointer: 'budget', click: true },
            { at: 1480, focus: 'cashflow', pointer: 'cashflow' }, { at: 2020, focus: 'cashflow', pointer: 'cashflow', click: true },
            { at: 2900, filtered: true }] },
        { scene: 'repair', length: 6200, title: 'Fill in missing rent', caption: 'Open Needs data, enter a $2,450 monthly rent estimate, and see the home join the shortlist.',
          cues: [{ at: 0, focus: 'needs', pointer: 'needs' }, { at: 630, focus: 'needs', pointer: 'needs', click: true },
            { at: 1110, needsOpen: true, focus: 'rent', pointer: 'rent' }, { at: 1770, needsOpen: true, focus: 'rent', pointer: 'rent', click: true },
            { at: 2290, needsOpen: true, rentOpen: true, focus: 'rent-entry', pointer: 'rent-entry' },
            { at: 3660, needsOpen: true, rentOpen: true, focus: 'save-rent', pointer: 'save-rent', click: true },
            { at: 4160, repaired: true }] }
      ]
    },
    single: {
      label: 'Single-property analysis',
      shots: [
        { scene: 'listing', length: 2600, title: 'Open DealLens on a Zillow listing', caption: 'On the home’s detail page, click the DealLens icon in Chrome’s toolbar.',
          cues: [{ at: 380, focus: 'extension', pointer: 'extension' }, { at: 1040, focus: 'extension', pointer: 'extension', click: true },
            { at: 1550, popupOpen: true }] },
        { scene: 'estimate', length: 3400, title: 'Choose Investment analysis in the popup', caption: 'The right-hand panel shows about $128 per month and $84,000 in upfront cash with these assumptions.',
          cues: [{ at: 0, popupOpen: true, focus: 'investment', pointer: 'investment' }, { at: 700, popupOpen: true, focus: 'investment', pointer: 'investment', click: true },
            { at: 1180, singleEstimate: true, focus: 'metrics' }, { at: 2600, singleEstimate: true }] },
        { scene: 'breakdown', length: 4000, title: 'Check where the $128 comes from', caption: 'Scroll inside the analysis panel to see rent, operating costs, repair reserves, and the mortgage.',
          cues: [{ at: 0, singleEstimate: true }, { at: 480, singleEstimate: true, breakdown: true },
            { at: 1200, singleEstimate: true, breakdown: true, focus: 'breakdown' }, { at: 2450, singleEstimate: true, breakdown: true }] }
      ]
    }
  }

  const tabs = [...tour.querySelectorAll('[role="tab"]')]
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const viewportSize = matchMedia('(max-width: 520px)')
  const players = tabs.map(tab => {
    const panel = document.getElementById(tab.getAttribute('aria-controls'))
    const film = films[panel.dataset.film]
    const offsets = []
    const duration = film.shots.reduce((total, shot) => {
      offsets.push(total)
      return total + shot.length
    }, 0)
    const fields = Object.fromEntries([
      'budget', 'cash-flow', 'rent-value', 'rent-label', 'match-note', 'matches', 'needs', 'count',
      'mobile-count', 'analysis-body', 'progress', 'caption', 'title', 'play', 'replay', 'prev', 'next', 'pointer'
    ].map(key => [key, panel.querySelector(`[data-${key}]`)]))
    return {
      film, panel, duration, offsets, fields, inView: false, hasStarted: false,
      preview: panel.querySelector('.tour-window'),
      camera: panel.querySelector('.tour-camera'),
      screens: [...panel.querySelectorAll('[data-scenes]')],
      points: Object.fromEntries([...panel.querySelectorAll('[data-point]')].map(node => [node.dataset.point, node])),
      chapters: [...panel.querySelectorAll('[data-chapters] button')]
    }
  })

  let active = 0
  let elapsed = 0
  let isPlaying = false
  let showEnding = false
  let resumeInView = false
  let animation = 0
  let lastTime
  let lastFrame

  const player = () => players[active]
  const sceneIndex = ({ offsets }) => Math.max(0, offsets.findLastIndex(offset => elapsed >= offset))
  const setText = (element, value) => { if (element && element.textContent !== value) element.textContent = value }
  const typed = (value, time, start) => time < start ? '' : value.slice(0, Math.min(value.length, 1 + Math.floor((time - start) / 80)))

  function pointAt(p, focus, pointer, click) {
    const { camera, points, fields } = p
    const spot = points[focus]
    const cursor = points[pointer]
    for (const node of Object.values(points)) node.dataset.spotlight = String(node === spot)
    fields.pointer.hidden = !cursor
    fields.pointer.dataset.click = String(!!click)

    if (spot || cursor) {
      const rect = camera.getBoundingClientRect()
      const scale = rect.width / camera.offsetWidth || 1
      function offset(node) {
        const target = node.getBoundingClientRect()
        return [(target.left + target.width * .5 - rect.left) / scale, (target.top + target.height * .5 - rect.top) / scale]
      }
      if (spot) {
        const [x, y] = offset(spot)
        camera.style.setProperty('--tour-origin', `${x}px ${y}px`)
      }
      if (cursor) {
        const [x, y] = offset(cursor)
        camera.style.setProperty('--pointer-x', `${x}px`)
        camera.style.setProperty('--pointer-y', `${y}px`)
      }
    }
    camera.style.setProperty('--tour-zoom', spot ? (viewportSize.matches ? '1.32' : '1.48') : '1')
  }

  function paint(force = false) {
    const p = player()
    const index = sceneIndex(p)
    const { film, panel, fields, chapters } = p
    const shot = film.shots[index]
    const time = showEnding || motion.matches ? shot.length - 1 : elapsed - p.offsets[index]
    const cue = shot.cues?.findLast(entry => time >= entry.at) ?? {}
    const frameKey = `${active}/${index}/${cue.at ?? 0}/${isPlaying}`
    if (force || frameKey !== lastFrame) {
      lastFrame = frameKey
      panel.dataset.scene = shot.scene
      panel.dataset.playing = String(isPlaying)
      panel.dataset.estimated = String(!!shot.estimated)
      panel.dataset.loading = String(!!cue.loading)
      panel.dataset.filtered = String(!!cue.filtered || shot.scene === 'repair')
      panel.dataset.needsOpen = String(!!cue.needsOpen)
      panel.dataset.rentOpen = String(!!cue.rentOpen)
      panel.dataset.repaired = String(!!cue.repaired)
      panel.dataset.popupOpen = String(!!cue.popupOpen)
      const openingEstimate = cue.singleEstimate && panel.dataset.singleEstimate !== 'true'
      panel.dataset.singleEstimate = String(!!cue.singleEstimate)
      const showBreakdown = String(!!cue.breakdown)
      if (cue.singleEstimate && (openingEstimate || panel.dataset.breakdown !== showBreakdown)) {
        fields['analysis-body'].scrollTo({
          top: cue.breakdown ? p.points.breakdown.offsetTop : 0,
          behavior: cue.breakdown && isPlaying && !motion.matches ? 'smooth' : 'auto'
        })
      }
      panel.dataset.breakdown = showBreakdown
      for (const screen of p.screens) screen.hidden = !screen.dataset.scenes.split(' ').includes(shot.scene)
      const count = cue.loading ? 'Checking 4 listings…' : shot.estimated ? '3 estimated · 1 needs data' : '4 loaded listings'
      setText(fields.count, count)
      setText(fields['mobile-count'], count)
      setText(fields.matches, cue.repaired ? 'Matches 2' : 'Matches 1')
      setText(fields.needs, cue.repaired ? 'Needs data 0' : 'Needs data 1')
      setText(fields['rent-label'], cue.repaired ? '$78,400 cash needed · Your rent $2,450/mo' : 'Monthly rent missing')
      setText(fields['match-note'], cue.repaired ? '2 homes meet both targets' : '1 home meets both targets')
      setText(fields.progress, `${film.label} · ${index + 1} / ${film.shots.length}`)
      setText(fields.title, shot.title)
      setText(fields.caption, shot.caption)
      fields.prev.disabled = index === 0
      fields.next.disabled = index === film.shots.length - 1
      chapters.forEach((button, i) => {
        if (i === index) button.setAttribute('aria-current', 'step')
        else button.removeAttribute('aria-current')
      })
      pointAt(p, motion.matches ? undefined : cue.focus, motion.matches ? undefined : cue.pointer, cue.click)
    }
    setText(fields.budget, shot.scene === 'repair' ? '$80,000' : typed('$80,000', time, 900) || 'Any')
    setText(fields['cash-flow'], shot.scene === 'repair' ? '$200' : typed('$200', time, 2210) || 'Any')
    setText(fields['rent-value'], typed('$2,450', time, 2630) || '$')
    setText(fields.play, isPlaying ? '❚❚ Pause' : elapsed >= p.duration ? '▶ Play again' : elapsed > 0 && !showEnding ? '▶ Resume' : '▶ Play demo')
    chapters[index].style.setProperty('--scene-progress', `${Math.min(100, time / shot.length * 100)}%`)
  }

  function tick(now) {
    if (!isPlaying) return
    // The first animation-frame timestamp can precede the click that started playback.
    lastTime ??= now
    elapsed = Math.min(elapsed + Math.max(0, now - lastTime), player().duration)
    lastTime = Math.max(lastTime, now)
    if (elapsed >= player().duration) isPlaying = false
    paint()
    if (isPlaying) animation = requestAnimationFrame(tick)
  }

  function pause(resume = false) {
    isPlaying = false
    resumeInView = resume
    cancelAnimationFrame(animation)
    paint()
  }

  function play(restart = false) {
    if (restart || elapsed >= player().duration) elapsed = 0
    showEnding = false
    player().hasStarted = true
    resumeInView = false
    isPlaying = true
    lastTime = undefined
    paint()
    cancelAnimationFrame(animation)
    animation = requestAnimationFrame(tick)
  }

  function selectScene(index) {
    if (index < 0 || index >= player().offsets.length) return
    pause()
    player().hasStarted = true
    elapsed = player().offsets[index]
    showEnding = true
    paint(true)
  }

  function selectFilm(index) {
    if (index === active) return
    pause()
    active = index
    elapsed = 0
    showEnding = false
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === active))
      tab.tabIndex = i === active ? 0 : -1
      players[i].panel.hidden = i !== active
    })
    paint(true)
  }

  function syncPlayback() {
    const p = player()
    if (!p.inView || document.hidden) {
      if (isPlaying) pause(true)
      return
    }
    if (!isPlaying && !motion.matches && (!p.hasStarted || resumeInView)) play()
  }

  players.forEach((p, i) => {
    p.panel.setAttribute('role', 'tabpanel')
    p.panel.querySelector('[data-controls]').hidden = false
    p.panel.querySelector('[data-chapters]').hidden = false
    tabs[i].addEventListener('click', () => selectFilm(i))
    p.fields.play.addEventListener('click', () => isPlaying ? pause() : play())
    p.fields.replay.addEventListener('click', () => play(true))
    p.fields.prev.addEventListener('click', () => selectScene(sceneIndex(p) - 1))
    p.fields.next.addEventListener('click', () => selectScene(sceneIndex(p) + 1))
    p.chapters.forEach((button, index) => button.addEventListener('click', () => selectScene(index)))
  })

  const tablist = tour.querySelector('[role="tablist"]')
  tablist.hidden = false
  tablist.addEventListener('keydown', event => {
    const indices = { ArrowLeft: (active + tabs.length - 1) % tabs.length, ArrowRight: (active + 1) % tabs.length, Home: 0, End: tabs.length - 1 }
    if (!Object.hasOwn(indices, event.key)) return
    event.preventDefault()
    selectFilm(indices[event.key])
    tabs[active].focus()
  })
  document.addEventListener('visibilitychange', syncPlayback)
  motion.addEventListener('change', () => {
    if (motion.matches && isPlaying) pause()
    paint(true)
    syncPlayback()
  })
  new ResizeObserver(() => paint(true)).observe(tour.querySelector('.tour'))
  players[1].panel.hidden = true
  paint(true)
  const visibleThreshold = .45
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const p = players.find(p => p.preview === entry.target)
      p.inView = entry.intersectionRatio >= visibleThreshold
    }
    syncPlayback()
  }, { threshold: visibleThreshold })
  players.forEach(p => observer.observe(p.preview))
}
