// Cash-Flow Central Engine (Vanilla JS Dashboard Controller)

// Global State
let state = {
  salary: 0,
  expenses: [], // Array of { id: string, name: string, amount: number, date: string }
  currency: 'USD'
};

// Active Chart.js Instance reference
let chartInstance = null;

// Currency symbols map
const currencySymbols = {
  USD: '$',
  INR: '₹',
  EUR: '€',
  GBP: '£',
  CAD: 'CA$'
};

// 1. Storage Operations
function loadState() {
  const saved = localStorage.getItem('cash_flow_state');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed) {
        state.salary = typeof parsed.salary === 'number' ? parsed.salary : 0;
        state.expenses = Array.isArray(parsed.expenses) ? parsed.expenses : [];
        state.currency = parsed.currency || 'USD';
      }
    } catch (e) {
      console.error('Failed to parse localStorage state:', e);
    }
  }
}

function saveState() {
  localStorage.setItem('cash_flow_state', JSON.stringify(state));
}

// 2. Formatting Helpers
function getCurrencySymbol() {
  return currencySymbols[state.currency] || '$';
}

function formatMoney(amount) {
  const localeMap = {
    USD: 'en-US',
    INR: 'en-IN',
    EUR: 'de-DE',
    GBP: 'en-GB',
    CAD: 'en-CA'
  };
  const locale = localeMap[state.currency] || 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: state.currency
  }).format(amount);
}

// 3. Calculation Metrics
function getMetrics() {
  const totalExpenses = state.expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const remainingBalance = state.salary - totalExpenses;
  
  // Threshold alert is active if Remaining Balance is less than 10% of Total Salary
  // If salary is 0, we don't show the warning.
  const lowThreshold = state.salary * 0.10;
  const isBelowThreshold = state.salary > 0 && remainingBalance < lowThreshold;
  
  return {
    totalExpenses,
    remainingBalance,
    isBelowThreshold
  };
}

// 4. Notification Alerts
let alertTimeout = null;
function showAlert(message, type = 'error') {
  const alertContainer = document.getElementById('alert-container');
  if (!alertContainer) return;

  if (alertTimeout) {
    clearTimeout(alertTimeout);
  }

  // Clear existing styling
  alertContainer.innerHTML = '';
  alertContainer.className = 'flex items-start gap-3 p-4 rounded-xl border shadow-xs transform transition-all duration-300 animate-fade-in';

  if (type === 'error') {
    alertContainer.classList.add('bg-rose-50', 'border-rose-200', 'text-rose-800');
    alertContainer.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-rose-500 shrink-0 mt-0.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
      <div>
        <h4 class="font-bold text-sm">Action Rejected</h4>
        <p class="text-xs text-rose-700 font-medium mt-0.5">${message}</p>
      </div>
    `;
  } else if (type === 'success') {
    alertContainer.classList.add('bg-emerald-50', 'border-emerald-200', 'text-emerald-800');
    alertContainer.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-emerald-500 shrink-0 mt-0.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
      <div>
        <h4 class="font-bold text-sm">Success</h4>
        <p class="text-xs text-emerald-700 font-medium mt-0.5">${message}</p>
      </div>
    `;
  } else {
    alertContainer.classList.add('bg-indigo-50', 'border-indigo-200', 'text-indigo-800');
    alertContainer.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-indigo-500 shrink-0 mt-0.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
      <div>
        <h4 class="font-bold text-sm">Information</h4>
        <p class="text-xs text-indigo-700 font-medium mt-0.5">${message}</p>
      </div>
    `;
  }

  alertContainer.classList.remove('hidden');

  // Smooth scroll to view the feedback
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Hide after 6 seconds
  alertTimeout = setTimeout(() => {
    alertContainer.classList.add('hidden');
  }, 6000);
}

// 5. Render Core Components

// Dynamic Pie Chart Setup
function updateChart() {
  const canvas = document.getElementById('expense-chart');
  const placeholder = document.getElementById('chart-placeholder');
  if (!canvas || !placeholder) return;

  const { totalExpenses, remainingBalance } = getMetrics();

  // If there is no financial context, hide the canvas and show visual placeholder
  if (state.salary === 0 && state.expenses.length === 0) {
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }
    placeholder.classList.remove('hidden');
    canvas.classList.add('hidden');
    return;
  }

  placeholder.classList.add('hidden');
  canvas.classList.remove('hidden');

  // Chart values (remaining balance clamped to 0 for chart display if negative)
  const chartBalance = Math.max(0, remainingBalance);

  const ctx = canvas.getContext('2d');
  
  if (chartInstance) {
    // Dynamically update data
    chartInstance.data.datasets[0].data = [chartBalance, totalExpenses];
    chartInstance.data.labels = [
      `Remaining Balance (${formatMoney(remainingBalance)})`,
      `Total Expenses (${formatMoney(totalExpenses)})`
    ];
    chartInstance.update();
  } else {
    // Initialize new Chart instance
    chartInstance = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: [
          `Remaining Balance (${formatMoney(remainingBalance)})`,
          `Total Expenses (${formatMoney(totalExpenses)})`
        ],
        datasets: [{
          data: [chartBalance, totalExpenses],
          backgroundColor: [
            'rgba(16, 185, 129, 0.85)', // Emerald-500
            'rgba(244, 63, 94, 0.85)'   // Rose-500
          ],
          borderColor: [
            'rgb(16, 185, 129)',
            'rgb(244, 63, 94)'
          ],
          borderWidth: 1.5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              padding: 15,
              font: {
                family: 'Plus Jakarta Sans',
                weight: '600',
                size: 11
              },
              color: '#475569'
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const val = context.raw;
                return ` ${context.label.split(' (')[0]}: ${formatMoney(val)}`;
              }
            }
          }
        }
      }
    });
  }
}

// Render dynamic transaction list
function renderExpenseList() {
  const listContainer = document.getElementById('expense-list');
  const emptyState = document.getElementById('expense-empty-state');
  const countBadge = document.getElementById('expense-count-badge');
  if (!listContainer || !emptyState || !countBadge) return;

  listContainer.innerHTML = '';
  countBadge.textContent = `${state.expenses.length} Expense${state.expenses.length !== 1 ? 's' : ''}`;

  if (state.expenses.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  // Display newest transaction entries first
  const sortedExpenses = [...state.expenses].reverse();

  sortedExpenses.forEach(exp => {
    const item = document.createElement('div');
    item.className = 'expense-item flex items-center justify-between p-4 rounded-xl bg-slate-50/70 border border-transparent hover:border-slate-200 hover:bg-white transition-all duration-200 group shadow-[0_2px_4px_rgba(0,0,0,0.01)]';

    // Left info: Name & Timestamp
    const info = document.createElement('div');
    info.className = 'flex flex-col gap-0.5';

    const name = document.createElement('span');
    name.className = 'font-bold text-slate-800 text-sm tracking-tight';
    name.textContent = exp.name;

    const meta = document.createElement('span');
    meta.className = 'text-[10px] text-slate-400 font-bold font-mono tracking-wide';
    meta.textContent = exp.date || 'No Timestamp';

    info.appendChild(name);
    info.appendChild(meta);

    // Right: Amount and Delete Trigger
    const rightSide = document.createElement('div');
    rightSide.className = 'flex items-center gap-4';

    const amount = document.createElement('span');
    amount.className = 'font-bold text-slate-800 font-mono text-sm';
    amount.textContent = `-${formatMoney(exp.amount)}`;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn text-rose-500 bg-rose-50 hover:bg-rose-100 hover:text-rose-600 border-none w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 cursor-pointer text-sm font-bold select-none';
    deleteBtn.title = 'Delete transaction';
    deleteBtn.innerHTML = '&times;';

    deleteBtn.addEventListener('click', () => {
      deleteExpense(exp.id);
    });

    rightSide.appendChild(amount);
    rightSide.appendChild(deleteBtn);

    item.appendChild(info);
    item.appendChild(rightSide);

    listContainer.appendChild(item);
  });
}

// Global UI Redraw Controller
function updateUI() {
  // Update currency label symbols in all inputs
  document.querySelectorAll('.currency-symbol').forEach(el => {
    el.textContent = getCurrencySymbol();
  });

  const { totalExpenses, remainingBalance, isBelowThreshold } = getMetrics();

  // Top Metrics updates
  const displaySalary = document.getElementById('display-salary');
  const displayExpenses = document.getElementById('display-expenses');
  const displayBalance = document.getElementById('display-balance');
  
  if (displaySalary) displaySalary.textContent = formatMoney(state.salary);
  if (displayExpenses) displayExpenses.textContent = formatMoney(totalExpenses);
  if (displayBalance) displayBalance.textContent = formatMoney(remainingBalance);

  // Warning Banner and Remaining Balance Card color changes
  const balanceCard = document.getElementById('balance-card');
  const balanceIconContainer = document.getElementById('balance-icon-container');
  const warningContainer = document.getElementById('threshold-warning-container');
  const warningText = document.getElementById('threshold-warning-text');

  if (isBelowThreshold) {
    if (displayBalance) {
      displayBalance.className = 'font-display font-black text-2xl tracking-tight text-rose-600 transition-colors duration-300';
    }
    if (balanceCard) {
      balanceCard.className = 'bg-rose-50/40 border border-rose-250 rounded-2xl p-5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.03)] flex items-center justify-between gap-4 transition-all duration-300';
    }
    if (balanceIconContainer) {
      balanceIconContainer.className = 'w-10 h-10 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center transition-colors duration-300';
    }

    if (warningContainer && warningText) {
      warningContainer.classList.remove('hidden');
      const percentageLeft = ((remainingBalance / state.salary) * 100).toFixed(1);
      warningText.innerHTML = `<strong>Remaining balance is critical!</strong> Your balance (${formatMoney(remainingBalance)}) is less than <strong>10%</strong> of your total salary (${formatMoney(state.salary * 0.1)} threshold). Current ratio: <strong>${percentageLeft}%</strong>.`;
    }
  } else {
    if (displayBalance) {
      displayBalance.className = 'font-display font-black text-2xl tracking-tight text-slate-900 transition-colors duration-300';
    }
    if (balanceCard) {
      balanceCard.className = 'bg-white border border-[#E2E8F0]/80 rounded-2xl p-5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.03)] flex items-center justify-between gap-4 transition-all duration-300';
    }
    if (balanceIconContainer) {
      balanceIconContainer.className = 'w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center transition-colors duration-300';
    }

    if (warningContainer) {
      warningContainer.classList.add('hidden');
    }
  }

  // Draw chart
  updateChart();

  // Populate dynamic lists
  renderExpenseList();
}

// 6. Controller Functions

function deleteExpense(id) {
  const index = state.expenses.findIndex(exp => exp.id === id);
  if (index !== -1) {
    const name = state.expenses[index].name;
    state.expenses.splice(index, 1);
    saveState();
    updateUI();
    showAlert(`Deleted expense "${name}" from your ledger.`, "info");
  }
}

// Live Frankfurter Currency conversion
async function handleCurrencyChange(oldCurrency, newCurrency) {
  if (oldCurrency === newCurrency) return;

  const select = document.getElementById('currency-select');
  if (select) select.disabled = true;

  showAlert(`Exchanging data and converting assets from ${oldCurrency} to ${newCurrency}. Please wait...`, 'info');

  try {
    let rate = 1;

    // Premium fallback offline exchange-rates (matching typical market conditions in July 2026)
    const backupRates = {
      USD_INR: 83.35,
      INR_USD: 0.012,
      USD_EUR: 0.92,
      EUR_USD: 1.09,
      USD_GBP: 0.79,
      GBP_USD: 1.27,
      USD_CAD: 1.36,
      CAD_USD: 0.74,
      INR_EUR: 0.011,
      EUR_INR: 90.5,
      INR_GBP: 0.0095,
      GBP_INR: 105.5,
      INR_CAD: 0.016,
      CAD_INR: 61.2,
      EUR_GBP: 0.86,
      GBP_EUR: 1.16,
      EUR_CAD: 1.48,
      CAD_EUR: 0.68,
      GBP_CAD: 1.72,
      CAD_GBP: 0.58
    };

    const key = `${oldCurrency}_${newCurrency}`;
    const reverseKey = `${newCurrency}_${oldCurrency}`;

    try {
      // Fetch dynamic rates from Frankfurter API
      const res = await fetch(`https://api.frankfurter.app/latest?from=${oldCurrency}&to=${newCurrency}`);
      if (!res.ok) {
        throw new Error(`Frankfurter API returned status: ${res.status}`);
      }
      const data = await res.json();
      rate = data.rates[newCurrency];
      if (!rate || isNaN(rate)) {
        throw new Error('Exchange rate invalid in API response.');
      }
    } catch (apiErr) {
      console.warn("Frankfurter API service unavailable. Utilizing secure offline fallback rates.", apiErr);
      if (backupRates[key]) {
        rate = backupRates[key];
      } else if (backupRates[reverseKey]) {
        rate = 1 / backupRates[reverseKey];
      } else {
        rate = 1.0;
      }
    }

    // Convert stored amounts
    state.salary = parseFloat((state.salary * rate).toFixed(2));
    state.expenses = state.expenses.map(exp => ({
      ...exp,
      amount: parseFloat((exp.amount * rate).toFixed(2))
    }));

    state.currency = newCurrency;
    saveState();
    updateUI();

    // Re-fill input with updated salary if there is one
    const salaryInput = document.getElementById('salary-input');
    if (salaryInput && state.salary > 0) {
      salaryInput.value = state.salary;
    }

    showAlert(`Exchanged successfully to ${newCurrency}! (Rate: 1 ${oldCurrency} = ${rate.toFixed(4)} ${newCurrency})`, 'success');

  } catch (err) {
    console.error("Currency swap error:", err);
    showAlert("Failed to convert assets. Restoring prior currency layout.", "error");
    if (select) select.value = oldCurrency;
  } finally {
    if (select) select.disabled = false;
  }
}

// jsPDF Report Creation
function downloadReport() {
  const { jsPDF } = window.jspdf;
  if (!jsPDF) {
    showAlert("The PDF compilation module is unavailable at this instant. Please retry shortly.", "error");
    return;
  }

  const doc = new jsPDF();
  const { totalExpenses, remainingBalance, isBelowThreshold } = getMetrics();

  // Color schemas (indigo/slate theme matched)
  const primaryColor = [79, 70, 229]; // Indigo-600
  const darkColor = [15, 23, 42];    // Slate-900
  const textGray = [100, 116, 139];   // Slate-500
  const lightGray = [248, 250, 252];  // Slate-50

  // Title Banner
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 210, 38, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("CASH-FLOW REPORT", 15, 22);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Personal Income & Expenditure Account Summary", 15, 29);

  // Metadata right-aligned
  doc.setFontSize(9);
  const nowStr = new Date().toLocaleString();
  doc.text(`Generated: ${nowStr}`, 135, 18);
  doc.text(`Currency Base: ${state.currency}`, 135, 25);
  let y = 52;

  // Overview Panel
  doc.setTextColor(...darkColor);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Overview Summary", 15, y);
  y += 8;

  doc.setDrawColor(226, 232, 240); // Slate-200
  doc.setFillColor(...lightGray);
  doc.rect(15, y, 180, 24, "FD");

  doc.setFontSize(9);
  doc.setTextColor(...textGray);
  doc.text("TOTAL SALARY", 25, y + 8);
  doc.text("TOTAL EXPENSES", 85, y + 8);
  doc.text("REMAINING BALANCE", 145, y + 8);

  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...darkColor);
  doc.text(`INR ${state.salary.toLocaleString('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
 })}`, 25, y + 17);

  doc.setTextColor(244, 63, 94); // Rose-500
 doc.text(`INR ${totalExpenses.toLocaleString('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
 })}`, 85, y + 17);

  // Dynamic remaining balance color
  if (isBelowThreshold) {
    doc.setTextColor(220, 38, 38); // Red-600
  } else {
    doc.setTextColor(16, 185, 129); // Emerald-500
  }
 doc.text(`INR ${remainingBalance.toLocaleString('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
 })}`, 145, y + 17);

  y += 38;

  // Ledger Table List
  doc.setTextColor(...darkColor);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Expense Ledger Items", 15, y);
  y += 8;

  // Table Headers
  doc.setFillColor(241, 245, 249); // Slate-100
  doc.rect(15, y, 180, 8, "F");

  doc.setFontSize(9);
  doc.setTextColor(...darkColor);
  doc.setFont("helvetica", "bold");
  doc.text("Expense Name", 20, y + 6);
  doc.text("Logged Timestamp", 95, y + 6);
  doc.text("Amount", 170, y + 6);

  y += 8;

  if (state.expenses.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setTextColor(...textGray);
    doc.text("No expense entries loaded in this budget period.", 20, y + 10);
    y += 20;
  } else {
    state.expenses.forEach((exp, idx) => {
      // Dynamic Pagination
      if (y > 265) {
        doc.addPage();
        y = 20;

        // Re-draw Table Headers on new page
        doc.setFillColor(241, 245, 249);
        doc.rect(15, y, 180, 8, "F");
        doc.setFontSize(9);
        doc.setTextColor(...darkColor);
        doc.setFont("helvetica", "bold");
        doc.text("Expense Name", 20, y + 6);
        doc.text("Logged Timestamp", 95, y + 6);
        doc.text("Amount", 170, y + 6);
        y += 8;
      }

      // Draw thin separation line
      doc.setDrawColor(241, 245, 249);
      doc.line(15, y, 195, y);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(...darkColor);
      doc.setFontSize(9);
      doc.text(exp.name, 20, y + 6);

      doc.setTextColor(...textGray);
      doc.text(exp.date || 'N/A', 95, y + 6);

      doc.setFont("helvetica", "bold");
      doc.setTextColor(...darkColor);
     doc.text(`INR ${exp.amount.toLocaleString('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
 })}`, 170, y + 6);

      y += 8;
    });

    // Close bottom border
    doc.setDrawColor(226, 232, 240);
    doc.line(15, y, 195, y);
    y += 12;
  }

  // Warn if threshold breached
  if (isBelowThreshold) {
    // Clamping y coordinates to prevent boundary spill on footer
    if (y > 250) {
      doc.addPage();
      y = 20;
    }

    doc.setFillColor(254, 243, 199); // Amber-100
    doc.setDrawColor(245, 158, 11);    // Amber-500
    doc.rect(15, y, 180, 18, "FD");

    doc.setFont("helvetica", "bold");
    doc.setTextColor(146, 64, 14);    // Amber-800
    doc.setFontSize(9.5);
    doc.text("CRITICAL BALANCING RATIO ADVISORY", 20, y + 6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(`Remaining assets are currently below 10% safety margin of specified salary limits.`, 20, y + 12);
  }

  // Save/Download Action
  doc.save(`CashFlow_Statement_${state.currency}_${Date.now()}.pdf`);
  showAlert("PDF Financial Statement downloaded successfully!", "success");
}

// 7. Event Binding Setup
function initUI() {
  const salaryForm = document.getElementById('salary-form');
  const salaryInput = document.getElementById('salary-input');
  const expenseForm = document.getElementById('expense-form');
  const expenseNameInput = document.getElementById('expense-name-input');
  const expenseAmountInput = document.getElementById('expense-amount-input');
  const currencySelect = document.getElementById('currency-select');
  const downloadPdfBtn = document.getElementById('download-pdf-btn');

  // Load correct select element choice
  if (currencySelect) {
    currencySelect.value = state.currency;
    
    // Wire select change
    currencySelect.addEventListener('change', (e) => {
      const oldVal = state.currency;
      const newVal = e.target.value;
      handleCurrencyChange(oldVal, newVal);
    });
  }

  // Populate salary input initially if already stored
  if (salaryInput && state.salary > 0) {
    salaryInput.value = state.salary;
  }

  // Salary Setting Submission Handler
  if (salaryForm && salaryInput) {
    salaryForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const inputValStr = salaryInput.value.trim();

      if (inputValStr === "") {
        showAlert("Validation Failure: Salary settings input field cannot be left blank.");
        return;
      }

      const val = Number(inputValStr);

      if (isNaN(val)) {
        showAlert("Validation Failure: Please submit a numeric integer or decimal value for salary.");
        return;
      }

      if (val < 0) {
        showAlert("Validation Failure: Salary value cannot be negative. Provide a non-negative asset size.");
        return;
      }

      state.salary = val;
      saveState();
      updateUI();
      showAlert("Total assets and salary configuration saved successfully.", "success");
    });
  }

  // Expense Submission Handler
  if (expenseForm && expenseNameInput && expenseAmountInput) {
    expenseForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const expName = expenseNameInput.value.trim();
      const expAmtStr = expenseAmountInput.value.trim();

      if (expName === "" || expAmtStr === "") {
        showAlert("Validation Failure: Both Expense Name and Expense Amount inputs are required.");
        return;
      }

      const expAmt = Number(expAmtStr);

      if (isNaN(expAmt)) {
        showAlert("Validation Failure: Expense Amount input must contain a valid number.");
        return;
      }

      if (expAmt < 0) {
        showAlert("Validation Failure: Expense Amount value cannot be negative.");
        return;
      }

      if (expAmt === 0) {
        showAlert("Validation Failure: Expense Amount cannot be exactly zero. Log something above zero.");
        return;
      }

      // Add expense to ledger
      const newEntry = {
        id: Date.now().toString(),
        name: expName,
        amount: expAmt,
        date: new Date().toLocaleString()
      };

      state.expenses.push(newEntry);

      // Save states
      saveState();

      // Reset input text fields
      expenseNameInput.value = '';
      expenseAmountInput.value = '';

      // Update Dashboard
      updateUI();
      showAlert(`Expense entry for "${expName}" registered in ledger successfully.`, "success");
    });
  }

  // Download Statement Action
  if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener('click', () => {
      downloadReport();
    });
  }
}

// Global Initialization Entrypoint
window.addEventListener('DOMContentLoaded', () => {
  loadState();
  initUI();
  updateUI();
});
