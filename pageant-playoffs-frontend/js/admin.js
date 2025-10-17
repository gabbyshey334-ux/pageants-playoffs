// Admin Dashboard JavaScript

let adminState = {
    stats: {},
    contests: [],
    contestants: [],
    users: [],
    payments: [],
    currentTab: 'dashboard',
    charts: {}
};

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', async () => {
    // Check admin access
    if (!checkAdminAccess()) return;
    
    // Initialize dashboard
    await initializeAdminDashboard();
});

// Check admin access
function checkAdminAccess() {
    const user = auth.getCurrentUser();
    if (!user || !user.is_admin) {
        window.location.href = '/';
        return false;
    }
    return true;
}

// Initialize admin dashboard
async function initializeAdminDashboard() {
    try {
        // Setup navigation
        setupNavigation();
        
        // Load initial data
        await loadAdminStats();
        await loadContests();
        await loadContestants();
        await loadUsers();
        await loadPayments();
        
        // Setup interactions
        setupInteractions();
        
    } catch (error) {
        console.error('Error initializing admin dashboard:', error);
        utils.showToast('Failed to load admin dashboard', 'error');
    }
}

// Setup navigation
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = item.dataset.tab;
            switchTab(tab);
        });
    });
}

// Switch tab
function switchTab(tabName) {
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Update active tab
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    adminState.currentTab = tabName;
    
    // Load tab-specific data
    switch (tabName) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'contests':
            loadContests();
            break;
        case 'contestants':
            loadContestants();
            break;
        case 'users':
            loadUsers();
            break;
        case 'payments':
            loadPayments();
            break;
    }
}

// Load admin stats
async function loadAdminStats() {
    try {
        const stats = await api.admin.getStats();
        adminState.stats = stats;
        
        renderStats(stats);
        
    } catch (error) {
        console.error('Error loading admin stats:', error);
    }
}

// Render stats
function renderStats(stats) {
    const elements = {
        'total-revenue': stats.totalRevenue || 0,
        'total-users': stats.totalUsers || 0,
        'total-contests': stats.totalContests || 0,
        'total-votes': stats.totalVotes || 0
    };
    
    Object.entries(elements).forEach(([id, value]) => {
        const el = document.getElementById(id);
        if (el) {
            if (id === 'total-revenue') {
                el.textContent = utils.formatCurrency(value);
            } else {
                el.textContent = utils.formatNumber(value);
            }
        }
    });
}

// Load contests
async function loadContests() {
    try {
        const contests = await api.admin.getAllContests();
        adminState.contests = contests;
        
        renderContestsTable(contests);
        
    } catch (error) {
        console.error('Error loading contests:', error);
    }
}

// Render contests table
function renderContestsTable(contests) {
    const tbody = document.getElementById('contests-table');
    if (!tbody) return;
    
    tbody.innerHTML = contests.map(contest => `
        <tr>
            <td>${contest.title}</td>
            <td><span class="status-badge ${contest.level}">${contest.level}</span></td>
            <td>${utils.formatCurrency(contest.prizePool)}</td>
            <td>${contest.contestantCount || 0}</td>
            <td><span class="status-badge ${contest.status}">${contest.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn--small btn--view" onclick="viewContest(${contest.id})">View</button>
                    <button class="btn btn--small btn--edit" onclick="editContest(${contest.id})">Edit</button>
                    <button class="btn btn--small btn--delete" onclick="deleteContest(${contest.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Load contestants
async function loadContestants() {
    try {
        const contestants = await api.admin.getContestants();
        adminState.contestants = contestants;
        
        renderContestantsTable(contestants);
        
    } catch (error) {
        console.error('Error loading contestants:', error);
    }
}

// Render contestants table
function renderContestantsTable(contestants) {
    const tbody = document.getElementById('contestants-table');
    if (!tbody) return;
    
    tbody.innerHTML = contestants.map(contestant => `
        <tr>
            <td>${contestant.name}</td>
            <td>${contestant.contestTitle}</td>
            <td>${utils.formatNumber(contestant.votes)}</td>
            <td>#${contestant.rank || 1}</td>
            <td><span class="status-badge active">Active</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn--small btn--view" onclick="viewContestant(${contestant.id})">View</button>
                    <button class="btn btn--small btn--edit" onclick="editContestant(${contestant.id})">Edit</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Load users
async function loadUsers() {
    try {
        const users = await api.admin.getUsers();
        adminState.users = users;
        
        renderUsersTable(users);
        
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

// Render users table
function renderUsersTable(users) {
    const tbody = document.getElementById('users-table');
    if (!tbody) return;
    
    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${utils.formatCurrency(user.totalSpent || 0)}</td>
            <td>${user.votesCast || 0}</td>
            <td><span class="status-badge active">Active</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn--small btn--view" onclick="viewUser(${user.id})">View</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Load payments
async function loadPayments() {
    try {
        const payments = await api.payment.getPaymentHistory();
        adminState.payments = payments;
        
        renderPaymentsTable(payments);
        
    } catch (error) {
        console.error('Error loading payments:', error);
    }
}

// Render payments table
function renderPaymentsTable(payments) {
    const tbody = document.getElementById('payments-table');
    if (!tbody) return;
    
    tbody.innerHTML = payments.map(payment => `
        <tr>
            <td>${payment.transactionId}</td>
            <td>${payment.userName}</td>
            <td>${utils.formatCurrency(payment.amount)}</td>
            <td>${utils.formatNumber(payment.votes)}</td>
            <td><span class="status-badge ${payment.status}">${payment.status}</span></td>
            <td>${new Date(payment.createdAt).toLocaleDateString()}</td>
        </tr>
    `).join('');
}

// Setup interactions
function setupInteractions() {
    // Create contest modal
    const createContestForm = document.getElementById('create-contest-form');
    if (createContestForm) {
        createContestForm.addEventListener('submit', handleCreateContest);
    }
    
    // Bulk upload modal
    const bulkUploadForm = document.getElementById('bulk-upload-form');
    if (bulkUploadForm) {
        bulkUploadForm.addEventListener('submit', handleBulkUpload);
    }
    
    // Search functionality
    const userSearch = document.getElementById('user-search');
    if (userSearch) {
        userSearch.addEventListener('input', utils.debounce(handleUserSearch, 300));
    }
    
    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(button => {
        button.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('active');
        });
    });
}

// Handle create contest
async function handleCreateContest(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const contestData = {
        title: document.getElementById('contest-title').value,
        level: document.getElementById('contest-level').value,
        description: document.getElementById('contest-description').value,
        prizePool: parseFloat(document.getElementById('prize-pool').value),
        endDate: document.getElementById('end-date').value
    };
    
    try {
        await api.admin.createContest(contestData);
        utils.showToast('Contest created successfully!');
        document.getElementById('create-contest-modal').classList.remove('active');
        await loadContests();
        
    } catch (error) {
        console.error('Error creating contest:', error);
        utils.showToast('Failed to create contest', 'error');
    }
}

// Handle bulk upload
async function handleBulkUpload(event) {
    event.preventDefault();
    
    const contestId = document.getElementById('contest-select').value;
    const fileInput = document.getElementById('csv-file');
    const file = fileInput.files[0];
    
    if (!file) return;
    
    try {
        await api.admin.uploadContestants(contestId, file);
        utils.showToast('Contestants uploaded successfully!');
        document.getElementById('bulk-upload-modal').classList.remove('active');
        await loadContestants();
        
    } catch (error) {
        console.error('Error uploading contestants:', error);
        utils.showToast('Failed to upload contestants', 'error');
    }
}

// Handle user search
function handleUserSearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    const filteredUsers = adminState.users.filter(user => 
        user.name.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm)
    );
    
    renderUsersTable(filteredUsers);
}

// Action functions
function createNewContest() {
    document.getElementById('create-contest-modal').classList.add('active');
}

function bulkUploadContestants() {
    document.getElementById('bulk-upload-modal').classList.add('active');
    loadContestSelect();
}

function loadContestSelect() {
    const select = document.getElementById('contest-select');
    if (!select) return;
    
    select.innerHTML = adminState.contests.map(contest => 
        `<option value="${contest.id}">${contest.title}</option>`
    ).join('');
}

function viewContest(id) {
    window.open(`/contest.html?id=${id}`, '_blank');
}

function editContest(id) {
    // Implement edit functionality
    utils.showToast('Edit contest feature coming soon!');
}

async function deleteContest(id) {
    if (confirm('Are you sure you want to delete this contest?')) {
        try {
            await api.admin.deleteContest(id);
            utils.showToast('Contest deleted successfully!');
            await loadContests();
        } catch (error) {
            console.error('Error deleting contest:', error);
            utils.showToast('Failed to delete contest', 'error');
        }
    }
}

function viewContestant(id) {
    window.open(`/contestant.html?id=${id}`, '_blank');
}

function editContestant(id) {
    // Implement edit functionality
    utils.showToast('Edit contestant feature coming soon!');
}

function viewUser(id) {
    // Implement view user functionality
    utils.showToast('View user feature coming soon!');
}

// Load dashboard data
async function loadDashboardData() {
    await loadAdminStats();
    renderRecentActivity();
}

// Render recent activity
function renderRecentActivity() {
    const container = document.getElementById('recent-activity');
    if (!container) return;
    
    const activities = [
        { title: 'New contest created', time: '2 minutes ago', icon: '🏆' },
        { title: 'Payment received', time: '5 minutes ago', icon: '💳' },
        { title: 'User registered', time: '10 minutes ago', icon: '👤' },
        { title: 'Contestant uploaded', time: '15 minutes ago', icon: '👥' }
    ];
    
    container.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">${activity.icon}</div>
            <div class="activity-content">
                <div class="activity-title">${activity.title}</div>
                <div class="activity-time">${activity.time}</div>
            </div>
        </div>
    `).join('');
}

// Export admin functions
window.admin = {
    switchTab,
    createNewContest,
    bulkUploadContestants,
    viewContest,
    editContest,
    deleteContest,
    viewContestant,
    editContestant,
    viewUser
};
