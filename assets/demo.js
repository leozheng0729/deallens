const tour = document.querySelector('[data-tour]')

if (tour) {
  const tablist = tour.querySelector('[role="tablist"]')
  const tabs = [...tablist.querySelectorAll('[role="tab"]')]
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')))
  let active = 0

  function selectDemo(index) {
    active = index
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === active))
      tab.tabIndex = i === active ? 0 : -1
      panels[i].hidden = i !== active
    })
  }

  const linkedDemo = () => panels.findIndex(panel => location.hash === '#' + panel.id)
  tabs.forEach((tab, i) => {
    panels[i].setAttribute('role', 'tabpanel')
    tab.addEventListener('click', () => selectDemo(i))
  })

  tablist.addEventListener('keydown', event => {
    const indices = { ArrowLeft: (active + tabs.length - 1) % tabs.length, ArrowRight: (active + 1) % tabs.length, Home: 0, End: tabs.length - 1 }
    if (!Object.hasOwn(indices, event.key)) return
    event.preventDefault()
    selectDemo(indices[event.key])
    tabs[active].focus()
  })

  window.addEventListener('hashchange', () => {
    const index = linkedDemo()
    if (index >= 0) selectDemo(index)
  })
  selectDemo(Math.max(0, linkedDemo()))
  tablist.hidden = false
}
