// Contest Grid JavaScript

const API_BASE_URL = 'https://2fe3d087-ab3c-4da5-911c-c7d8a112a4c3-00-95ej998s15rr.kirk.replit.dev';
let currentTab = 'ongoing';

// Initialize contest grid
window.addEventListener('load', () => {
    console.log('Contest grid initialized');
    initializeTabs();
    loadContests();
});

// Initialize tab functionality
function initializeTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all tabs
            tabBtns.forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked tab
            btn.classList.add('active');
            
            // Update current tab
            currentTab = btn.dataset.tab;
            
            // Load contests for selected tab
            loadContests();
        });
    });
}

// Load contests based on current tab
async function loadContests() {
    const contestGrid = document.getElementById('contest-grid');
    const loadingSpinner = document.getElementById('loading-contests');
    
    if (!contestGrid) return;
    
    // Show loading
    if (loadingSpinner) loadingSpinner.style.display = 'block';
    
    try {
        // Fetch real contests from backend
        const response = await fetch(`${API_BASE_URL}/api/contests`, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch contests');
        }
        
        const contests = await response.json();
        
        // Filter contests based on tab
        const filteredContests = currentTab === 'ongoing' 
            ? contests.filter(c => c.status === 'active' || c.status === 'ongoing')
            : contests.filter(c => c.status === 'completed' || c.status === 'ended');
        
        // Render contests
        if (filteredContests.length === 0) {
            const emptyMessage = currentTab === 'ongoing' 
                ? 'No active contests at the moment. Check back soon!'
                : 'No completed contests yet.';
            contestGrid.innerHTML = `<p style="text-align: center; color: #666; padding: 2rem; grid-column: 1/-1;">${emptyMessage}</p>`;
        } else {
            // Add congratulations header for winners
            let html = '';
            if (currentTab === 'winners') {
                html += `
                    <div class="winners-header" style="grid-column: 1/-1;">
                        <h2>Congratulations</h2>
                        <p>to all these beautiful babies!</p>
                    </div>
                `;
            }
            html += filteredContests.map(contest => renderContestCard(contest)).join('');
            contestGrid.innerHTML = html;
        }
    } catch (error) {
        console.error('Error loading contests:', error);
        contestGrid.innerHTML = '<p style="text-align: center; color: #ef4444; padding: 2rem;">Failed to load contests. Please try again.</p>';
    } finally {
        // Hide loading
        if (loadingSpinner) loadingSpinner.style.display = 'none';
    }
}

// Render a single contest card
function renderContestCard(contest) {
    const isWinner = currentTab === 'winners';
    
    // For winners, use the winner's photo; for ongoing, use contest banner
    const imageUrl = isWinner 
        ? (contest.winner_image || contest.winner_photo || contest.image_url || 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&auto=format&fit=crop&q=60')
        : (contest.image_url || contest.banner_image || 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&auto=format&fit=crop&q=60');
    
    const prizeAmount = formatPrize(contest.prize_pool || 0);
    const contestantCount = contest.contestant_count || 0;
    const dateRange = formatDateRange(contest.start_date, contest.end_date);
    const category = contest.category || contest.gender || 'Contest';
    
    if (isWinner) {
        // Winner card layout
        return `
            <div class="contest-card-large winner-card" onclick="viewContest('${contest.id}')">
                <div class="date-badge">${dateRange}</div>
                <div class="contest-image">
                    <img src="${imageUrl}" alt="${contest.title}" onerror="this.src='https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&auto=format&fit=crop&q=60'">
                    <div class="winner-overlay">
                        <span class="category-label">${category}</span>
                    </div>
                </div>
                <div class="contest-card-info">
                    <div class="prize-badge-large">${prizeAmount}</div>
                    <div class="contest-stats-row">
                        <span>${contestantCount} contestants</span>
                    </div>
                </div>
            </div>
        `;
    } else {
        // Ongoing contest card layout
        return `
            <div class="contest-card-large ongoing-card" onclick="viewContest('${contest.id}')">
                <div class="date-badge">${dateRange}</div>
                <div class="contest-image">
                    <img src="${imageUrl}" alt="${contest.title}" onerror="this.src='https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&auto=format&fit=crop&q=60'">
                    <div class="winner-overlay">
                        <span class="category-label">${category}</span>
                    </div>
                </div>
                <div class="contest-card-info">
                    <div class="prize-badge-large">${prizeAmount}</div>
                    <div class="contest-stats-row">
                        <span>${contestantCount} contestants</span>
                    </div>
                </div>
            </div>
        `;
    }
}

// Format date range
function formatDateRange(startDate, endDate) {
    if (!startDate || !endDate) return 'Ongoing';
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const startMonth = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endMonth = end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    
    return `FROM ${startMonth.toUpperCase()} TO ${endMonth.toUpperCase()}`;
}

// Format prize amount
function formatPrize(amount) {
    const isWinner = currentTab === 'winners';
    const suffix = isWinner ? 'won' : 'cash prizes';
    
    if (amount >= 1000) {
        return `$${(amount / 1000).toFixed(3).replace(/\.?0+$/, '')} ${suffix}`;
    }
    return `$${amount} ${suffix}`;
}

// Calculate time left
function calculateTimeLeft(endDate) {
    if (!endDate) return 'Ongoing';
    
    const end = new Date(endDate);
    const now = new Date();
    const diff = end - now;
    
    if (diff <= 0) return 'Ended';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} left`;
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    return `${hours} hour${hours > 1 ? 's' : ''} left`;
}

// Get sample contests
function getSampleContests() {
    return [
        {
            id: '1',
            title: 'Halloween 🎃 Contest',
            image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&auto=format&fit=crop&q=60',
            stage: 'Qualification',
            prize: '$16,861+ cash prizes',
            timeLeft: '14 days left',
            contestants: 1667,
            status: 'ongoing'
        },
        {
            id: '2',
            title: 'Summer Beauty 🌞 Contest',
            image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600&auto=format&fit=crop&q=60',
            stage: 'Semifinals',
            prize: '$25,000+ cash prizes',
            timeLeft: '7 days left',
            contestants: 892,
            status: 'ongoing'
        },
        {
            id: '3',
            title: 'Winter Wonderland ❄️ Contest',
            image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=60',
            stage: 'Finals',
            prize: '$50,000+ cash prizes',
            timeLeft: '3 days left',
            contestants: 234,
            status: 'ongoing'
        },
        {
            id: '4',
            title: 'Spring Blossom 🌸 Contest',
            image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=600&auto=format&fit=crop&q=60',
            stage: 'Winner',
            prize: '$30,000 awarded',
            timeLeft: 'Completed',
            contestants: 1543,
            status: 'completed'
        },
        {
            id: '5',
            title: 'Autumn Elegance 🍂 Contest',
            image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=60',
            stage: 'Winner',
            prize: '$45,000 awarded',
            timeLeft: 'Completed',
            contestants: 2103,
            status: 'completed'
        },
        {
            id: '6',
            title: 'Holiday Magic ✨ Contest',
            image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600&auto=format&fit=crop&q=60',
            stage: 'Quarterfinals',
            prize: '$18,500+ cash prizes',
            timeLeft: '21 days left',
            contestants: 1234,
            status: 'ongoing'
        }
    ];
}

// View contest details
function viewContest(contestId) {
    console.log('Viewing contest:', contestId);
    // Navigate to contest detail page
    // window.location.href = `contestant.html?contest=${contestId}`;
}
