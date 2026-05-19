(function() {
  'use strict'

  // ─── Get config from script tag ───────────
  const scripts    = document.querySelectorAll('script[data-store]')
  const script     = scripts[scripts.length - 1]
  const storeSlug  = script.getAttribute('data-store')
  const theme      = script.getAttribute('data-theme')      || 'dark'
  const color      = script.getAttribute('data-color')      || '#3b82f6'
  const limit      = Number(script.getAttribute('data-limit')) || 12
  const category   = script.getAttribute('data-category')   || 'all'
  const layout     = script.getAttribute('data-layout')     || 'grid'
  const currency   = script.getAttribute('data-currency')   || 'USD'
  const containerId = 'nexastore-widget'

  const SYMBOLS = { USD: '$', INR: '₹', EUR: '€', GBP: '£' }
  const sym     = SYMBOLS[currency] || '$'

  const THEMES = {
    dark:    { bg: '#09090b', card: '#18181b', border: '#27272a', text: '#f4f4f5', sub: '#71717a' },
    light:   { bg: '#ffffff', card: '#f4f4f5', border: '#e4e4e7', text: '#09090b', sub: '#71717a' },
    minimal: { bg: '#f8fafc', card: '#ffffff', border: '#e2e8f0', text: '#0f172a', sub: '#64748b' },
  }

  const t = THEMES[theme] || THEMES.dark

  // ─── Inject styles ─────────────────────────
  const style = document.createElement('style')
  style.textContent = `
    #${containerId} * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    #${containerId} { background: ${t.bg}; padding: 24px; border-radius: 16px; }
    #${containerId} .ns-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
    #${containerId} .ns-title { font-size: 22px; font-weight: 800; color: ${t.text}; margin: 0; }
    #${containerId} .ns-count { font-size: 13px; color: ${t.sub}; }
    #${containerId} .ns-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; }
    #${containerId} .ns-list { display: flex; flex-direction: column; gap: 12px; }
    #${containerId} .ns-card { background: ${t.card}; border: 1px solid ${t.border}; border-radius: 12px; overflow: hidden; transition: transform 0.2s, box-shadow 0.2s; cursor: pointer; }
    #${containerId} .ns-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.15); }
    #${containerId} .ns-card-list { background: ${t.card}; border: 1px solid ${t.border}; border-radius: 12px; padding: 12px 16px; display: flex; align-items: center; gap: 16px; }
    #${containerId} .ns-img { width: 100%; aspect-ratio: 1; object-fit: cover; background: ${t.border}; display: flex; align-items: center; justify-content: center; font-size: 32px; }
    #${containerId} .ns-img img { width: 100%; height: 100%; object-fit: cover; }
    #${containerId} .ns-info { padding: 12px; }
    #${containerId} .ns-name { font-size: 13px; font-weight: 600; color: ${t.text}; margin: 0 0 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #${containerId} .ns-brand { font-size: 11px; color: ${t.sub}; margin: 0 0 8px; }
    #${containerId} .ns-price { font-size: 16px; font-weight: 800; color: ${t.text}; }
    #${containerId} .ns-compare { font-size: 12px; color: ${t.sub}; text-decoration: line-through; margin-left: 6px; }
    #${containerId} .ns-badge { display: inline-block; background: #ef4444; color: white; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 6px; margin-bottom: 6px; }
    #${containerId} .ns-btn { width: 100%; padding: 9px; background: ${color}; color: white; border: none; border-radius: 8px; font-size: 12px; font-weight: 700; cursor: pointer; transition: opacity 0.2s; }
    #${containerId} .ns-btn:hover { opacity: 0.9; }
    #${containerId} .ns-btn:disabled { background: ${t.border}; color: ${t.sub}; cursor: not-allowed; }
    #${containerId} .ns-loading { text-align: center; padding: 40px; color: ${t.sub}; font-size: 14px; }
    #${containerId} .ns-powered { text-align: center; margin-top: 20px; font-size: 11px; color: ${t.sub}; }
    #${containerId} .ns-powered a { color: ${color}; text-decoration: none; font-weight: 600; }
    #${containerId} .ns-cart { position: fixed; bottom: 24px; right: 24px; background: ${color}; color: white; border: none; border-radius: 50px; padding: 12px 20px; font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: 0 4px 20px rgba(0,0,0,0.3); z-index: 9999; display: flex; align-items: center; gap: 8px; }
  `
  document.head.appendChild(style)

  // ─── State ─────────────────────────────────
  let products = []
  let cart     = []

  // ─── Render ────────────────────────────────
  function render() {
    const container = document.getElementById(containerId)
    if (!container) return

    if (products.length === 0) {
      container.innerHTML = `<div class="ns-loading">Loading products...</div>`
      return
    }

    const shown = products
      .filter(p => category === 'all' || p.category === category)
      .slice(0, limit)

    const isGrid = layout === 'grid'

    container.innerHTML = `
      <div class="ns-header">
        <h2 class="ns-title">${storeSlug.charAt(0).toUpperCase() + storeSlug.slice(1)}</h2>
        <span class="ns-count">${shown.length} products</span>
      </div>
      <div class="${isGrid ? 'ns-grid' : 'ns-list'}">
        ${shown.map(p => {
          const discount = p.comparePrice
            ? Math.round(((p.comparePrice - p.price) / p.comparePrice) * 100)
            : 0
          const inCart = cart.some(i => i.id === p.id)

          if (!isGrid) {
            return `
              <div class="ns-card-list">
                <div style="width:56px;height:56px;background:${t.border};border-radius:8px;overflow:hidden;shrink:0;display:flex;align-items:center;justify-content:center;font-size:20px;">
                  ${p.images?.[0] ? `<img src="${p.images[0]}" style="width:100%;height:100%;object-fit:cover;">` : '📦'}
                </div>
                <div style="flex:1;min-width:0;">
                  <p class="ns-name">${p.name}</p>
                  <span class="ns-price">${sym}${p.price}</span>
                  ${p.comparePrice ? `<span class="ns-compare">${sym}${p.comparePrice}</span>` : ''}
                </div>
                <button class="ns-btn" style="width:auto;padding:8px 16px;" onclick="window.__nexaCartAdd('${p.id}')" ${p.stock === 0 ? 'disabled' : ''}>
                  ${p.stock === 0 ? 'Out of Stock' : inCart ? '✓ Added' : 'Add'}
                </button>
              </div>
            `
          }

          return `
            <div class="ns-card">
              <div class="ns-img">
                ${p.images?.[0] ? `<img src="${p.images[0]}" alt="${p.name}">` : '📦'}
              </div>
              <div class="ns-info">
                ${discount > 0 ? `<div class="ns-badge">-${discount}%</div>` : ''}
                ${p.brand ? `<p class="ns-brand">${p.brand}</p>` : ''}
                <p class="ns-name">${p.name}</p>
                <div style="display:flex;align-items:center;margin-bottom:10px;">
                  <span class="ns-price">${sym}${p.price}</span>
                  ${p.comparePrice ? `<span class="ns-compare">${sym}${p.comparePrice}</span>` : ''}
                </div>
                <button class="ns-btn" onclick="window.__nexaCartAdd('${p.id}')" ${p.stock === 0 ? 'disabled' : ''}>
                  ${p.stock === 0 ? 'Out of Stock' : inCart ? '✓ Added to Cart' : 'Add to Cart'}
                </button>
              </div>
            </div>
          `
        }).join('')}
      </div>
      <div class="ns-powered">
        Powered by <a href="http://localhost:3000" target="_blank">NexaStore</a>
      </div>
    `
  }

  // ─── Cart button ───────────────────────────
  function updateCartButton() {
    let btn = document.getElementById('ns-cart-btn')
    const count = cart.reduce((s, i) => s + i.quantity, 0)
    const total = cart.reduce((s, i) => s + i.price * i.quantity, 0)

    if (count === 0) {
      if (btn) btn.remove()
      return
    }

    if (!btn) {
      btn = document.createElement('button')
      btn.id = 'ns-cart-btn'
      btn.className = 'ns-cart'
      btn.onclick = () => {
        window.location.href = `http://localhost:3000/store/${storeSlug}/checkout`
      }
      document.body.appendChild(btn)
    }

    btn.innerHTML = `🛒 ${count} items — ${sym}${total.toFixed(2)}`
  }

  // ─── Add to cart ───────────────────────────
  window.__nexaCartAdd = (productId) => {
    const product = products.find(p => p.id === productId)
    if (!product || product.stock === 0) return

    const existing = cart.find(i => i.id === productId)
    if (existing) {
      cart = cart.map(i => i.id === productId ? { ...i, quantity: i.quantity + 1 } : i)
    } else {
      cart = [...cart, { ...product, quantity: 1 }]
    }

    updateCartButton()
    render()
  }

  // ─── Load products ─────────────────────────
  async function loadProducts() {
    const container = document.getElementById(containerId)
    if (!container) {
      console.error(`NexaStore: Container #${containerId} not found`)
      return
    }

    container.innerHTML = `<div class="ns-loading">Loading ${storeSlug} store...</div>`

    try {
      const res  = await fetch(
        `http://localhost:4002/api/store/products/public?storeSlug=${storeSlug}`
      )
      const data = await res.json()
      products   = data.data || []
      render()
    } catch (err) {
      container.innerHTML = `
        <div class="ns-loading" style="color:#ef4444;">
          Failed to load store. Make sure store-service is running.
        </div>
      `
    }
  }

  // ─── Init ──────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadProducts)
  } else {
    loadProducts()
  }

})()