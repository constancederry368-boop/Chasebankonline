// Auth State — Load from localStorage so accounts persist forever
let registeredUsers = (() => {
    try {
        const saved = localStorage.getItem('chaseRegisteredUsers');
        return saved ? JSON.parse(saved) : { 'john_doe': { name: 'John Doe', password: 'password123' } };
    } catch (e) {
        return { 'john_doe': { name: 'John Doe', password: 'password123' } };
    }
})();
let currentUser = null;

function saveUsersToStorage() {
    try {
        localStorage.setItem('chaseRegisteredUsers', JSON.stringify(registeredUsers));
    } catch (e) { /* storage not available */ }
}

// Mock Data (will clone for user session)
const defaultAccounts = [
    { id: 1, type: "Chase Total Checking", number: "8215", balance: 619.79 },
    { id: 2, type: "Chase Savings", number: "5678", balance: 45000.00 },
    { id: 3, type: "Chase Sapphire Reserve", number: "9012", balance: -1250.30, isCredit: true }
];

const defaultTransactions = [
    { id: 91,  date: "Yesterday", description: "ZELLE PAYMENT FROM CHRISTINA", amount: 2000.00, runningBalance: 2619.79 },
    { id: 92,  date: "Friday", description: "ZELLE PAYMENT FROM DFCU FINANCIAL", amount: 713.00, runningBalance: 619.79 },
    { id: 93,  date: "Jul 12, 2026", description: "ZELLE PAYMENT FROM DFCU FINANCIAL", amount: 650.00, runningBalance: -93.21 },
    { id: 94,  date: "Jun 29, 2026", description: "OUTGOING WIRE TRANSFER", amount: -5000.00, runningBalance: -743.21 },
    { id: 95,  date: "Jun 27, 2026", description: "Zelle payment Conf# JPM8k2vxrt9s", amount: -2500.00, runningBalance: 4256.79 },
    { id: 96,  date: "Jun 27, 2026", description: "MONEY RECEIVED FROM CHARLES NANNEY", amount: 141.82, runningBalance: -9318.39 },
    { id: 98,  date: "Jun 23, 2026", description: "MOBILE PURCHASE $3,000 BOROUGH OF SEASIDE HEI SEASIDE HEIGH NJ", amount: -3000.00, runningBalance: -9460.21 },
    { id: 97,  date: "Jun 23, 2026", description: "JOHANNESSEN CONSTRUCTION COMPANY", amount: -2500.00, runningBalance: -6460.21 },
    { id: 99,  date: "Jun 22, 2026", description: "CHECKCARD PLANET CANDY SEASIDE HEIGH NJ", amount: -80.00, runningBalance: -3960.21 },
    { id: 100, date: "Jun 20, 2026", description: "Zelle payment to pl Conf# 036v2cobx", amount: -7000.00, runningBalance: -3880.21 },
    { id: 101, date: "Jun 15, 2026", description: "ZELLE PAYMENT FROM PERRY LARTSEY BACKCPOSPQQG", amount: 618.00, runningBalance: 619.79 },
    { id: 102, date: "Jun 15, 2026", description: "Zelle payment to Perry Lartsey JPM99c0rfs6f", amount: -647.00, runningBalance: 1.79 },
    { id: 103, date: "Jun 10, 2026", description: "MONEY RECEIVED FROM US BANK", amount: 10000.00, runningBalance: 648.79 },
    { id: 104, date: "Jun 08, 2026", description: "MONEY RECEIVED FROM US BANK", amount: 5868.00, runningBalance: -9351.21 }
];

let userData = {
    name: "",
    accounts: [...defaultAccounts],
    transactions: [...defaultTransactions]
};

// DOM Elements
const loginView = document.getElementById('login-view');
const createAccountView = document.getElementById('create-account-view');
const dashboardView = document.getElementById('dashboard-view');
const transactionsView = document.getElementById('transactions-view');
const transferView = document.getElementById('transfer-view');
const cardsView = document.getElementById('cards-view');
const moreView = document.getElementById('more-view');
const sidebarView = document.getElementById('sidebar-view');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const sidebarContent = document.getElementById('sidebar-content');
const loader = document.getElementById('loader');
const investView = document.getElementById('invest-view');
const manageAccountView = document.getElementById('manage-account-view');
const infoModal = document.getElementById('info-modal');
const infoModalTitle = document.getElementById('info-modal-title');
const infoModalText = document.getElementById('info-modal-text');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    // Profile picture upload handling
    const profileUpload = document.getElementById('profile-upload');
    if (profileUpload) {
        profileUpload.addEventListener('change', function (e) {
            if (e.target.files && e.target.files[0]) {
                const reader = new FileReader();
                reader.onload = function (event) {
                    const imgElements = document.querySelectorAll('.profile-pic-img');
                    const initialElements = document.querySelectorAll('.profile-pic-initials');

                    imgElements.forEach(img => {
                        img.src = event.target.result;
                        img.classList.remove('hidden');
                    });

                    initialElements.forEach(span => {
                        span.classList.add('hidden');
                    });
                }
                reader.readAsDataURL(e.target.files[0]);
            }
        });
    }
});

// Format Currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Render Accounts on Dashboard
function renderAccounts() {
    const container = document.getElementById('accounts-container');
    container.innerHTML = '';

    userData.accounts.forEach((acc, index) => {
        const balanceColor = acc.balance < 0 ? 'text-red-500' : 'text-gray-800';
        const displayBalance = formatCurrency(Math.abs(acc.balance));

        const card = document.createElement('div');
        card.className = `bg-white rounded-2xl p-5 shadow-sm cursor-pointer active:scale-[0.98] transition-transform animate-slide-up border border-gray-100 border-l-4 ${acc.isCredit ? 'border-l-secondary' : 'border-l-primary'}`;
        card.style.animationDelay = `${index * 0.1}s`;

        card.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <div>
                    <h4 class="font-bold text-gray-800 text-lg">${acc.type}</h4>
                    <p class="text-xs text-gray-500">...${acc.number}</p>
                </div>
                <i class="fa-solid fa-chevron-right text-gray-300"></i>
            </div>
            <div class="mt-4">
                <p class="text-2xl font-bold ${balanceColor}">${acc.balance < 0 ? '-' : ''}${displayBalance}</p>
                <p class="text-xs text-gray-500 mt-1">${acc.isCredit ? 'Current Balance' : 'Available Balance'}</p>
            </div>
        `;

        card.onclick = () => openAccountDetails(acc);
        container.appendChild(card);
    });
}

// Render Transactions in Detail View
function renderTransactions() {
    const list = document.getElementById('transactions-list');
    list.innerHTML = '';

    userData.transactions.forEach((tx) => {
        const isPositive = tx.amount > 0;
        const colorClass = isPositive ? 'text-blue-600' : 'text-red-500';

        const item = document.createElement('div');
        item.className = 'p-5 flex justify-between items-start active:bg-gray-50 transition-colors border-b border-gray-100 last:border-0';
        item.innerHTML = `
            <div class="flex-1 pr-4">
                <p class="font-bold text-gray-900 text-[13px] leading-snug uppercase tracking-tight">${tx.description}</p>
                <p class="text-xs text-gray-500 mt-1">${tx.date}</p>
                <p class="text-xs text-gray-400 mt-0.5">${formatCurrency(tx.runningBalance)}</p>
            </div>
            <p class="font-bold text-sm ${colorClass}">${isPositive ? '' : '-'}${formatCurrency(Math.abs(tx.amount))}</p>
        `;
        list.appendChild(item);
    });
}

// Loading & Auth
function showLoader(callback, delay = 1000) {
    loader.classList.remove('hidden');
    setTimeout(() => {
        loader.classList.remove('opacity-0');
        loader.classList.add('opacity-100');
    }, 10);

    setTimeout(() => {
        callback();
        loader.classList.remove('opacity-100');
        loader.classList.add('opacity-0');
        setTimeout(() => loader.classList.add('hidden'), 300);
    }, delay);
}

function handleLogin() {
    const user = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value.trim();

    if (!user || !pass) return alert('Please enter credentials');

    const account = registeredUsers[user];

    if (!account || account.password !== pass) {
        return alert('Invalid username or password. If you do not have an account, please open one.');
    }

    showLoader(() => {
        currentUser = user;
        userData.name = account.name;

        // Update UI
        document.getElementById('user-greeting').textContent = userData.name;
        document.getElementById('sidebar-name').textContent = userData.name;
        document.querySelectorAll('.card-holder-name-display').forEach(el => el.textContent = userData.name);

        // Update Initials
        let initials = "U";
        if (userData.name) {
            const parts = userData.name.split(' ');
            if (parts.length > 1) {
                initials = (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
            } else {
                initials = parts[0].substring(0, 2).toUpperCase();
            }
        }
        document.querySelectorAll('.profile-pic-initials').forEach(el => el.textContent = initials);

        renderAccounts();

        // Fix Tailwind conflict by explicitly removing the starting class
        loginView.classList.remove('translate-x-0');
        loginView.classList.add('-translate-x-full');

        dashboardView.classList.remove('translate-x-full');
        dashboardView.classList.add('translate-x-0');
    }, 1200);
}

function handleLogout() {
    closeSidebar();
    showLoader(() => {
        dashboardView.classList.remove('translate-x-0');
        dashboardView.classList.add('translate-x-full');

        loginView.classList.remove('-translate-x-full');
        loginView.classList.add('translate-x-0');

        closeViewsToDashboard();

        // Reset inputs and states
        document.getElementById('password').value = '';
        currentUser = null;
    }, 800);
}

// Account Creation
function openCreateAccount() {
    createAccountView.classList.remove('translate-x-full');
    createAccountView.classList.add('translate-x-0');
}

function closeCreateAccount() {
    createAccountView.classList.remove('translate-x-0');
    createAccountView.classList.add('translate-x-full');
}

function handleRegister() {
    const name = document.getElementById('reg-name').value.trim();
    const user = document.getElementById('reg-username').value.trim();
    const pass = document.getElementById('reg-password').value.trim();

    if (!name || !user || !pass) return alert('Please fill in all fields.');
    if (registeredUsers[user]) return alert('Username already exists. Please choose another.');

    showLoader(() => {
        // Save user to memory AND localStorage
        registeredUsers[user] = { name: name, password: pass };
        saveUsersToStorage();

        // Clear inputs
        document.getElementById('reg-name').value = '';
        document.getElementById('reg-username').value = '';
        document.getElementById('reg-password').value = '';

        // Auto-fill login screen
        document.getElementById('username').value = user;
        document.getElementById('password').value = pass;

        closeCreateAccount();
        setTimeout(() => alert('Account created successfully! Your login is saved. You can always use the same username and password.'), 300);
    }, 800);
}

// Top-level Navigation (Bottom Nav)
function updateNavHighlight(target) {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.classList.remove('text-primary');
        item.classList.add('text-gray-400');
    });

    const activeItem = document.querySelector(`.nav-item[data-target="${target}"]`);
    if (activeItem) {
        activeItem.classList.remove('text-gray-400');
        activeItem.classList.add('text-primary');
    }
}

function closeViewsToDashboard() {
    cardsView.classList.remove('translate-x-0');
    cardsView.classList.add('translate-x-full');

    moreView.classList.remove('translate-x-0');
    moreView.classList.add('translate-x-full');

    transactionsView.classList.remove('translate-x-0');
    transactionsView.classList.add('translate-x-full');

    transferView.classList.remove('translate-y-0');
    transferView.classList.add('translate-y-full');

    if (investView) {
        investView.classList.remove('translate-x-0');
        investView.classList.add('translate-x-full');
    }

    updateNavHighlight('dashboard');
}

function openCards() {
    closeViewsToDashboard();
    cardsView.classList.remove('translate-x-full');
    cardsView.classList.add('translate-x-0');
    updateNavHighlight('cards');
}

function closeCards() {
    cardsView.classList.remove('translate-x-0');
    cardsView.classList.add('translate-x-full');
    updateNavHighlight('dashboard');
}

function openMore() {
    closeViewsToDashboard();
    moreView.classList.remove('translate-x-full');
    moreView.classList.add('translate-x-0');
    updateNavHighlight('more');
}

function closeMore() {
    moreView.classList.remove('translate-x-0');
    moreView.classList.add('translate-x-full');
    updateNavHighlight('dashboard');
}

function openInvest() {
    closeViewsToDashboard();
    investView.classList.remove('translate-x-full');
    investView.classList.add('translate-x-0');
    updateNavHighlight('invest');
}

function closeInvest() {
    investView.classList.remove('translate-x-0');
    investView.classList.add('translate-x-full');
    updateNavHighlight('dashboard');
}

function openManageAccount() {
    manageAccountView.classList.remove('translate-x-full');
    manageAccountView.classList.add('translate-x-0');
}

function closeManageAccount() {
    manageAccountView.classList.remove('translate-x-0');
    manageAccountView.classList.add('translate-x-full');
}

function toggleAccountExtraDetails(btn) {
    const detailsDiv = document.getElementById('details-expanded');
    const isHidden = detailsDiv.classList.contains('hidden');

    if (isHidden) {
        detailsDiv.classList.remove('hidden');
        btn.querySelector('span').textContent = 'Hide details';
        btn.querySelector('i').classList.replace('fa-chevron-down', 'fa-chevron-up');
    } else {
        detailsDiv.classList.add('hidden');
        btn.querySelector('span').textContent = 'Show details';
        btn.querySelector('i').classList.replace('fa-chevron-up', 'fa-chevron-down');
    }
}

function showInfoModal(title, text) {
    infoModalTitle.textContent = title;
    infoModalText.textContent = text;
    infoModal.classList.remove('hidden');
}

function closeInfoModal() {
    infoModal.classList.add('hidden');
}

function switchTransferTab(tab) {
    // Reset tab buttons
    const tabBtns = document.querySelectorAll('.transfer-tab-btn');
    tabBtns.forEach(btn => {
        btn.classList.remove('bg-white', 'text-primary', 'shadow-sm');
        btn.classList.add('text-gray-500');
    });

    // Highlight active tab button
    const activeBtn = document.getElementById(`tab-btn-${tab}`);
    if (activeBtn) {
        activeBtn.classList.add('bg-white', 'text-primary', 'shadow-sm');
        activeBtn.classList.remove('text-gray-500');
    }

    // Toggle visible container
    const sections = document.querySelectorAll('.transfer-dest-section');
    sections.forEach(sec => sec.classList.add('hidden'));

    const activeSection = document.getElementById(`dest-container-${tab}`);
    if (activeSection) {
        activeSection.classList.remove('hidden');
    }
}

function filterTransactionsList(query) {
    const list = document.getElementById('transactions-list');
    const items = list.querySelectorAll('.p-4');
    const lowerQuery = query.toLowerCase();

    items.forEach(item => {
        const text = item.textContent.toLowerCase();
        if (text.includes(lowerQuery)) {
            item.classList.remove('hidden');
            item.classList.add('flex');
        } else {
            item.classList.add('hidden');
            item.classList.remove('flex');
        }
    });
}

// Modals / Overlays
function openAccountDetails(account) {
    document.getElementById('detail-account-name').textContent = `${account.type.toUpperCase()} (...${account.number})`;

    const balanceEl = document.getElementById('detail-balance');
    const formattedBalance = formatCurrency(account.balance);
    balanceEl.textContent = formattedBalance;

    document.querySelectorAll('.detail-available-balance').forEach(el => el.textContent = formattedBalance);
    document.querySelectorAll('.detail-present-balance').forEach(el => el.textContent = formattedBalance);

    renderTransactions();
    transactionsView.classList.remove('translate-x-full');
    transactionsView.classList.add('translate-x-0');
}

function closeTransactions() {
    transactionsView.classList.remove('translate-x-0');
    transactionsView.classList.add('translate-x-full');
}

function openTransfer() {
    transferView.classList.remove('translate-y-full');
    transferView.classList.add('translate-y-0');
}

function closeTransfer() {
    transferView.classList.remove('translate-y-0');
    transferView.classList.add('translate-y-full');
}

function openSidebar() {
    sidebarView.classList.remove('hidden');
    // slight delay for transition
    setTimeout(() => {
        sidebarOverlay.classList.remove('opacity-0');
        sidebarOverlay.classList.add('opacity-50');
        sidebarContent.classList.remove('-translate-x-full');
        sidebarContent.classList.add('translate-x-0');
    }, 10);
}

function closeSidebar() {
    sidebarOverlay.classList.remove('opacity-50');
    sidebarOverlay.classList.add('opacity-0');
    sidebarContent.classList.remove('translate-x-0');
    sidebarContent.classList.add('-translate-x-full');

    setTimeout(() => {
        sidebarView.classList.add('hidden');
    }, 300);
}

// ─────────────────────────────────────────────
// Settings Panel (dynamic content renderer)
// ─────────────────────────────────────────────
const settingsPanelContent = {
    profile: {
        title: 'Profile & Settings',
        html: `
            <div class="bg-white rounded-2xl p-5 shadow-sm space-y-4">
                <h3 class="font-bold text-gray-800 text-sm border-b pb-2">Personal Information</h3>
                <div class="flex justify-between text-sm"><span class="text-gray-500">Full Name</span><span class="font-semibold text-gray-800 profile-name-display">—</span></div>
                <div class="flex justify-between text-sm"><span class="text-gray-500">Username</span><span class="font-semibold text-gray-800 profile-user-display">—</span></div>
                <div class="flex justify-between text-sm"><span class="text-gray-500">Email</span><span class="font-semibold text-gray-800">user@chasebank.com</span></div>
                <div class="flex justify-between text-sm"><span class="text-gray-500">Phone</span><span class="font-semibold text-gray-800">+1 (800) 935-9935</span></div>
            </div>
            <div class="bg-white rounded-2xl p-5 shadow-sm space-y-4">
                <h3 class="font-bold text-gray-800 text-sm border-b pb-2">Preferences</h3>
                <div class="flex justify-between items-center text-sm">
                    <span class="text-gray-500">Paperless Statements</span>
                    <input type="checkbox" checked class="w-10 h-6 rounded-full bg-gray-300 appearance-none relative cursor-pointer outline-none checked:bg-primary transition-colors after:content-[''] after:absolute after:top-1 after:left-1 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-transform checked:after:translate-x-4 shadow-inner">
                </div>
                <div class="flex justify-between items-center text-sm">
                    <span class="text-gray-500">Push Notifications</span>
                    <input type="checkbox" checked class="w-10 h-6 rounded-full bg-gray-300 appearance-none relative cursor-pointer outline-none checked:bg-primary transition-colors after:content-[''] after:absolute after:top-1 after:left-1 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-transform checked:after:translate-x-4 shadow-inner">
                </div>
                <div class="flex justify-between items-center text-sm">
                    <span class="text-gray-500">Biometric Login</span>
                    <input type="checkbox" class="w-10 h-6 rounded-full bg-gray-300 appearance-none relative cursor-pointer outline-none checked:bg-primary transition-colors after:content-[''] after:absolute after:top-1 after:left-1 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-transform checked:after:translate-x-4 shadow-inner">
                </div>
            </div>`
    },
    documents: {
        title: 'Account Documents',
        html: `
            <div class="bg-white rounded-2xl p-5 shadow-sm space-y-3">
                <h3 class="font-bold text-gray-800 text-sm border-b pb-2">Statements</h3>
                ${['June 2026', 'May 2026', 'April 2026', 'March 2026'].map(m => `
                <div class="flex justify-between items-center py-2 cursor-pointer active:bg-gray-50">
                    <div class="flex items-center gap-3">
                        <i class="fa-solid fa-file-pdf text-red-400 text-lg"></i>
                        <div>
                            <p class="text-xs font-bold text-gray-700">Statement – ${m}</p>
                            <p class="text-[10px] text-gray-400">PDF · Available</p>
                        </div>
                    </div>
                    <i class="fa-solid fa-download text-primary text-sm"></i>
                </div>`).join('')}
            </div>
            <div class="bg-white rounded-2xl p-5 shadow-sm space-y-3">
                <h3 class="font-bold text-gray-800 text-sm border-b pb-2">Tax Documents</h3>
                <div class="flex justify-between items-center py-2 cursor-pointer">
                    <div class="flex items-center gap-3">
                        <i class="fa-solid fa-file-invoice text-blue-400 text-lg"></i>
                        <div>
                            <p class="text-xs font-bold text-gray-700">1099-INT Form 2025</p>
                            <p class="text-[10px] text-gray-400">Interest Income</p>
                        </div>
                    </div>
                    <i class="fa-solid fa-download text-primary text-sm"></i>
                </div>
            </div>`
    },
    security: {
        title: 'Security Center',
        html: `
            <div class="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <i class="fa-solid fa-shield-check text-green-500 text-2xl"></i>
                <div>
                    <p class="text-xs font-bold text-green-800">Account Secured</p>
                    <p class="text-[10px] text-green-600">No suspicious activity detected</p>
                </div>
            </div>
            <div class="bg-white rounded-2xl p-5 shadow-sm space-y-4">
                <h3 class="font-bold text-gray-800 text-sm border-b pb-2">Security Settings</h3>
                <div class="flex justify-between items-center py-2">
                    <div><p class="text-xs font-bold text-gray-700">Two-Factor Authentication</p><p class="text-[10px] text-gray-400">Adds an extra layer of security</p></div>
                    <input type="checkbox" checked class="w-10 h-6 rounded-full bg-gray-300 appearance-none relative cursor-pointer outline-none checked:bg-primary transition-colors after:content-[''] after:absolute after:top-1 after:left-1 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-transform checked:after:translate-x-4 shadow-inner">
                </div>
                <div class="flex justify-between items-center py-2">
                    <div><p class="text-xs font-bold text-gray-700">Login Alerts</p><p class="text-[10px] text-gray-400">Notify on new device logins</p></div>
                    <input type="checkbox" checked class="w-10 h-6 rounded-full bg-gray-300 appearance-none relative cursor-pointer outline-none checked:bg-primary transition-colors after:content-[''] after:absolute after:top-1 after:left-1 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-transform checked:after:translate-x-4 shadow-inner">
                </div>
            </div>
            <div class="bg-white rounded-2xl p-5 shadow-sm space-y-3">
                <h3 class="font-bold text-gray-800 text-sm border-b pb-2">Recent Logins</h3>
                <div class="flex justify-between text-xs"><span class="text-gray-500">iPhone 15 Pro · Chicago, IL</span><span class="font-semibold text-gray-700">Today 9:42 AM</span></div>
                <div class="flex justify-between text-xs"><span class="text-gray-500">iPhone 15 Pro · Chicago, IL</span><span class="font-semibold text-gray-700">Yesterday 6:11 PM</span></div>
            </div>`
    },
    newaccount: {
        title: 'Open a New Account',
        html: `
            <p class="text-xs text-gray-500 px-1">Choose the type of account you'd like to open:</p>
            ${[
                { icon: 'fa-building-columns', name: 'Chase Total Checking®', desc: 'Everyday checking with no minimum balance', color: 'text-primary' },
                { icon: 'fa-piggy-bank', name: 'Chase Savings℠', desc: 'Earn interest on your savings daily', color: 'text-green-500' },
                { icon: 'fa-chart-pie', name: 'Chase CD Account', desc: 'Higher rates with fixed terms', color: 'text-purple-500' },
                { icon: 'fa-credit-card', name: 'Chase Sapphire Reserve®', desc: 'Premium rewards & travel benefits', color: 'text-yellow-600' }
            ].map(a => `
            <div class="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-4 cursor-pointer active:scale-[0.99] transition-transform">
                <div class="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-xl ${a.color}"><i class="fa-solid ${a.icon}"></i></div>
                <div class="flex-1">
                    <p class="text-sm font-bold text-gray-800">${a.name}</p>
                    <p class="text-[10px] text-gray-400 mt-0.5">${a.desc}</p>
                </div>
                <i class="fa-solid fa-chevron-right text-gray-300"></i>
            </div>`).join('')}`
    },
    faq: {
        title: 'Frequently Asked Questions',
        html: `
            <div class="bg-white rounded-2xl p-5 shadow-sm space-y-4">
                ${[
                ['How do I transfer money?', 'Go to Transfers & Pay from the bottom nav or the More menu. Select your source account, destination, and enter an amount.'],
                ['How do I lock my card?', 'Go to Cards tab → Card Controls → toggle "Lock Card" to prevent all new purchases instantly.'],
                ['How do I dispute a transaction?', 'Tap any transaction and select "Dispute This Charge." Our team will review within 5-7 business days.'],
                ['What is the Zelle daily limit?', 'Chase customers can send up to $5,000 per day and $40,000 per month via Zelle.'],
                ['How to reset my password?', 'Sign out and tap "Forgot Password?" on the login screen to receive a reset link via email.']
            ].map(([q, a]) => `
                <details class="group">
                    <summary class="cursor-pointer text-xs font-bold text-gray-800 flex justify-between items-center py-2 border-b border-gray-100">
                        ${q} <i class="fa-solid fa-chevron-down text-gray-400 group-open:rotate-180 transition-transform"></i>
                    </summary>
                    <p class="text-[11px] text-gray-500 mt-2 leading-relaxed">${a}</p>
                </details>`).join('')}
            </div>`
    },
    atm: {
        title: 'Find ATM / Branch',
        html: `
            <div class="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3 border border-primary">
                <i class="fa-solid fa-location-dot text-primary text-lg"></i>
                <input type="text" placeholder="Enter ZIP code or city..." class="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400">
                <button class="bg-primary text-white px-3 py-1.5 rounded-lg text-xs font-bold active:scale-95 transition-transform">Search</button>
            </div>
            <div class="bg-white rounded-2xl p-5 shadow-sm space-y-4">
                <h3 class="font-bold text-gray-800 text-sm border-b pb-2">Nearby Locations</h3>
                ${[
                ['Chase ATM – Main St', '0.2 mi · Open 24/7', 'fa-building'],
                ['Chase Branch – Downtown', '0.8 mi · Mon-Fri 9am-5pm', 'fa-building-columns'],
                ['Chase ATM – Lakeview', '1.1 mi · Open 24/7', 'fa-building'],
                ['Chase Branch – Northside', '2.3 mi · Mon-Sat 9am-6pm', 'fa-building-columns'],
            ].map(([name, hours, icon]) => `
                <div class="flex items-center gap-3 cursor-pointer active:bg-gray-50 py-2">
                    <div class="w-10 h-10 rounded-full bg-accent text-primary flex items-center justify-center"><i class="fa-solid ${icon}"></i></div>
                    <div class="flex-1">
                        <p class="text-xs font-bold text-gray-700">${name}</p>
                        <p class="text-[10px] text-gray-400">${hours}</p>
                    </div>
                    <i class="fa-solid fa-map-pin text-primary text-sm"></i>
                </div>`).join('')}
            </div>`
    },
    contact: {
        title: 'Contact Us',
        html: `
            <div class="bg-white rounded-2xl p-5 shadow-sm space-y-4">
                <h3 class="font-bold text-gray-800 text-sm border-b pb-2">Call Us</h3>
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-full bg-accent text-primary flex items-center justify-center text-xl"><i class="fa-solid fa-phone"></i></div>
                    <div>
                        <p class="text-xs font-bold text-gray-700">Customer Service</p>
                        <p class="text-sm font-bold text-primary">1-800-935-9935</p>
                        <p class="text-[10px] text-gray-400">Available 24/7</p>
                    </div>
                </div>
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-full bg-accent text-primary flex items-center justify-center text-xl"><i class="fa-solid fa-credit-card"></i></div>
                    <div>
                        <p class="text-xs font-bold text-gray-700">Report Lost/Stolen Card</p>
                        <p class="text-sm font-bold text-primary">1-800-432-3117</p>
                        <p class="text-[10px] text-gray-400">Available 24/7</p>
                    </div>
                </div>
            </div>
            <div class="bg-white rounded-2xl p-5 shadow-sm space-y-4">
                <h3 class="font-bold text-gray-800 text-sm border-b pb-2">Message Us</h3>
                <textarea rows="3" placeholder="Type your message here..." class="w-full border border-gray-200 rounded-xl p-3 text-xs outline-none focus:border-primary resize-none text-gray-700 placeholder-gray-400"></textarea>
                <button class="w-full bg-primary text-white py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform">Send Message</button>
            </div>`
    }
};

function openSettingsPanel(key) {
    const config = settingsPanelContent[key];
    if (!config) return;

    document.getElementById('settings-panel-title').textContent = config.title;
    document.getElementById('settings-panel-body').innerHTML = config.html;

    // Fill in logged-in user details for profile panel
    if (key === 'profile' && currentUser) {
        const nameEl = document.querySelector('.profile-name-display');
        const userEl = document.querySelector('.profile-user-display');
        if (nameEl) nameEl.textContent = userData.name;
        if (userEl) userEl.textContent = currentUser;
    }

    const panel = document.getElementById('settings-panel-view');
    panel.classList.remove('translate-x-full');
    panel.classList.add('translate-x-0');
}

function closeSettingsPanel() {
    const panel = document.getElementById('settings-panel-view');
    panel.classList.remove('translate-x-0');
    panel.classList.add('translate-x-full');
}

function executeTransfer() {
    const amount = document.getElementById('transfer-amount-input').value;
    if (!amount || parseFloat(amount) <= 0) {
        return alert('Please enter a valid amount to transfer.');
    }
    alert(`Transfer of $${parseFloat(amount).toFixed(2)} has been submitted for review. You will receive a confirmation shortly.`);
    document.getElementById('transfer-amount-input').value = '';
    closeTransfer();
}
