// Budget Tracker Application
// Data Structure
const DEFAULT_BUDGET_DATA = {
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

let budgetData = JSON.parse(JSON.stringify(DEFAULT_BUDGET_DATA));

// Current category for expense modal
let currentExpenseCategory = '';

// Helper to get default budget data
function getDefaultBudgetData() {
    return JSON.parse(JSON.stringify(DEFAULT_BUDGET_DATA));
}

// Auth state
let isSignupMode = false;
let firebaseApp = null;
let firebaseAuth = null;
let firebaseDB = null;
let currentUser = null;
let isSyncing = false;
let unsubscribeFirebase = null;
let lastRemoteDataString = '';
let isApplyingRemoteUpdate = false;

// Initialize app on load
document.addEventListener('DOMContentLoaded', () => {
    initializeFirebase();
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

// Normalize loaded data to ensure all keys exist
function normalizeBudgetData(data = {}) {
    const normalized = getDefaultBudgetData();

    if (data.period) {
        normalized.period = {
            ...normalized.period,
            ...(data.period || {})
        };
    }

    normalized.income.salary = Array.isArray(data?.income?.salary) ? data.income.salary : [];
    normalized.income.other = Array.isArray(data?.income?.other) ? data.income.other : [];

    const expenseCategories = new Set([
        ...Object.keys(DEFAULT_BUDGET_DATA.expenses),
        ...Object.keys(data?.expenses || {})
    ]);

    expenseCategories.forEach(category => {
        normalized.expenses[category] = Array.isArray(data?.expenses?.[category])
            ? data.expenses[category]
            : [];
    });

    normalized.goals.goal1 = typeof data?.goals?.goal1 === 'number' ? data.goals.goal1 : DEFAULT_BUDGET_DATA.goals.goal1;
    normalized.goals.goal2 = typeof data?.goals?.goal2 === 'number' ? data.goals.goal2 : DEFAULT_BUDGET_DATA.goals.goal2;
    normalized.goals.goal3 = typeof data?.goals?.goal3 === 'number' ? data.goals.goal3 : DEFAULT_BUDGET_DATA.goals.goal3;

    return normalized;
}

// Load data from localStorage
function loadData() {
    const saved = localStorage.getItem('budgetData');
    if (saved) {
        budgetData = normalizeBudgetData(JSON.parse(saved));
    } else {
        // Initialize with current month if no data
        budgetData = getDefaultBudgetData();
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
    
    // Sync to Firebase if user is signed in (not if applying remote update)
    if (currentUser && !isApplyingRemoteUpdate) {
        syncToFirebase();
    }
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

// ===== Firebase Authentication and Sync =====

// Initialize Firebase
function initializeFirebase() {
    const authButton = document.getElementById('authButton');
    const userEmail = document.getElementById('userEmail');
    const authControls = document.querySelector('.auth-controls');

    const disableCloudSyncUI = (message) => {
        if (userEmail) {
            userEmail.textContent = message || 'Mode local uniquement';
        }
        if (authButton) {
            authButton.textContent = 'Sync indisponible';
            authButton.disabled = true;
        }
        if (authControls) {
            authControls.classList.add('auth-disabled');
        }
    };

    const config = window.firebaseConfig;
    const sdkLoaded = typeof firebase !== 'undefined';
    const isSampleConfig = !config ||
        config.apiKey === 'YOUR_API_KEY' ||
        config.projectId === 'YOUR_PROJECT_ID' ||
        (typeof config.apiKey === 'string' && config.apiKey.includes('Demo_Replace'));

    if (!sdkLoaded || isSampleConfig) {
        console.log('Firebase non configuré, utilisation du localStorage uniquement');
        disableCloudSyncUI('Mode local uniquement');
        return;
    }

    try {
        firebaseApp = firebase.apps && firebase.apps.length > 0
            ? firebase.app()
            : firebase.initializeApp(config);
        firebaseAuth = firebase.auth();
        firebaseDB = firebase.firestore();

        if (authButton) {
            authButton.disabled = false;
        }
        if (authControls) {
            authControls.classList.remove('auth-disabled');
        }

        // Listen to auth state changes
        firebaseAuth.onAuthStateChanged(async (user) => {
            currentUser = user;
            updateAuthUI(user);

            if (user) {
                // User signed in, start real-time sync
                await startRealtimeSync();
            } else {
                // User signed out, stop real-time sync
                stopRealtimeSync();
            }
        });

        updateAuthUI(firebaseAuth.currentUser);
        console.log('Firebase initialisé avec succès');
    } catch (error) {
        console.error('Erreur d\'initialisation Firebase:', error);
        disableCloudSyncUI('Erreur de configuration');
    }
}

// Update UI based on auth state
function updateAuthUI(user) {
    const authButton = document.getElementById('authButton');
    const userEmail = document.getElementById('userEmail');
    const syncStatus = document.getElementById('syncStatus');
    const syncMessage = document.getElementById('syncMessage');

    if (!authButton || !userEmail || !syncStatus || !syncMessage) {
        return;
    }

    if (!firebaseAuth) {
        userEmail.textContent = 'Mode local uniquement';
        authButton.textContent = 'Sync indisponible';
        authButton.disabled = true;
        syncStatus.style.display = 'none';
        return;
    }

    authButton.disabled = false;

    if (user) {
        userEmail.textContent = user.email;
        authButton.textContent = 'Se déconnecter';
        syncStatus.style.display = 'flex';
        syncMessage.textContent = 'Synchronisé';
    } else {
        userEmail.textContent = 'Non connecté';
        authButton.textContent = 'Se connecter';
        syncStatus.style.display = 'none';
        syncMessage.textContent = 'Synchronisation inactive';
    }
}

// Show/hide sync status
function showSyncStatus(message, syncing = false) {
    const syncStatus = document.getElementById('syncStatus');
    const syncMessage = document.getElementById('syncMessage');

    if (!syncStatus || !syncMessage) {
        return;
    }

    syncMessage.textContent = message;

    if (syncing) {
        syncStatus.classList.add('syncing');
    } else {
        syncStatus.classList.remove('syncing');
    }
}

// Handle auth button click
function handleAuthButtonClick() {
    if (!firebaseAuth) {
        alert('La synchronisation cloud n\'est pas configurée.');
        return;
    }

    if (currentUser) {
        signOutUser();
    } else {
        showAuthModal();
    }
}

// Show auth modal
function showAuthModal() {
    if (!firebaseAuth) {
        alert('La synchronisation cloud n\'est pas disponible.');
        return;
    }

    isSignupMode = false;
    updateAuthModalUI();
    document.getElementById('authEmail').value = '';
    document.getElementById('authPassword').value = '';
    hideAuthError();
    showModal('authModal');
}

// Toggle between signin and signup
function toggleAuthMode() {
    isSignupMode = !isSignupMode;
    updateAuthModalUI();
    hideAuthError();
}

// Update auth modal UI
function updateAuthModalUI() {
    const title = document.getElementById('authModalTitle');
    const toggleButton = document.getElementById('toggleAuthMode');
    const submitButton = document.getElementById('authSubmitButton');
    
    if (isSignupMode) {
        title.textContent = 'Créer un compte';
        toggleButton.textContent = 'Se connecter';
        submitButton.textContent = 'S\'inscrire';
    } else {
        title.textContent = 'Connexion';
        toggleButton.textContent = 'Créer un compte';
        submitButton.textContent = 'Continuer';
    }
}

// Submit auth form
async function submitAuthForm() {
    if (!firebaseAuth) {
        showAuthError('La synchronisation n\'est pas disponible.');
        return;
    }

    const email = document.getElementById('authEmail').value.trim();
    const password = document.getElementById('authPassword').value;

    if (!email || !password) {
        showAuthError('Veuillez remplir tous les champs');
        return;
    }

    if (password.length < 6) {
        showAuthError('Le mot de passe doit contenir au moins 6 caractères');
        return;
    }

    try {
        if (isSignupMode) {
            await signUpWithEmail(email, password);
        } else {
            await signInWithEmail(email, password);
        }
    } catch (error) {
        showAuthError(getErrorMessage(error));
    }
}

// Sign up with email and password
async function signUpWithEmail(email, password) {
    try {
        const userCredential = await firebaseAuth.createUserWithEmailAndPassword(email, password);
        console.log('Compte créé:', userCredential.user.email);
        closeModal('authModal');
    } catch (error) {
        throw error;
    }
}

// Sign in with email and password
async function signInWithEmail(email, password) {
    try {
        const userCredential = await firebaseAuth.signInWithEmailAndPassword(email, password);
        console.log('Connecté:', userCredential.user.email);
        closeModal('authModal');
    } catch (error) {
        throw error;
    }
}

// Sign in with Google
async function signInWithGoogle() {
    if (!firebaseAuth) {
        showAuthError('La synchronisation n\'est pas disponible.');
        return;
    }

    try {
        const provider = new firebase.auth.GoogleAuthProvider();
        const result = await firebaseAuth.signInWithPopup(provider);
        console.log('Connecté avec Google:', result.user.email);
        closeModal('authModal');
    } catch (error) {
        showAuthError(getErrorMessage(error));
    }
}

// Sign out
async function signOutUser() {
    if (!firebaseAuth) {
        return;
    }

    try {
        await firebaseAuth.signOut();
        console.log('Déconnecté');
    } catch (error) {
        console.error('Erreur de déconnexion:', error);
        alert('Erreur lors de la déconnexion');
    }
}

// Sync data to Firebase
async function syncToFirebase() {
    if (!currentUser || !firebaseDB || !firebaseAuth || isSyncing || isApplyingRemoteUpdate) {
        return;
    }
    
    isSyncing = true;
    showSyncStatus('Synchronisation...', true);
    
    try {
        const userDocRef = firebaseDB.collection('users').doc(currentUser.uid)
            .collection('budgetData').doc('current');
        
        const payload = {
            data: budgetData,
            lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        await userDocRef.set(payload);
        lastRemoteDataString = JSON.stringify(payload.data);
        showSyncStatus('Synchronisé', false);
    } catch (error) {
        console.error('Erreur de synchronisation:', error);
        showSyncStatus('Erreur de sync', false);
    } finally {
        isSyncing = false;
    }
}

// Show auth error
function showAuthError(message) {
    const errorDiv = document.getElementById('authError');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

// Hide auth error
function hideAuthError() {
    const errorDiv = document.getElementById('authError');
    errorDiv.classList.add('hidden');
}

// Get user-friendly error message
function getErrorMessage(error) {
    const errorMessages = {
        'auth/email-already-in-use': 'Cette adresse email est déjà utilisée',
        'auth/invalid-email': 'Adresse email invalide',
        'auth/weak-password': 'Mot de passe trop faible (minimum 6 caractères)',
        'auth/user-not-found': 'Aucun compte trouvé avec cet email',
        'auth/wrong-password': 'Mot de passe incorrect',
        'auth/too-many-requests': 'Trop de tentatives. Réessayez plus tard',
        'auth/popup-closed-by-user': 'Connexion annulée',
        'auth/cancelled-popup-request': 'Connexion annulée'
    };
    
    return errorMessages[error.code] || error.message || 'Une erreur est survenue';
}

// Start real-time synchronization
async function startRealtimeSync() {
    if (!currentUser || !firebaseDB) return;
    
    stopRealtimeSync();
    
    showSyncStatus('Chargement...', true);
    
    const userDocRef = firebaseDB.collection('users').doc(currentUser.uid)
        .collection('budgetData').doc('current');
    
    unsubscribeFirebase = userDocRef.onSnapshot((doc) => {
        if (doc.exists) {
            const remoteData = doc.data().data;
            const remoteDataString = JSON.stringify(remoteData);
            
            if (remoteDataString !== lastRemoteDataString) {
                lastRemoteDataString = remoteDataString;
                applyRemoteData(remoteData);
            }
            
            showSyncStatus('Synchronisé', false);
        } else {
            syncToFirebase();
        }
    }, (error) => {
        console.error('Erreur de synchronisation en temps réel:', error);
        showSyncStatus('Erreur de sync', false);
    });
}

// Stop real-time synchronization
function stopRealtimeSync() {
    if (unsubscribeFirebase) {
        unsubscribeFirebase();
        unsubscribeFirebase = null;
    }
    lastRemoteDataString = '';
}

// Apply remote data from Firebase
function applyRemoteData(remoteData) {
    isApplyingRemoteUpdate = true;
    budgetData = normalizeBudgetData(remoteData);
    localStorage.setItem('budgetData', JSON.stringify(budgetData));
    updateUI();
    isApplyingRemoteUpdate = false;
}
