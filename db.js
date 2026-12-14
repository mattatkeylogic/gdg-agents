const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'orders.db');

function openDb() {
  return new Database(DB_PATH);
}

module.exports = { DB_PATH, openDb };
