const session = fetch('/api/session').then(r => r.json());
const safe = text => String(text).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

['addToCart', 'changeQty'].forEach(name => {
  const original = window[name];
  if (!original) return;
  window[name] = async (...args) => {
    if ((await session).loggedIn) return original(...args);
    alert('Please register or log in first');
    location.href = 'login.html';
  };
});

async function logout() {
  await fetch('/api/logout', { method: 'POST' });
  localStorage.removeItem('cart');
  location.href = 'index.html';
}

async function showOrders(box) {
  const orders = await (await fetch('/api/admin/orders')).json();
  const customers = new Set(orders.map(o => o.user_id)).size;
  box.innerHTML = `<h2>Orders: ${orders.length}</h2><p>Customers who ordered: ${customers}</p>` +
    orders.map(o => `<p><br><b>${safe(o.username)}</b>: ${safe(JSON.parse(o.items).map(i => i.name + ' × ' + i.quantity).join(', '))} (₹${o.total})<br>
      Status: <b>${o.status}</b> ${o.status === 'Delivered' ? '✅' : `<button onclick="acceptOrder(${o.id})">Mark as ${{ Pending: 'Accepted', Accepted: 'Shipped', Shipped: 'Delivered' }[o.status]}</button>`}</p>`).join('');}

async function acceptOrder(id) {
  await fetch('/api/admin/orders/' + id, { method: 'PUT' });
  showOrders(document.getElementById('orders'));
}

session.then(user => {
  if (!user.loggedIn) {
    localStorage.removeItem('cart');
    updateCartCount();
  }
  if (user.isAdmin) {
    document.body.classList.add('admin');
    if (location.pathname.includes('cart')) location.href = 'index.html';
  }

  const nav = document.querySelector('nav');
  if (nav) {
    const cart = '<a href="cart.html">Cart <span id="cart-count">0</span></a>';
    const out = '<a href="#" onclick="logout()">Logout</a>';
        nav.innerHTML = user.isAdmin ? out : user.loggedIn ? '<a href="orders.html">My Orders</a>' + cart + out
      : '<a href="signup.html">Register</a><a href="login.html">Login</a>';
    updateCartCount();
  }

  const panel = document.getElementById('admin-panel');
  if (user.isAdmin && panel) {
    panel.insertAdjacentHTML('afterend', '<div id="orders" class="box"></div>');
    showOrders(document.getElementById('orders'));
  }
});