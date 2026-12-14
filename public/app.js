const form = document.getElementById('search');
const input = document.getElementById('customer');
const rows = document.getElementById('rows');
const summary = document.getElementById('summary');

function cell(text) {
  const td = document.createElement('td');
  td.className = 'border-b border-line px-3 py-2 text-left whitespace-nowrap';
  td.textContent = text == null ? '' : text;
  return td;
}

function render(orders) {
  rows.innerHTML = '';
  for (const o of orders) {
    const tr = document.createElement('tr');
    tr.appendChild(cell(o.id));
    tr.appendChild(cell(o.customer));
    tr.appendChild(cell(o.product));
    tr.appendChild(cell('$' + o.amount.toFixed(2)));
    tr.appendChild(cell(o.status));
    tr.appendChild(cell(o.created_at.slice(0, 10)));
    tr.appendChild(cell(o.notes));
    tr.appendChild(cell(o.customer_orders));
    const td = cell('');
    const btn = document.createElement('button');
    btn.className = 'cursor-pointer rounded bg-brand px-1.5 py-0.5 text-xs text-white';
    btn.textContent = 'Summary';
    btn.onclick = () => showSummary(o.id);
    td.appendChild(btn);
    tr.appendChild(td);
    rows.appendChild(tr);
  }
}

async function load(customer) {
  const res = await fetch('/api/orders?customer=' + encodeURIComponent(customer));
  render(await res.json());
}

async function showSummary(id) {
  const res = await fetch('/api/orders/' + id + '/summary');
  const data = await res.json();
  summary.textContent = res.ok ? data.summary : 'Could not load summary for order ' + id;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  load(input.value);
});

load('');
