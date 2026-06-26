import { showToast } from './toast.js'

function todayISO() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const FIELDS = {
  resName:  { label: 'Full name',       validate: v => v.trim().length >= 2 },
  // Compare ISO date strings directly. `new Date(v)` parses a YYYY-MM-DD
  // value as UTC midnight while `new Date()` is local time, so the old
  // check rejected *today* as "in the past" in any timezone behind UTC.
  resDate:  { label: 'Date',            validate: v => !!v && v >= todayISO() },
  resParty: { label: 'Party size',      validate: v => !!v },
  resEmail: { label: 'Email address',   validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
}

export function initReservation() {
  const btn = document.getElementById('resBtn')
  if (!btn) return

  const dateEl = document.getElementById('resDate')
  if (dateEl) dateEl.min = todayISO()

  /* Real-time per-field validation on blur */
  Object.keys(FIELDS).forEach(id => {
    const el = document.getElementById(id)
    if (!el) return
    el.addEventListener('blur', () => validateField(id, el.value))
    el.addEventListener('input', () => {
      if (el.closest('.res-field')?.classList.contains('error')) {
        validateField(id, el.value)
      }
    })
  })

  btn.addEventListener('click', handleSubmit)
}

function validateField(id, value) {
  const field = FIELDS[id]
  const wrap  = document.getElementById(id)?.closest('.res-field')
  if (!wrap || !field) return true

  const valid = field.validate(value)
  wrap.classList.toggle('error', !valid)

  let msg = wrap.querySelector('.res-field-error')
  if (!valid) {
    if (!msg) {
      msg = document.createElement('span')
      msg.className = 'res-field-error'
      wrap.appendChild(msg)
    }
    msg.textContent = errorMessage(id, value)
  } else {
    msg?.remove()
    wrap.classList.add('valid')
  }
  return valid
}

function errorMessage(id, value) {
  if (id === 'resName')  return 'Please enter your full name.'
  if (id === 'resDate')  return value ? 'Please choose a future date.' : 'Please select a date.'
  if (id === 'resParty') return 'Please select your party size.'
  if (id === 'resEmail') return 'Please enter a valid email address.'
  return 'This field is required.'
}

function handleSubmit() {
  const btn = document.getElementById('resBtn')
  let allValid = true

  Object.keys(FIELDS).forEach(id => {
    const el = document.getElementById(id)
    if (!el) return
    const ok = validateField(id, el.value)
    if (!ok) allValid = false
  })

  if (!allValid) {
    const firstError = document.querySelector('.res-field.error input, .res-field.error select')
    firstError?.focus()
    showToast('Please fill in all required fields before submitting.')
    shakeButton(btn)
    return
  }

  /* Simulate async submission */
  btn.disabled   = true
  btn.innerHTML  = `<span class="btn-spinner"></span> Sending your request…`

  setTimeout(() => {
    const name = document.getElementById('resName')?.value.trim().split(' ')[0] || 'there'
    btn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
           stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:8px;">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
      Reservation Confirmed`
    btn.classList.add('confirmed')

    /* Clear form */
    Object.keys(FIELDS).forEach(id => {
      const el = document.getElementById(id)
      if (el) {
        el.value = ''
        // Programmatic resets don't fire `change`, so the Party Size
        // <select> would otherwise keep its `has-value` class and leave
        // the floating label stuck in the "filled" position post-reset.
        if (el.tagName === 'SELECT') el.classList.remove('has-value')
      }
      document.getElementById(id)?.closest('.res-field')?.classList.remove('valid', 'error')
    })

    showToast(
      `<strong>Thank you, ${name}.</strong> Your request is confirmed — expect our email within 2 hours.`,
      6000
    )
  }, 1400)
}

function shakeButton(btn) {
  btn.classList.remove('shake')
  void btn.offsetWidth
  btn.classList.add('shake')
}
