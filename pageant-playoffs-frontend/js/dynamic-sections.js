// Dynamic Sections JavaScript

const API_BASE_URL = 'https://2fe3d087-ab3c-4da5-911c-c7d8a112a4c3-00-95ej998s15rr.kirk.replit.dev';

// Initialize all dynamic sections
window.addEventListener('load', () => {
    initializeDynamicSections();
});

function initializeDynamicSections() {
    loadPrizePoolDisplay();
    loadContestsCarousel();
    startCountdownTimer();
    loadFeaturedContestants();
    loadVotePacks();
    loadRecentActivity();
    loadWinnerShowcase();
}

// 1. Dynamic Prize Pool Display
async function loadPrizePoolDisplay() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/prizes`);
        const data = await response.json();
        
        document.getElementById('total-prize-pool').textContent = formatCurrency(data.total || 0);
        document.getElementById('current-contest-prize').textContent = formatCurrency(data.current || 0);
        document.getElementById('next-tier-prize').textContent = formatCurrency(data.next || 0);
    } catch (error) {
        console.error('Error loading prize pool:', error);
        // Fallback values
        document.getElementById('total-prize-pool').textContent = '$47,250';
        document.getElementById('current-contest-prize').textContent = '$13,910';
        document.getElementById('next-tier-prize').textContent = '$25,000';
    }
}

// 2. Active Contests Carousel
async function loadContestsCarousel() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/contests/active`);
        const contests = await response.json();
        
        const carousel = document.getElementById('contests-carousel');
        if (contests.length === 0) {
            carousel.innerHTML = '<p style="text-align: center; color: #666;">No active contests</p>';
            return;
        }
        
        carousel.innerHTML = contests.slice(0, 3).map(contest => `
            <div class="contest-card-mini">
                <img src="${contest.image_url || 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=300&auto=format&fit=crop&q=60'}" alt="${contest.title}">
                <div class="contest-mini-info">
                    <h4>${contest.title}</h4>
                    <p>${formatCurrency(contest.prize_pool)} • ${contest.contestant_count} contestants</p>
                </div>
            </div>
        `).join('');
    } catch (error) {
        // Fallback sample contests
        const sampleContests = [
            {title: "Halloween Contest", prize_pool: 13910, contestant_count: 2507, image_url: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=300&auto=format&fit=crop&q=60"},
            {title: "Summer Beauty", prize_pool: 25000, contestant_count: 892, image_url: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=300&auto=format&fit=crop&q=60"},
            {title: "Winter Wonderland", prize_pool: 50000, contestant_count: 234, image_url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=60"}
        ];
        
        document.getElementById('contests-carousel').innerHTML = sampleContests.map(contest => `
            <div class="contest-card-mini">
                <img src="${contest.image_url}" alt="${contest.title}">
                <div class="contest-mini-info">
                    <h4>${contest.title}</h4>
                    <p>${formatCurrency(contest.prize_pool)} • ${contest.contestant_count} contestants</p>
                </div>
            </div>
        `).join('');
    }
}

// 3. Countdown Timer
function startCountdownTimer() {
    // Set countdown to next contest end (example: 3 days from now)
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 3);
    
    function updateCountdown() {
        const now = new Date();
        const diff = endDate - now;
        
        if (diff <= 0) {
            document.getElementById('countdown-days').textContent = '00';
            document.getElementById('countdown-hours').textContent = '00';
            document.getElementById('countdown-minutes').textContent = '00';
            document.getElementById('countdown-seconds').textContent = '00';
            return;
        }
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        document.getElementById('countdown-days').textContent = days.toString().padStart(2, '0');
        document.getElementById('countdown-hours').textContent = hours.toString().padStart(2, '0');
        document.getElementById('countdown-minutes').textContent = minutes.toString().padStart(2, '0');
        document.getElementById('countdown-seconds').textContent = seconds.toString().padStart(2, '0');
    }
    
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// 4. Featured Contestants
async function loadFeaturedContestants() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/contestants/featured`);
        const contestants = await response.json();
        
        const grid = document.getElementById('featured-contestants');
        if (contestants.length === 0) {
            grid.innerHTML = '<p style="text-align: center; color: #666;">No featured contestants</p>';
            return;
        }
        
        grid.innerHTML = contestants.slice(0, 6).map(contestant => `
            <div class="contestant-card" onclick="viewContestant('${contestant.id}')">
                <img src="${contestant.image_url || 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=300&auto=format&fit=crop&q=60'}" alt="${contestant.name}" class="contestant-image">
                <div class="contestant-info">
                    <h3 class="contestant-name">${contestant.name}</h3>
                    <div class="contestant-stats">
                        <span>${contestant.votes || 0} votes</span>
                        <span>${contestant.contest_name || 'Contest'}</span>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        // Fallback sample contestants
        const sampleContestants = [
            {name: "Emma Johnson", votes: 1234, contest_name: "City Beauty", image_url: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=300&auto=format&fit=crop&q=60"},
            {name: "Sophia Davis", votes: 892, contest_name: "State Elegance", image_url: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=300&auto=format&fit=crop&q=60"},
            {name: "Olivia Brown", votes: 567, contest_name: "National Finals", image_url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=60"}
        ];
        
        document.getElementById('featured-contestants').innerHTML = sampleContestants.map(contestant => `
            <div class="contestant-card" onclick="viewContestant('1')">
                <img src="${contestant.image_url}" alt="${contestant.name}" class="contestant-image">
                <div class="contestant-info">
                    <h3 class="contestant-name">${contestant.name}</h3>
                    <div class="contestant-stats">
                        <span>${contestant.votes} votes</span>
                        <span>${contestant.contest_name}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

// 5. Vote Packs
function loadVotePacks() {
    const votePacks = [
        {id: 1, name: "Starter", votes: 150, price: 3.99, popular: false, bestValue: false},
        {id: 2, name: "Value", votes: 400, price: 7.99, popular: false, bestValue: false},
        {id: 3, name: "Popular", votes: 1000, price: 12.99, popular: true, bestValue: false},
        {id: 4, name: "Power", votes: 2000, price: 24.99, popular: false, bestValue: false},
        {id: 5, name: "Elite", votes: 5000, price: 49.99, popular: false, bestValue: true}
    ];
    
    document.getElementById('vote-packs-grid').innerHTML = votePacks.map(pack => `
        <div class="vote-pack-card ${pack.popular ? 'popular' : ''} ${pack.bestValue ? 'best-value' : ''}" onclick="selectVotePack(${pack.id})">
            <div class="pack-votes">${pack.votes.toLocaleString()}</div>
            <div class="pack-name">${pack.name} Pack</div>
            <div class="pack-price">$${pack.price}</div>
            <div class="pack-savings">Save ${calculateSavings(pack)}%</div>
            ${pack.popular ? '<div class="popular-badge">Popular</div>' : ''}
            ${pack.bestValue ? '<div class="best-value-badge">Best Value</div>' : ''}
        </div>
    `).join('');
}

// 6. Recent Activity
function loadRecentActivity() {
    const activities = [
        {user: "Sarah M.", action: "voted for", target: "Emma Johnson", time: "2 minutes ago", avatar: "https://i.pravatar.cc/40?img=5"},
        {user: "John D.", action: "purchased", target: "1000 votes pack", time: "5 minutes ago", avatar: "https://i.pravatar.cc/40?img=10"},
        {user: "Lisa K.", action: "joined", target: "Halloween Contest", time: "8 minutes ago", avatar: "https://i.pravatar.cc/40?img=15"},
        {user: "Mike R.", action: "won", target: "City Finals - $2,500", time: "12 minutes ago", avatar: "https://i.pravatar.cc/40?img=20"},
        {user: "Anna L.", action: "shared", target: "contest on social media", time: "15 minutes ago", avatar: "https://i.pravatar.cc/40?img=25"}
    ];
    
    document.getElementById('recent-activity').innerHTML = activities.map(activity => `
        <div class="activity-item">
            <img src="${activity.avatar}" alt="${activity.user}" class="activity-avatar">
            <div class="activity-text">
                <strong>${activity.user}</strong> ${activity.action} <strong>${activity.target}</strong>
            </div>
            <div class="activity-time">${activity.time}</div>
        </div>
    `).join('');
}

// 7. Winner Showcase
function loadWinnerShowcase() {
    const winners = [
        {name: "Ava Thompson", contest: "National Finals", prize: "$25,000", image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=300&auto=format&fit=crop&q=60"},
        {name: "Liam Wilson", contest: "State Championship", prize: "$15,000", image: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=300&auto=format&fit=crop&q=60"},
        {name: "Sophia Martinez", contest: "City Finals", prize: "$8,500", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=60"}
    ];
    
    document.getElementById('winner-showcase').innerHTML = winners.map(winner => `
        <div class="winner-card">
            <img src="${winner.image}" alt="${winner.name}" class="winner-image">
            <div class="winner-info">
                <h3 class="winner-name">${winner.name}</h3>
                <div class="winner-contest">${winner.contest}</div>
                <div class="winner-prize">${winner.prize}</div>
            </div>
        </div>
    `).join('');
}

// Helper functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

function calculateSavings(pack) {
    const basePrice = 3.99;
    const baseVotes = 150;
    const baseRate = basePrice / baseVotes;
    const currentRate = pack.price / pack.votes;
    const savings = ((baseRate - currentRate) / baseRate) * 100;
    return Math.round(savings);
}

function viewContestant(id) {
    window.location.href = `contestant.html?id=${id}`;
}

function selectVotePack(id) {
    // Handle vote pack selection
    console.log('Selected vote pack:', id);
    // This would open the payment modal
}
