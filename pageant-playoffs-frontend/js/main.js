// Main Application JavaScript

const API_BASE_URL = 'https://2fe3d087-ab3c-4da5-911c-c7d8a112a4c3-00-95ej998s15rr.kirk.replit.dev';

// Application state
let appState = {
    contests: [],
    filteredContests: [],
    stats: {
        totalVotes: 0,
        activeContests: 0,
        prizePools: 0
    },
    filters: {
        level: '',
        location: ''
    },
    user: null,
    isLoading: false
};

// Initialize app - NO automatic reloads
window.addEventListener('load', () => {
    console.log('PageantPlayoffs loaded - no auto-reload');
    
    // Initialize UI components only
    initializeNavigation();
    initializeFilters();
    initializeModals();
    
    // Load data without refresh
    loadInitialData();
    setupScrollAnimations();
    updateCountdownTimers();
});

// Check user authentication
async function checkAuth() {
    const token = localStorage.getItem('token');
    if (token) {
        try {
            const user = await api.auth.getCurrentUser();
            appState.user = user;
            updateAuthUI();
        } catch (error) {
            console.error('Auth check failed:', error);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
    }
}

// Update authentication UI
function updateAuthUI() {
    const loginLink = document.querySelector('.nav-link--login');
    const userInfo = document.querySelector('.user-info');
    
    if (appState.user) {
        if (loginLink) {
            loginLink.textContent = appState.user.name || 'Profile';
            loginLink.href = '#profile';
        }
        
        // Add user menu
        if (!userInfo) {
            const navLinks = document.querySelector('.nav-links');
            if (navLinks) {
                const userMenu = document.createElement('div');
                userMenu.className = 'user-info';
                userMenu.innerHTML = `
                    <button class="btn btn--outline">${appState.user.name || 'Profile'}</button>
                    <div class="user-dropdown">
                        <a href="#profile">My Profile</a>
                        ${appState.user.is_admin ? '<a href="admin.html">Admin Dashboard</a>' : ''}
                        <a href="#" onclick="logout()">Logout</a>
                    </div>
                `;
                navLinks.appendChild(userMenu);
            }
        }
    }
}

// Initialize navigation
function initializeNavigation() {
    // Mobile menu toggle
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
    
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Initialize filters
function initializeFilters() {
    const levelFilter = document.getElementById('level-filter');
    const locationFilter = document.getElementById('location-filter');
    const clearButton = document.querySelector('.filter-bar .btn--secondary');
    
    if (levelFilter) {
        levelFilter.addEventListener('change', handleFilterChange);
    }
    
    if (locationFilter) {
        locationFilter.addEventListener('input', utils.debounce(handleFilterChange, 300));
    }
    
    if (clearButton) {
        clearButton.addEventListener('click', clearFilters);
    }
}

// Handle filter changes
function handleFilterChange() {
    const levelFilter = document.getElementById('level-filter');
    const locationFilter = document.getElementById('location-filter');
    
    appState.filters = {
        level: levelFilter?.value || '',
        location: locationFilter?.value || ''
    };
    
    filterContests();
}

// Clear filters
function clearFilters() {
    const levelFilter = document.getElementById('level-filter');
    const locationFilter = document.getElementById('location-filter');
    
    if (levelFilter) levelFilter.value = '';
    if (locationFilter) locationFilter.value = '';
    
    appState.filters = { level: '', location: '' };
    filterContests();
}

// Filter contests
function filterContests() {
    const { level, location } = appState.filters;
    
    appState.filteredContests = appState.contests.filter(contest => {
        const matchesLevel = !level || contest.level === level;
        const matchesLocation = !location || 
            contest.location.toLowerCase().includes(location.toLowerCase()) ||
            contest.title.toLowerCase().includes(location.toLowerCase());
        
        return matchesLevel && matchesLocation;
    });
    
    renderContests();
}

// Initialize modals
function initializeModals() {
    // Vote modal
    const voteModal = document.getElementById('vote-modal');
    const voteModalClose = document.querySelector('.modal-close');
    
    if (voteModalClose) {
        voteModalClose.addEventListener('click', () => {
            voteModal?.classList.remove('active');
        });
    }
    
    // Close modal on backdrop click
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });
}

// Load initial data
async function loadInitialData() {
    try {
        appState.isLoading = true;
        
        // Load contests
        await loadContests();
        
        // Load stats
        await loadStats();
        
        // Load vote packs (for modal)
        await loadVotePacks();
        
    } catch (error) {
        console.error('Error loading initial data:', error);
        utils.showToast('Failed to load data. Please refresh the page.', 'error');
    } finally {
        appState.isLoading = false;
    }
}

// Load contests
async function loadContests() {
    try {
        const contestsContainer = document.getElementById('contests-grid');
        if (contestsContainer) {
            utils.showLoading(contestsContainer);
        }
        
        // Fetch from real backend
        const response = await fetch(`${API_BASE_URL}/api/contests`, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch contests');
        }
        
        const data = await response.json();
        appState.contests = Array.isArray(data) ? data : (data.contests || []);
        appState.filteredContests = appState.contests;
        
        renderContests();
        
    } catch (error) {
        console.error('Error loading contests:', error);
        // Show sample data if backend fails
        appState.contests = [];
        appState.filteredContests = [];
        renderContests();
    }
}

// Load stats
async function loadStats() {
    try {
        // Try to fetch stats from backend
        const response = await fetch(`${API_BASE_URL}/api/stats`, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            appState.stats = {
                totalVotes: data.total_votes || data.totalVotes || 0,
                activeContests: data.active_contests || data.activeContests || 0,
                prizePools: data.total_prize_pool || data.prizePools || 0
            };
        } else {
            // Calculate stats from contests if API fails
            const totalVotes = appState.contests.reduce((sum, contest) => sum + (contest.total_votes || contest.totalVotes || 0), 0);
            const activeContests = appState.contests.filter(c => c.status === 'active').length;
            const prizePools = appState.contests.reduce((sum, contest) => sum + (contest.prize_pool || contest.prizePool || 0), 0);
            
            appState.stats = {
                totalVotes,
                activeContests,
                prizePools
            };
        }
        
        renderStats();
        
    } catch (error) {
        console.error('Error loading stats:', error);
        // Use default stats if everything fails
        appState.stats = {
            totalVotes: 0,
            activeContests: 0,
            prizePools: 0
        };
        renderStats();
    }
}

// Load vote packs
async function loadVotePacks() {
    try {
        const votePacks = await api.voting.getVotePacks();
        renderVotePacks(votePacks);
    } catch (error) {
        console.error('Error loading vote packs:', error);
    }
}

// Render contests
function renderContests() {
    const container = document.getElementById('contests-grid');
    if (!container) return;
    
    utils.hideLoading(container);
    
    if (appState.filteredContests.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No contests found</h3>
                <p>Try adjusting your filters or check back later!</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = appState.filteredContests.map(contest => `
        <div class="contest-card animate-on-scroll" onclick="openContest(${contest.id})">
            <img src="${contest.image || '/assets/placeholder-contest.jpg'}" alt="${contest.title}" class="contest-image">
            <div class="contest-content">
                <div class="contest-meta">
                    <h3 class="contest-title">${contest.title}</h3>
                    <span class="contest-badge contest-badge--${contest.level}">${contest.level}</span>
                </div>
                
                <div class="contest-stats">
                    <div class="contest-stat">
                        <span>👥 ${contest.contestantCount || 0} contestants</span>
                    </div>
                    <div class="contest-stat">
                        <span>🗳️ ${utils.formatNumber(contest.totalVotes || 0)} votes</span>
                    </div>
                </div>
                
                <div class="contest-prize">${utils.formatCurrency(contest.prizePool || 0)}</div>
                
                <div class="contest-countdown">
                    <span>⏰ Ends in:</span>
                    <span class="countdown-timer" data-end="${contest.endDate}">
                        ${utils.formatTimeRemaining(new Date(contest.endDate) - new Date())}
                    </span>
                </div>
            </div>
        </div>
    `).join('');
    
    // Update countdown timers
    updateCountdownTimers();
}

// Render stats
function renderStats() {
    const totalVotesEl = document.getElementById('total-votes');
    const activeContestsEl = document.getElementById('active-contests');
    const prizePoolsEl = document.getElementById('prize-pools');
    
    if (totalVotesEl) {
        animateNumber(totalVotesEl, 0, appState.stats.totalVotes);
    }
    if (activeContestsEl) {
        animateNumber(activeContestsEl, 0, appState.stats.activeContests);
    }
    if (prizePoolsEl) {
        animateNumber(prizePoolsEl, 0, appState.stats.prizePools, true);
    }
}

// Render vote packs
function renderVotePacks(votePacks) {
    const container = document.getElementById('vote-packs');
    if (!container || !votePacks) return;
    
    container.innerHTML = votePacks.map(pack => `
        <div class="vote-pack ${pack.popular ? 'vote-pack--popular' : ''} ${pack.bestValue ? 'vote-pack--best-value' : ''}" 
             onclick="selectVotePack(${pack.id})">
            <div class="vote-pack-votes">${utils.formatNumber(pack.votes)}</div>
            <div class="vote-pack-price">${utils.formatCurrency(pack.price)}</div>
            <div class="vote-pack-per-vote">${utils.formatCurrency(pack.price / pack.votes)} per vote</div>
            <button class="btn btn--primary">Select</button>
        </div>
    `).join('');
}

// Animate numbers
function animateNumber(element, start, end, isCurrency = false) {
    const duration = 2000;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = Math.floor(start + (end - start) * progress);
        element.textContent = isCurrency ? utils.formatCurrency(current) : utils.formatNumber(current);
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Update countdown timers
function updateCountdownTimers() {
    const timers = document.querySelectorAll('.countdown-timer');
    
    timers.forEach(timer => {
        const endTime = new Date(timer.dataset.end);
        const now = new Date();
        const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
        
        timer.textContent = utils.formatTimeRemaining(remaining);
        
        if (remaining === 0) {
            timer.textContent = 'Ended';
            timer.style.color = '#ef4444';
        }
    });
}

// Setup real-time updates - DISABLED to prevent page reloading
function setupRealTimeUpdates() {
    // Real-time updates are disabled to prevent constant page reloading
    console.log('Real-time updates disabled');
}

// Setup scroll animations
function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in-up');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        observer.observe(el);
    });
}

// Open contest
function openContest(contestId) {
    window.location.href = `/contest.html?id=${contestId}`;
}

// Open vote modal
function openVoteModal(contestantId) {
    const modal = document.getElementById('vote-modal');
    if (modal) {
        modal.classList.add('active');
        modal.dataset.contestantId = contestantId;
    }
}

// Select vote pack
function selectVotePack(packId) {
    const modal = document.getElementById('vote-modal');
    const contestantId = modal?.dataset.contestantId;
    
    if (!contestantId) return;
    
    // Redirect to payment flow
    window.location.href = `/payment.html?pack=${packId}&contestant=${contestantId}`;
}

// Logout
async function logout() {
    try {
        await api.auth.logout();
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
    }
}

// Export functions for global use
window.openContest = openContest;
window.openVoteModal = openVoteModal;
window.selectVotePack = selectVotePack;
window.logout = logout;
