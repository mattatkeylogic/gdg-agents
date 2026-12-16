const fs = require('fs');
const path = require('path');
const express = require('express');
const { DB_PATH, openDb } = require('./db');
const { seed } = require('./seed');
const log = require('./log');

if (!fs.existsSync(DB_PATH)) {
  log.info(JSON.stringify({ level: 'info', msg: 'db missing, seeding', path: DB_PATH }));
  seed(DB_PATH);
}

const db = openDb();
const app = express();

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    log.info(
      JSON.stringify({
        level: 'info',
        msg: 'request',
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        ms: Date.now() - start,
      })
    );
  });
  next();
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => res.json({ ok: true }));

app.get('/api/orders', (req, res) => {
  const customer = String(req.query.customer || '').trim();
  const rows = customer
    ? db.prepare('SELECT * FROM orders WHERE customer LIKE ? ORDER BY id DESC LIMIT 100').all('%' + customer + '%')
    : db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 50').all();
  if (customer) {
    const itemsFor = db.prepare(
      'SELECT COUNT(*) AS n FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE customer = ?)'
    );
    for (const row of rows) {
      row.customer_orders = itemsFor.get(row.customer).n;
    }
  } else {
    const counts = db
      .prepare(
        'SELECT o.customer AS customer, COUNT(*) AS n FROM orders o JOIN order_items i ON i.order_id = o.id GROUP BY o.customer'
      )
      .all();
    const byCustomer = new Map(counts.map((c) => [c.customer, c.n]));
    for (const row of rows) {
      row.customer_orders = byCustomer.get(row.customer) || 0;
    }
  }
  res.json(rows);
});

app.get('/api/orders/:id/summary', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'not found' });
  const note = (order.notes || '').trim().slice(0, 80);
  res.json({
    id: order.id,
    summary: order.customer + ' ordered ' + order.product + ' for $' + order.amount.toFixed(2) + ' (' + order.status + '). Note: ' + note,
  });
});

app.use((err, req, res, next) => {
  log.error(JSON.stringify({ level: 'error', msg: 'unhandled error', method: req.method, path: req.originalUrl }));
  log.error(err.stack);
  res.status(500).json({ error: 'internal error' });
});

const port = process.env.PORT || 3001;
app.listen(port, '0.0.0.0', () => {
  log.info(JSON.stringify({ level: 'info', msg: 'listening', port: Number(port), db: DB_PATH }));
});
