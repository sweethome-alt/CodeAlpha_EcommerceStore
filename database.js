const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('store.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, price INTEGER, description TEXT, image TEXT);
  CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password TEXT);
  CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, items TEXT, total INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
`);

const row = db.prepare('SELECT COUNT(*) AS total FROM products').get();

if (row.total === 0) {
  const add = db.prepare('INSERT INTO products (name, price, description, image) VALUES (?, ?, ?, ?)');
  add.run('Spiral Building', 1500, 'Architecture artwork', 'images/art1.jpg');
  add.run('Woman with a Brush', 1200, 'Portrait painting', 'images/art2.jpg');
  add.run('Anya & Damian', 1000, 'Painting', 'images/art3.jpg');
  add.run('Sunflower Specs Holder', 1500, 'Clay art', 'images/art4.jpeg');
  add.run('Essence Table', 2000, 'Clay art', 'images/art5.jpeg');
  add.run('Pixel Butterfly', 700, 'Pixel art', 'images/art6.jpeg');
}

module.exports = db;