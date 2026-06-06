// Chart.js Configuration and Render Engine for KhataPro

(function() {
  let charts = {};

  // Utility to determine dark mode status
  function isDarkTheme() {
    return document.documentElement.classList.contains('dark');
  }

  // Get theme-specific chart options
  function getChartColors() {
    const isDark = isDarkTheme();
    return {
      textColor: isDark ? '#94a3b8' : '#475569',
      gridColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
      tooltipBg: isDark ? '#1e293b' : '#ffffff',
      tooltipBorder: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
      tooltipColor: isDark ? '#f8fafc' : '#0f172a'
    };
  }

  // 1. Initialize Dashboard Charts
  function initDashboardCharts(data) {
    const colors = getChartColors();

    // Chart A: Income vs Expense (Cash In vs Cash Out)
    const ctxCashflow = document.getElementById('chart-income-expense');
    if (ctxCashflow) {
      if (charts.cashflow) charts.cashflow.destroy();

      // Aggregate last 5 transactions for visual display
      const labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'];
      const gaveData = [3500, 1500, 6000, 4000, 1200];
      const gotData = [1200, 4200, 3000, 1500, 5000];

      charts.cashflow = new Chart(ctxCashflow, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'You Gave (Lent)',
              data: gaveData,
              backgroundColor: '#ef4444',
              borderRadius: 6,
              barThickness: 12
            },
            {
              label: 'You Got (Received)',
              data: gotData,
              backgroundColor: '#10b981',
              borderRadius: 6,
              barThickness: 12
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: { color: colors.textColor, font: { family: 'Plus Jakarta Sans', size: 10, weight: 600 } }
            },
            tooltip: {
              backgroundColor: colors.tooltipBg,
              titleColor: colors.textColor,
              bodyColor: colors.tooltipColor,
              borderColor: colors.tooltipBorder,
              borderWidth: 1
            }
          },
          scales: {
            x: { grid: { color: 'transparent' }, ticks: { color: colors.textColor, font: { family: 'Plus Jakarta Sans', size: 9 } } },
            y: { grid: { color: colors.gridColor }, ticks: { color: colors.textColor, font: { family: 'Plus Jakarta Sans', size: 9 } } }
          }
        }
      });
    }

    // Chart B: Monthly collections line trend
    const ctxMonthly = document.getElementById('chart-monthly-collections');
    if (ctxMonthly) {
      if (charts.collections) charts.collections.destroy();

      charts.collections = new Chart(ctxMonthly, {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          datasets: [{
            label: 'Dues Collected',
            data: [5000, 12000, 8500, 15000, 9000, 18500],
            borderColor: '#6366f1',
            backgroundColor: 'rgba(99, 102, 241, 0.1)',
            fill: true,
            tension: 0.4,
            borderWidth: 3,
            pointRadius: 4,
            pointBackgroundColor: '#6366f1'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: colors.tooltipBg,
              titleColor: colors.textColor,
              bodyColor: colors.tooltipColor,
              borderColor: colors.tooltipBorder,
              borderWidth: 1
            }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: colors.textColor, font: { family: 'Plus Jakarta Sans', size: 9 } } },
            y: { grid: { color: colors.gridColor }, ticks: { color: colors.textColor, font: { family: 'Plus Jakarta Sans', size: 9 } } }
          }
        }
      });
    }

    // Chart C: Top customer balance share
    const ctxBalances = document.getElementById('chart-customer-balances');
    if (ctxBalances) {
      if (charts.balances) charts.balances.destroy();

      // Get top 4 customers with collectible balances
      const collectCusts = data.customers
        .filter(c => c.balance > 0)
        .sort((a,b) => b.balance - a.balance)
        .slice(0, 4);

      const labels = collectCusts.map(c => c.name);
      const balances = collectCusts.map(c => c.balance);
      
      // Add 'Others' category if necessary
      if (data.customers.length > 4) {
        const othersSum = data.customers
          .filter(c => c.balance > 0)
          .sort((a,b) => b.balance - a.balance)
          .slice(4)
          .reduce((sum, c) => sum + c.balance, 0);
        if (othersSum > 0) {
          labels.push("Others");
          balances.push(othersSum);
        }
      }

      charts.balances = new Chart(ctxBalances, {
        type: 'doughnut',
        data: {
          labels: labels.length > 0 ? labels : ['No Dues'],
          datasets: [{
            data: balances.length > 0 ? balances : [1],
            backgroundColor: ['#6366f1', '#a855f7', '#f59e0b', '#3b82f6', '#94a3b8'],
            borderWidth: isDarkTheme() ? 2 : 1,
            borderColor: isDarkTheme() ? '#0f172a' : '#ffffff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: { color: colors.textColor, font: { family: 'Plus Jakarta Sans', size: 9, weight: 600 } }
            },
            tooltip: {
              backgroundColor: colors.tooltipBg,
              bodyColor: colors.tooltipColor,
              borderColor: colors.tooltipBorder,
              borderWidth: 1
            }
          },
          cutout: '65%'
        }
      });
    }
  }

  // 2. Initialize Reports Page Charts
  function initReportsCharts(data) {
    const colors = getChartColors();

    // Chart A: Detailed balances timeline
    const ctxLine = document.getElementById('rep-chart-line');
    if (ctxLine) {
      if (charts.repLine) charts.repLine.destroy();

      charts.repLine = new Chart(ctxLine, {
        type: 'line',
        data: {
          labels: ['May 25', 'May 27', 'May 29', 'Jun 01', 'Jun 03', 'Jun 05', 'Jun 06'],
          datasets: [
            {
              label: 'Total Receivables (Dues)',
              data: [18000, 22000, 20500, 24800, 23000, 25800, 25800],
              borderColor: '#6366f1',
              backgroundColor: 'transparent',
              tension: 0.35,
              borderWidth: 3,
              pointRadius: 4,
            },
            {
              label: 'Total Payables',
              data: [5000, 3200, 3200, 4000, 2800, 4700, 4700],
              borderColor: '#ef4444',
              backgroundColor: 'transparent',
              tension: 0.35,
              borderWidth: 3,
              pointRadius: 4,
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: { color: colors.textColor, font: { family: 'Plus Jakarta Sans', size: 10, weight: 600 } }
            },
            tooltip: {
              backgroundColor: colors.tooltipBg,
              titleColor: colors.textColor,
              bodyColor: colors.tooltipColor,
              borderColor: colors.tooltipBorder,
              borderWidth: 1
            }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: colors.textColor, font: { family: 'Plus Jakarta Sans', size: 9 } } },
            y: { grid: { color: colors.gridColor }, ticks: { color: colors.textColor, font: { family: 'Plus Jakarta Sans', size: 9 } } }
          }
        }
      });
    }

    // Chart B: Category Spendings Doughnut
    const ctxPie = document.getElementById('rep-chart-pie');
    if (ctxPie) {
      if (charts.repPie) charts.repPie.destroy();

      charts.repPie = new Chart(ctxPie, {
        type: 'doughnut',
        data: {
          labels: ['Goods wholesale', 'Shop Rent', 'Gpay receipts', 'Cash register', 'Salaries'],
          datasets: [{
            data: [45000, 12000, 25000, 15000, 8000],
            backgroundColor: ['#6366f1', '#f59e0b', '#10b981', '#3b82f6', '#ef4444'],
            borderWidth: isDarkTheme() ? 2 : 1,
            borderColor: isDarkTheme() ? '#0f172a' : '#ffffff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: colors.textColor, font: { family: 'Plus Jakarta Sans', size: 10, weight: 600 } }
            },
            tooltip: {
              backgroundColor: colors.tooltipBg,
              bodyColor: colors.tooltipColor,
              borderColor: colors.tooltipBorder,
              borderWidth: 1
            }
          },
          cutout: '55%'
        }
      });
    }
  }

  // 3. Render Coordinator
  function renderAllCharts() {
    if (!window.KhataDB) return;
    const data = window.KhataDB.load();
    
    initDashboardCharts(data);
    initReportsCharts(data);
  }

  // Trigger charts rendering on load
  window.addEventListener('load', renderAllCharts);
  
  // Rerender when theme swaps
  window.addEventListener('themechanged', renderAllCharts);
  
  // Expose reload method globally
  window.reloadCharts = renderAllCharts;
})();
