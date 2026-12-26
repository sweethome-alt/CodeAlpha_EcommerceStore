async function loadProducts() {
  const products = await (await fetch('/api/products')).json();
  const user = await (await fetch('/api/me')).json();
  const container = document.getElementById('products');

  products.forEach(p => {
    const admin = user.isAdmin ? `<div><button onclick="editProduct(${p.id})">Edit</button> <button onclick="deleteProduct(${p.id})">Delete</button></div>` : '';
    container.innerHTML += `
      <div class="card">
        <a class="pic" href="product.html?id=${p.id}"><img src="${p.image || 'images/' + p.id + '.jpg'}" alt="${p.name}"></a>
        <h2>${p.name}</h2>
        <p>${p.description}</p>
        <h3>₹${p.price}</h3>
        <div class="qty" data-id="${p.id}">${qtyHTML(p.id)}</div>
        ${admin}
      </div>`;
  });
}

document.getElementById('search').addEventListener('input', event => {
  const text = event.target.value.toLowerCase();
  document.querySelectorAll('.card').forEach(card => {
    card.hidden = !card.querySelector('h2').textContent.toLowerCase().includes(text);
  });
});

loadProducts();