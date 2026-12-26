async function showMyOrders() {
  const orders = await (await fetch('/api/my-orders')).json();
  const placed = location.search.includes('placed') ? '<h2>🎉 Your order is placed!</h2>' : '';
  const steps = ['Pending', 'Accepted', 'Shipped', 'Delivered'];

  document.getElementById('items').innerHTML = placed + '<h2>Track your orders</h2>' +
    (orders.length ? orders.map(o => `
      <p><br><b>Order #${o.id}</b> (₹${o.total})<br>
      ${safe(JSON.parse(o.items).map(i => i.name + ' × ' + i.quantity).join(', '))}<br>
      ${steps.map((s, i) => (i <= steps.indexOf(o.status) ? '🟢 ' : '⚪ ') + s).join(' → ')}</p>`).join('')
    : '<p>No orders yet.</p>');
}

showMyOrders();
