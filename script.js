const filters = document.querySelectorAll('.filter');
const products = document.querySelectorAll('.product-card');
const bagCount = document.querySelector('#bagCount');
const form = document.querySelector('#newsletterForm');
const formMessage = document.querySelector('#formMessage');
let cartItems = 0;

filters.forEach((filter) => {
  filter.addEventListener('click', () => {
    filters.forEach((item) => item.classList.remove('active'));
    filter.classList.add('active');
    const selected = filter.dataset.filter;
    products.forEach((product) => {
      product.hidden = selected !== 'all' && product.dataset.category !== selected;
    });
  });
});

document.querySelectorAll('.add-button').forEach((button) => {
  button.addEventListener('click', () => {
    cartItems += 1;
    bagCount.textContent = cartItems;
    const original = button.textContent;
    button.textContent = 'AÑADIDO ✓';
    setTimeout(() => { button.textContent = original; }, 1400);
  });
});

document.querySelectorAll('.heart').forEach((heart) => {
  heart.addEventListener('click', () => {
    heart.textContent = heart.textContent === '♥' ? '♡' : '♥';
    heart.style.color = heart.textContent === '♥' ? '#b89155' : '#fff';
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  formMessage.textContent = 'Gracias por suscribirte. Revisa tu correo para recibir tu descuento.';
  form.reset();
});

document.querySelector('.menu-toggle').addEventListener('click', () => {
  const nav = document.querySelector('.main-nav');
  const visible = nav.style.display === 'flex';
  nav.style.display = visible ? '' : 'flex';
  nav.style.position = 'absolute';
  nav.style.top = '72px';
  nav.style.left = '0';
  nav.style.right = '0';
  nav.style.padding = '24px 8vw';
  nav.style.background = 'var(--cream)';
  nav.style.flexDirection = 'column';
});

document.querySelector('#searchButton').addEventListener('click', () => {
  const query = window.prompt('¿Qué joya estás buscando?');
  if (query) window.alert(`Pronto podrás buscar “${query}” en todo el catálogo.`);
});
