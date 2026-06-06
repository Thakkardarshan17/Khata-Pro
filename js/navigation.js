// Global Navigation, Theme, and Authentication Manager for KhataPro

(function() {
  // 1. Toast Notifications Utility
  function showToast(message, type = 'success') {
    // Remove existing toasts if any
    const existingContainer = document.getElementById('toast-container');
    let container = existingContainer;
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none max-w-sm w-full px-4 md:px-0';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `animate-toast pointer-events-auto flex items-center gap-3 p-4 rounded-xl glass-panel shadow-lg border border-white/10 ${
      type === 'success' ? 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30' :
      type === 'error' ? 'bg-rose-500/20 text-rose-500 border-rose-500/30' :
      type === 'warning' ? 'bg-amber-500/20 text-amber-500 border-amber-500/30' :
      'bg-indigo-500/20 text-indigo-500 border-indigo-500/30'
    }`;
    
    let icon = '<i class="fa-solid fa-circle-info"></i>';
    if (type === 'success') icon = '<i class="fa-solid fa-circle-check"></i>';
    if (type === 'error') icon = '<i class="fa-solid fa-circle-exclamation"></i>';
    if (type === 'warning') icon = '<i class="fa-solid fa-triangle-exclamation"></i>';

    toast.innerHTML = `
      <div class="text-lg flex-shrink-0">${icon}</div>
      <div class="flex-grow text-sm font-semibold">${message}</div>
      <button class="text-current opacity-70 hover:opacity-100 transition-opacity" onclick="this.parentElement.remove()">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;

    container.appendChild(toast);

    // Auto remove after 3 seconds
    setTimeout(() => {
      toast.classList.add('opacity-0', 'scale-90');
      toast.style.transition = 'all 0.3s ease-out';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // Export showToast globally
  window.showToast = showToast;

  // 1b. System Log Diagnostics
  function logSystemAction(message) {
    const dataStr = localStorage.getItem("khata_pro_db");
    if (!dataStr) return;
    try {
      const db = JSON.parse(dataStr);
      if (!db.logs) db.logs = [];
      db.logs.push({
        timestamp: new Date().toISOString(),
        message: message
      });
      if (db.logs.length > 50) db.logs.shift();
      localStorage.setItem("khata_pro_db", JSON.stringify(db));
      // Dispatch event to refresh admin panel logs instantly
      window.dispatchEvent(new Event("systemlogadded"));
    } catch (e) {
      console.error(e);
    }
  }
  window.logSystemAction = logSystemAction;

  // 2. Authentication Checks
  const publicPages = ['index.html', 'login.html', ''];
  const currentPage = window.location.pathname.split('/').pop();
  const isLoggedIn = localStorage.getItem("khata_pro_logged_in") === "true";

  if (!isLoggedIn && !publicPages.includes(currentPage)) {
    // Redirect unauthenticated traffic to login portal
    window.location.href = 'login.html';
    return;
  }

  // 3. Theme Initializer
  function initTheme() {
    const db = window.KhataDB ? window.KhataDB.load() : null;
    const storedTheme = db ? db.settings.theme : localStorage.getItem("khata_pro_theme") || "light";
    
    if (storedTheme === 'dark' || (storedTheme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  // Run on load
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    setupGlobalUI();
  });

  // 4. Global UI Setup (Sidebars, Headers, etc.)
  function setupGlobalUI() {
    const db = window.KhataDB ? window.KhataDB.load() : null;
    if (!db) return;

    // Apply Shop Name to layout elements
    const shopNameElems = document.querySelectorAll('.dynamic-shop-name');
    shopNameElems.forEach(el => {
      el.textContent = db.settings.shopName || "KhataPro Shop";
    });

    const shopMobileElems = document.querySelectorAll('.dynamic-shop-mobile');
    shopMobileElems.forEach(el => {
      el.textContent = db.settings.mobile || "+91 98765 43210";
    });

    const userAvatarElems = document.querySelectorAll('.dynamic-user-avatar');
    userAvatarElems.forEach(el => {
      if (db.profile.avatar) {
        if (el.tagName === 'IMG') el.src = db.profile.avatar;
        else el.style.backgroundImage = `url('${db.profile.avatar}')`;
      }
    });

    // Update sidebar footer merchant name and subscription tier dynamically
    const sidebarAvatar = document.querySelector('aside .dynamic-user-avatar');
    if (sidebarAvatar) {
      const infoDiv = sidebarAvatar.nextElementSibling;
      if (infoDiv) {
        const nameEl = infoDiv.querySelector('h4');
        const tierEl = infoDiv.querySelector('span');
        if (nameEl && db.profile.name) nameEl.textContent = db.profile.name;
        if (tierEl && db.profile.subscription) tierEl.textContent = db.profile.subscription;
      }
    }

    // Dark Mode Toggle buttons
    const themeToggles = document.querySelectorAll('.theme-toggle-btn');
    themeToggles.forEach(btn => {
      btn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.contains('dark');
        if (isDark) {
          document.documentElement.classList.remove('dark');
          localStorage.setItem("khata_pro_theme", "light");
          if (db) {
            db.settings.theme = "light";
            window.KhataDB.save(db);
          }
          logSystemAction("Switched application theme to Light Mode");
          showToast("Switched to Light Mode", "info");
        } else {
          document.documentElement.classList.add('dark');
          localStorage.setItem("khata_pro_theme", "dark");
          if (db) {
            db.settings.theme = "dark";
            window.KhataDB.save(db);
          }
          logSystemAction("Switched application theme to Dark Mode");
          showToast("Switched to Dark Mode", "info");
        }
        // Dispatch theme-changed event for charts reload
        window.dispatchEvent(new Event("themechanged"));
      });
    });

    // Collapsible Sidebar handler (Desktop)
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('app-sidebar');
    if (sidebarToggle && sidebar) {
      sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        sidebar.classList.toggle('w-64');
        sidebar.classList.toggle('w-20');
        const isCollapsed = sidebar.classList.contains('collapsed');
        localStorage.setItem("khata_sidebar_collapsed", isCollapsed ? "true" : "false");
      });
      // Restore sidebar state
      if (localStorage.getItem("khata_sidebar_collapsed") === "true") {
        sidebar.classList.add('collapsed');
        sidebar.classList.remove('w-64');
        sidebar.classList.add('w-20');
      }
    }

    // Collapsible Mobile Drawer Handler
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const closeMobileDrawer = document.getElementById('close-mobile-drawer');
    if (mobileMenuBtn && mobileDrawer) {
      mobileMenuBtn.addEventListener('click', () => {
        mobileDrawer.classList.remove('hidden');
        const overlay = mobileDrawer.querySelector('.drawer-overlay');
        if (overlay) {
          overlay.classList.remove('opacity-0');
          overlay.classList.add('opacity-100');
        }
        setTimeout(() => mobileDrawer.querySelector('.drawer-content').style.transform = 'translateX(0)', 10);
      });
    }
    if (closeMobileDrawer && mobileDrawer) {
      closeMobileDrawer.addEventListener('click', () => {
        mobileDrawer.querySelector('.drawer-content').style.transform = 'translateX(-100%)';
        const overlay = mobileDrawer.querySelector('.drawer-overlay');
        if (overlay) {
          overlay.classList.remove('opacity-100');
          overlay.classList.add('opacity-0');
        }
        setTimeout(() => mobileDrawer.classList.add('hidden'), 300);
      });
    }

    // Quick Logout Actions
    const logoutBtns = document.querySelectorAll('.logout-trigger');
    logoutBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        logSystemAction("Merchant signed out of application session");
        localStorage.setItem("khata_pro_logged_in", "false");
        showToast("Logged out successfully", "info");
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 500);
      });
    });

    // Initialize Notification Center dynamically
    initNotificationCenter();
  }

  // Helper function: timeAgo formatting
  function timeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return "Yesterday";
    return `${days}d ago`;
  }

  // Helper function: escape HTML content to prevent XSS
  function escapeHtml(text) {
    if (!text) return "";
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // Dynamic Notification Center Popover
  function initNotificationCenter() {
    const headerRight = document.querySelector('header .flex.items-center.gap-3');
    if (!headerRight) return;

    let notifications = [];
    try {
      const stored = localStorage.getItem("khata_notifications");
      if (stored) {
        notifications = JSON.parse(stored);
      } else {
        notifications = [
          {
            id: "notif-1",
            title: "Overdue Balance Alert",
            message: "Aarav Mehta has an outstanding balance of ₹4,500 that is overdue by 5 days.",
            type: "warning",
            timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
            read: false
          },
          {
            id: "notif-2",
            title: "Invoice Unpaid",
            message: "Invoice #inv-1003 for Amit Verma is pending payment status.",
            type: "info",
            timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
            read: false
          },
          {
            id: "notif-3",
            title: "Automatic Backup Complete",
            message: "Daily data backups successfully synced to secure local sandbox storage.",
            type: "success",
            timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
            read: true
          },
          {
            id: "notif-4",
            title: "Welcome to KhataPro",
            message: "Explore your digital ledger. Add your first customer transaction to start tracking credit.",
            type: "info",
            timestamp: new Date(Date.now() - 3600000 * 48).toISOString(),
            read: true
          }
        ];
        localStorage.setItem("khata_notifications", JSON.stringify(notifications));
      }
    } catch (e) {
      console.error("Failed to load notifications:", e);
    }

    // Dynamic Bell Button inject/selection
    let bellBtn = headerRight.querySelector('.fa-bell')?.closest('button');
    if (!bellBtn) {
      bellBtn = document.createElement('button');
      bellBtn.className = 'h-10 w-10 rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors relative flex items-center justify-center';
      bellBtn.innerHTML = `
        <i class="fa-solid fa-bell text-xs"></i>
        <span class="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-brand-500 hidden" id="global-unread-dot"></span>
      `;
      const avatarLink = headerRight.querySelector('.dynamic-user-avatar');
      if (avatarLink) {
        headerRight.insertBefore(bellBtn, avatarLink);
      } else {
        headerRight.appendChild(bellBtn);
      }
    } else {
      bellBtn.removeAttribute('onclick');
      let dot = bellBtn.querySelector('.bg-brand-500');
      if (dot) {
        dot.id = 'global-unread-dot';
      } else {
        const spanDot = document.createElement('span');
        spanDot.className = 'absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-brand-500 hidden';
        spanDot.id = 'global-unread-dot';
        bellBtn.appendChild(spanDot);
      }
    }
    bellBtn.id = 'global-notification-bell';

    // Append Dropdown Box
    let dropdown = document.getElementById('notification-center-dropdown');
    if (!dropdown) {
      dropdown = document.createElement('div');
      dropdown.id = 'notification-center-dropdown';
      dropdown.className = 'hidden fixed w-85 sm:w-96 glass-panel bg-white/95 dark:bg-slate-900/95 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl shadow-xl z-[100] flex flex-col overflow-hidden max-h-[420px] transition-all duration-200 origin-top-right';
      dropdown.innerHTML = `
        <!-- Header -->
        <div class="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-950/20">
          <div class="flex items-center gap-2">
            <h3 class="text-xs font-bold text-slate-800 dark:text-slate-200">Notifications</h3>
            <span id="notification-unread-count" class="px-2 py-0.5 text-[9px] font-extrabold bg-brand-500/10 text-brand-500 rounded-full">0 New</span>
          </div>
          <button id="notification-mark-read-btn" class="text-[9px] text-brand-500 hover:text-brand-600 font-bold transition-colors">Mark all as read</button>
        </div>
        
        <!-- Content -->
        <div id="notification-list" class="flex-grow overflow-y-auto p-2 flex flex-col gap-1.5 min-h-[150px] max-h-[300px]">
          <!-- Items list will go here -->
        </div>
        
        <!-- Footer -->
        <div class="p-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[9px] font-bold text-slate-400 bg-slate-50/50 dark:bg-slate-950/20">
          <span>System Status: Online</span>
          <button id="notification-clear-all-btn" class="text-rose-500 hover:text-rose-600 transition-colors">Clear all</button>
        </div>
      `;
      document.body.appendChild(dropdown);
    }

    // Toggle Dropdown on bell button click
    bellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = dropdown.classList.contains('hidden');
      if (isHidden) {
        const rect = bellBtn.getBoundingClientRect();
        dropdown.style.top = `${rect.bottom + window.scrollY + 8}px`;
        const rightOffset = window.innerWidth - rect.right;
        dropdown.style.right = `${rightOffset}px`;
        dropdown.classList.remove('hidden');
        renderNotifications();
      } else {
        dropdown.classList.add('hidden');
      }
    });

    // Close on outer clicks
    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target) && e.target !== bellBtn && !bellBtn.contains(e.target)) {
        dropdown.classList.add('hidden');
      }
    });

    function renderNotifications() {
      const listEl = document.getElementById('notification-list');
      const unreadBadge = document.getElementById('notification-unread-count');
      const globalDot = document.getElementById('global-unread-dot');
      
      if (!listEl) return;
      
      try {
        const stored = localStorage.getItem("khata_notifications");
        if (stored) notifications = JSON.parse(stored);
      } catch (e) {}

      listEl.innerHTML = "";
      
      const unreadCount = notifications.filter(n => !n.read).length;
      unreadBadge.textContent = `${unreadCount} New`;
      if (unreadCount > 0) {
        unreadBadge.classList.remove('hidden');
        if (globalDot) globalDot.classList.remove('hidden');
      } else {
        unreadBadge.classList.add('hidden');
        if (globalDot) globalDot.classList.add('hidden');
      }

      if (notifications.length === 0) {
        listEl.innerHTML = `
          <div class="flex flex-col items-center justify-center py-8 text-center text-slate-400 dark:text-slate-500">
            <span class="text-3xl mb-2"><i class="fa-solid fa-bell-slash"></i></span>
            <p class="text-[10px] font-bold">No notifications yet</p>
            <p class="text-[9px] mt-0.5">We'll alert you when there are new updates.</p>
          </div>
        `;
        return;
      }

      notifications.forEach(notif => {
        const item = document.createElement('div');
        item.className = `p-3 rounded-xl flex gap-3 transition-colors cursor-pointer border ${
          notif.read 
            ? 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/40 opacity-70' 
            : 'bg-indigo-50/20 dark:bg-indigo-950/10 border-slate-100 dark:border-slate-800/40 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20'
        }`;
        
        let typeIcon = '<i class="fa-solid fa-circle-info"></i>';
        let typeClass = 'bg-indigo-500/10 text-indigo-500';
        
        if (notif.type === 'success') {
          typeIcon = '<i class="fa-solid fa-circle-check"></i>';
          typeClass = 'bg-emerald-500/10 text-emerald-500';
        } else if (notif.type === 'warning') {
          typeIcon = '<i class="fa-solid fa-triangle-exclamation"></i>';
          typeClass = 'bg-amber-500/10 text-amber-500';
        }

        item.innerHTML = `
          <span class="h-8 w-8 rounded-full ${typeClass} flex items-center justify-center text-xs shrink-0 mt-0.5">${typeIcon}</span>
          <div class="flex-grow flex flex-col overflow-hidden">
            <div class="flex justify-between items-start gap-1">
              <span class="text-[10px] font-bold text-slate-800 dark:text-slate-200 truncate">${escapeHtml(notif.title)}</span>
              <span class="text-[8px] text-slate-400 shrink-0 mt-0.5">${timeAgo(notif.timestamp)}</span>
            </div>
            <p class="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5 leading-normal">${escapeHtml(notif.message)}</p>
          </div>
        `;

        item.addEventListener('click', (e) => {
          e.stopPropagation();
          notif.read = true;
          saveNotifications();
          renderNotifications();
        });

        listEl.appendChild(item);
      });
    }

    function saveNotifications() {
      localStorage.setItem("khata_notifications", JSON.stringify(notifications));
      updateUnreadDot();
    }

    function updateUnreadDot() {
      const globalDot = document.getElementById('global-unread-dot');
      if (globalDot) {
        const unreadCount = notifications.filter(n => !n.read).length;
        if (unreadCount > 0) {
          globalDot.classList.remove('hidden');
        } else {
          globalDot.classList.add('hidden');
        }
      }
    }

    // Mark read actions
    const markReadBtn = document.getElementById('notification-mark-read-btn');
    if (markReadBtn) {
      markReadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifications.forEach(n => n.read = true);
        saveNotifications();
        renderNotifications();
        showToast("All notifications marked as read", "info");
      });
    }

    // Clear actions
    const clearAllBtn = document.getElementById('notification-clear-all-btn');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifications = [];
        saveNotifications();
        renderNotifications();
        showToast("Notification inbox cleared", "info");
      });
    }

    updateUnreadDot();
  }
})();
