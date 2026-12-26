const express = require('express');
const db = require('./database');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const app = express();

app.use(express.static('public'));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'local-testing-only',
  resave: false,
  saveUninitialized: false
}));

// create or update the admin account
if (process.env.ADMIN_PASSWORD) {
  db.prepare('INSERT INTO users (username, password) VALUES (?, ?) ON CONFLICT(username) DO UPDATE SET password = excluded.password')
    .run('admin', bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10));
}

app.get('/api/products', (req, res) => {
  res.json(db.prepare('SELECT * FROM products').all());
});

app.get('/api/products/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  res.json(product);
});

app.get('/api/me', (req, res) => {
  res.json({ isAdmin: req.session.isAdmin === true });
});

app.post('/api/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.json({ message: 'Fill in both boxes' });
  }
  const existing = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (username === 'admin' || existing) {
    return res.json({ message: 'Username already taken' });
  }
  db.prepare('INSERT INTO users (username, password) VALUES (?, ?)')
    .run(username, bcrypt.hashSync(password, 10));
  res.json({ message: 'Registered! Now click Login' });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.json({ message: 'Fill in both boxes' });
  }
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.json({ message: 'Wrong username or password' });
  }
  req.session.userId = user.id;
  req.session.isAdmin = user.username === 'admin';
  res.json({ message: 'Login successful' });
});

app.post('/api/orders', (req, res) => {
  if (!req.session.userId) {
    return res.json({ message: 'Please login first' });
  }
  const cart = req.body.cart || {};
  const items = [];
  let total = 0;

  for (const id in cart) {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    const quantity = cart[id];
    if (!product || !Number.isInteger(quantity) || quantity < 1) continue;
    items.push({ name: product.name, quantity: quantity });
    total += product.price * quantity;
  }

  if (items.length === 0) {
    return res.json({ message: 'Your cart is empty' });
  }
  db.prepare('INSERT INTO orders (user_id, items, total) VALUES (?, ?, ?)')
    .run(req.session.userId, JSON.stringify(items), total);
  res.json({ success: true, message: 'Order placed! Total: ₹' + total });
});

app.post('/api/products', (req, res) => {
  if (!req.session.isAdmin) {
    return res.json({ message: 'Only admin can add products' });
  }
  const { name, price, description, image } = req.body;
  if (!name || !(Number(price) > 0) || !image) {
    return res.json({ message: 'Fill in name, price and image link' });
  }
  db.prepare('INSERT INTO products (name, price, description, image) VALUES (?, ?, ?, ?)')
    .run(name, Number(price), description, image);
  res.json({ message: 'Product added!' });
});

app.put('/api/products/:id', (req, res) => {
  if (!req.session.isAdmin) {
    return res.json({ message: 'Only admin can edit products' });
  }
  const { name, price, description, image } = req.body;
  if (!name || !(Number(price) > 0) || !image) {
    return res.json({ message: 'Fill in name, price and image link' });
  }
  db.prepare('UPDATE products SET name = ?, price = ?, description = ?, image = ? WHERE id = ?')
    .run(name, Number(price), description, image, req.params.id);
  res.json({ message: 'Product saved!' });
});

app.delete('/api/products/:id', (req, res) => {
  if (!req.session.isAdmin) {
    return res.json({ message: 'Only admin can delete products' });
  }
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ message: 'Product deleted' });
});

try { db.exec("ALTER TABLE orders ADD COLUMN status TEXT DEFAULT 'Pending'"); } catch (e) {}

app.get('/api/session', (req, res) => {
  res.json({ loggedIn: !!req.session.userId, isAdmin: req.session.isAdmin === true });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/admin/orders', (req, res) => {
  if (!req.session.isAdmin) return res.status(403).json([]);
  res.json(db.prepare('SELECT orders.*, users.username FROM orders JOIN users ON users.id = orders.user_id ORDER BY orders.id DESC').all());
});

app.get('/api/my-orders', (req, res) => {
  if (!req.session.userId) return res.json([]);
  res.json(db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC').all(req.session.userId));
});

app.put('/api/admin/orders/:id', (req, res) => {
  if (!req.session.isAdmin) return res.status(403).json({});
  db.prepare("UPDATE orders SET status = CASE status WHEN 'Pending' THEN 'Accepted' WHEN 'Accepted' THEN 'Shipped' ELSE 'Delivered' END WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Open http://localhost:' + PORT);
});