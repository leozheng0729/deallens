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

const demo = document.querySelector('[data-demo]')

if (demo) {
  const tablist = demo.querySelector('.demo-steps')
  const tabs = [...demo.querySelectorAll('.demo-step')]
  const panels = [...demo.querySelectorAll('.demo-frame')]
  const caption = demo.querySelector('[data-caption]')
  const progress = demo.querySelector('[data-progress]')
  const previous = demo.querySelector('[data-prev]')
  const next = demo.querySelector('[data-next]')
  let current = 0

  function select(index) {
    if (index < 0 || index >= tabs.length) return
    current = index
    tabs.forEach((tab, i) => {
      const isCurrent = i === index
      tab.classList.toggle('active', isCurrent)
      tab.setAttribute('aria-selected', String(isCurrent))
      tab.tabIndex = isCurrent ? 0 : -1
      panels[i].classList.toggle('active', isCurrent)
      panels[i].hidden = !isCurrent
    })
    caption.textContent = tabs[index].querySelector('.d').textContent
    progress.textContent = `Step ${index + 1} of ${tabs.length}`
    previous.disabled = index === 0
    next.disabled = index === tabs.length - 1
  }

  tablist.setAttribute('role', 'tablist')
  tabs.forEach((tab, index) => {
    tab.id = `demo-tab-${index + 1}`
    panels[index].id = `demo-panel-${index + 1}`
    tab.setAttribute('role', 'tab')
    tab.setAttribute('aria-controls', panels[index].id)
    panels[index].setAttribute('role', 'tabpanel')
    panels[index].setAttribute('aria-labelledby', tab.id)
    tab.addEventListener('click', () => select(index))
  })

  tablist.addEventListener('keydown', event => {
    const indices = {
      ArrowLeft: (current - 1 + tabs.length) % tabs.length,
      ArrowRight: (current + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }
    if (!Object.hasOwn(indices, event.key)) return
    event.preventDefault()
    select(indices[event.key])
    tabs[current].focus()
  })

  previous.addEventListener('click', () => select(current - 1))
  next.addEventListener('click', () => select(current + 1))
  select(0)
}
