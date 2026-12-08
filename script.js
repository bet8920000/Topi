const filters = document.querySelectorAll('.filter');
const products = document.querySelectorAll('.product-card');
const bagCount = document.querySelector('#bagCount');
const form = document.querySelector('#newsletterForm');
const formMessage = document.querySelector('#formMessage');
const drawer = document.querySelector('#cartDrawer');
const backdrop = document.querySelector('#drawerBackdrop');
const drawerItems = document.querySelector('#drawerItems');
const cartTotal = document.querySelector('#cartTotal');
let cart = [];

const money = (value) => `₡${Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

function openCart() {
  drawer.classList.add('is-open');
  backdrop.classList.add('is-visible');
  drawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}
function closeCart() {
  drawer.classList.remove('is-open');
  backdrop.classList.remove('is-visible');
  drawer.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
}
function renderCart() {
  bagCount.textContent = cart.length;
  if (!cart.length) {
    drawerItems.innerHTML = '<div class="empty-cart">Tu carrito está esperando un poco de brillo.<br /><a href="#favoritos">Explorar piezas <span>↗</span></a></div>';
    cartTotal.textContent = '₡0';
    return;
  }
  drawerItems.innerHTML = cart.map((item, index) => `<div class="drawer-item"><div class="drawer-thumb ${item.image}"></div><div><strong>${item.name}</strong><small>${item.detail}</small><button class="remove-item" data-index="${index}">Quitar</button></div><b>${money(item.price)}</b></div>`).join('');
  cartTotal.textContent = money(cart.reduce((total, item) => total + item.price, 0));
  drawerItems.querySelectorAll('.remove-item').forEach((button) => button.addEventListener('click', () => { cart.splice(Number(button.dataset.index), 1); renderCart(); }));
}

filters.forEach((filter) => filter.addEventListener('click', () => {
  filters.forEach((item) => item.classList.remove('active'));
  filter.classList.add('active');
  const selected = filter.dataset.filter;
  products.forEach((product) => { product.hidden = selected !== 'all' && product.dataset.category !== selected; });
}));

document.querySelectorAll('.add-button').forEach((button) => button.addEventListener('click', () => {
  const card = button.closest('.product-card');
  const priceText = card.querySelector('.product-info p').textContent.match(/₡([\d.]+)/)[1];
  const price = Number(priceText.replace(/\./g, ''));
  cart.push({ name: card.querySelector('h3').textContent, detail: card.querySelector('.product-info p').textContent, price, image: card.querySelector('.product-image').classList[1] });
  renderCart();
  button.classList.add('added');
  button.textContent = 'AÑADIDO AL CARRITO ✓';
  setTimeout(() => { button.classList.remove('added'); button.textContent = 'AÑADIR AL CARRITO'; }, 1300);
  openCart();
}));

document.querySelectorAll('.heart').forEach((heart) => heart.addEventListener('click', () => {
  const active = heart.classList.toggle('is-liked');
  heart.textContent = active ? '♥' : '♡';
  heart.setAttribute('aria-label', active ? 'Quitar de favoritos' : 'Añadir a favoritos');
}));

document.querySelector('#bagButton').addEventListener('click', openCart);
document.querySelector('#drawerClose').addEventListener('click', closeCart);
backdrop.addEventListener('click', closeCart);
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeCart(); });

document.querySelector('.menu-toggle').addEventListener('click', () => document.querySelector('.main-nav').classList.toggle('mobile-open'));
document.querySelectorAll('.main-nav a').forEach((link) => link.addEventListener('click', () => document.querySelector('.main-nav').classList.remove('mobile-open')));

const searchPanel = document.querySelector('#searchPanel');
const searchInput = document.querySelector('#searchInput');
const searchForm = document.querySelector('#searchForm');
const openSearch = () => { searchPanel.classList.add('is-open'); searchPanel.setAttribute('aria-hidden','false'); setTimeout(() => searchInput.focus(), 250); };
const closeSearch = () => { searchPanel.classList.remove('is-open'); searchPanel.setAttribute('aria-hidden','true'); };
document.querySelector('#searchButton').addEventListener('click', openSearch);
document.querySelector('#searchClose').addEventListener('click', closeSearch);
searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = searchInput.value.trim().toLowerCase();
  if (!text) return;
  filters.forEach((item) => item.classList.remove('active'));
  products.forEach((product) => { product.hidden = !product.textContent.toLowerCase().includes(text); });
  closeSearch();
  document.querySelector('#favoritos').scrollIntoView({ behavior: 'smooth' });
});

form.addEventListener('submit', (event) => { event.preventDefault(); formMessage.textContent = 'Gracias por suscribirte. Tu descuento llegará por correo.'; form.reset(); });
