import { showToast } from './toast.js'

const STORAGE_KEY = 'noir-ivory-cart'

export const PRODUCTS = {
  'ethiopia-beans': {
    name:  'Ethiopia Yirgacheffe Beans',
    price: 28,
    unit:  '250g bag',
    img:   'https://images.unsplash.com/photo-1610889556528-9a770e32642f?w=200&q=70',
  },
  'cold-brew': {
    name:  'Cold Brew Concentrate',
    price: 18,
    unit:  '500ml bottle',
    img:   'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=200&q=70',
  },
  'signature-blend': {
    name:  'Signature Blend',
    price: 22,
    unit:  '250g pouch',
    img:   'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=200&q=70',
  },
}

class Cart {
  constructor() {
    this._items   = this._load()
    this._isOpen  = false
    this._drawer  = null
    this._overlay = null
    this._badge   = null
  }

  /* ── State ─────────────────────────────────── */
  _load() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }
    catch { return {} }
  }

  _save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this._items))
  }

  get count() {
    return Object.values(this._items).reduce((s, i) => s + i.qty, 0)
  }

  get total() {
    return Object.values(this._items).reduce((s, i) => s + i.price * i.qty, 0)
  }

  /* ── Mutations ─────────────────────────────── */
  add(productId) {
    const product = PRODUCTS[productId]
    if (!product) return

    if (this._items[productId]) {
      this._items[productId].qty++
    } else {
      this._items[productId] = { ...product, qty: 1 }
    }
    this._save()
    this._renderBadge()
    this._renderDrawer()
    this._animateBadge()
  }

  remove(productId) {
    delete this._items[productId]
    this._save()
    this._renderBadge()
    this._renderDrawer()
  }

  setQty(productId, qty) {
    qty = parseInt(qty, 10)
    if (!this._items[productId]) return
    if (qty <= 0) { this.remove(productId); return }
    this._items[productId].qty = qty
    this._save()
    this._renderBadge()
    this._renderDrawer()
  }

  clear() {
    this._items = {}
    this._save()
    this._renderBadge()
    this._renderDrawer()
  }

  /* ── Drawer ────────────────────────────────── */
  mount() {
    this._drawer  = document.getElementById('cartDrawer')
    this._overlay = document.getElementById('cartOverlay')
    this._badge   = document.getElementById('cartBadge')

    document.getElementById('cartClose')?.addEventListener('click', () => this.close())
    this._overlay?.addEventListener('click', () => this.close())
    document.getElementById('cartBtn')?.addEventListener('click', () => this.toggle())

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this._isOpen) this.close()
    })

    this._renderBadge()
    this._renderDrawer()
  }

  open() {
    this._isOpen = true
    this._drawer?.classList.add('open')
    this._overlay?.classList.add('open')
    this._drawer?.setAttribute('aria-hidden', 'false')
    document.body.style.overflow = 'hidden'
    this._renderDrawer()
  }

  close() {
    this._isOpen = false
    this._drawer?.classList.remove('open')
    this._overlay?.classList.remove('open')
    this._drawer?.setAttribute('aria-hidden', 'true')
    document.body.style.overflow = ''
  }

  toggle() {
    this._isOpen ? this.close() : this.open()
  }

  /* ── Render ────────────────────────────────── */
  _renderBadge() {
    if (!this._badge) return
    const n = this.count
    this._badge.textContent = n > 9 ? '9+' : n
    this._badge.classList.toggle('visible', n > 0)
  }

  _animateBadge() {
    if (!this._badge) return
    this._badge.classList.remove('bounce')
    void this._badge.offsetWidth
    this._badge.classList.add('bounce')
  }

  _renderDrawer() {
    const body   = document.getElementById('cartBody')
    const footer = document.getElementById('cartFooter')
    if (!body || !footer) return

    const keys = Object.keys(this._items)

    if (keys.length === 0) {
      body.innerHTML = `
        <div class="cart-empty">
          <svg class="cart-empty__icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          <p class="cart-empty__title">Your cart is empty</p>
          <p class="cart-empty__sub">Add something from our shop or menu.</p>
          <button class="cart-empty__cta" onclick="window.cart.close()">Browse the Shop</button>
        </div>`
      footer.innerHTML = ''
      return
    }

    body.innerHTML = keys.map(id => {
      const item = this._items[id]
      return `
        <div class="cart-item" data-id="${id}">
          <img class="cart-item__img" src="${item.img}" alt="${item.name}" loading="lazy" />
          <div class="cart-item__info">
            <p class="cart-item__name">${item.name}</p>
            <p class="cart-item__unit">${item.unit}</p>
            <div class="cart-item__qty">
              <button class="cart-item__qty-btn" aria-label="Decrease quantity" onclick="window.cart.setQty('${id}', ${item.qty - 1})">−</button>
              <span class="cart-item__qty-num">${item.qty}</span>
              <button class="cart-item__qty-btn" aria-label="Increase quantity" onclick="window.cart.setQty('${id}', ${item.qty + 1})">+</button>
            </div>
          </div>
          <div class="cart-item__right">
            <p class="cart-item__price">$${(item.price * item.qty).toFixed(2)}</p>
            <button class="cart-item__remove" aria-label="Remove ${item.name}" onclick="window.cart.remove('${id}')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>`
    }).join('')

    footer.innerHTML = `
      <div class="cart-total">
        <span class="cart-total__label">Order Total</span>
        <span class="cart-total__amount">$${this.total.toFixed(2)}</span>
      </div>
      <p class="cart-total__note">Shipping &amp; taxes calculated at checkout</p>
      <button class="cart-checkout" onclick="window.cart._handleCheckout()">
        Proceed to Checkout
      </button>
      <button class="cart-clear" onclick="window.cart.clear()">Clear cart</button>`
  }

  _handleCheckout() {
    showToast('<strong>Checkout coming soon.</strong> We\'ll notify you when online ordering launches.')
  }
}

export const cart = new Cart()

/* ── Wire add-to-cart buttons ───────────────── */
export function initCartButtons() {
  document.querySelectorAll('[data-cart-add]').forEach(btn => {
    const productId = btn.dataset.cartAdd
    btn.addEventListener('click', e => {
      e.preventDefault()
      cart.add(productId)

      const orig = btn.textContent
      btn.textContent = '✓ Added'
      btn.classList.add('added')
      showToast(`<strong>${PRODUCTS[productId]?.name}</strong> added to your cart.`)

      setTimeout(() => {
        btn.textContent = orig
        btn.classList.remove('added')
      }, 2200)
    })
  })
}
