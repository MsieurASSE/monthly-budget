// Budget Tracker Application
// Data Structure
let budgetData = {
    period: {
        start: null,
        end: null,
        nextPayday: null
    },
    income: {
        salary: [],
        other: []
    },
    expenses: {
        courses: [],
        essence: [],
        laverie: [],
        abonnements: [],
        restaurants: [],
        investissement: [],
        cadeaux: []
    },
    goals: {
        goal1: 1000,
        goal2: 1200,
        goal3: 1400
    }
};

// Current category for expense modal
let currentExpenseCategory = '';

// Initialize app on load
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    updateUI();
    setTodayAsDefault();
});

// Set today as default date for inputs
function setTodayAsDefault() {
    const today = new Date().toISOString().split('T')[0];
    const dateInputs = ['incomeDate', 'expenseDate'];
    dateInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) input.value = today;
    });
}

// Load data from localStorage
function loadData() {
    const saved = localStorage.getItem('budgetData');
    if (saved) {
        budgetData = JSON.parse(saved);
    } else {
        // Initialize with current month if no data
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        budgetData.period.start = firstDay.toISOString().split('T')[0];
        budgetData.period.end = lastDay.toISOString().split('T')[0];
        budgetData.period.nextPayday = lastDay.toISOString().split('T')[0];

        saveData();
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('budgetData', JSON.stringify(budgetData));
    updateLastUpdate();
}

// Update last update timestamp
function updateLastUpdate() {
    const now = new Date();
    const formatted = now.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
    document.getElementById('lastUpdate').textContent = formatted;
}

// Format amount to EUR
function formatAmount(amount) {
    return new Intl.NumberFormat('fr-FR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount) + ' €';
}

// Format date to French format
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { weekday: 'long', day: '2-digit', month: '2-digit' };
    return date.toLocaleDateString('fr-FR', options)
        .replace(/^\w/, (c) => c.toUpperCase());
}

// Calculate totals
function calculateTotals() {
    // Income totals
    const salaryTotal = budgetData.income.salary.reduce((sum, item) => sum + item.amount, 0);
    const otherIncomeTotal = budgetData.income.other.reduce((sum, item) => sum + item.amount, 0);
    const totalIncome = salaryTotal + otherIncomeTotal;

    // Expense totals by category
    const expenseTotals = {};
    let totalExpenses = 0;

    for (const category in budgetData.expenses) {
        const categoryTotal = budgetData.expenses[category].reduce((sum, item) => sum + item.amount, 0);
        expenseTotals[category] = categoryTotal;
        totalExpenses += categoryTotal;
    }

    // Adjust expenses (subtract "other income" as per user's calculation)
    const adjustedExpenses = totalExpenses - otherIncomeTotal;

    // Savings (based on salary only)
    const savings = salaryTotal - totalExpenses;

    return {
        salaryTotal,
        otherIncomeTotal,
        totalIncome,
        expenseTotals,
        totalExpenses,
        adjustedExpenses,
        savings
    };
}

// Update entire UI
function updateUI() {
    updatePeriodInfo();
    updateDashboard();
    updateGoals();
    updateIncomeLists();
    updateExpenseLists();
    updateLastUpdate();
}

// Update period information
function updatePeriodInfo() {
    if (budgetData.period.start && budgetData.period.end) {
        const start = new Date(budgetData.period.start).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
        const end = new Date(budgetData.period.end).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
        document.getElementById('currentPeriod').textContent = `${start} au ${end}`;
    }

    if (budgetData.period.nextPayday) {
        const payday = new Date(budgetData.period.nextPayday).toLocaleDateString('fr-FR', {
            weekday: 'long',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
        document.getElementById('nextPayday').textContent = payday.replace(/^\w/, (c) => c.toUpperCase());
    }
}

// Update dashboard summary cards
function updateDashboard() {
    const totals = calculateTotals();

    // Income
    document.getElementById('totalIncome').textContent = formatAmount(totals.totalIncome);
    document.getElementById('salaryAmount').textContent = formatAmount(totals.salaryTotal);
    document.getElementById('otherIncomeAmount').textContent = formatAmount(totals.otherIncomeTotal);

    // Expenses
    document.getElementById('totalExpenses').textContent = formatAmount(totals.totalExpenses);

    // Expense percentage (using adjusted expenses against goal1)
    const goal1 = budgetData.goals.goal1 || 1000;
    const expensePercent = totals.adjustedExpenses > 0 ? (totals.adjustedExpenses / goal1 * 100).toFixed(1) : 0;
    document.getElementById('expensePercentage').textContent = `${expensePercent}% de l'objectif`;

    // Savings
    document.getElementById('savings').textContent = formatAmount(totals.savings);
    const savingsPercent = totals.salaryTotal > 0 ? (totals.savings / totals.salaryTotal * 100).toFixed(1) : 0;
    document.getElementById('savingsPercentage').textContent = `${savingsPercent}% du salaire`;
}

// Update goals progress
function updateGoals() {
    const totals = calculateTotals();

    // Load goal values
    document.getElementById('goal1').value = budgetData.goals.goal1;
    document.getElementById('goal2').value = budgetData.goals.goal2;
    document.getElementById('goal3').value = budgetData.goals.goal3;

    // Update progress for each goal
    ['goal1', 'goal2', 'goal3'].forEach(goalId => {
        const goalValue = budgetData.goals[goalId] || 0;
        const percentage = goalValue > 0 ? (totals.adjustedExpenses / goalValue * 100) : 0;
        const cappedPercentage = Math.min(percentage, 100);

        document.getElementById(goalId + 'Progress').style.width = cappedPercentage + '%';
        document.getElementById(goalId + 'Percentage').textContent = percentage.toFixed(1) + '%';

        // Color coding
        const progressBar = document.getElementById(goalId + 'Progress');
        if (percentage > 100) {
            progressBar.style.background = 'var(--danger-color)';
        } else if (percentage > 90) {
            progressBar.style.background = 'var(--warning-color)';
        } else {
            progressBar.style.background = 'linear-gradient(90deg, var(--success-color), var(--primary-color))';
        }
    });
}

// Save goals
function saveGoals() {
    budgetData.goals.goal1 = parseFloat(document.getElementById('goal1').value) || 1000;
    budgetData.goals.goal2 = parseFloat(document.getElementById('goal2').value) || 1200;
    budgetData.goals.goal3 = parseFloat(document.getElementById('goal3').value) || 1400;
    saveData();
    updateGoals();
}

// Update income lists
function updateIncomeLists() {
    updateList('salaryList', budgetData.income.salary, 'income');
    updateList('otherIncomeList', budgetData.income.other, 'income');
}

// Update expense lists
function updateExpenseLists() {
    const totals = calculateTotals();

    for (const category in budgetData.expenses) {
        updateList(category + 'List', budgetData.expenses[category], 'expense');
        document.getElementById(category + 'Total').textContent = formatAmount(totals.expenseTotals[category] || 0);
    }
}

// Update a transaction list
function updateList(listId, items, type) {
    const listElement = document.getElementById(listId);

    if (items.length === 0) {
        listElement.innerHTML = '<div class="empty-state"><p>Aucune transaction</p></div>';
        return;
    }

    // Sort by date (most recent first)
    const sortedItems = [...items].sort((a, b) => new Date(b.date) - new Date(a.date));

    listElement.innerHTML = sortedItems.map((item, index) => {
        const originalIndex = items.indexOf(item);
        return `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-name">${item.description}</div>
                    <div class="transaction-date">${formatDate(item.date)}</div>
                </div>
                <div class="transaction-actions">
                    <div class="transaction-amount">${formatAmount(item.amount)}</div>
                    <button class="delete-btn" onclick="deleteTransaction('${type}', '${listId}', ${originalIndex})">×</button>
                </div>
            </div>
        `;
    }).join('');
}

// Delete transaction
function deleteTransaction(type, listId, index) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette transaction ?')) {
        return;
    }

    if (type === 'income') {
        if (listId === 'salaryList') {
            budgetData.income.salary.splice(index, 1);
        } else {
            budgetData.income.other.splice(index, 1);
        }
    } else {
        const category = listId.replace('List', '');
        budgetData.expenses[category].splice(index, 1);
    }

    saveData();
    updateUI();
}

// Modal functions
function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Show income modal
function showIncomeModal() {
    setTodayAsDefault();
    document.getElementById('incomeDescription').value = '';
    document.getElementById('incomeAmount').value = '';
    showModal('incomeModal');
}

// Add income
function addIncome() {
    const type = document.getElementById('incomeType').value;
    const description = document.getElementById('incomeDescription').value.trim();
    const amount = parseFloat(document.getElementById('incomeAmount').value);
    const date = document.getElementById('incomeDate').value;

    if (!description || !amount || !date) {
        alert('Veuillez remplir tous les champs');
        return;
    }

    const income = {
        description,
        amount,
        date
    };

    if (type === 'salary') {
        budgetData.income.salary.push(income);
    } else {
        budgetData.income.other.push(income);
    }

    saveData();
    updateUI();
    closeModal('incomeModal');
}

// Show expense modal
function showExpenseModal(category) {
    currentExpenseCategory = category;
    setTodayAsDefault();
    document.getElementById('expenseDescription').value = '';
    document.getElementById('expenseAmount').value = '';

    // Update modal title
    const categoryNames = {
        courses: 'Courses',
        essence: 'Essence',
        laverie: 'Laverie',
        abonnements: 'Abonnements',
        restaurants: 'Restaurants et bars',
        investissement: 'Investissement',
        cadeaux: 'Cadeaux et plaisirs'
    };

    document.getElementById('expenseModalTitle').textContent = `Ajouter - ${categoryNames[category]}`;
    showModal('expenseModal');
}

// Add expense
function addExpense() {
    const description = document.getElementById('expenseDescription').value.trim();
    const amount = parseFloat(document.getElementById('expenseAmount').value);
    const date = document.getElementById('expenseDate').value;

    if (!description || !amount || !date) {
        alert('Veuillez remplir tous les champs');
        return;
    }

    const expense = {
        description,
        amount,
        date
    };

    budgetData.expenses[currentExpenseCategory].push(expense);

    saveData();
    updateUI();
    closeModal('expenseModal');
}

// Show new period modal
function showNewPeriodModal() {
    if (budgetData.period.start) {
        document.getElementById('periodStart').value = budgetData.period.start;
    }
    if (budgetData.period.end) {
        document.getElementById('periodEnd').value = budgetData.period.end;
    }
    if (budgetData.period.nextPayday) {
        document.getElementById('periodPayday').value = budgetData.period.nextPayday;
    }
    showModal('newPeriodModal');
}

// Create new period
function createNewPeriod() {
    const start = document.getElementById('periodStart').value;
    const end = document.getElementById('periodEnd').value;
    const payday = document.getElementById('periodPayday').value;

    if (!start || !end || !payday) {
        alert('Veuillez remplir tous les champs');
        return;
    }

    const confirm = window.confirm('Voulez-vous réinitialiser les données pour cette nouvelle période ?');

    if (confirm) {
        // Reset all data
        budgetData = {
            period: { start, end, nextPayday: payday },
            income: { salary: [], other: [] },
            expenses: {
                courses: [],
                essence: [],
                laverie: [],
                abonnements: [],
                restaurants: [],
                investissement: [],
                cadeaux: []
            },
            goals: budgetData.goals // Keep goals
        };
    } else {
        // Just update period
        budgetData.period = {
            start,
            end,
            nextPayday: payday
        };
    }

    saveData();
    updateUI();
    closeModal('newPeriodModal');
}

// Close modal on outside click
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // ESC to close modals
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
    }
});
