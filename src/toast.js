let _timer = null

export function showToast(html, duration = 4200) {
  const t = document.getElementById('toast')
  if (!t) return

  t.innerHTML = html
  t.classList.add('show')

  clearTimeout(_timer)
  _timer = setTimeout(() => t.classList.remove('show'), duration)
}
