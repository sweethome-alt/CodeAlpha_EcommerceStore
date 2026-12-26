async function showCart() {
  const response = await fetch('/api/products');
  const products = await response.json();
  const cart = getCart();
  let total = 0;

  products.forEach(product => {
    const quantity = cart[product.id];
    if (!quantity) return;

    total += product.price * quantity;
    document.getElementById('items').innerHTML += `
      <p>${product.name} × ${quantity} = ₹${product.price * quantity}
      <button onclick="changeQty(${product.id}, -1)">−</button>
      <button onclick="changeQty(${product.id}, 1)">+</button>
      <button onclick="removeFromCart(${product.id})">Remove</button></p>
    `;
  });

  document.getElementById('total').textContent = 'Total: ₹' + total;
}

showCart();

async function placeOrder() {
  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cart: getCart() })
  });
  const data = await response.json();
  document.getElementById('message').textContent = data.message;

  if (data.success) {
    localStorage.removeItem('cart');
    document.getElementById('items').innerHTML = '';
    document.getElementById('total').textContent = 'Total: ₹0';
  }
}