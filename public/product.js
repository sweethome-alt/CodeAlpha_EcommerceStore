async function loadProduct() {
  const id = new URLSearchParams(window.location.search).get('id');
  const response = await fetch('/api/products/' + id);
  const product = await response.json();

  document.getElementById('details').innerHTML = `
    <h1>${product.name}</h1>
    <p>${product.description}</p>
    <h2>₹${product.price}</h2>
<button onclick="addToCart(${product.id})">Add to Cart</button>  `;
}

loadProduct();