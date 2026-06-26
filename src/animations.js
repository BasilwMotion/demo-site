/* ═══════════════════════════════════════════════
   LOADER
═══════════════════════════════════════════════ */
export function initLoader(onDone) {
  const loader = document.getElementById('loader')
  const bar    = document.getElementById('loaderBar')
  const pct    = document.getElementById('loaderPct')
  if (!loader) { onDone?.(); return }

  let progress = 0
  const tick = setInterval(() => {
    progress += Math.random() * 18 + 4
    if (progress >= 100) { progress = 100; clearInterval(tick) }
    bar.style.width  = progress + '%'
    pct.textContent  = Math.round(progress) + '%'
    if (progress === 100) {
      setTimeout(() => {
        loader.classList.add('hidden')
        onDone?.()
      }, 300)
    }
  }, 80)
}

/* ═══════════════════════════════════════════════
   CUSTOM CURSOR
═══════════════════════════════════════════════ */
export function initCursor() {
  const dot  = document.getElementById('cursor-dot')
  const ring = document.getElementById('cursor-ring')
  if (!dot || window.matchMedia('(pointer: coarse)').matches) return

  let mx = -100, my = -100, rx = -100, ry = -100

  document.addEventListener('mousemove', e => {
    mx = e.clientX
    my = e.clientY
  }, { passive: true })

  ;(function raf() {
    dot.style.left = mx + 'px'
    dot.style.top  = my + 'px'
    rx += (mx - rx) * 0.12
    ry += (my - ry) * 0.12
    ring.style.left = rx + 'px'
    ring.style.top  = ry + 'px'
    requestAnimationFrame(raf)
  })()

  const hoverTargets = 'a, button, [data-magnetic], .menu-card, .product-card, input, select'
  document.querySelectorAll(hoverTargets).forEach(attachHover)

  // Re-attach when cart drawer content changes
  const cartBody = document.getElementById('cartBody')
  if (cartBody) {
    new MutationObserver(() => {
      cartBody.querySelectorAll('button').forEach(attachHover)
    }).observe(cartBody, { childList: true, subtree: true })
  }

  function attachHover(el) {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'))
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'))
  }

  document.addEventListener('mousedown', () => document.body.classList.add('cursor-click'))
  document.addEventListener('mouseup',   () => document.body.classList.remove('cursor-click'))
}

/* ═══════════════════════════════════════════════
   SCROLL PROGRESS BAR
═══════════════════════════════════════════════ */
export function initScrollProgress() {
  const bar = document.getElementById('scroll-progress')
  if (!bar) return
  window.addEventListener('scroll', () => {
    const h   = document.documentElement
    const pct = (window.scrollY / (h.scrollHeight - h.clientHeight)) * 100
    bar.style.width = pct + '%'
  }, { passive: true })
}

/* ═══════════════════════════════════════════════
   PARTICLES
═══════════════════════════════════════════════ */
export function initParticles() {
  const container = document.getElementById('particles')
  if (!container) return
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div')
    p.className = 'particle'
    p.style.left              = Math.random() * 100 + 'vw'
    p.style.width             = p.style.height = (Math.random() * 2 + 1) + 'px'
    p.style.animationDuration = (Math.random() * 18 + 14) + 's'
    p.style.animationDelay    = (Math.random() * 12) + 's'
    p.style.opacity           = (Math.random() * 0.4 + 0.1).toString()
    container.appendChild(p)
  }
}

/* ═══════════════════════════════════════════════
   HERO PARALLAX
═══════════════════════════════════════════════ */
export function initParallax() {
  const heroBg = document.querySelector('.hero__bg')
  if (!heroBg) return
  window.addEventListener('scroll', () => {
    if (window.scrollY < window.innerHeight) {
      heroBg.style.transform = `translateY(${window.scrollY * 0.3}px)`
    }
  }, { passive: true })
}

/* ═══════════════════════════════════════════════
   SCROLL REVEAL
═══════════════════════════════════════════════ */
export function initReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        obs.unobserve(entry.target)
      }
    })
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' })

  document.querySelectorAll('.reveal, .reveal-stagger').forEach(el => obs.observe(el))
}

/* ═══════════════════════════════════════════════
   COUNTER ANIMATION
═══════════════════════════════════════════════ */
export function initCounters() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return
      const el     = entry.target
      const target = parseInt(el.dataset.count, 10)
      const suffix = el.dataset.suffix || ''
      let current  = 0
      const step   = target / 60
      const timer  = setInterval(() => {
        current = Math.min(current + step, target)
        el.textContent = Math.round(current) + suffix
        if (current >= target) clearInterval(timer)
      }, 20)
      obs.unobserve(el)
    })
  }, { threshold: 0.5 })

  document.querySelectorAll('[data-count]').forEach(el => obs.observe(el))
}

/* ═══════════════════════════════════════════════
   3D CARD TILT
═══════════════════════════════════════════════ */
export function initTilt() {
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect()
      const x    = e.clientX - rect.left
      const y    = e.clientY - rect.top
      const cx   = rect.width  / 2
      const cy   = rect.height / 2
      const rotX = ((y - cy) / cy) * -6
      const rotY = ((x - cx) / cx) *  6
      card.style.transform  = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px)`
      card.style.transition = 'transform 0.1s ease'
    })
    card.addEventListener('mouseleave', () => {
      card.style.transform  = ''
      card.style.transition = 'transform 0.5s cubic-bezier(0.22,1,0.36,1), border-color 0.4s, box-shadow 0.5s'
    })
  })
}

/* ═══════════════════════════════════════════════
   MAGNETIC BUTTONS
═══════════════════════════════════════════════ */
export function initMagnetic() {
  document.querySelectorAll('[data-magnetic]').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect()
      const x    = e.clientX - rect.left - rect.width  / 2
      const y    = e.clientY - rect.top  - rect.height / 2
      btn.style.transform  = `translate(${x * 0.25}px, ${y * 0.35}px)`
      btn.style.transition = 'transform 0.1s ease'
    })
    btn.addEventListener('mouseleave', () => {
      btn.style.transform  = ''
      btn.style.transition = 'transform 0.5s cubic-bezier(0.22,1,0.36,1)'
    })
  })
}

/* ═══════════════════════════════════════════════
   ACTIVE NAV SECTION
═══════════════════════════════════════════════ */
export function initActiveNav() {
  const navLinks = document.querySelectorAll('.nav__links a[data-section]')
  const ids      = ['menu', 'reserve', 'story', 'shop']
  const sections = ids.map(id => document.getElementById(id)).filter(Boolean)

  window.addEventListener('scroll', () => {
    let active = null
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 160) active = s.id
    })
    navLinks.forEach(a => a.classList.toggle('active', a.dataset.section === active))
  }, { passive: true })
}
