import './style.css'
import { showToast } from './toast.js'
import { cart, initCartButtons } from './cart.js'
import { initReservation } from './reservation.js'
import {
  initLoader,
  initCursor,
  initScrollProgress,
  initParticles,
  initParallax,
  initReveal,
  initCounters,
  initTilt,
  initMagnetic,
  initActiveNav,
} from './animations.js'

/* ── Expose cart on window for inline onclick handlers ── */
window.cart      = cart
window.showToast = showToast

/* ═══════════════════════════════════════════════
   NAVIGATION
═══════════════════════════════════════════════ */
function initNav() {
  const nav       = document.getElementById('mainNav')
  const hamburger = document.getElementById('navHamburger')
  const overlay   = document.getElementById('navOverlay')

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40)
  }, { passive: true })

  hamburger?.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open')
    hamburger.setAttribute('aria-expanded', String(isOpen))
    overlay.classList.toggle('open', isOpen)
    overlay.setAttribute('aria-hidden', String(!isOpen))
    document.body.style.overflow = isOpen ? 'hidden' : ''
  })

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && hamburger?.classList.contains('open')) {
      closeMenu()
    }
  })
}

window.closeMenu = function () {
  const hamburger = document.getElementById('navHamburger')
  const overlay   = document.getElementById('navOverlay')
  hamburger?.classList.remove('open')
  hamburger?.setAttribute('aria-expanded', 'false')
  overlay?.classList.remove('open')
  overlay?.setAttribute('aria-hidden', 'true')
  document.body.style.overflow = ''
}

/* ═══════════════════════════════════════════════
   NEWSLETTER
═══════════════════════════════════════════════ */
function initNewsletter() {
  document.querySelectorAll('[data-nl-btn]').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling
      const email = input?.value.trim()
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        input?.focus()
        input?.classList.add('input-error')
        setTimeout(() => input?.classList.remove('input-error'), 700)
        showToast('Please enter a <strong>valid email address</strong>.')
        return
      }
      btn.textContent   = 'Subscribed ✓'
      btn.disabled      = true
      input.value       = ''
      input.disabled    = true
      showToast('<strong>Welcome to the Inner Circle.</strong> You\'ll hear from us first.')
    })
  })
}

/* ═══════════════════════════════════════════════
   BOOT
═══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initLoader(() => {
    initCursor()
    initScrollProgress()
    initParticles()
    initParallax()
    initReveal()
    initCounters()
    initTilt()
    initMagnetic()
    initActiveNav()
  })

  initNav()
  initReservation()
  initNewsletter()
  initCartButtons()
  cart.mount()
})
