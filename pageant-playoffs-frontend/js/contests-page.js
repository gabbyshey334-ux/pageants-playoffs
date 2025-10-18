// Contests Page - Dynamic Functionality

let allContests = [];
let filteredContests = [];
let currentTab = 'ongoing';

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializePage();
    loadContests();
    setupEventListeners();
});

// Initialize page elements
function initializePage() {
    // Mobile navigation
    const navToggle = document.querySelector('.nav-toggle-new');
    const navLinks = document.querySelector('.nav-links-new');
    
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            this.classList.toggle('active');
        });
    }
}

// Setup event listeners
function setupEventListeners() {
    // Tab switching
    const tabButtons = document.querySelectorAll('.contests-tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.dataset.tab;
            switchTab(tab);
        });
    });

    // Search
    const searchInput = document.getElementById('contest-search');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }

    // Filters
    const categoryFilter = document.getElementById('category-filter');
    const prizeFilter = document.getElementById('prize-filter');
    const sortFilter = document.getElementById('sort-filter');

    if (categoryFilter) categoryFilter.addEventListener('change', applyFilters);
    if (prizeFilter) prizeFilter.addEventListener('change', applyFilters);
    if (sortFilter) sortFilter.addEventListener('change', applyFilters);
}

// Switch between tabs
function switchTab(tab) {
    currentTab = tab;
    
    // Update active tab button
    document.querySelectorAll('.contests-tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tab) {
            btn.classList.add('active');
        }
    });

    // Filter and display contests
    applyFilters();
}

// Load contests from API
async function loadContests() {
    const loadingElement = document.getElementById('loading-contests');
    const gridElement = document.getElementById('contests-grid');
    const emptyState = document.getElementById('empty-state');

    try {
        loadingElement.style.display = 'block';
        gridElement.innerHTML = '';
        emptyState.style.display = 'none';

        // Check if API is available
        if (typeof API_BASE_URL === 'undefined') {
            console.log('API not available, using mock data');
            allContests = getMockContests();
            displayContests(allContests);
            updateTabCounts();
            return;
        }

        const response = await fetch(`${API_BASE_URL}/api/contests`);
        
        if (response.ok) {
            const data = await response.json();
            allContests = data.contests || [];
        } else {
            allContests = getMockContests();
        }

        displayContests(allContests);
        updateTabCounts();

    } catch (error) {
        console.error('Error loading contests:', error);
        allContests = getMockContests();
        displayContests(allContests);
        updateTabCounts();
    } finally {
        loadingElement.style.display = 'none';
    }
}

// Display contests in grid
function displayContests(contests) {
    const gridElement = document.getElementById('contests-grid');
    const emptyState = document.getElementById('empty-state');
    const loadingElement = document.getElementById('loading-contests');

    loadingElement.style.display = 'none';

    if (!contests || contests.length === 0) {
        gridElement.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    gridElement.innerHTML = contests.map(contest => createContestCard(contest)).join('');

    // Add click handlers
    document.querySelectorAll('.contest-card').forEach(card => {
        card.addEventListener('click', function() {
            const contestId = this.dataset.contestId;
            window.location.href = `leaderboard.html?contest=${contestId}`;
        });
    });
}

// Create contest card HTML
function createContestCard(contest) {
    const daysLeft = calculateDaysLeft(contest.end_date);
    const badgeClass = getBadgeClass(contest.level);
    
    return `
        <div class="contest-card" data-contest-id="${contest.id}">
            <div class="contest-card-image">
                <img src="${contest.image || 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&auto=format&fit=crop&q=60'}" alt="${contest.title}">
                <div class="contest-badge ${badgeClass}">${contest.level || 'Qualification'}</div>
            </div>
            <div class="contest-card-content">
                <h3 class="contest-card-title">${contest.title}</h3>
                <div class="contest-prize">
                    <span class="prize-icon">💰</span>
                    <span class="prize-amount">${formatCurrency(contest.prize_pool)}+ cash prizes</span>
                </div>
                <div class="contest-stats">
                    <div class="contest-stat">
                        <svg class="contest-stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        <span>${daysLeft} days left</span>
                    </div>
                    <span>•</span>
                    <div class="contest-stat">
                        <svg class="contest-stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                        <span>${contest.contestants || 0} contestants</span>
                    </div>
                </div>
                <div class="contest-cta">
                    <button class="contest-cta-btn">View Contest</button>
                </div>
            </div>
        </div>
    `;
}

// Apply filters and search
function applyFilters() {
    const searchTerm = document.getElementById('contest-search')?.value.toLowerCase() || '';
    const category = document.getElementById('category-filter')?.value || 'all';
    const prizeRange = document.getElementById('prize-filter')?.value || 'all';
    const sortBy = document.getElementById('sort-filter')?.value || 'ending-soon';

    // Filter by tab
    let filtered = allContests.filter(contest => {
        if (currentTab === 'ongoing') {
            return contest.is_active === true || contest.status === 'ongoing';
        } else {
            return contest.status === 'completed';
        }
    });

    // Filter by search
    if (searchTerm) {
        filtered = filtered.filter(contest => 
            contest.title.toLowerCase().includes(searchTerm) ||
            (contest.category && contest.category.toLowerCase().includes(searchTerm))
        );
    }

    // Filter by category
    if (category !== 'all') {
        filtered = filtered.filter(contest => contest.category === category);
    }

    // Filter by prize range
    if (prizeRange !== 'all') {
        filtered = filtered.filter(contest => {
            const prize = contest.prize_pool || 0;
            if (prizeRange === '0-1000') return prize < 1000;
            if (prizeRange === '1000-5000') return prize >= 1000 && prize < 5000;
            if (prizeRange === '5000-10000') return prize >= 5000 && prize < 10000;
            if (prizeRange === '10000+') return prize >= 10000;
            return true;
        });
    }

    // Sort
    filtered = sortContests(filtered, sortBy);

    filteredContests = filtered;
    displayContests(filtered);
}

// Sort contests
function sortContests(contests, sortBy) {
    const sorted = [...contests];
    
    switch(sortBy) {
        case 'ending-soon':
            return sorted.sort((a, b) => new Date(a.end_date) - new Date(b.end_date));
        case 'newest':
            return sorted.sort((a, b) => new Date(b.start_date) - new Date(a.start_date));
        case 'prize-high':
            return sorted.sort((a, b) => (b.prize_pool || 0) - (a.prize_pool || 0));
        case 'most-popular':
            return sorted.sort((a, b) => (b.contestants || 0) - (a.contestants || 0));
        default:
            return sorted;
    }
}

// Handle search
function handleSearch(event) {
    applyFilters();
}

// Update tab counts
function updateTabCounts() {
    const ongoingCount = allContests.filter(c => c.is_active === true || c.status === 'ongoing').length;
    const winnersCount = allContests.filter(c => c.status === 'completed').length;

    const ongoingElement = document.getElementById('ongoing-count');
    const winnersElement = document.getElementById('winners-count');

    if (ongoingElement) ongoingElement.textContent = ongoingCount;
    if (winnersElement) winnersElement.textContent = winnersCount;
}

// Helper functions
function calculateDaysLeft(endDate) {
    const end = new Date(endDate);
    const now = new Date();
    const diff = end - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
}

function getBadgeClass(stage) {
    if (stage === 'national') return 'finals';
    return 'qualification';
}

function formatCurrency(amount) {
    if (amount >= 1000) {
        return '$' + (amount / 1000).toFixed(0) + 'K';
    }
    return '$' + amount;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Mock data for testing
function getMockContests() {
    return [
        {
            id: 1,
            title: 'Halloween 🎃 Contest',
            category: 'kids',
            prize_pool: 17015,
            contestants: 1922,
            is_active: true,
            status: 'ongoing',
            level: 'city',
            start_date: '2024-10-01',
            end_date: '2024-10-31',
            image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&auto=format&fit=crop&q=60'
        },
        {
            id: 2,
            title: 'Miss Beauty Queen 2024',
            category: 'adult',
            prize_pool: 25000,
            contestants: 3456,
            is_active: true,
            status: 'ongoing',
            level: 'national',
            start_date: '2024-09-15',
            end_date: '2024-11-15',
            image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop&q=60'
        },
        {
            id: 3,
            title: 'Cutest Baby Contest',
            category: 'baby',
            prize_pool: 5000,
            contestants: 892,
            is_active: true,
            status: 'ongoing',
            level: 'city',
            start_date: '2024-10-10',
            end_date: '2024-11-10',
            image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600&auto=format&fit=crop&q=60'
        },
        {
            id: 4,
            title: 'Teen Star Competition',
            category: 'teen',
            prize_pool: 15000,
            contestants: 2134,
            is_active: true,
            status: 'ongoing',
            level: 'state',
            start_date: '2024-10-05',
            end_date: '2024-11-20',
            image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=600&auto=format&fit=crop&q=60'
        },
        {
            id: 5,
            title: 'Perfect Couple Contest',
            category: 'couple',
            prize_pool: 10000,
            contestants: 567,
            is_active: true,
            status: 'ongoing',
            level: 'state',
            start_date: '2024-10-01',
            end_date: '2024-11-30',
            image: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=600&auto=format&fit=crop&q=60'
        },
        {
            id: 6,
            title: 'Adorable Pets Showdown',
            category: 'pet',
            prize_pool: 8000,
            contestants: 1234,
            is_active: true,
            status: 'ongoing',
            level: 'city',
            start_date: '2024-10-12',
            end_date: '2024-11-12',
            image: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=600&auto=format&fit=crop&q=60'
        }
    ];
}