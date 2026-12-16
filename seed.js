const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const { ensureIndexes } = require('./db');

const FIRST = ['Ava','Liam','Noah','Emma','Olivia','Ethan','Mia','Lucas','Zoe','Owen','Nora','Jack','Ella','Leo','Chloe','Ryan','Ruby','Eli','Maya','Sam','Ivy','Max','Lily','Finn','Aria','Theo','Hana','Omar','Priya','Kai','Sofia','Dev','Anna','Marc','Tess','Jon','Lena','Paul','Rosa','Ian'];
const LAST = ['Smith','Brown','Tremblay','Roy','Wilson','Martin','Singh','Chen','Patel','Lee','Gagnon','Clark','Young','King','Scott','Green','Baker','Adams','Hill','Moore','Reid','Ross','Cook','Bell','Ward','Fox','Lowe','Nash','Park','Khan','Diaz','Cruz','Wong','Shaw','Hunt','Kerr','Webb','Dunn','Rowe','Vega','Lam','Ng','Ali','Cole','Page','Pace','Hart','Dean','Todd','Beck'];
const PRODUCTS = ['Widget','Gadget','Sprocket','Gizmo','Doohickey','Cable','Lamp','Mug','Notebook','Backpack','Headphones','Keyboard'];
const STATUSES = ['pending','shipped','delivered','delivered','delivered','cancelled'];
const NOTES = ['Gift wrap requested','Leave at front door','Call on arrival','Fragile','Repeat customer','Expedited shipping','Billing address differs','No substitutions'];
const ITEMS_PER_ORDER = Number(process.env.ITEMS_PER_ORDER || 85);

function rng(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seed(dbPath, count = 50000) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  for (const f of [dbPath, dbPath + '-wal', dbPath + '-shm']) fs.rmSync(f, { force: true });
  const db = new Database(dbPath);
  db.exec(
    'CREATE TABLE orders (' +
      'id INTEGER PRIMARY KEY, customer TEXT NOT NULL, product TEXT NOT NULL, amount REAL NOT NULL, ' +
      'status TEXT NOT NULL, created_at TEXT NOT NULL, notes TEXT);' +
      'CREATE TABLE order_items (' +
      'id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL, sku TEXT NOT NULL, qty INTEGER NOT NULL, price REAL NOT NULL)'
  );
  const customers = [];
  for (const f of FIRST) for (const l of LAST) customers.push(f + ' ' + l);
  const rand = rng(42);
  const insert = db.prepare(
    'INSERT INTO orders (customer, product, amount, status, created_at, notes) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertItem = db.prepare('INSERT INTO order_items (order_id, sku, qty, price) VALUES (?, ?, ?, ?)');
  const start = Date.UTC(2025, 0, 1);
  db.exec('BEGIN');
  for (let i = 1; i <= count; i++) {
    const customer = customers[Math.floor(rand() * customers.length)];
    const product = PRODUCTS[Math.floor(rand() * PRODUCTS.length)];
    const amount = Math.round((5 + rand() * 495) * 100) / 100;
    const status = STATUSES[Math.floor(rand() * STATUSES.length)];
    const created = new Date(start + i * 600000).toISOString();
    const notes = i % 5 === 0 ? null : NOTES[Math.floor(rand() * NOTES.length)];
    insert.run(customer, product, amount, status, created, notes);
  }
  for (let i = 1; i <= count; i++) {
    const n = 1 + Math.floor(rand() * (2 * ITEMS_PER_ORDER - 1));
    for (let k = 0; k < n; k++) {
      insertItem.run(i, 'SKU-' + (1000 + Math.floor(rand() * 9000)), 1 + Math.floor(rand() * 5), Math.round(rand() * 9900) / 100);
    }
  }
  db.exec('COMMIT');
  ensureIndexes(db);
  db.close();
  return count;
}

module.exports = { seed };

if (require.main === module) {
  const { DB_PATH } = require('./db');
  const t = Date.now();
  const n = seed(DB_PATH);
  console.log('seeded ' + n + ' orders into ' + DB_PATH + ' in ' + (Date.now() - t) + ' ms');
}
