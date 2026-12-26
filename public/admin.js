let editingId = null;
const fields = ['name', 'price', 'description', 'image'];

fetch('/api/me')
  .then(response => response.json())
  .then(user => {
    document.getElementById('admin-panel').hidden = !user.isAdmin;
  });

async function addProduct() {
  const data = {};
  fields.forEach(id => data[id] = document.getElementById(id).value);

  const url = editingId ? '/api/products/' + editingId : '/api/products';
  const response = await fetch(url, {
    method: editingId ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await response.json();

  if (result.message === 'Product added!' || result.message === 'Product saved!') location.reload();
  else document.getElementById('message').textContent = result.message;
}

async function editProduct(id) {
  const product = await (await fetch('/api/products/' + id)).json();
  product.image = product.image || 'images/' + id + '.jpg';
  fields.forEach(field => document.getElementById(field).value = product[field]);
  editingId = id;
  document.querySelector('#admin-panel h2').textContent = 'Edit product';
  document.querySelector('#admin-panel button').textContent = 'Save Changes';
  window.scrollTo(0, 0);
}

async function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  await fetch('/api/products/' + id, { method: 'DELETE' });
  location.reload();
}