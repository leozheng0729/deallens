const menu = document.querySelector('.menu-btn')
const nav = document.querySelector('#site-navigation')

if (menu && nav) {
  function toggleMenu(open) {
    nav.classList.toggle('open', open)
    menu.setAttribute('aria-expanded', String(open))
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  }

  menu.closest('.site-header').classList.add('has-menu')
  menu.hidden = false
  menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')))
  nav.addEventListener('click', event => {
    if (!event.target.closest('a') || !nav.classList.contains('open')) return
    toggleMenu(false)
  })
  menu.closest('.site-header').addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !nav.classList.contains('open')) return
    toggleMenu(false)
    menu.focus()
  })
}

for (const video of document.querySelectorAll('video[data-loop-video]')) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const panel = video.closest('.tour-panel')
  const player = video.closest('.walkthrough-player')
  const visibleThreshold = .45
  const allowsAutoplay = () => !motion.matches && !navigator.connection?.saveData
  let inView = false
  let pausedByViewer = false
  let automaticPauses = 0
  let loadingTimer
  let hasFrame = false
  let failed = false

  const cover = document.createElement('button')
  const coverLabel = document.createElement('span')
  const originalTabIndex = video.getAttribute('tabindex')
  if (player && video.poster) {
    const poster = document.createElement('img')
    poster.alt = ''
    poster.decoding = 'async'
    poster.src = video.poster
    cover.type = 'button'
    cover.className = 'walkthrough-cover'
    coverLabel.textContent = 'Play video'
    cover.append(poster, coverLabel)
    cover.addEventListener('click', () => startVideo(true))
    video.tabIndex = -1
    player.append(cover)
  }

  function stopLoading() {
    clearTimeout(loadingTimer)
    coverLabel.textContent = failed ? 'Retry video' : 'Play video'
  }

  function startVideo(manual = false) {
    if (failed && !manual) return
    if (failed) {
      failed = false
      video.load()
    }
    if (video.paused) video.play().catch(stopLoading)
  }

  function showFrame() {
    if (hasFrame) return
    hasFrame = true
    clearTimeout(loadingTimer)
    if (originalTabIndex === null) video.removeAttribute('tabindex')
    else video.setAttribute('tabindex', originalTabIndex)
    if (document.activeElement === cover) video.focus({ preventScroll: true })
    cover.tabIndex = -1
    cover.dataset.ready = ''
  }

  function pauseAutomatically() {
    if (video.paused) return
    automaticPauses++
    video.pause()
  }

  function syncVideo() {
    if (document.hidden || panel?.hidden || !inView) {
      pauseAutomatically()
    } else if (allowsAutoplay() && !pausedByViewer && video.paused) {
      video.muted = true
      startVideo()
    }
  }

  video.addEventListener('play', () => {
    pausedByViewer = false
    if (hasFrame) return
    clearTimeout(loadingTimer)
    loadingTimer = setTimeout(() => { coverLabel.textContent = 'Loading video…' }, 180)
  })
  video.addEventListener('playing', () => {
    if (hasFrame) return
    // Keep the local cover over the native loader until the browser presents a video frame.
    if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(showFrame)
    else requestAnimationFrame(() => requestAnimationFrame(showFrame))
  })
  video.addEventListener('pause', () => {
    if (automaticPauses) automaticPauses--
    else pausedByViewer = true
    if (!hasFrame) stopLoading()
  })
  video.addEventListener('error', () => {
    failed = true
    stopLoading()
  }, true)
  motion.addEventListener('change', () => {
    if (motion.matches) pauseAutomatically()
    else syncVideo()
  })
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1]
      inView = entry.isIntersecting && entry.intersectionRatio >= visibleThreshold
      syncVideo()
    }, { threshold: visibleThreshold })
    observer.observe(video)
    const warmup = new IntersectionObserver(entries => {
      if (entries[entries.length - 1].isIntersecting && !panel?.hidden && !document.hidden && allowsAutoplay()) {
        // Let the browser prepare metadata shortly before the video enters view.
        video.preload = 'metadata'
        warmup.disconnect()
      }
    }, { rootMargin: '360px 0px' })
    warmup.observe(video)
    document.addEventListener('visibilitychange', syncVideo)
    if (panel) new MutationObserver(syncVideo).observe(panel, { attributes: true, attributeFilter: ['hidden'] })
  }
}
