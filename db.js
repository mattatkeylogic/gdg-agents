const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'orders.db');

function ensureIndexes(db) {
  db.exec(
    'CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);' +
      'CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer)'
  );
}

function openDb() {
  const db = new Database(DB_PATH);
  ensureIndexes(db);
  return db;
}

module.exports = { DB_PATH, openDb, ensureIndexes };
