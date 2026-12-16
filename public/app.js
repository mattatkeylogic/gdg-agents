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

function message(text) {
  rows.innerHTML = '';
  const tr = document.createElement('tr');
  const td = cell(text);
  td.colSpan = 9;
  td.className += ' text-center text-ink/70';
  tr.appendChild(td);
  rows.appendChild(tr);
}

function render(orders) {
  rows.innerHTML = '';
  if (orders.length === 0) {
    message('No orders found.');
    return;
  }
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
    btn.className = 'cursor-pointer rounded border border-brand bg-white px-2 py-1 text-xs font-semibold text-brand hover:bg-brand hover:text-white';
    btn.textContent = 'Summary';
    btn.onclick = () => showSummary(o.id);
    td.appendChild(btn);
    tr.appendChild(td);
    rows.appendChild(tr);
  }
}

async function load(customer) {
  clearError();
  message('Loading orders...');
  const res = await fetch('/api/orders?customer=' + encodeURIComponent(customer));
  if (!res.ok) {
    message('');
    showError('Error ' + res.status + ': could not load orders.');
    return;
  }
  render(await res.json());
}

const errorBox = document.getElementById('error');

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
}

function clearError() {
  errorBox.textContent = '';
  errorBox.classList.add('hidden');
}

async function showSummary(id) {
  clearError();
  const res = await fetch('/api/orders/' + id + '/summary');
  if (!res.ok) {
    summary.textContent = '';
    showError('Error ' + res.status + ': could not load the summary for order ' + id + '.');
    return;
  }
  const data = await res.json();
  summary.textContent = data.summary;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  load(input.value);
});

load('');
