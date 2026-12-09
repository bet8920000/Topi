// Lunero storefront interactions.
const catalog = [
  { id:'sol-mini', name:'Collar Sol Mini', category:'necklaces', price:29900, material:'Oro 14k · cadena hipoalergénica', availability:8, description:'Un punto de luz delicado para llevar solo o en capas. Diseñado para acompañar todos tus días.', variants:['Dorado · 40 cm','Dorado · 45 cm'], image:'image-one' },
  { id:'aura', name:'Aretes Aura', category:'earrings', price:21500, material:'Baño de oro 18k · acero quirúrgico', availability:12, description:'Aros ligeros con una silueta limpia que ilumina cada movimiento.', variants:['Pequeño','Mediano'], image:'image-two' },
  { id:'orbita', name:'Anillo Órbita', category:'rings', price:18900, material:'Plata 925 · acabado pulido', availability:5, description:'Una banda escultórica inspirada en el movimiento de los planetas.', variants:['Talla 6','Talla 7','Talla 8'], image:'image-three' },
  { id:'mia', name:'Collar Mía', category:'necklaces', price:33000, material:'Oro 14k · perla cultivada', availability:6, description:'Una pieza sutil con carácter propio, terminada a mano para tu colección diaria.', variants:['Dorado · 42 cm','Dorado · 48 cm'], image:'image-four' }
];
const money = value => `₡${Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
const $ = selector => document.querySelector(selector);
const products = [...document.querySelectorAll('.product-card')];
let cart = JSON.parse(localStorage.getItem('luneroCart') || '[]');
let selectedProduct = null;
const modalBackdrop = $('#modalBackdrop');
const modals = [...document.querySelectorAll('.modal')];

function saveCart(){ localStorage.setItem('luneroCart', JSON.stringify(cart)); }
function productById(id){ return catalog.find(product => product.id === id); }
function openModal(modal){ modals.forEach(item => item.classList.remove('is-open')); modal.classList.add('is-open'); modal.setAttribute('aria-hidden','false'); modalBackdrop.classList.add('is-visible'); document.body.classList.add('no-scroll'); }
function closeModals(){ modals.forEach(item => { item.classList.remove('is-open'); item.setAttribute('aria-hidden','true'); }); modalBackdrop.classList.remove('is-visible'); document.body.classList.remove('no-scroll'); }
function renderCart(){
  const count = cart.reduce((sum,item) => sum + item.quantity, 0); $('#bagCount').textContent = count;
  const items = $('#drawerItems');
  if(!cart.length){ items.innerHTML='<div class="empty-cart">Tu carrito está esperando un poco de brillo.<br /><a href="#favoritos">Explorar piezas <span>↗</span></a></div>'; $('#cartTotal').textContent='₡0'; return; }
  items.innerHTML = cart.map((item,index)=>{ const product=productById(item.id); return `<div class="drawer-item"><div class="drawer-thumb ${product.image}"></div><div><strong>${product.name}</strong><small>${item.variant} · ${item.quantity} × ${money(product.price)}</small><button class="remove-item" data-index="${index}">Quitar</button></div><b>${money(product.price*item.quantity)}</b></div>`; }).join('');
  $('#cartTotal').textContent=money(cart.reduce((sum,item)=>sum+productById(item.id).price*item.quantity,0));
  items.querySelectorAll('.remove-item').forEach(button=>button.addEventListener('click',()=>{cart.splice(Number(button.dataset.index),1); saveCart(); renderCart();}));
}
function addToCart(id,variant,quantity=1){ const existing=cart.find(item=>item.id===id && item.variant===variant); if(existing) existing.quantity+=quantity; else cart.push({id,variant,quantity}); saveCart(); renderCart(); }
function openCart(){ $('#cartDrawer').classList.add('is-open'); $('#drawerBackdrop').classList.add('is-visible'); $('#cartDrawer').setAttribute('aria-hidden','false'); document.body.classList.add('no-scroll'); }
function closeCart(){ $('#cartDrawer').classList.remove('is-open'); $('#drawerBackdrop').classList.remove('is-visible'); $('#cartDrawer').setAttribute('aria-hidden','true'); if(!document.querySelector('.modal.is-open')) document.body.classList.remove('no-scroll'); }
function openProduct(id){ selectedProduct=productById(id); if(!selectedProduct)return; $('#modalProductImage').className=`modal-product-image ${selectedProduct.image}`; $('#modalProductTitle').textContent=selectedProduct.name; $('#modalProductPrice').textContent=money(selectedProduct.price); $('#modalProductDescription').textContent=selectedProduct.description; $('#modalProductMaterial').textContent=selectedProduct.material; $('#modalProductAvailability').textContent=selectedProduct.availability>0?`${selectedProduct.availability} disponibles`:'Agotado'; $('#modalVariant').innerHTML=selectedProduct.variants.map(item=>`<option>${item}</option>`).join(''); $('#modalQuantity').value=1; $('#modalAddButton').disabled=selectedProduct.availability<1; openModal($('#productModal')); }
function updateCheckout(){ const container=$('#checkoutItems'); container.innerHTML=cart.map(item=>{const p=productById(item.id); return `<div class="summary-line"><span>${p.name} <small>${item.variant} · ${item.quantity}</small></span><b>${money(p.price*item.quantity)}</b></div>`}).join(''); $('#checkoutTotal').textContent=money(cart.reduce((sum,item)=>sum+productById(item.id).price*item.quantity,0)); }
function openCheckout(){ if(!cart.length){openCart();return;} closeCart(); updateCheckout(); $('#checkoutMessage').textContent=''; openModal($('#checkoutModal')); }
function readOrders(){return JSON.parse(localStorage.getItem('luneroOrders')||'[]');}
function renderAdmin(){ const orders=readOrders(); const customers=[...new Map(orders.map(order=>[order.email,order])).values()]; $('#adminProductCount').textContent=catalog.length; $('#adminStockCount').textContent=catalog.reduce((sum,item)=>sum+item.availability,0); $('#adminOrderCount').textContent=orders.length; $('#adminCustomerCount').textContent=customers.length; $('#inventoryTable').innerHTML=catalog.map(p=>`<div class="admin-row"><span><strong>${p.name}</strong><small>${p.material}</small></span><span class="stock-control"><button data-stock="${p.id}" data-change="-1">−</button><b>${p.availability}</b><button data-stock="${p.id}" data-change="1">+</button></span></div>`).join(''); $('#ordersTable').innerHTML=orders.length?orders.slice(-6).reverse().map(order=>`<div class="admin-row"><span><strong>${order.id}</strong><small>${order.name} · ${order.email}</small></span><b>${money(order.total)}</b></div>`).join(''):'<p class="admin-empty">Aún no hay pedidos de prueba.</p>'; $('#customersTable').innerHTML=customers.length?customers.map(customer=>`<div class="admin-row"><span><strong>${customer.name}</strong><small>${customer.email}</small></span><b>Cliente</b></div>`).join(''):'<p class="admin-empty">Aún no hay clientes.</p>'; document.querySelectorAll('[data-stock]').forEach(button=>button.addEventListener('click',()=>{const product=productById(button.dataset.stock);product.availability=Math.max(0,product.availability+Number(button.dataset.change));renderAdmin();})); }

products.forEach(card=>{ const name=card.querySelector('h3').textContent; const item=catalog.find(p=>p.name===name); if(!item)return; card.dataset.productId=item.id; card.querySelector('.product-image').addEventListener('click',()=>openProduct(item.id)); card.querySelector('h3').addEventListener('click',()=>openProduct(item.id)); card.querySelector('.product-image').setAttribute('tabindex','0'); card.querySelector('.product-image').setAttribute('role','button'); card.querySelector('.product-image').setAttribute('aria-label',`Ver ficha de ${item.name}`); card.querySelector('.add-button').addEventListener('click',()=>{addToCart(item.id,item.variants[0]); renderCart(); openCart();}); });

document.querySelectorAll('.filter').forEach(filter=>filter.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(item=>item.classList.remove('active'));filter.classList.add('active');const selected=filter.dataset.filter;products.forEach(card=>card.hidden=selected!=='all'&&card.dataset.category!==selected);}));
document.querySelectorAll('.heart').forEach(heart=>heart.addEventListener('click',()=>{const active=heart.classList.toggle('is-liked');heart.textContent=active?'♥':'♡';}));
$('#modalAddButton').addEventListener('click',()=>{addToCart(selectedProduct.id,$('#modalVariant').value,Math.max(1,Number($('#modalQuantity').value)||1));closeModals();openCart();});
$('#modalQuantityDown').addEventListener('click',()=>$('#modalQuantity').value=Math.max(1,Number($('#modalQuantity').value)-1)); $('#modalQuantityUp').addEventListener('click',()=>$('#modalQuantity').value=Math.min(10,Number($('#modalQuantity').value)+1));
$('#bagButton').addEventListener('click',openCart); $('#drawerClose').addEventListener('click',closeCart); $('#drawerBackdrop').addEventListener('click',closeCart); document.querySelector('.checkout-button').addEventListener('click',openCheckout);
document.querySelectorAll('[data-close-modal]').forEach(button=>button.addEventListener('click',closeModals)); modalBackdrop.addEventListener('click',closeModals); document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeCart();closeModals();}});
$('#checkoutForm').addEventListener('submit',event=>{event.preventDefault(); const data=new FormData(event.target); const order={id:`LU-${Date.now().toString().slice(-6)}`,name:data.get('name'),email:data.get('email'),total:cart.reduce((sum,item)=>sum+productById(item.id).price*item.quantity,0),date:new Date().toISOString()}; localStorage.setItem('luneroOrders',JSON.stringify([...readOrders(),order])); $('#checkoutMessage').textContent=`Pedido ${order.id} creado en modo prueba. No se realizó ningún cobro.`; cart=[];saveCart();renderCart();event.target.reset();renderAdmin();});
$('#adminLink').addEventListener('click',()=>{renderAdmin();openModal($('#adminModal'));}); $('#adminReset').addEventListener('click',()=>{localStorage.removeItem('luneroOrders');renderAdmin();});
const searchPanel=$('#searchPanel'), searchInput=$('#searchInput'); const closeSearch=()=>{searchPanel.classList.remove('is-open');searchPanel.setAttribute('aria-hidden','true');}; $('#searchButton').addEventListener('click',()=>{searchPanel.classList.add('is-open');searchPanel.setAttribute('aria-hidden','false');setTimeout(()=>searchInput.focus(),100);}); $('#searchClose').addEventListener('click',closeSearch); $('#searchForm').addEventListener('submit',event=>{event.preventDefault();const text=searchInput.value.trim().toLowerCase();products.forEach(card=>card.hidden=!!text&&!card.textContent.toLowerCase().includes(text));closeSearch();$('#favoritos').scrollIntoView({behavior:'smooth'});});
$('#newsletterForm').addEventListener('submit',event=>{event.preventDefault();$('#formMessage').textContent='Gracias por suscribirte. Tu descuento llegará por correo.';event.target.reset();}); $('.menu-toggle').addEventListener('click',()=>$('.main-nav').classList.toggle('mobile-open')); document.querySelectorAll('.main-nav a').forEach(link=>link.addEventListener('click',()=>$('.main-nav').classList.remove('mobile-open')));
renderCart();

/* Internal helpers kept outside the storefront presentation layer. */
(() => {
  const storage = {
    read(key, fallback = null) {
      try {
        const value = window.localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
      } catch {
        return fallback;
      }
    },
    write(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        window.localStorage.removeItem(key);
        return true;
      } catch {
        return false;
      }
    }
  };

  const clamp = (value, minimum, maximum) => Math.min(Math.max(value, minimum), maximum);
  const formatCRC = value => `₡${Math.round(Number(value) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
  const normalizeText = value => String(value ?? '').trim().replace(/\s+/g, ' ');
  const isEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeText(value));
  const isPositiveInteger = value => Number.isInteger(Number(value)) && Number(value) > 0;
  const toArray = value => Array.from(value || []);
  const escapeHTML = value => normalizeText(value).replace(/[&<>'"]/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  })[character]);
  const debounce = (callback, delay = 250) => {
    let timer;
    return (...args) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => callback(...args), delay);
    };
  };

  window.LuneroUtils = Object.freeze({
    storage,
    clamp,
    formatCRC,
    normalizeText,
    isEmail,
    isPositiveInteger,
    toArray,
    escapeHTML,
    debounce
  });
})();

/* Sample catalog data for portfolio demonstrations; no payment provider is connected. */
(() => {
  const sampleCatalog = Object.freeze([
    { sku: 'LUN-NK-001', name: 'Collar Sol Mini', category: 'necklaces', material: 'Oro 14k', price: 29900, stock: 8, tags: ['delicado', 'capas', 'diario'] },
    { sku: 'LUN-ER-002', name: 'Aretes Aura', category: 'earrings', material: 'Baño de oro', price: 21500, stock: 12, tags: ['ligero', 'brillo', 'esencial'] },
    { sku: 'LUN-RG-003', name: 'Anillo Órbita', category: 'rings', material: 'Plata 925', price: 18900, stock: 5, tags: ['escultural', 'pulido', 'unisex'] },
    { sku: 'LUN-NK-004', name: 'Collar Mía', category: 'necklaces', material: 'Oro 14k y perla', price: 33000, stock: 6, tags: ['perla', 'sutil', 'regalo'] },
    { sku: 'LUN-BG-005', name: 'Olive Suede', category: 'bags', material: 'Suede y herrajes metálicos', price: 45000, stock: 3, tags: ['oliva', 'textura', 'correa'] },
    { sku: 'LUN-BG-006', name: 'Burgundy Croe', category: 'bags', material: 'Acabado croco y cadena', price: 45000, stock: 4, tags: ['borgoña', 'estructurado', 'cadena'] },
    { sku: 'LUN-WT-007', name: 'Candado Felino W-01', category: 'watches', material: 'Acero y acabado dorado', price: 52000, stock: 2, tags: ['reloj', 'candado', 'felino'] },
    { sku: 'LUN-EY-008', name: 'Tortoise Amber E-01', category: 'eyewear', material: 'Acetato y lentes tintados', price: 38000, stock: 7, tags: ['geométrico', 'ámbar', 'óptica'] }
  ]);

  const toCents = value => Math.max(0, Math.round(Number(value) * 100));
  const fromCents = value => Math.round(Number(value) || 0) / 100;
  const sum = values => values.reduce((total, value) => total + Number(value || 0), 0);
  const findSku = sku => sampleCatalog.find(item => item.sku === String(sku).toUpperCase()) || null;
  const findByCategory = category => sampleCatalog.filter(item => item.category === category);
  const search = query => {
    const normalized = String(query || '').trim().toLocaleLowerCase();
    if (!normalized) return [...sampleCatalog];
    return sampleCatalog.filter(item => [item.name, item.category, item.material, ...item.tags].join(' ').toLocaleLowerCase().includes(normalized));
  };
  const available = (item, quantity = 1) => Boolean(item && item.stock >= Math.max(1, Number(quantity) || 1));
  const lineTotal = (item, quantity = 1) => item ? toCents(item.price) * Math.max(1, Number(quantity) || 1) : 0;
  const subtotal = lines => sum(lines.map(line => lineTotal(findSku(line.sku), line.quantity)));
  const shipping = amountInCents => amountInCents >= toCents(70000) ? 0 : toCents(3500);
  const tax = amount => Math.round(amount * 0.13);
  const total = lines => {
    const base = subtotal(lines);
    return base + shipping(base) + tax(base);
  };
  const summarize = lines => lines.map(line => {
    const item = findSku(line.sku);
    const quantity = Math.max(1, Number(line.quantity) || 1);
    return item ? { sku: item.sku, name: item.name, quantity, unitPrice: item.price, total: fromCents(lineTotal(item, quantity)) } : null;
  }).filter(Boolean);
  const makeOrder = (lines, customer = {}) => {
    const safeLines = summarize(lines);
    return Object.freeze({
      reference: `LUN-${Date.now().toString(36).toUpperCase()}`,
      status: 'sample',
      customer: { name: String(customer.name || 'Portfolio visitor'), email: String(customer.email || '') },
      lines: safeLines,
      subtotal: fromCents(subtotal(lines)),
      shipping: fromCents(shipping(subtotal(lines))),
      tax: fromCents(tax(subtotal(lines))),
      total: fromCents(total(lines))
    });
  };
  const inventoryValue = items => sum(items.map(item => toCents(item.price) * item.stock)) / 100;
  const categories = () => [...new Set(sampleCatalog.map(item => item.category))];

  window.LuneroSampleData = Object.freeze({
    catalog: sampleCatalog,
    categories,
    findSku,
    findByCategory,
    search,
    available,
    summarize,
    makeOrder,
    inventoryValue,
    calculations: Object.freeze({ toCents, fromCents, subtotal, shipping, tax, total })
  });
})();
