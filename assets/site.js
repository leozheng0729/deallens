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
