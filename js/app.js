// Core Application Engine for KhataPro
// Handles State, CRUD, Invoicing, Calculations, and Dynamic Rendering

document.addEventListener('DOMContentLoaded', () => {
  // Global Setup
  const db = KhataDB.load();

  // Run controllers based on page elements present
  initControllers(db);
});

function initControllers(db) {
  // 1. Dashboard Controller
  if (document.getElementById('db-total-balance')) {
    renderDashboard(db);
  }

  // 2. Customers Directory Controller
  if (document.getElementById('customer-table-body')) {
    renderCustomersList(db);
  }

  // 3. Ledger Timeline Controller
  if (document.getElementById('ledger-timeline-container')) {
    renderLedgerTimeline(db);
  }

  // 4. Log Transaction Form Controller
  if (document.getElementById('transaction-entry-form')) {
    setupTransactionForm(db);
  }

  // 5. Reports Controller
  if (document.getElementById('reports-table-body')) {
    renderReportsPage(db);
  }

  // 6. Invoices Controller
  if (document.getElementById('invoice-table-body')) {
    renderInvoicesPage(db);
  }

  // 7. Reminders Controller
  if (document.getElementById('reminders-table-body')) {
    renderRemindersPage(db);
  }

  // 8. Profile Page Controller
  if (document.getElementById('profile-user-name')) {
    renderProfilePage(db);
  }

  // 9. Settings Page Controller
  if (document.getElementById('settings-profile-form')) {
    setupSettingsForms(db);
  }
}

// ==========================================
// 1. DASHBOARD PAGE CONTROLLER
// ==========================================
function renderDashboard(db) {
  // Set welcome message name dynamically
  const welcomeName = document.getElementById('dashboard-welcome-name');
  if (welcomeName && db.profile.name) {
    welcomeName.textContent = `Namaste, ${db.profile.name}!`;
  }

  // A. Calculations
  let collect = 0;
  let pay = 0;
  
  db.customers.forEach(c => {
    if (c.balance > 0) collect += c.balance;
    if (c.balance < 0) pay += Math.abs(c.balance);
  });

  const netBalance = collect - pay;
  const currency = db.settings.currency;

  // Render metric values
  document.getElementById('db-total-balance').textContent = `${currency} ${netBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  document.getElementById('db-money-collect').textContent = `${currency} ${collect.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  document.getElementById('db-money-pay').textContent = `${currency} ${pay.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  document.getElementById('db-total-customers').textContent = db.customers.length;

  const badge = document.getElementById('db-balance-badge');
  if (netBalance >= 0) {
    badge.className = "text-[9px] font-bold mt-1 px-2.5 py-0.5 rounded-full w-max bg-emerald-500/10 text-emerald-500";
    badge.textContent = "You Will Get";
  } else {
    badge.className = "text-[9px] font-bold mt-1 px-2.5 py-0.5 rounded-full w-max bg-rose-500/10 text-rose-500";
    badge.textContent = "You Will Give";
  }

  // Calculate Today's Transactions count
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTx = db.transactions.filter(t => t.date.startsWith(todayStr)).length;
  document.getElementById('db-today-tx').textContent = todayTx;

  // Calculate Cashbook Profit
  let cashIn = 0;
  let cashOut = 0;
  db.cashbook.forEach(cb => {
    if (cb.type === 'in') cashIn += cb.amount;
    if (cb.type === 'out') cashOut += cb.amount;
  });
  const profit = cashIn - cashOut;
  const profitElem = document.getElementById('db-monthly-profit');
  profitElem.textContent = `${currency} ${profit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  profitElem.className = profit >= 0 ? "text-xl font-bold text-emerald-500" : "text-xl font-bold text-rose-500";

  // B. Render Recent Activity Feed
  const recentList = document.getElementById('db-recent-list');
  recentList.innerHTML = "";
  
  const recentTxs = [...db.transactions].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 4);
  
  if (recentTxs.length === 0) {
    recentList.innerHTML = `<p class="text-xs text-slate-400 italic py-4 text-center">No recent entries</p>`;
  } else {
    recentTxs.forEach(tx => {
      const isGave = tx.type === 'gave';
      const colorClass = isGave ? 'text-rose-500' : 'text-emerald-500';
      const icon = isGave ? '<i class="fa-solid fa-arrow-up-from-bracket"></i>' : '<i class="fa-solid fa-arrow-down-to-bracket"></i>';
      const badgeBg = isGave ? 'bg-rose-500/10' : 'bg-emerald-500/10';
      
      const item = document.createElement('div');
      item.className = "flex items-center justify-between py-3 first:pt-0";
      item.innerHTML = `
        <div class="flex items-center gap-3">
          <div class="h-8 w-8 rounded-full ${badgeBg} ${colorClass} flex items-center justify-center text-xs">${icon}</div>
          <div>
            <a href="ledger.html?id=${tx.customerId}" class="font-bold hover:underline hover:text-brand-500 text-slate-800 dark:text-slate-200">${tx.customerName}</a>
            <p class="text-[10px] text-slate-400 mt-0.5">${tx.notes || 'No description'} • ${new Date(tx.date).toLocaleDateString()}</p>
          </div>
        </div>
        <span class="font-extrabold ${colorClass}">${isGave ? '-' : '+'} ${currency} ${tx.amount.toLocaleString('en-IN')}</span>
      `;
      recentList.appendChild(item);
    });
  }

  // C. Render Overdue/Collect Outstanding list
  const overdueList = document.getElementById('db-overdue-list');
  overdueList.innerHTML = "";

  const outstanding = db.customers.filter(c => c.balance > 0).sort((a,b) => b.balance - a.balance).slice(0, 4);

  if (outstanding.length === 0) {
    overdueList.innerHTML = `<p class="text-xs text-slate-400 italic py-4 text-center">No outstanding payments</p>`;
  } else {
    outstanding.forEach(c => {
      const item = document.createElement('div');
      item.className = "flex items-center justify-between py-3 first:pt-0";
      item.innerHTML = `
        <div class="flex items-center gap-3">
          <div class="h-8 w-8 rounded-full bg-indigo-500/10 text-brand-500 font-extrabold flex items-center justify-center text-[10px]">${c.name.split(' ').map(x => x[0]).join('')}</div>
          <div>
            <a href="ledger.html?id=${c.id}" class="font-bold hover:underline hover:text-brand-500 text-slate-800 dark:text-slate-200">${c.name}</a>
            <p class="text-[10px] text-slate-400 mt-0.5">${c.mobile}</p>
          </div>
        </div>
        <div class="flex items-center gap-4">
          <span class="font-extrabold text-slate-800 dark:text-slate-200">${currency} ${c.balance.toLocaleString('en-IN')}</span>
          <button onclick="simulateQuickReminder('${c.name}', ${c.balance}, '${c.mobile}')" class="p-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-500 rounded-lg text-xs" title="Send WhatsApp Dues Alert"><i class="fa-brands fa-whatsapp"></i></button>
        </div>
      `;
      overdueList.appendChild(item);
    });
  }
}

function simulateQuickReminder(name, amount, phone) {
  showToast(`Simulated WhatsApp reminder sent to ${name} (+91 ${phone})!`, "success");
}
window.simulateQuickReminder = simulateQuickReminder;

// ==========================================
// 2. CUSTOMERS DIRECTORY PAGE CONTROLLER
// ==========================================
let customersGlobal = [];

function renderCustomersList(db) {
  customersGlobal = db.customers;
  filterCustomerList();

  // Auto trigger Add Customer Modal if URL query contains action=add
  const params = new URLSearchParams(window.location.search);
  if (params.get('action') === 'add') {
    openAddCustomerModal();
  }
}

function filterCustomerList() {
  const searchQuery = document.getElementById('cust-search').value.toLowerCase();
  const filterStatus = document.getElementById('cust-filter-status').value;
  const db = KhataDB.load();
  const currency = db.settings.currency;

  let filtered = customersGlobal.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(searchQuery) || c.mobile.includes(searchQuery);
    
    let matchFilter = true;
    if (filterStatus === 'collect') matchFilter = c.balance > 0;
    else if (filterStatus === 'pay') matchFilter = c.balance < 0;
    else if (filterStatus === 'settled') matchFilter = c.balance === 0;

    return matchSearch && matchFilter;
  });

  const tbody = document.getElementById('customer-table-body');
  const emptyState = document.getElementById('table-empty-state');
  tbody.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    filtered.forEach(c => {
      let balanceText = "Settled";
      let colorClass = "text-slate-400";
      let badgeClass = "badge-due";
      let statusText = "Settled";
      
      if (c.balance > 0) {
        balanceText = `${currency} ${c.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
        colorClass = "text-rose-500";
        badgeClass = "badge-gave";
        statusText = "You Get";
      } else if (c.balance < 0) {
        balanceText = `${currency} ${Math.abs(c.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
        colorClass = "text-emerald-500";
        badgeClass = "badge-got";
        statusText = "You Give";
      }

      const lastTxDate = c.lastTx ? new Date(c.lastTx).toLocaleDateString() : 'No entries';

      const tr = document.createElement('tr');
      tr.className = "hover:bg-slate-50/50 dark:hover:bg-slate-900/30 cursor-pointer border-b border-slate-100 dark:border-slate-800/50";
      tr.onclick = (e) => {
        // Prevent click trigger if they click action buttons
        if (e.target.closest('button') || e.target.closest('a')) return;
        openCustomerDrawer(c.id);
      };

      tr.innerHTML = `
        <td class="px-6 py-4 flex items-center gap-3">
          <div class="h-8 w-8 rounded-full bg-brand-500/10 text-brand-500 font-extrabold flex items-center justify-center text-[10px] shrink-0">${c.name.split(' ').map(x => x[0]).join('')}</div>
          <div>
            <span class="font-bold text-slate-800 dark:text-white block">${c.name}</span>
            <span class="text-[10px] text-slate-400 font-semibold sm:hidden">+91 ${c.mobile}</span>
          </div>
        </td>
        <td class="px-6 py-4 text-slate-500 dark:text-slate-400 font-medium hidden sm:table-cell">${c.mobile}</td>
        <td class="px-6 py-4 font-extrabold ${colorClass}">${balanceText}</td>
        <td class="px-6 py-4 hidden sm:table-cell"><span class="px-2 py-0.5 text-[9px] font-bold rounded-full ${badgeClass}">${statusText}</span></td>
        <td class="px-6 py-4 text-slate-500 dark:text-slate-400 font-semibold hidden md:table-cell">${lastTxDate}</td>
        <td class="px-6 py-4 text-right">
          <div class="flex items-center justify-end gap-1.5">
            <a href="ledger.html?id=${c.id}" class="p-1.5 hover:bg-indigo-500/10 text-slate-400 hover:text-brand-500 rounded-lg" title="Ledger Book"><i class="fa-solid fa-book-bookmark text-xs"></i></a>
            <button onclick="openEditCustomerModal('${c.id}')" class="p-1.5 hover:bg-brand-500/10 text-slate-400 hover:text-brand-500 rounded-lg" title="Edit Customer"><i class="fa-solid fa-pen-to-square text-xs"></i></button>
            <button onclick="deleteCustomer('${c.id}')" class="p-1.5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 rounded-lg" title="Delete Ledger"><i class="fa-solid fa-trash-can text-xs"></i></button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
}
window.filterCustomerList = filterCustomerList;

// Modals Add/Edit Customers
function openAddCustomerModal() {
  document.getElementById('modal-title').textContent = "Add Customer";
  document.getElementById('cust-modal-id').value = "";
  document.getElementById('cust-modal-name').value = "";
  document.getElementById('cust-modal-mobile').value = "";
  document.getElementById('customer-modal').classList.remove('hidden');
}
window.openAddCustomerModal = openAddCustomerModal;

function openEditCustomerModal(id) {
  const db = KhataDB.load();
  const c = db.customers.find(x => x.id === id);
  if (!c) return;

  document.getElementById('modal-title').textContent = "Edit Customer";
  document.getElementById('cust-modal-id').value = c.id;
  document.getElementById('cust-modal-name').value = c.name;
  document.getElementById('cust-modal-mobile').value = c.mobile;
  document.getElementById('customer-modal').classList.remove('hidden');
}
window.openEditCustomerModal = openEditCustomerModal;

function closeCustomerModal() {
  document.getElementById('customer-modal').classList.add('hidden');
}
window.closeCustomerModal = closeCustomerModal;

function saveCustomerForm(e) {
  e.preventDefault();
  const db = KhataDB.load();
  
  const modalId = document.getElementById('cust-modal-id').value;
  const nameVal = document.getElementById('cust-modal-name').value.trim();
  const mobileVal = document.getElementById('cust-modal-mobile').value.trim();

  if (mobileVal.length !== 10) {
    showToast("Mobile number must be exactly 10 digits", "error");
    return;
  }

  if (modalId) {
    // Edit existing
    const idx = db.customers.findIndex(c => c.id === modalId);
    if (idx !== -1) {
      db.customers[idx].name = nameVal;
      db.customers[idx].mobile = mobileVal;
      
      // Update transaction list names
      db.transactions.forEach(t => {
        if (t.customerId === modalId) t.customerName = nameVal;
      });
      db.invoices.forEach(i => {
        if (i.customerId === modalId) i.customerName = nameVal;
      });

      logSystemAction(`Updated customer profile details for ${nameVal}`);
      showToast("Customer updated successfully!", "success");
    }
  } else {
    // Add new customer
    const newId = "cust-" + Date.now();
    const newCust = {
      id: newId,
      name: nameVal,
      mobile: mobileVal,
      balance: 0,
      status: "settled",
      lastTx: ""
    };
    db.customers.push(newCust);
    logSystemAction(`Created new customer ledger account: ${nameVal}`);
    showToast("Customer added to ledger database!", "success");
  }

  KhataDB.save(db);
  closeCustomerModal();
  renderCustomersList(db);
}
window.saveCustomerForm = saveCustomerForm;

function deleteCustomer(id) {
  const db = KhataDB.load();
  const c = db.customers.find(x => x.id === id);
  if (!c) return;

  const confirmDel = confirm(`Are you sure you want to delete ${c.name} and clear their complete ledger history? This cannot be undone.`);
  if (confirmDel) {
    db.customers = db.customers.filter(x => x.id !== id);
    db.transactions = db.transactions.filter(t => t.customerId !== id);
    db.invoices = db.invoices.filter(i => i.customerId !== id);
    
    KhataDB.save(db);
    logSystemAction(`Deleted customer ledger account for ${c.name} and cleared timeline logs`);
    showToast("Ledger client deleted successfully", "warning");
    renderCustomersList(db);
  }
}
window.deleteCustomer = deleteCustomer;

// Slide-out Drawer Controls
function openCustomerDrawer(id) {
  const db = KhataDB.load();
  const c = db.customers.find(x => x.id === id);
  if (!c) return;

  const currency = db.settings.currency;

  document.getElementById('drawer-cust-name').textContent = c.name;
  document.getElementById('drawer-cust-phone').textContent = "+91 " + c.mobile;
  document.getElementById('drawer-avatar-placeholder').textContent = c.name.split(' ').map(x => x[0]).join('');
  
  let balanceText = "Settled";
  let badgeClass = "badge-due";
  let statusText = "Settled";
  
  if (c.balance > 0) {
    balanceText = `${currency} ${c.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
    badgeClass = "badge-gave text-rose-500";
    statusText = "You Get";
  } else if (c.balance < 0) {
    balanceText = `${currency} ${Math.abs(c.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
    badgeClass = "badge-got text-emerald-500";
    statusText = "You Give";
  }
  
  document.getElementById('drawer-cust-balance').textContent = balanceText;
  
  const badge = document.getElementById('drawer-cust-badge');
  badge.className = `text-[9px] font-bold px-2 py-0.5 rounded-full ${badgeClass}`;
  badge.textContent = statusText;

  // Set action buttons hrefs
  document.getElementById('drawer-lnk-gave').href = `transactions.html?customerId=${c.id}&type=gave`;
  document.getElementById('drawer-lnk-got').href = `transactions.html?customerId=${c.id}&type=got`;
  document.getElementById('drawer-btn-ledger').href = `ledger.html?id=${c.id}`;

  // Mini timeline load
  const timeline = document.getElementById('drawer-timeline');
  timeline.innerHTML = "";

  const txs = db.transactions.filter(t => t.customerId === id).sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  if (txs.length === 0) {
    timeline.innerHTML = `<p class="text-[10px] text-slate-400 italic text-center py-4">No ledger transaction history</p>`;
  } else {
    txs.forEach(t => {
      const isGave = t.type === 'gave';
      const textStyle = isGave ? 'text-rose-500' : 'text-emerald-500';
      const indicator = isGave ? 'Gave' : 'Got';

      const row = document.createElement('div');
      row.className = "flex items-center justify-between text-[11px] py-2 border-b border-slate-100 dark:border-slate-850 last:border-0";
      row.innerHTML = `
        <div>
          <span class="font-bold text-slate-800 dark:text-slate-200">${t.notes || 'Entry'}</span>
          <span class="block text-[9px] text-slate-400 font-semibold mt-0.5">${new Date(t.date).toLocaleDateString()} • ${t.method}</span>
        </div>
        <div class="text-right">
          <span class="font-extrabold ${textStyle}">${currency} ${t.amount.toLocaleString('en-IN')}</span>
          <span class="block text-[9px] text-slate-450 uppercase font-bold">${indicator}</span>
        </div>
      `;
      timeline.appendChild(row);
    });
  }

  document.getElementById('customer-drawer').classList.add('open');
}
window.openCustomerDrawer = openCustomerDrawer;

function closeCustomerDrawer() {
  document.getElementById('customer-drawer').classList.remove('open');
}
window.closeCustomerDrawer = closeCustomerDrawer;

// ==========================================
// 3. LEDGER TIMELINE PAGE CONTROLLER
// ==========================================
let activeLedgerCustomerId = "";
let ledgerFilterPeriod = "all";

function renderLedgerTimeline(db) {
  const params = new URLSearchParams(window.location.search);
  let id = params.get('id');

  // Default to first customer if no ID present
  if (!id && db.customers.length > 0) {
    id = db.customers[0].id;
  }

  if (!id) {
    document.getElementById('ledger-empty-state').classList.remove('hidden');
    return;
  }

  activeLedgerCustomerId = id;
  const c = db.customers.find(x => x.id === id);
  if (!c) return;

  const currency = db.settings.currency;

  // Set Profile info
  document.getElementById('ledger-cust-name').textContent = c.name;
  document.getElementById('ledger-cust-phone').textContent = "+91 " + c.mobile;
  document.getElementById('ledger-avatar').textContent = c.name.split(' ').map(x => x[0]).join('');
  document.getElementById('ledger-call-lnk').href = `tel:+91${c.mobile}`;

  // Set action hooks
  document.getElementById('btn-lent').href = `transactions.html?customerId=${c.id}&type=gave`;
  document.getElementById('btn-got').href = `transactions.html?customerId=${c.id}&type=got`;

  // Aggregate totals
  let totalGave = 0;
  let totalGot = 0;

  const txs = db.transactions.filter(t => t.customerId === id);
  txs.forEach(t => {
    if (t.type === 'gave') totalGave += t.amount;
    else if (t.type === 'got') totalGot += t.amount;
  });

  const netBal = totalGave - totalGot;

  document.getElementById('ledger-total-gave').textContent = `${currency} ${totalGave.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  document.getElementById('ledger-total-got').textContent = `${currency} ${totalGot.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  
  const netElem = document.getElementById('ledger-net-balance');
  if (netBal > 0) {
    netElem.textContent = `${currency} ${netBal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
    netElem.className = "text-base font-extrabold mt-0.5 text-rose-500";
  } else if (netBal < 0) {
    netElem.textContent = `${currency} ${Math.abs(netBal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
    netElem.className = "text-base font-extrabold mt-0.5 text-emerald-500";
  } else {
    netElem.textContent = `${currency} 0.00`;
    netElem.className = "text-base font-extrabold mt-0.5 text-slate-400";
  }

  // Populate list
  buildLedgerTransactionsTimeline(db, txs);
}

function buildLedgerTransactionsTimeline(db, txs) {
  const container = document.getElementById('ledger-timeline-container');
  const emptyState = document.getElementById('ledger-empty-state');
  const currency = db.settings.currency;
  
  container.innerHTML = "";

  // Filter based on period
  let filtered = [...txs].sort((a,b) => new Date(b.date) - new Date(a.date));

  if (ledgerFilterPeriod === 'today') {
    const today = new Date().toISOString().split('T')[0];
    filtered = filtered.filter(t => t.date.startsWith(today));
  } else if (ledgerFilterPeriod === 'week') {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    filtered = filtered.filter(t => new Date(t.date) >= oneWeekAgo);
  } else if (ledgerFilterPeriod === 'month') {
    const oneMonthAgo = new Date();
    oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
    filtered = filtered.filter(t => new Date(t.date) >= oneMonthAgo);
  } else if (ledgerFilterPeriod === 'custom') {
    const startVal = document.getElementById('ledger-date-start').value;
    const endVal = document.getElementById('ledger-date-end').value;
    
    if (startVal) {
      filtered = filtered.filter(t => t.date.split('T')[0] >= startVal);
    }
    if (endVal) {
      filtered = filtered.filter(t => t.date.split('T')[0] <= endVal);
    }
  }

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    
    filtered.forEach(t => {
      const isGave = t.type === 'gave';
      const bubbleClass = isGave ? 'ledger-bubble-gave' : 'ledger-bubble-got';
      const textClass = isGave ? 'text-rose-500' : 'text-emerald-500';
      const label = isGave ? 'You Gave' : 'You Got';

      const entry = document.createElement('div');
      entry.className = "w-full animate-fade-in";
      entry.innerHTML = `
        <div class="ledger-bubble ${bubbleClass} glass-panel border border-white/5 shadow-md flex items-start justify-between">
          <div>
            <span class="text-[9px] font-extrabold uppercase tracking-wide text-slate-400">${label} • ${new Date(t.date).toLocaleString()}</span>
            <h4 class="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">${t.notes || 'Voucher Entry'}</h4>
            <span class="inline-block mt-2 text-[9px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-slate-500">${t.method}</span>
          </div>
          <div class="text-right">
            <span class="text-base font-extrabold ${textClass}">${currency} ${t.amount.toLocaleString('en-IN')}</span>
            <div class="flex gap-2 justify-end mt-4 text-slate-400 no-print">
              <button onclick="deleteLedgerTx('${t.id}')" class="hover:text-rose-500 text-xs" title="Delete Entry"><i class="fa-solid fa-trash-can"></i></button>
            </div>
          </div>
        </div>
      `;
      container.appendChild(entry);
    });
  }
}

function setLedgerFilter(period) {
  ledgerFilterPeriod = period;
  
  // Style active button
  const btns = document.querySelectorAll('.ledger-filter-btn');
  btns.forEach(btn => {
    btn.className = "ledger-filter-btn px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-all";
  });
  
  const activeBtn = document.getElementById(`filter-${period}`);
  if (activeBtn) {
    activeBtn.className = "ledger-filter-btn px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-sm transition-all";
  }

  // Close Custom Date row if open
  if (period !== 'custom') {
    document.getElementById('ledger-custom-date-row').classList.add('hidden');
  }

  const db = KhataDB.load();
  renderLedgerTimeline(db);
}
window.setLedgerFilter = setLedgerFilter;

function toggleCustomDateInput() {
  const row = document.getElementById('ledger-custom-date-row');
  row.classList.toggle('hidden');
  if (!row.classList.contains('hidden')) {
    ledgerFilterPeriod = 'custom';
  }
}
window.toggleCustomDateInput = toggleCustomDateInput;

function applyCustomDateFilter() {
  const db = KhataDB.load();
  renderLedgerTimeline(db);
}
window.applyCustomDateFilter = applyCustomDateFilter;

function clearCustomDateFilter() {
  document.getElementById('ledger-date-start').value = "";
  document.getElementById('ledger-date-end').value = "";
  setLedgerFilter('all');
}
window.clearCustomDateFilter = clearCustomDateFilter;

function deleteLedgerTx(txId) {
  const db = KhataDB.load();
  const tx = db.transactions.find(x => x.id === txId);
  if (!tx) return;

  const confirmDel = confirm(`Are you sure you want to delete this transaction entry? This will update the customer's balance.`);
  if (confirmDel) {
    const custId = tx.customerId;
    
    // Remove transaction
    db.transactions = db.transactions.filter(t => t.id !== txId);

    // Recalculate customer balance
    let newBalance = 0;
    const clientTxs = db.transactions.filter(t => t.customerId === custId);
    clientTxs.forEach(t => {
      if (t.type === 'gave') newBalance += t.amount;
      else if (t.type === 'got') newBalance -= t.amount;
    });

    const custIdx = db.customers.findIndex(c => c.id === custId);
    if (custIdx !== -1) {
      db.customers[custIdx].balance = newBalance;
      db.customers[custIdx].status = newBalance > 0 ? "collect" : (newBalance < 0 ? "pay" : "settled");
      db.customers[custIdx].lastTx = clientTxs.length > 0 ? clientTxs[0].date : "";
    }

    KhataDB.save(db);
    logSystemAction(`Deleted transaction entry ID: ${txId} (Customer: ${tx.customerName}, Amount: ${db.settings.currency}${tx.amount})`);
    showToast("Transaction deleted, balance synced", "warning");
    renderLedgerTimeline(db);
  }
}
window.deleteLedgerTx = deleteLedgerTx;

// ==========================================
// 4. TRANSACTION ENTRY FORM CONTROLLER
// ==========================================
function setupTransactionForm(db) {
  const selector = document.getElementById('tx-cust-id');
  selector.innerHTML = `<option value="">-- Choose Customer --</option>`;
  
  db.customers.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.name} (${c.mobile})`;
    selector.appendChild(opt);
  });

  // Set default datetime to now
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  document.getElementById('tx-date').value = now.toISOString().slice(0, 16);

  // Parse URL Parameters
  const params = new URLSearchParams(window.location.search);
  const custId = params.get('customerId');
  const type = params.get('type');

  if (custId) {
    selector.value = custId;
  }
  if (type) {
    const radio = document.querySelector(`input[name="tx-type"][value="${type}"]`);
    if (radio) {
      radio.checked = true;
      styleTxTypeRadio();
    }
  }
}

function styleTxTypeRadio() {
  const gaveRadio = document.querySelector('input[name="tx-type"][value="gave"]');
  const gotRadio = document.querySelector('input[name="tx-type"][value="got"]');
  const lblGave = document.getElementById('lbl-tx-gave');
  const lblGot = document.getElementById('lbl-tx-got');

  if (gaveRadio.checked) {
    lblGave.className = "flex items-center justify-center gap-2 py-3 border border-rose-500 bg-rose-500/10 text-rose-500 rounded-xl cursor-pointer text-xs font-bold transition-all select-none";
    lblGot.className = "flex items-center justify-center gap-2 py-3 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl cursor-pointer text-xs font-bold transition-all select-none";
  } else if (gotRadio.checked) {
    lblGot.className = "flex items-center justify-center gap-2 py-3 border border-emerald-500 bg-emerald-500/10 text-emerald-500 rounded-xl cursor-pointer text-xs font-bold transition-all select-none";
    lblGave.className = "flex items-center justify-center gap-2 py-3 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl cursor-pointer text-xs font-bold transition-all select-none";
  }
}
window.styleTxTypeRadio = styleTxTypeRadio;

function saveTransactionEntry(e) {
  e.preventDefault();
  const db = KhataDB.load();
  
  const custId = document.getElementById('tx-cust-id').value;
  const typeVal = document.querySelector('input[name="tx-type"]:checked');
  const amountVal = parseFloat(document.getElementById('tx-amount').value);
  const dateVal = document.getElementById('tx-date').value;
  const methodVal = document.getElementById('tx-method').value;
  const notesVal = document.getElementById('tx-notes').value.trim();

  if (!typeVal) {
    showToast("Please choose if you Gave or Got cash", "error");
    return;
  }

  const type = typeVal.value;
  const customer = db.customers.find(c => c.id === custId);
  if (!customer) return;

  const txId = "tx-" + Date.now();
  const newTx = {
    id: txId,
    customerId: custId,
    customerName: customer.name,
    type: type,
    amount: amountVal,
    date: new Date(dateVal).toISOString(),
    notes: notesVal,
    method: methodVal
  };

  // Add transaction
  db.transactions.push(newTx);

  // Recalculate customer balance
  // GAVE means client borrowed (balance increases)
  // GOT means client paid (balance decreases)
  let delta = type === 'gave' ? amountVal : -amountVal;
  customer.balance += delta;
  customer.status = customer.balance > 0 ? "collect" : (customer.balance < 0 ? "pay" : "settled");
  customer.lastTx = newTx.date;

  // Save
  KhataDB.save(db);
  logSystemAction(`Recorded ${type.toUpperCase()} voucher entry of ${db.settings.currency}${amountVal} for customer ${customer.name}`);
  showToast("Voucher recorded in ledger successfully!", "success");

  // Determine Redirect Target
  const submitButton = e.submitter;
  const action = submitButton ? submitButton.getAttribute('data-action') : 'save';

  if (action === 'save-new') {
    // Reset Form
    document.getElementById('tx-amount').value = "";
    document.getElementById('tx-notes').value = "";
    document.querySelector('input[name="tx-type"]:checked').checked = false;
    document.getElementById('lbl-tx-gave').className = "flex items-center justify-center gap-2 py-3 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl cursor-pointer text-xs font-bold transition-all select-none";
    document.getElementById('lbl-tx-got').className = "flex items-center justify-center gap-2 py-3 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl cursor-pointer text-xs font-bold transition-all select-none";
  } else {
    // Redirect to client's ledger page
    setTimeout(() => {
      window.location.href = `ledger.html?id=${custId}`;
    }, 500);
  }
}
window.saveTransactionEntry = saveTransactionEntry;

// ==========================================
// 5. REPORTS PAGE CONTROLLER
// ==========================================
let reportsPeriod = "daily";

function renderReportsPage(db) {
  // Compute analytics
  let totalSales = 0;
  let profit = 0;
  let expenses = 0;
  let outstanding = 0;

  // Outstanding Collectibles
  db.customers.forEach(c => {
    if (c.balance > 0) outstanding += c.balance;
  });

  // Pure cash cashbook registers
  db.cashbook.forEach(cb => {
    if (cb.type === 'in') totalSales += cb.amount; // assume sales are counter income
    if (cb.type === 'out') expenses += cb.amount;
  });
  
  // Sales invoices
  db.invoices.forEach(i => {
    totalSales += i.amount;
  });

  profit = totalSales - expenses;
  const currency = db.settings.currency;

  document.getElementById('rep-total-sales').textContent = `${currency} ${totalSales.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  document.getElementById('rep-total-profit').textContent = `${currency} ${profit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  document.getElementById('rep-total-expenses').textContent = `${currency} ${expenses.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  document.getElementById('rep-outstanding').textContent = `${currency} ${outstanding.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  // Populate list
  buildReportsTableLogs(db);
}

function buildReportsTableLogs(db) {
  const tbody = document.getElementById('reports-table-body');
  tbody.innerHTML = "";
  const currency = db.settings.currency;

  let allLogs = [];
  
  // Load customer transactions
  db.transactions.forEach(t => {
    allLogs.push({
      date: new Date(t.date),
      refName: t.customerName,
      type: t.type === 'gave' ? 'GAVE' : 'GOT',
      notes: t.notes || 'Voucher logging',
      method: t.method,
      amount: t.amount,
      colorClass: t.type === 'gave' ? 'text-rose-500' : 'text-emerald-500'
    });
  });

  // Load Cashbook
  db.cashbook.forEach(cb => {
    allLogs.push({
      date: new Date(cb.date),
      refName: 'Pure Cashbook Register',
      type: cb.type === 'in' ? 'CASH IN' : 'CASH OUT',
      notes: cb.notes || 'Counter sales',
      method: 'Cash',
      amount: cb.amount,
      colorClass: cb.type === 'in' ? 'text-emerald-500' : 'text-rose-500'
    });
  });

  // Filter based on Period
  let filtered = [...allLogs].sort((a,b) => b.date - a.date);
  
  const today = new Date().toISOString().split('T')[0];
  if (reportsPeriod === 'daily') {
    filtered = filtered.filter(l => l.date.toISOString().split('T')[0] === today);
  } else if (reportsPeriod === 'weekly') {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    filtered = filtered.filter(l => l.date >= oneWeekAgo);
  } else if (reportsPeriod === 'monthly') {
    const oneMonthAgo = new Date();
    oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
    filtered = filtered.filter(l => l.date >= oneMonthAgo);
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-6 text-slate-400 italic">No entries for this period</td></tr>`;
  } else {
    filtered.forEach(l => {
      const tr = document.createElement('tr');
      tr.className = "hover:bg-slate-50/50 dark:hover:bg-slate-900/30 border-b border-slate-100 dark:border-slate-800/50";
      tr.innerHTML = `
        <td class="px-4 py-3.5 text-slate-500 dark:text-slate-400">${l.date.toLocaleDateString()}</td>
        <td class="px-4 py-3.5 text-slate-800 dark:text-slate-200 font-bold">${l.refName}</td>
        <td class="px-4 py-3.5"><span class="px-2 py-0.5 rounded text-[9px] font-extrabold ${l.colorClass === 'text-emerald-500' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}">${l.type}</span></td>
        <td class="px-4 py-3.5 text-slate-500 dark:text-slate-400 font-medium truncate max-w-[150px] hidden sm:table-cell">${l.notes}</td>
        <td class="px-4 py-3.5 text-slate-500 dark:text-slate-400 hidden md:table-cell">${l.method}</td>
        <td class="px-4 py-3.5 text-right font-extrabold ${l.colorClass}">${currency} ${l.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
      `;
      tbody.appendChild(tr);
    });
  }
}

function setReportsPeriod(period) {
  reportsPeriod = period;
  
  // Styles
  const btns = document.querySelectorAll('.rep-period-btn');
  btns.forEach(btn => {
    btn.className = "rep-period-btn px-4 py-1.5 rounded-lg text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors";
  });
  
  const activeBtn = document.getElementById(`period-${period}`);
  if (activeBtn) {
    activeBtn.className = "rep-period-btn px-4 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-150 transition-colors";
  }

  const db = KhataDB.load();
  buildReportsTableLogs(db);
}
window.setReportsPeriod = setReportsPeriod;

// ==========================================
// 6. INVOICES PAGE CONTROLLER
// ==========================================
function renderInvoicesPage(db) {
  const tbody = document.getElementById('invoice-table-body');
  const emptyState = document.getElementById('invoice-empty-state');
  const currency = db.settings.currency;

  tbody.innerHTML = "";

  if (db.invoices.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    db.invoices.forEach(inv => {
      let statusColor = "text-slate-500 bg-slate-500/10";
      if (inv.status === 'Paid') statusColor = "text-emerald-500 bg-emerald-500/10";
      else if (inv.status === 'Unpaid') statusColor = "text-rose-500 bg-rose-500/10";
      else if (inv.status === 'Partially Paid') statusColor = "text-amber-500 bg-amber-500/10";

      const tr = document.createElement('tr');
      tr.className = "hover:bg-slate-50/50 dark:hover:bg-slate-900/30 border-b border-slate-100 dark:border-slate-800/50";
      tr.innerHTML = `
        <td class="px-6 py-4 text-brand-500 font-bold">#INV-${inv.id}</td>
        <td class="px-6 py-4 text-slate-800 dark:text-slate-200 font-bold">
          <span class="block">${inv.customerName}</span>
          <span class="text-[10px] text-slate-400 font-semibold sm:hidden">${inv.date}</span>
        </td>
        <td class="px-6 py-4 text-slate-500 dark:text-slate-400 font-medium hidden sm:table-cell">${inv.date}</td>
        <td class="px-6 py-4"><span class="px-2.5 py-0.5 rounded text-[9px] font-bold ${statusColor}">${inv.status}</span></td>
        <td class="px-6 py-4 font-extrabold text-slate-850 dark:text-slate-150">${currency} ${inv.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
        <td class="px-6 py-4 text-right">
          <div class="flex items-center justify-end gap-1.5">
            <button onclick="openInvoicePreview('${inv.id}')" class="p-1.5 hover:bg-brand-500/10 text-slate-400 hover:text-brand-500 rounded-lg" title="View Voucher"><i class="fa-solid fa-eye text-xs"></i></button>
            <button onclick="deleteInvoice('${inv.id}')" class="p-1.5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 rounded-lg" title="Delete Invoice"><i class="fa-solid fa-trash-can text-xs"></i></button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  // Populate Invoice Customer choices selector
  const selector = document.getElementById('inv-cust-id');
  selector.innerHTML = `<option value="">-- Choose Customer --</option>`;
  db.customers.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.name} (${c.mobile})`;
    selector.appendChild(opt);
  });

  // Check URL triggers to create invoice
  const params = new URLSearchParams(window.location.search);
  if (params.get('action') === 'create') {
    openInvoiceCreatorModal();
  }
}

// Creator Dynamic row additions
let invoiceItemCount = 0;

function addInvoiceItemRow() {
  const tbody = document.getElementById('invoice-items-tbody');
  
  invoiceItemCount++;
  const rowId = `item-row-${invoiceItemCount}`;
  
  const tr = document.createElement('tr');
  tr.id = rowId;
  tr.className = "border-b border-slate-100 dark:border-slate-850/60";
  tr.innerHTML = `
    <td class="p-2">
      <input type="text" placeholder="Item Name / Desc" required class="item-name w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold dark:text-white">
    </td>
    <td class="p-2">
      <input type="number" min="1" value="1" oninput="calculateItemRowTotal('${rowId}')" required class="item-qty w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold text-center dark:text-white">
    </td>
    <td class="p-2">
      <input type="number" step="any" min="0.1" placeholder="0.00" oninput="calculateItemRowTotal('${rowId}')" required class="item-rate w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold dark:text-white">
    </td>
    <td class="p-2 text-right font-bold text-slate-800 dark:text-slate-200 pr-4">
      ₹<span class="item-row-total">0.00</span>
    </td>
    <td class="p-2 text-center">
      <button type="button" onclick="removeInvoiceItemRow('${rowId}')" class="text-rose-400 hover:text-rose-600"><i class="fa-solid fa-circle-minus text-sm"></i></button>
    </td>
  `;
  tbody.appendChild(tr);
}
window.addInvoiceItemRow = addInvoiceItemRow;

function removeInvoiceItemRow(rowId) {
  const tr = document.getElementById(rowId);
  if (tr) tr.remove();
  recalculateInvoiceTotals();
}
window.removeInvoiceItemRow = removeInvoiceItemRow;

function calculateItemRowTotal(rowId) {
  const row = document.getElementById(rowId);
  if (!row) return;

  const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
  const rate = parseFloat(row.querySelector('.item-rate').value) || 0;
  const total = qty * rate;

  row.querySelector('.item-row-total').textContent = total.toFixed(2);
  recalculateInvoiceTotals();
}
window.calculateItemRowTotal = calculateItemRowTotal;

function recalculateInvoiceTotals() {
  const rows = document.querySelectorAll('#invoice-items-tbody tr');
  let subtotal = 0;
  
  rows.forEach(row => {
    const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
    const rate = parseFloat(row.querySelector('.item-rate').value) || 0;
    subtotal += qty * rate;
  });

  const taxRate = parseFloat(document.getElementById('inv-tax-rate').value) || 0;
  const discount = parseFloat(document.getElementById('inv-discount').value) || 0;

  const taxAmount = (subtotal * taxRate) / 100;
  const netTotal = subtotal + taxAmount - discount;

  document.getElementById('inv-summary-subtotal').textContent = `₹${subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  document.getElementById('inv-summary-tax').textContent = `₹${taxAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  document.getElementById('inv-summary-discount').textContent = `- ₹${discount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  document.getElementById('inv-summary-net').textContent = `₹${netTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
}
window.recalculateInvoiceTotals = recalculateInvoiceTotals;

function openInvoiceCreatorModal() {
  invoiceItemCount = 0;
  document.getElementById('invoice-items-tbody').innerHTML = "";
  document.getElementById('inv-cust-id').value = "";
  document.getElementById('inv-status').value = "Paid";
  document.getElementById('inv-tax-rate').value = "0";
  document.getElementById('inv-discount').value = "0";
  
  // Seed first row
  addInvoiceItemRow();
  recalculateInvoiceTotals();

  document.getElementById('invoice-creator-modal').classList.remove('hidden');
}
window.openInvoiceCreatorModal = openInvoiceCreatorModal;

function closeInvoiceCreatorModal() {
  document.getElementById('invoice-creator-modal').classList.add('hidden');
}
window.closeInvoiceCreatorModal = closeInvoiceCreatorModal;

function saveNewInvoice(e) {
  e.preventDefault();
  const db = KhataDB.load();

  const custId = document.getElementById('inv-cust-id').value;
  const status = document.getElementById('inv-status').value;
  const taxRate = parseFloat(document.getElementById('inv-tax-rate').value) || 0;
  const discount = parseFloat(document.getElementById('inv-discount').value) || 0;

  const customer = db.customers.find(c => c.id === custId);
  if (!customer) return;

  const rows = document.querySelectorAll('#invoice-items-tbody tr');
  if (rows.length === 0) {
    showToast("Please add at least one billing item", "error");
    return;
  }

  let subtotal = 0;
  const items = [];

  rows.forEach(row => {
    const name = row.querySelector('.item-name').value.trim();
    const qty = parseInt(row.querySelector('.item-qty').value) || 1;
    const rate = parseFloat(row.querySelector('.item-rate').value) || 0.1;
    const total = qty * rate;

    subtotal += total;
    items.push({ name, qty, rate, total });
  });

  const taxAmount = (subtotal * taxRate) / 100;
  const netTotal = subtotal + taxAmount - discount;

  const invoiceId = Date.now().toString().slice(-4);
  const newInvoice = {
    id: invoiceId,
    customerId: custId,
    customerName: customer.name,
    amount: netTotal,
    status: status,
    date: new Date().toISOString().split('T')[0],
    items: items,
    discount: discount,
    tax: taxAmount
  };

  // Add Invoice
  db.invoices.push(newInvoice);

  // If unpaid/partially paid, sync to customer ledger Udhaar balance!
  if (status !== 'Paid') {
    let debtVal = netTotal;
    
    const txId = "tx-" + Date.now();
    const newTx = {
      id: txId,
      customerId: custId,
      customerName: customer.name,
      type: "gave",
      amount: debtVal,
      date: new Date().toISOString(),
      notes: `Invoice #INV-${invoiceId} Dues Registered`,
      method: "Credit"
    };
    db.transactions.push(newTx);
    
    // Sync balance
    customer.balance += debtVal;
    customer.status = customer.balance > 0 ? "collect" : (customer.balance < 0 ? "pay" : "settled");
    customer.lastTx = newTx.date;
  }

  KhataDB.save(db);
  logSystemAction(`Registered Invoice #INV-${invoiceId} for customer ${customer.name} of total amount ${db.settings.currency}${netTotal}`);
  showToast("Customer Invoice registered successfully!", "success");
  closeInvoiceCreatorModal();
  renderInvoicesPage(db);
}
window.saveNewInvoice = saveNewInvoice;

function deleteInvoice(id) {
  const db = KhataDB.load();
  const idx = db.invoices.findIndex(x => x.id === id);
  if (idx === -1) return;

  const confirmDel = confirm("Delete this invoice record? (Ledger balance won't be updated automatically).");
  if (confirmDel) {
    db.invoices.splice(idx, 1);
    KhataDB.save(db);
    logSystemAction(`Deleted Invoice record #INV-${id}`);
    showToast("Invoice deleted", "warning");
    renderInvoicesPage(db);
  }
}
window.deleteInvoice = deleteInvoice;

// Invoice preview voucher sheet generator
function openInvoicePreview(id) {
  const db = KhataDB.load();
  const inv = db.invoices.find(x => x.id === id);
  if (!inv) return;

  const currency = db.settings.currency;
  const modalBody = document.getElementById('invoice-voucher-body');

  let rowsHtml = "";
  inv.items.forEach(item => {
    rowsHtml += `
      <tr class="border-b border-slate-100 dark:border-slate-850">
        <td class="py-2.5 font-semibold text-slate-800 dark:text-slate-300 text-xs">${item.name}</td>
        <td class="py-2.5 text-center text-slate-500 text-xs">${item.qty}</td>
        <td class="py-2.5 text-right text-slate-500 text-xs">${currency} ${item.rate.toLocaleString()}</td>
        <td class="py-2.5 text-right font-bold text-slate-800 dark:text-white text-xs">${currency} ${item.total.toLocaleString()}</td>
      </tr>
    `;
  });

  const subtotal = inv.amount + inv.discount - inv.tax;

  modalBody.innerHTML = `
    <!-- Top Block -->
    <div class="flex justify-between items-start">
      <div>
        <h2 class="text-2xl font-bold bg-gradient-to-r from-brand-500 to-indigo-500 bg-clip-text text-transparent">${db.settings.shopName}</h2>
        <p class="text-[10px] text-slate-400 mt-1">Mobile: ${db.settings.mobile}</p>
        ${db.settings.gstNumber ? `<p class="text-[10px] text-slate-400">GST: ${db.settings.gstNumber}</p>` : ''}
      </div>
      <div class="text-right">
        <span class="text-2xl font-extrabold text-slate-300 dark:text-slate-800">INVOICE</span>
        <p class="text-xs text-brand-500 font-bold mt-1">#INV-${inv.id}</p>
        <p class="text-[9px] text-slate-400">Date: ${inv.date}</p>
      </div>
    </div>

    <!-- Client Billing Block -->
    <div class="border-y border-slate-100 dark:border-slate-850 py-4 grid grid-cols-2 gap-4 text-xs font-semibold">
      <div>
        <span class="block text-slate-400 text-[9px] uppercase font-bold mb-1">Billed To:</span>
        <h5 class="font-bold text-slate-800 dark:text-white">${inv.customerName}</h5>
      </div>
      <div class="text-right">
        <span class="block text-slate-400 text-[9px] uppercase font-bold mb-1">Status:</span>
        <span class="px-2.5 py-0.5 rounded text-[9px] font-bold ${inv.status === 'Paid' ? 'text-emerald-500 bg-emerald-500/10' : 'text-rose-500 bg-rose-500/10'}">${inv.status}</span>
      </div>
    </div>

    <!-- Itemized List -->
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="text-[9px] uppercase font-bold text-slate-450 border-b border-slate-200 dark:border-slate-850">
            <th class="py-2 min-w-[150px]">Item Description</th>
            <th class="py-2 text-center w-16 min-w-[60px]">Qty</th>
            <th class="py-2 text-right w-24 min-w-[80px]">Rate</th>
            <th class="py-2 text-right w-24 min-w-[80px]">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>

    <!-- Net calculations -->
    <div class="flex flex-col items-end gap-1.5 text-right font-bold text-slate-650 dark:text-slate-350 text-xs border-t border-slate-100 dark:border-slate-850 pt-4">
      <div>Subtotal: <span class="text-slate-800 dark:text-white ml-2">${currency} ${subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span></div>
      <div>GST Tax: <span class="text-slate-800 dark:text-white ml-2">${currency} ${inv.tax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span></div>
      <div>Discount Applied: <span class="text-rose-500 ml-2">- ${currency} ${inv.discount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span></div>
      <div class="text-sm font-extrabold text-brand-500 border-t border-slate-200 dark:border-slate-800 pt-2">Grand Total: <span class="ml-2">${currency} ${inv.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span></div>
    </div>

    <!-- Terms and Instructions -->
    <div class="mt-4 text-[9px] text-slate-400 font-semibold border-t border-slate-150/50 pt-4">
      <p>Thank you for shopping at ${db.settings.shopName}! Payment terms are standard Net-15 days. For complaints or returns, contact support representatives.</p>
    </div>
  `;

  document.getElementById('invoice-preview-modal').classList.remove('hidden');
}
window.openInvoicePreview = openInvoicePreview;

function closeInvoicePreviewModal() {
  document.getElementById('invoice-preview-modal').classList.add('hidden');
}
window.closeInvoicePreviewModal = closeInvoicePreviewModal;


// ==========================================
// 7. REMINDERS PAGE CONTROLLER
// ==========================================
let activeReminderCustomer = null;
let activeReminderChannel = "WhatsApp";

function renderRemindersPage(db) {
  const tbody = document.getElementById('reminders-table-body');
  const emptyState = document.getElementById('reminders-empty-state');
  const currency = db.settings.currency;

  tbody.innerHTML = "";

  const outstanding = db.customers.filter(c => c.balance > 0).sort((a,b) => b.balance - a.balance);

  if (outstanding.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    
    outstanding.forEach(c => {
      // Mock days overdue: calculate based on lastTx or mock static 14 days
      const days = c.lastTx ? Math.max(1, Math.ceil((new Date() - new Date(c.lastTx)) / (1000*60*60*24))) : 14;

      const tr = document.createElement('tr');
      tr.className = "hover:bg-slate-50/50 dark:hover:bg-slate-900/30 border-b border-slate-100 dark:border-slate-800/50";
      tr.innerHTML = `
        <td class="px-6 py-4 flex items-center gap-3">
          <div class="h-8 w-8 rounded-full bg-brand-500/10 text-brand-500 font-extrabold flex items-center justify-center text-[10px] shrink-0">${c.name.split(' ').map(x => x[0]).join('')}</div>
          <div>
            <span class="font-bold text-slate-800 dark:text-white block">${c.name}</span>
            <span class="text-[10px] text-slate-400 font-semibold sm:hidden">+91 ${c.mobile}</span>
          </div>
        </td>
        <td class="px-6 py-4 text-slate-500 dark:text-slate-400 font-semibold hidden sm:table-cell">+91 ${c.mobile}</td>
        <td class="px-6 py-4 font-extrabold text-rose-500">${currency} ${c.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
        <td class="px-6 py-4"><span class="px-2 py-0.5 rounded text-[9px] font-bold bg-amber-500/10 text-amber-500">${days}d overdue</span></td>
        <td class="px-6 py-4 text-right">
          <div class="flex items-center justify-end gap-1.5">
            <button onclick="openReminderPreviewModal('${c.id}', 'SMS')" class="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg text-[10px] font-extrabold hover:bg-slate-200 transition-colors flex items-center" title="SMS Alert"><i class="fa-solid fa-message"></i><span class="hidden md:inline ml-1"> SMS</span></button>
            <button onclick="openReminderPreviewModal('${c.id}', 'WhatsApp')" class="px-2.5 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-lg text-[10px] font-extrabold hover:bg-emerald-500/20 transition-colors flex items-center" title="WhatsApp Alert"><i class="fa-brands fa-whatsapp"></i><span class="hidden md:inline ml-1"> WhatsApp</span></button>
            <button onclick="openReminderPreviewModal('${c.id}', 'Email')" class="px-2.5 py-1.5 bg-brand-500/10 text-brand-500 rounded-lg text-[10px] font-extrabold hover:bg-brand-500/20 transition-colors flex items-center" title="Email Alert"><i class="fa-solid fa-envelope"></i><span class="hidden md:inline ml-1"> Email</span></button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
}

function openReminderPreviewModal(customerId, channel) {
  const db = KhataDB.load();
  const c = db.customers.find(x => x.id === customerId);
  if (!c) return;

  activeReminderCustomer = c;
  activeReminderChannel = channel;

  const currency = db.settings.currency;
  const shopName = db.settings.shopName;

  document.getElementById('reminder-modal-title').textContent = `${channel} Dues Reminder`;
  document.getElementById('reminder-modal-target').textContent = `To: ${c.name} (+91 ${c.mobile})`;
  
  const iconBlock = document.getElementById('reminder-modal-channel-icon');
  const subjectBlock = document.getElementById('reminder-modal-subject-block');

  // Configure templates
  let messageBody = "";
  if (channel === 'WhatsApp') {
    iconBlock.innerHTML = `<i class="fa-brands fa-whatsapp text-emerald-500"></i>`;
    subjectBlock.classList.add('hidden');
    messageBody = `Dear ${c.name},\n\nThis is a friendly reminder that an outstanding ledger balance of *${currency} ${c.balance.toLocaleString('en-IN')}* is pending in your accounts at *${shopName}*.\n\nPlease clear dues at your earliest convenience via UPI or Counter Cash.\n\nThank you,\n${shopName}`;
  } else if (channel === 'SMS') {
    iconBlock.innerHTML = `<i class="fa-solid fa-message text-slate-500"></i>`;
    subjectBlock.classList.add('hidden');
    messageBody = `Dear ${c.name}, payment reminder for outstanding dues of ${currency} ${c.balance.toLocaleString('en-IN')} at ${shopName}. Please pay soon.`;
  } else if (channel === 'Email') {
    iconBlock.innerHTML = `<i class="fa-solid fa-envelope text-brand-500"></i>`;
    subjectBlock.classList.remove('hidden');
    document.getElementById('reminder-modal-subject').value = `Ledger Statement Reminder: Outstanding Dues at ${shopName}`;
    messageBody = `Dear ${c.name},\n\nWe hope this message finds you well.\n\nThis is an official ledger statement notification regarding your active balance account with ${shopName}. Your outstanding balance as of today is ${currency} ${c.balance.toLocaleString('en-IN')}.\n\nKindly complete payment transactions at your earliest convenience.\n\nBest regards,\nAccounts Desk\n${shopName}`;
  }

  document.getElementById('reminder-modal-body').value = messageBody;

  // Configure send trigger button
  const sendBtn = document.getElementById('reminder-send-btn');
  sendBtn.onclick = () => {
    showToast(`Dispatched ${channel} dues alert to ${c.name}! Delivery successful.`, "success");
    closeReminderModal();
  };

  document.getElementById('reminder-preview-modal').classList.remove('hidden');
}
window.openReminderPreviewModal = openReminderPreviewModal;

function closeReminderModal() {
  document.getElementById('reminder-preview-modal').classList.add('hidden');
}
window.closeReminderModal = closeReminderModal;


// ==========================================
// 8. PROFILE PAGE CONTROLLER
// ==========================================
function renderProfilePage(db) {
  document.getElementById('profile-user-name').textContent = db.profile.name;
  document.getElementById('profile-user-email').textContent = db.profile.email;
  document.getElementById('profile-shop-name').textContent = db.settings.shopName;
  document.getElementById('profile-shop-gst').textContent = db.settings.gstNumber || "Not Registered";
  document.getElementById('profile-shop-phone').textContent = db.settings.mobile;
  
  document.getElementById('profile-sub-badge').textContent = db.profile.subscription;
  document.getElementById('profile-join-date').textContent = new Date(db.profile.joinedDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  document.getElementById('profile-renewal-date').textContent = new Date(db.profile.subscriptionExpiry).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}


// ==========================================
// 9. SETTINGS PAGE CONTROLLER
// ==========================================
let uploadedAvatarBase64 = null;

function handleAvatarUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    uploadedAvatarBase64 = e.target.result;
    const preview = document.getElementById('avatar-preview');
    if (preview) {
      preview.style.backgroundImage = `url('${uploadedAvatarBase64}')`;
    }
    showToast("Profile image loaded. Click 'Update Profile' to save.", "info");
  };
  reader.readAsDataURL(file);
}
window.handleAvatarUpload = handleAvatarUpload;

function setupSettingsForms(db) {
  // Merchant details
  if (document.getElementById('set-merchant-name')) {
    document.getElementById('set-merchant-name').value = db.profile.name || "";
  }
  if (document.getElementById('set-merchant-email')) {
    document.getElementById('set-merchant-email').value = db.profile.email || "";
  }

  // Shop Form
  document.getElementById('set-shop-name').value = db.settings.shopName;
  document.getElementById('set-shop-phone').value = db.settings.mobile;
  document.getElementById('set-shop-gst').value = db.settings.gstNumber;

  // Avatar Preview
  const preview = document.getElementById('avatar-preview');
  if (preview && db.profile.avatar) {
    preview.style.backgroundImage = `url('${db.profile.avatar}')`;
  }

  // Preferences Form
  document.getElementById('set-currency').value = db.settings.currency;
  document.getElementById('set-lang').value = db.settings.language;
  document.getElementById('set-theme').value = db.settings.theme;
}

function saveSettingsProfile(e) {
  e.preventDefault();
  const db = KhataDB.load();

  if (document.getElementById('set-merchant-name')) {
    db.profile.name = document.getElementById('set-merchant-name').value.trim();
  }
  if (document.getElementById('set-merchant-email')) {
    db.profile.email = document.getElementById('set-merchant-email').value.trim();
  }

  db.settings.shopName = document.getElementById('set-shop-name').value.trim();
  db.settings.mobile = document.getElementById('set-shop-phone').value.trim();
  db.settings.gstNumber = document.getElementById('set-shop-gst').value.trim();

  if (uploadedAvatarBase64) {
    db.profile.avatar = uploadedAvatarBase64;
    db.settings.logoUrl = uploadedAvatarBase64;
  }

  KhataDB.save(db);
  logSystemAction("Updated Merchant Profile and Shop Configuration details");
  showToast("Merchant & Shop configurations updated successfully", "success");
  
  // Refresh sidebar shop widget
  setTimeout(() => window.location.reload(), 1000);
}
window.saveSettingsProfile = saveSettingsProfile;

function saveSettingsPreferences(e) {
  e.preventDefault();
  const db = KhataDB.load();

  db.settings.currency = document.getElementById('set-currency').value;
  db.settings.language = document.getElementById('set-lang').value;
  db.settings.theme = document.getElementById('set-theme').value;

  KhataDB.save(db);
  logSystemAction(`Saved system preferences: theme=${db.settings.theme}, currency=${db.settings.currency}, lang=${db.settings.language}`);
  showToast("Local preferences saved", "success");

  // Sync theme immediately
  if (db.settings.theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}
window.saveSettingsPreferences = saveSettingsPreferences;

// ==========================================
// 10. GLOBAL HEADER SEARCH CONTROLLER
// ==========================================
function handleHeaderSearch(query) {
  const dropdown = document.getElementById('search-results-dropdown');
  if (!dropdown) return;

  query = query.trim().toLowerCase();
  if (!query) {
    dropdown.innerHTML = "";
    dropdown.classList.add('hidden');
    return;
  }

  const db = KhataDB.load();
  const matches = db.customers.filter(c => 
    c.name.toLowerCase().includes(query) || 
    c.mobile.includes(query)
  );

  dropdown.innerHTML = "";
  if (matches.length === 0) {
    const emptyRow = document.createElement('div');
    emptyRow.className = "px-4 py-3 text-slate-400 italic text-center";
    emptyRow.textContent = "No customers found";
    dropdown.appendChild(emptyRow);
  } else {
    matches.forEach(c => {
      const item = document.createElement('div');
      item.className = "px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-900 border-b border-slate-100 dark:border-slate-800 last:border-0 cursor-pointer flex items-center justify-between transition-colors";
      
      const currency = db.settings.currency || "₹";
      let balanceText = "";
      let balanceColor = "text-slate-400";
      if (c.balance > 0) {
        balanceText = `Collect: ${currency}${c.balance.toLocaleString()}`;
        balanceColor = "text-rose-500";
      } else if (c.balance < 0) {
        balanceText = `Pay: ${currency}${Math.abs(c.balance).toLocaleString()}`;
        balanceColor = "text-emerald-500";
      } else {
        balanceText = "Settled";
      }

      item.innerHTML = `
        <div class="flex flex-col">
          <span class="font-bold text-slate-800 dark:text-slate-200">${c.name}</span>
          <span class="text-[10px] text-slate-400">+91 ${c.mobile}</span>
        </div>
        <span class="text-[10px] font-bold ${balanceColor}">${balanceText}</span>
      `;
      
      item.onclick = () => {
        window.location.href = `ledger.html?id=${c.id}`;
      };
      
      dropdown.appendChild(item);
    });
  }

  dropdown.classList.remove('hidden');
}
window.handleHeaderSearch = handleHeaderSearch;

// Close header search dropdown when clicking outside
document.addEventListener('click', (e) => {
  const searchInput = document.getElementById('header-search');
  const dropdown = document.getElementById('search-results-dropdown');
  if (dropdown && searchInput && !searchInput.contains(e.target) && !dropdown.contains(e.target)) {
    dropdown.classList.add('hidden');
  }
});
