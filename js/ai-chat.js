/* ============================================================
   KhataBot — AI Chat Assistant for KhataPro
   Developed by Thakkar Darshan
   ============================================================ */

(function () {
  'use strict';

  // ── CONFIG ──────────────────────────────────────────────────
  const BOT_NAME   = 'KhataBot';
  const BOT_AVATAR = '🤖';
  // Gemini API key (user can set via Settings or leave blank for local-only mode)
  let GEMINI_KEY = localStorage.getItem('khata_gemini_key') || '';
  const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

  // ── INJECT STYLES ────────────────────────────────────────────
  const css = `
    #kbot-fab {
      position: fixed; bottom: 88px; right: 20px; z-index: 9990;
      width: 56px; height: 56px; border-radius: 50%;
      background: linear-gradient(135deg, #6366f1, #4f46e5);
      box-shadow: 0 8px 32px rgba(99,102,241,0.45), 0 0 0 0 rgba(99,102,241,0.3);
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; border: none; outline: none;
      animation: kbotPulse 2.5s infinite;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    @media (min-width: 768px) {
      #kbot-fab { bottom: 28px; right: 28px; }
    }
    #kbot-fab:hover { transform: scale(1.1); box-shadow: 0 12px 40px rgba(99,102,241,0.55); }
    #kbot-fab svg { width: 26px; height: 26px; fill: white; }
    #kbot-fab .kbot-badge {
      position: absolute; top: -3px; right: -3px;
      width: 18px; height: 18px; border-radius: 50%;
      background: #ef4444; border: 2px solid white;
      font-size: 9px; font-weight: 800; color: white;
      display: flex; align-items: center; justify-content: center;
    }
    @keyframes kbotPulse {
      0%,100% { box-shadow: 0 8px 32px rgba(99,102,241,0.45), 0 0 0 0 rgba(99,102,241,0.3); }
      50%      { box-shadow: 0 8px 32px rgba(99,102,241,0.45), 0 0 0 12px rgba(99,102,241,0); }
    }

    #kbot-window {
      position: fixed; bottom: 160px; right: 20px; z-index: 9991;
      width: 360px; max-width: calc(100vw - 32px);
      height: 520px; max-height: calc(100vh - 180px);
      border-radius: 24px;
      background: rgba(255,255,255,0.97);
      border: 1px solid rgba(99,102,241,0.18);
      box-shadow: 0 24px 80px rgba(0,0,0,0.15), 0 0 0 1px rgba(99,102,241,0.1);
      display: none; flex-direction: column; overflow: hidden;
      animation: kbotSlideIn 0.3s cubic-bezier(0.34,1.56,0.64,1);
      font-family: 'Plus Jakarta Sans', sans-serif;
      /* Ensure proper flex layout for scrolling */
      box-sizing: border-box;
    }
    @media (min-width: 768px) {
      #kbot-window { bottom: 100px; right: 28px; }
    }
    .dark #kbot-window {
      background: rgba(15,18,40,0.98);
      border-color: rgba(99,102,241,0.25);
    }
    #kbot-window.kbot-open { display: flex; }
    @keyframes kbotSlideIn {
      from { opacity: 0; transform: translateY(20px) scale(0.95); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }

    #kbot-header {
      padding: 16px 18px;
      background: linear-gradient(135deg, #6366f1 0%, #4f46e5 60%, #7c3aed 100%);
      display: flex; align-items: center; gap: 12px;
      flex-shrink: 0;
    }
    #kbot-header .kbot-avatar {
      width: 40px; height: 40px; border-radius: 50%;
      background: rgba(255,255,255,0.2);
      display: flex; align-items: center; justify-content: center;
      font-size: 20px; border: 2px solid rgba(255,255,255,0.3);
      flex-shrink: 0;
    }
    #kbot-header .kbot-info { flex: 1; }
    #kbot-header .kbot-info h4 { margin: 0; font-size: 14px; font-weight: 800; color: #fff; }
    #kbot-header .kbot-info p  { margin: 2px 0 0; font-size: 10px; color: rgba(255,255,255,0.75); font-weight: 500; }
    #kbot-header .kbot-status  {
      width: 8px; height: 8px; border-radius: 50%;
      background: #4ade80; box-shadow: 0 0 6px #4ade80;
    }
    #kbot-close {
      background: rgba(255,255,255,0.15); border: none; cursor: pointer;
      width: 30px; height: 30px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      color: white; font-size: 14px; transition: background 0.2s;
    }
    #kbot-close:hover { background: rgba(255,255,255,0.3); }

    #kbot-chips-wrapper {
      position: relative; flex-shrink: 0;
      border-bottom: 1px solid rgba(99,102,241,0.08);
    }
    #kbot-quick-chips {
      display: flex; gap: 6px; padding: 8px 36px 8px 36px;
      overflow-x: auto; flex-shrink: 0;
      scrollbar-width: thin;
      scrollbar-color: rgba(99,102,241,0.4) rgba(99,102,241,0.06);
      scroll-behavior: smooth;
      -webkit-overflow-scrolling: touch;
      overscroll-behavior-x: contain;
    }
    #kbot-quick-chips::-webkit-scrollbar { height: 4px; }
    #kbot-quick-chips::-webkit-scrollbar-track { background: rgba(99,102,241,0.06); border-radius: 4px; }
    #kbot-quick-chips::-webkit-scrollbar-thumb { background: rgba(99,102,241,0.4); border-radius: 4px; }
    #kbot-quick-chips::-webkit-scrollbar-thumb:hover { background: rgba(99,102,241,0.7); }
    .kbot-scroll-arrow {
      position: absolute; top: 50%; transform: translateY(-58%);
      width: 26px; height: 26px; border-radius: 50%;
      background: white; border: 1.5px solid rgba(99,102,241,0.2);
      color: #6366f1; font-size: 11px; font-weight: 800;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; z-index: 2;
      box-shadow: 0 2px 8px rgba(99,102,241,0.15);
      transition: background 0.2s, opacity 0.2s;
      padding: 0; line-height: 1;
    }
    .dark .kbot-scroll-arrow { background: #1e1b4b; border-color: rgba(99,102,241,0.35); }
    .kbot-scroll-arrow:hover { background: rgba(99,102,241,0.1); }
    .kbot-scroll-arrow.left  { left: 4px; }
    .kbot-scroll-arrow.right { right: 4px; }
    .kbot-scroll-arrow.hidden { opacity: 0; pointer-events: none; }
    .kbot-chip {
      flex-shrink: 0; padding: 5px 12px; border-radius: 999px;
      background: rgba(99,102,241,0.08); color: #6366f1;
      font-size: 10px; font-weight: 700; cursor: pointer; border: none;
      transition: background 0.2s, transform 0.15s;
      white-space: nowrap; scroll-snap-align: start;
    }
    .kbot-chip:hover { background: rgba(99,102,241,0.18); transform: scale(1.03); }
    .dark .kbot-chip { background: rgba(99,102,241,0.15); color: #a5b4fc; }

    #kbot-messages {
      flex: 1 1 0;
      min-height: 0;        /* CRITICAL: allows flex child to shrink & scroll */
      overflow-y: scroll;   /* always show scrollbar track */
      overflow-x: hidden;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      scroll-behavior: smooth;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      scrollbar-color: rgba(99,102,241,0.35) rgba(99,102,241,0.05);
    }
    #kbot-messages::-webkit-scrollbar { width: 5px; }
    #kbot-messages::-webkit-scrollbar-track { background: rgba(99,102,241,0.05); border-radius: 5px; }
    #kbot-messages::-webkit-scrollbar-thumb {
      background: rgba(99,102,241,0.35); border-radius: 5px;
    }
    #kbot-messages::-webkit-scrollbar-thumb:hover {
      background: rgba(99,102,241,0.6);
    }

    .kbot-msg { display: flex; gap: 8px; align-items: flex-end; max-width: 100%; }
    .kbot-msg.bot  { flex-direction: row; }
    .kbot-msg.user { flex-direction: row-reverse; }
    .kbot-msg-avatar {
      width: 28px; height: 28px; border-radius: 50%;
      background: linear-gradient(135deg, #6366f1, #4f46e5);
      display: flex; align-items: center; justify-content: center;
      font-size: 14px; flex-shrink: 0;
    }
    .kbot-bubble {
      max-width: 82%; padding: 10px 14px; border-radius: 18px;
      font-size: 12.5px; line-height: 1.6; font-weight: 500;
    }
    .kbot-msg.bot  .kbot-bubble {
      background: #f1f5f9; color: #1e293b;
      border-bottom-left-radius: 4px;
    }
    .dark .kbot-msg.bot .kbot-bubble { background: rgba(30,27,75,0.6); color: #e2e8f0; }
    .kbot-msg.user .kbot-bubble {
      background: linear-gradient(135deg, #6366f1, #4f46e5);
      color: white; border-bottom-right-radius: 4px;
    }
    .kbot-time {
      font-size: 9px; color: #94a3b8; margin-top: 3px;
      text-align: right;
    }
    .kbot-msg.bot .kbot-time { text-align: left; }

    .kbot-typing {
      display: flex; gap: 4px; align-items: center;
      padding: 10px 14px; background: #f1f5f9;
      border-radius: 18px; border-bottom-left-radius: 4px;
      width: fit-content;
    }
    .dark .kbot-typing { background: rgba(30,27,75,0.6); }
    .kbot-typing span {
      width: 7px; height: 7px; border-radius: 50%;
      background: #94a3b8; animation: kbotBounce 1.2s infinite;
    }
    .kbot-typing span:nth-child(2) { animation-delay: 0.2s; }
    .kbot-typing span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes kbotBounce {
      0%,100% { transform: translateY(0); opacity: 0.4; }
      50%      { transform: translateY(-5px); opacity: 1; }
    }

    #kbot-input-row {
      padding: 12px 14px; display: flex; gap: 8px; align-items: center;
      border-top: 1px solid rgba(99,102,241,0.08); flex-shrink: 0;
      background: rgba(248,250,252,0.8);
    }
    .dark #kbot-input-row { background: rgba(9,13,22,0.8); }
    #kbot-input {
      flex: 1; padding: 10px 14px; border-radius: 14px;
      border: 1.5px solid rgba(99,102,241,0.2);
      background: white; font-size: 12.5px; font-weight: 500;
      outline: none; color: #1e293b;
      transition: border-color 0.2s;
      font-family: inherit;
    }
    .dark #kbot-input { background: rgba(15,18,40,0.95); color: #e2e8f0; border-color: rgba(99,102,241,0.3); }
    #kbot-input:focus { border-color: #6366f1; }
    #kbot-input::placeholder { color: #94a3b8; }
    #kbot-send {
      width: 38px; height: 38px; border-radius: 12px; border: none; cursor: pointer;
      background: linear-gradient(135deg, #6366f1, #4f46e5);
      color: white; display: flex; align-items: center; justify-content: center;
      font-size: 14px; transition: opacity 0.2s, transform 0.15s;
      flex-shrink: 0;
    }
    #kbot-send:hover { opacity: 0.9; transform: scale(1.05); }
    #kbot-send:active { transform: scale(0.96); }

    .kbot-link-btn {
      display: inline-flex; align-items: center; gap: 5px;
      margin-top: 6px; padding: 5px 10px; border-radius: 8px;
      background: rgba(99,102,241,0.12); color: #6366f1;
      font-size: 11px; font-weight: 700; text-decoration: none;
      transition: background 0.2s;
    }
    .kbot-link-btn:hover { background: rgba(99,102,241,0.22); }
  `;

  const styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  // ── BUILD HTML ────────────────────────────────────────────────
  const html = `
    <!-- Floating Action Button -->
    <button id="kbot-fab" title="KhataBot - AI Assistant">
      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48
          10-10S17.52 2 12 2zm-1 15v-4H7l5-8v4h4l-5 8z"/>
      </svg>
      <span class="kbot-badge" id="kbot-notif">1</span>
    </button>

    <!-- Chat Window -->
    <div id="kbot-window">
      <!-- Header -->
      <div id="kbot-header">
        <div class="kbot-avatar">🤖</div>
        <div class="kbot-info">
          <h4>${BOT_NAME}</h4>
          <p>Smart Bookkeeping Assistant • Online</p>
        </div>
        <div class="kbot-status"></div>
        <button id="kbot-close">✕</button>
      </div>

      <!-- Quick Chips with Horizontal Scroll -->
      <div id="kbot-chips-wrapper">
        <button class="kbot-scroll-arrow left" id="kbot-arrow-left">&#8249;</button>
        <div id="kbot-quick-chips">
          <button class="kbot-chip" data-msg="Mera total balance kya hai?">💰 Balance</button>
          <button class="kbot-chip" data-msg="Kitne customers hain?">👥 Customers</button>
          <button class="kbot-chip" data-msg="Pending dues kya hain?">⚠️ Dues</button>
          <button class="kbot-chip" data-msg="Aaj ki transactions dikhao">📋 Today</button>
          <button class="kbot-chip" data-msg="Invoice kaise banate hain?">📄 Invoice</button>
          <button class="kbot-chip" data-msg="KhataPro ke features kya hain?">ℹ️ Help</button>
          <button class="kbot-chip" data-msg="Profit aur loss kya hai?">📈 Profit</button>
          <button class="kbot-chip" data-msg="WhatsApp reminder kaise bhejte hain?">📱 WhatsApp</button>
          <button class="kbot-chip" data-msg="Report download kaise kare?">📊 Report</button>
        </div>
        <button class="kbot-scroll-arrow right" id="kbot-arrow-right">&#8250;</button>
      </div>

      <!-- Messages -->
      <div id="kbot-messages"></div>

      <!-- Input Row -->
      <div id="kbot-input-row">
        <input id="kbot-input" type="text" placeholder="Kuch bhi poochho... (Hindi/English)" autocomplete="off">
        <button id="kbot-send">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="white">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        </button>
      </div>
    </div>
  `;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;
  document.body.appendChild(wrapper);

  // ── DOM REFS ──────────────────────────────────────────────────
  const fab      = document.getElementById('kbot-fab');
  const win      = document.getElementById('kbot-window');
  const closeBtn = document.getElementById('kbot-close');
  const msgBox   = document.getElementById('kbot-messages');
  const input    = document.getElementById('kbot-input');
  const sendBtn  = document.getElementById('kbot-send');
  const notif    = document.getElementById('kbot-notif');
  const chips    = document.querySelectorAll('.kbot-chip');

  let isOpen = false;

  // ── TOGGLE ────────────────────────────────────────────────────
  fab.addEventListener('click', () => {
    isOpen = !isOpen;
    if (isOpen) {
      win.classList.add('kbot-open');
      notif.style.display = 'none';
      if (msgBox.children.length === 0) greetUser();
      setTimeout(() => input.focus(), 200);
    } else {
      win.classList.remove('kbot-open');
    }
  });

  closeBtn.addEventListener('click', () => {
    isOpen = false;
    win.classList.remove('kbot-open');
  });

  // ── CHIPS HORIZONTAL SCROLL ──────────────────────────────────
  const chipsRow   = document.getElementById('kbot-quick-chips');
  const arrowLeft  = document.getElementById('kbot-arrow-left');
  const arrowRight = document.getElementById('kbot-arrow-right');

  function updateArrows() {
    const atStart = chipsRow.scrollLeft <= 4;
    const atEnd   = chipsRow.scrollLeft + chipsRow.clientWidth >= chipsRow.scrollWidth - 4;
    arrowLeft.classList.toggle('hidden', atStart);
    arrowRight.classList.toggle('hidden', atEnd);
  }

  arrowLeft.addEventListener('click',  () => { chipsRow.scrollBy({ left: -120, behavior: 'smooth' }); });
  arrowRight.addEventListener('click', () => { chipsRow.scrollBy({ left:  120, behavior: 'smooth' }); });
  chipsRow.addEventListener('scroll', updateArrows);
  // Init arrow state after render
  setTimeout(updateArrows, 100);

  // ── CHIPS CLICK ───────────────────────────────────────────────
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const msg = chip.getAttribute('data-msg');
      handleUserMessage(msg);
    });
  });

  // ── INPUT ─────────────────────────────────────────────────────
  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });

  function sendMessage() {
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    handleUserMessage(text);
  }

  // ── GREET ─────────────────────────────────────────────────────
  function greetUser() {
    const db = getDB();
    const name = db?.profile?.name || 'Dost';
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
    appendBot(
      `${greeting}! 👋 Main **${BOT_NAME}** hoon — aapka smart KhataPro assistant!\n\n` +
      `Aap mujhse apne **customers, transactions, dues, reports** ke baare mein pooch sakte hain.\n\n` +
      `💡 _Neeche quick buttons use karo ya seedha type karo — Hindi ya English mein!_`
    );
  }

  // ── MESSAGE HANDLER ───────────────────────────────────────────
  async function handleUserMessage(text) {
    appendUser(text);
    const typing = showTyping();

    // Small delay for UX
    await sleep(600);

    const reply = await generateReply(text);
    removeTyping(typing);
    appendBot(reply);
    scrollBottom();
  }

  // ── MAIN REPLY ENGINE ─────────────────────────────────────────
  async function generateReply(query) {
    const q = query.toLowerCase();

    // --- Data from localStorage ---
    const db = getDB();
    const customers    = db?.customers    || [];
    const transactions = db?.transactions || [];
    const cashbook     = db?.cashbook     || [];
    const profile      = db?.profile      || {};

    // ── BALANCE ──────────────────────────────────────────────────
    if (matchAny(q, ['balance', 'bakaya', 'total', 'kitna hai', 'net'])) {
      let receivable = 0, payable = 0;
      customers.forEach(c => {
        if ((c.balance || 0) > 0) receivable += c.balance;
        else payable += Math.abs(c.balance || 0);
      });
      const net = receivable - payable;
      return `💰 **Aapka Financial Summary:**\n\n` +
        `✅ Receivable (paana hai): **₹${fmt(receivable)}**\n` +
        `❌ Payable (dena hai):     **₹${fmt(payable)}**\n` +
        `📊 Net Balance:            **₹${fmt(net)}** ${net >= 0 ? '🟢' : '🔴'}\n\n` +
        `_Dashboard pe full details dekhne ke liye:_ <a href="dashboard.html" class="kbot-link-btn">📊 Dashboard</a>`;
    }

    // ── CUSTOMERS ────────────────────────────────────────────────
    if (matchAny(q, ['customer', 'client', 'kitne', 'how many', 'list', 'party'])) {
      if (customers.length === 0)
        return `👥 Abhi koi customer add nahi hua hai.\n\n<a href="customers.html?action=add" class="kbot-link-btn">➕ Customer Add Karo</a>`;
      const top = customers.slice(0, 5).map((c,i) =>
        `${i+1}. **${c.name}** — ₹${fmt(Math.abs(c.balance||0))} ${(c.balance||0)>=0?'🟢':'🔴'}`
      ).join('\n');
      return `👥 **Total Customers: ${customers.length}**\n\n${top}${customers.length>5?`\n_...aur ${customers.length-5} customers_`:''}\n\n<a href="customers.html" class="kbot-link-btn">👥 All Customers</a>`;
    }

    // ── DUES / PENDING ───────────────────────────────────────────
    if (matchAny(q, ['due', 'pending', 'udhaar', 'baki', 'overdue', 'collect'])) {
      const debtors = customers.filter(c => (c.balance||0) > 0).sort((a,b) => b.balance-a.balance);
      if (debtors.length === 0)
        return `🎉 Koi pending dues nahi hai! Sab clear hai.`;
      const top = debtors.slice(0,5).map((c,i) =>
        `${i+1}. **${c.name}** — ₹${fmt(c.balance)} paana hai`
      ).join('\n');
      const totalDue = debtors.reduce((s,c)=>s+c.balance,0);
      return `⚠️ **Pending Dues (${debtors.length} customers):**\n\n${top}\n\n💰 **Total Receivable: ₹${fmt(totalDue)}**\n\n<a href="reminders.html" class="kbot-link-btn">🔔 Reminders</a>`;
    }

    // ── TRANSACTIONS TODAY ────────────────────────────────────────
    if (matchAny(q, ['aaj', 'today', 'transaction', 'entry'])) {
      const today = new Date().toISOString().split('T')[0];
      const todayTx = transactions.filter(t => (t.date||'').startsWith(today));
      if (todayTx.length === 0)
        return `📋 Aaj koi transaction log nahi hua.\n\n<a href="transactions.html" class="kbot-link-btn">➕ Entry Add Karo</a>`;
      const list = todayTx.slice(0,5).map(t =>
        `• **${t.customerName||'Unknown'}** — ₹${fmt(t.amount||0)} (${t.type==='credit'?'💚 Credit':'❤️ Debit'})`
      ).join('\n');
      return `📋 **Aaj ki Transactions (${todayTx.length}):**\n\n${list}\n\n<a href="transactions.html" class="kbot-link-btn">📋 All Entries</a>`;
    }

    // ── INVOICE ──────────────────────────────────────────────────
    if (matchAny(q, ['invoice', 'bill', 'receipt'])) {
      return `📄 **Invoice kaise banate hain:**\n\n1. Invoice page pe jao\n2. Customer select karo\n3. Items add karo\n4. PDF download ya share karo\n\n<a href="invoice.html" class="kbot-link-btn">📄 Invoice Page</a>`;
    }

    // ── REPORTS ──────────────────────────────────────────────────
    if (matchAny(q, ['report', 'excel', 'download', 'pdf', 'export'])) {
      return `📊 **Reports Features:**\n\n• 📥 Excel/CSV export\n• 📄 PDF download\n• 📈 Monthly charts\n• 💰 Profit/Loss summary\n\n<a href="reports.html" class="kbot-link-btn">📊 Reports Page</a>`;
    }

    // ── FEATURES / HELP ──────────────────────────────────────────
    if (matchAny(q, ['feature', 'help', 'kya kar', 'kya hai', 'khata', 'app', 'info'])) {
      return `ℹ️ **KhataPro Features:**\n\n` +
        `📒 **Khata/Ledger** — Customer-wise udhaar hisab\n` +
        `💸 **Transactions** — Cash in/out entries\n` +
        `👥 **Customers** — Party management\n` +
        `🔔 **Reminders** — WhatsApp payment reminders\n` +
        `📄 **Invoices** — Professional bills\n` +
        `📊 **Reports** — Excel/PDF export\n` +
        `📱 **Mobile-friendly** — App jaisi UI\n\n` +
        `_Developed by Thakkar Darshan_ 🚀`;
    }

    // ── SHOP INFO ────────────────────────────────────────────────
    if (matchAny(q, ['shop', 'dukan', 'profile', 'name', 'mobile'])) {
      return `🏪 **Aapki Shop Details:**\n\n` +
        `🏷️ Name:   ${profile.shopName || profile.name || 'N/A'}\n` +
        `📞 Mobile: ${profile.mobile || 'N/A'}\n` +
        `📧 Email:  ${profile.email || 'N/A'}\n\n` +
        `<a href="profile.html" class="kbot-link-btn">👤 Profile Edit</a>`;
    }

    // ── ADD CUSTOMER ──────────────────────────────────────────────
    if (matchAny(q, ['add customer', 'naya customer', 'new customer', 'customer add'])) {
      return `✅ **Customer Add Karne Ka Tarika:**\n\n1. Customers page pe jao\n2. "+ Add Customer" button dabao\n3. Name, mobile, opening balance bharo\n4. Save karo\n\n<a href="customers.html?action=add" class="kbot-link-btn">➕ Add Customer Now</a>`;
    }

    // ── WHATSAPP REMINDER ──────────────────────────────────────────
    if (matchAny(q, ['whatsapp', 'reminder', 'message', 'sms', 'notify'])) {
      return `📱 **WhatsApp Reminder:**\n\nKisi bhi customer ke overdue amount pe reminder bhejne ke liye:\n\n1. Reminders page kholo\n2. Customer select karo\n3. WhatsApp button dabao — message auto-compose hoga!\n\n<a href="reminders.html" class="kbot-link-btn">🔔 Reminders Page</a>`;
    }

    // ── PROFIT ────────────────────────────────────────────────────
    if (matchAny(q, ['profit', 'loss', 'income', 'expense', 'kamai', 'fayda'])) {
      const totalIn  = cashbook.filter(e=>e.type==='in').reduce((s,e)=>s+(e.amount||0),0);
      const totalOut = cashbook.filter(e=>e.type==='out').reduce((s,e)=>s+(e.amount||0),0);
      const profit   = totalIn - totalOut;
      return `📈 **Cashbook Summary:**\n\n` +
        `💚 Total Income: ₹${fmt(totalIn)}\n` +
        `❤️ Total Expense: ₹${fmt(totalOut)}\n` +
        `📊 Net Profit: **₹${fmt(profit)}** ${profit>=0?'🟢 Profit':'🔴 Loss'}\n\n` +
        `<a href="reports.html" class="kbot-link-btn">📊 Full Report</a>`;
    }

    // ── SETTINGS / API KEY ────────────────────────────────────────
    if (matchAny(q, ['gemini', 'api', 'key', 'connect'])) {
      return `🔑 **Gemini AI Connect karo:**\n\nMujhe aur smart banane ke liye Gemini API key add karo:\n\n1. https://aistudio.google.com pe jao\n2. Free API key lo\n3. Settings mein paste karo\n\n<a href="settings.html" class="kbot-link-btn">⚙️ Settings</a>`;
    }

    // ── GREETING ──────────────────────────────────────────────────
    if (matchAny(q, ['hi', 'hello', 'hey', 'namaste', 'helo', 'kya haal', 'how are'])) {
      return `Namaste! 🙏 Main theek hoon, shukriya!\n\nAap kaise hain? Koi bhi bookkeeping sawaal poochho — main yahan hoon! 💪`;
    }

    // ── THANKS ────────────────────────────────────────────────────
    if (matchAny(q, ['thanks', 'thank you', 'shukriya', 'dhanyawad', 'bahut accha'])) {
      return `Bahut shukriya! 🙏 Koi bhi sawaal ho toh bejhijhak poochho. Main hamesha yahan hoon! 😊`;
    }

    // ── GEMINI API FALLBACK ───────────────────────────────────────
    if (GEMINI_KEY) {
      try {
        return await callGemini(query, db);
      } catch(e) {
        console.warn('KhataBot Gemini error:', e);
      }
    }

    // ── DEFAULT RESPONSE ──────────────────────────────────────────
    return `🤔 Samjha nahi... Thoda aur clear karo?\n\nAap pooch sakte hain:\n• **Balance / Dues**\n• **Customers list**\n• **Today's transactions**\n• **Invoice banana**\n• **Reports download**\n\nYa neeche chips use karo! 👆`;
  }

  // ── GEMINI API CALL ───────────────────────────────────────────
  async function callGemini(userMsg, db) {
    const customers = db?.customers || [];
    const totalRec = customers.filter(c=>(c.balance||0)>0).reduce((s,c)=>s+c.balance,0);
    const totalPay = customers.filter(c=>(c.balance||0)<0).reduce((s,c)=>s+Math.abs(c.balance),0);

    const systemCtx = `You are KhataBot, a helpful AI bookkeeping assistant embedded in KhataPro — a Hindi/English bookkeeping SaaS app for Indian small businesses.
App data: ${customers.length} customers, ₹${fmt(totalRec)} receivable, ₹${fmt(totalPay)} payable.
Shop: ${db?.profile?.shopName || db?.profile?.name || 'Unknown'}.
Reply in the same language the user writes in (Hindi/English/Hinglish). Keep replies concise and helpful. Use emojis. Max 80 words.`;

    const res = await fetch(`${GEMINI_URL}?key=${GEMINI_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: systemCtx + '\n\nUser: ' + userMsg }] }]
      })
    });
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Kuch error hua. Dobara try karo.';
  }

  // ── UI HELPERS ────────────────────────────────────────────────
  function appendUser(text) {
    const el = document.createElement('div');
    el.className = 'kbot-msg user';
    el.innerHTML = `
      <div>
        <div class="kbot-bubble">${escHtml(text)}</div>
        <div class="kbot-time">${timeNow()}</div>
      </div>`;
    msgBox.appendChild(el);
    scrollBottom();
  }

  function appendBot(text) {
    const el = document.createElement('div');
    el.className = 'kbot-msg bot';
    el.innerHTML = `
      <div class="kbot-msg-avatar">🤖</div>
      <div>
        <div class="kbot-bubble">${mdToHtml(text)}</div>
        <div class="kbot-time">${timeNow()}</div>
      </div>`;
    msgBox.appendChild(el);
    scrollBottom();
  }

  function showTyping() {
    const el = document.createElement('div');
    el.className = 'kbot-msg bot';
    el.id = 'kbot-typing-indicator';
    el.innerHTML = `
      <div class="kbot-msg-avatar">🤖</div>
      <div class="kbot-typing">
        <span></span><span></span><span></span>
      </div>`;
    msgBox.appendChild(el);
    scrollBottom();
    return el;
  }

  function removeTyping(el) {
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function scrollBottom() {
    // Use requestAnimationFrame to ensure DOM has updated before scrolling
    requestAnimationFrame(() => {
      msgBox.scrollTop = msgBox.scrollHeight;
    });
  }

  // ── UTILITY ───────────────────────────────────────────────────
  function getDB() {
    try { return JSON.parse(localStorage.getItem('khata_pro_db') || 'null'); } catch { return null; }
  }

  function matchAny(query, keywords) {
    return keywords.some(kw => query.includes(kw));
  }

  function fmt(n) {
    return (n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function timeNow() {
    return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  function escHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function mdToHtml(text) {
    return text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/_(.+?)_/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  }

})();
