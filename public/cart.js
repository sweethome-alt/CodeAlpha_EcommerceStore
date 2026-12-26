function getCart() {
  return JSON.parse(localStorage.getItem('cart')) || {};
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(id) {
  const cart = getCart();
  cart[id] = (cart[id] || 0) + 1;
  saveCart(cart);
  updateCartCount();
}

function removeFromCart(id) {
  const cart = getCart();
  delete cart[id];
  saveCart(cart);
  location.reload();
}

function updateCartCount() {
  const count = Object.values(getCart()).reduce((sum, q) => sum + q, 0);
  const badge = document.getElementById('cart-count');
  if (badge) badge.textContent = count;
}

updateCartCount();

function qtyHTML(id) {
  const q = getCart()[id];
  if (!q) return `<button onclick="changeQty(${id}, 1)">Add to Cart</button>`;
  return `<button onclick="changeQty(${id}, -1)">−</button> <b>${q}</b> <button onclick="changeQty(${id}, 1)">+</button>`;
}

function changeQty(id, step) {
  const cart = getCart();
  cart[id] = (cart[id] || 0) + step;
  if (cart[id] < 1) delete cart[id];
  saveCart(cart);
  if (document.getElementById('total')) return location.reload();
  updateCartCount();
  document.querySelector(`.qty[data-id="${id}"]`).innerHTML = qtyHTML(id);
}