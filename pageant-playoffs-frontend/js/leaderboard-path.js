// Leaderboard Path - Winding Path Design

let contestants = [];
let contestData = {};

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializePage();
    loadContestData();
    setupScrollButton();
});

// Initialize page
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

    // Get contest ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const contestId = urlParams.get('contest') || '1';
    
    // Load contest data
    loadContestData(contestId);
}

// Load contest data from API
async function loadContestData(contestId = '1') {
    try {
        // Check if API is available
        if (typeof API_BASE_URL === 'undefined') {
            console.log('API not available, using mock data');
            contestData = getMockContestData();
            contestants = contestData.contestants;
            updateContestHeader();
            drawLeaderboardPath();
            return;
        }

        const response = await fetch(`${API_BASE_URL}/api/contests/${contestId}/leaderboard`);
        
        if (response.ok) {
            const data = await response.json();
            contestData = data;
            contestants = data.contestants || [];
        } else {
            contestData = getMockContestData();
            contestants = contestData.contestants;
        }

        updateContestHeader();
        drawLeaderboardPath();

    } catch (error) {
        console.error('Error loading contest data:', error);
        contestData = getMockContestData();
        contestants = contestData.contestants;
        updateContestHeader();
        drawLeaderboardPath();
    }
}

// Update contest header
function updateContestHeader() {
    document.getElementById('contest-title').textContent = contestData.name || 'Halloween 🎃';
    document.getElementById('contestant-count').textContent = contestData.totalContestants || contestants.length;
    document.getElementById('days-left').textContent = calculateDaysLeft(contestData.endDate) + ' days';
    document.getElementById('stage-badge').textContent = contestData.stage || 'Qualification';
    document.getElementById('jackpot-amount').textContent = `Jackpot to win: ${formatCurrency(contestData.jackpot || 3615)}`;
}

// Draw the winding path and contestants
function drawLeaderboardPath() {
    const container = document.getElementById('leaderboard-path');
    const svg = document.getElementById('path-svg');
    const path = document.getElementById('winding-path');
    const contestantsContainer = document.getElementById('contestants-container');
    const decorationsContainer = document.getElementById('decorations-container');

    // Clear existing content
    contestantsContainer.innerHTML = '';
    decorationsContainer.innerHTML = '';

    // Calculate container dimensions
    const containerWidth = container.offsetWidth;
    const spacing = 200; // Vertical spacing between contestants
    const totalHeight = contestants.length * spacing + 400;
    
    container.style.minHeight = totalHeight + 'px';
    svg.setAttribute('height', totalHeight);

    // Generate winding path points
    const pathPoints = generateWindingPath(contestants.length, containerWidth, totalHeight);
    
    // Draw SVG path
    const pathD = generateSVGPath(pathPoints);
    path.setAttribute('d', pathD);

    // Position contestants along the path
    contestants.forEach((contestant, index) => {
        const point = pathPoints[index];
        const contestantNode = createContestantNode(contestant, index + 1);
        
        contestantNode.style.left = point.x + 'px';
        contestantNode.style.top = point.y + 'px';
        contestantNode.style.animationDelay = (index * 0.1) + 's';
        
        contestantsContainer.appendChild(contestantNode);
    });

    // Add decorations
    addDecorations(pathPoints, decorationsContainer, contestData.theme);
}

// Generate winding path points
function generateWindingPath(count, width, height) {
    const points = [];
    const centerX = width / 2;
    const amplitude = Math.min(width * 0.3, 200); // Max horizontal deviation
    const verticalSpacing = height / (count + 1);

    for (let i = 0; i < count; i++) {
        const progress = i / (count - 1);
        const y = verticalSpacing * (i + 1);
        
        // Create S-curve pattern
        const frequency = 2; // Number of curves
        const phase = Math.sin(progress * Math.PI * frequency);
        const x = centerX + (phase * amplitude);

        points.push({ x, y });
    }

    return points;
}

// Generate SVG path from points
function generateSVGPath(points) {
    if (points.length === 0) return '';
    
    let d = `M ${points[0].x} ${points[0].y}`;
    
    // Use quadratic curves for smooth path
    for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const cpX = (prev.x + curr.x) / 2;
        const cpY = (prev.y + curr.y) / 2;
        
        d += ` Q ${cpX} ${cpY} ${curr.x} ${curr.y}`;
    }
    
    return d;
}

// Create contestant node
function createContestantNode(contestant, rank) {
    const node = document.createElement('div');
    node.className = `contestant-node rank-${rank <= 3 ? rank : 'other'}`;
    node.dataset.contestantId = contestant.id;

    const avatarWrapper = document.createElement('div');
    avatarWrapper.className = 'contestant-avatar-wrapper';

    const avatar = document.createElement('img');
    avatar.className = 'contestant-avatar';
    avatar.src = contestant.photo || `https://i.pravatar.cc/150?img=${rank}`;
    avatar.alt = contestant.name;

    const rankBadge = document.createElement('div');
    rankBadge.className = 'contestant-rank';
    rankBadge.textContent = rank;

    avatarWrapper.appendChild(avatar);
    avatarWrapper.appendChild(rankBadge);

    const info = document.createElement('div');
    info.className = 'contestant-info';

    const name = document.createElement('div');
    name.className = 'contestant-name';
    name.textContent = contestant.name;

    const votes = document.createElement('div');
    votes.className = 'contestant-votes';
    votes.textContent = `🔥 ${contestant.votes.toLocaleString()}`;

    const badge = document.createElement('div');
    badge.className = 'vote-badge';
    badge.textContent = `${contestant.voteCount || 0} votes`;

    info.appendChild(name);
    info.appendChild(votes);
    info.appendChild(badge);

    node.appendChild(avatarWrapper);
    node.appendChild(info);

    // Add click handler
    node.addEventListener('click', () => {
        window.location.href = `contestant.html?id=${contestant.id}`;
    });

    return node;
}

// Add theme-based decorations
function addDecorations(pathPoints, container, theme = 'halloween') {
    const decorations = getThemeDecorations(theme);
    const numDecorations = Math.min(pathPoints.length * 2, 30);

    for (let i = 0; i < numDecorations; i++) {
        const decoration = document.createElement('div');
        decoration.className = i % 3 === 0 ? 'decoration sparkle' : 'decoration';
        decoration.textContent = decorations[Math.floor(Math.random() * decorations.length)];
        
        // Random position near path
        const randomPoint = pathPoints[Math.floor(Math.random() * pathPoints.length)];
        const offsetX = (Math.random() - 0.5) * 300;
        const offsetY = (Math.random() - 0.5) * 200;
        
        decoration.style.left = (randomPoint.x + offsetX) + 'px';
        decoration.style.top = (randomPoint.y + offsetY) + 'px';
        decoration.style.animationDelay = (Math.random() * 2) + 's';
        
        container.appendChild(decoration);
    }
}

// Get theme decorations
function getThemeDecorations(theme) {
    const themes = {
        halloween: ['🎃', '👻', '🦇', '🕷️', '🕸️', '🧙', '🏰', '⚡', '✨'],
        christmas: ['🎄', '⛄', '🎅', '🎁', '❄️', '⭐', '🔔', '🕯️'],
        default: ['✨', '⭐', '💫', '🌟', '💖', '🎀', '🎊', '🎉']
    };
    
    return themes[theme] || themes.default;
}

// Setup scroll to top button
function setupScrollButton() {
    const scrollBtn = document.getElementById('scroll-top-btn');
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            scrollBtn.classList.add('visible');
        } else {
            scrollBtn.classList.remove('visible');
        }
    });

    scrollBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Helper functions
function calculateDaysLeft(endDate) {
    if (!endDate) return 12;
    const end = new Date(endDate);
    const now = new Date();
    const diff = end - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
}

function formatCurrency(amount) {
    return '$' + amount.toLocaleString('en-US');
}

// Mock data for testing
function getMockContestData() {
    return {
        id: 1,
        name: 'Halloween 🎃',
        stage: 'Qualification',
        totalContestants: 1922,
        endDate: '2024-10-31',
        jackpot: 3615,
        theme: 'halloween',
        contestants: [
            { id: 1, name: 'Havennaha', votes: 8407, voteCount: 3615, photo: 'https://i.pravatar.cc/150?img=1' },
            { id: 2, name: 'Naomi', votes: 7263, voteCount: 2900, photo: 'https://i.pravatar.cc/150?img=2' },
            { id: 3, name: 'Elyse', votes: 6584, voteCount: 2563, photo: 'https://i.pravatar.cc/150?img=3' },
            { id: 4, name: 'Mathis', votes: 5932, voteCount: 2100, photo: 'https://i.pravatar.cc/150?img=4' },
            { id: 5, name: 'Nathan', votes: 5421, voteCount: 1890, photo: 'https://i.pravatar.cc/150?img=5' },
            { id: 6, name: 'Lorenzo', votes: 4876, voteCount: 1654, photo: 'https://i.pravatar.cc/150?img=6' },
            { id: 7, name: 'Madi', votes: 4523, voteCount: 1432, photo: 'https://i.pravatar.cc/150?img=7' },
            { id: 8, name: 'Avery Mae-Zuniga', votes: 4187, voteCount: 1278, photo: 'https://i.pravatar.cc/150?img=8' },
            { id: 9, name: 'Tynnleanne', votes: 3945, voteCount: 1156, photo: 'https://i.pravatar.cc/150?img=9' },
            { id: 10, name: 'Christian', votes: 3678, voteCount: 1045, photo: 'https://i.pravatar.cc/150?img=10' },
            { id: 11, name: 'Rian Colby', votes: 3421, voteCount: 967, photo: 'https://i.pravatar.cc/150?img=11' },
            { id: 12, name: 'Daniella', votes: 3198, voteCount: 892, photo: 'https://i.pravatar.cc/150?img=12' },
            { id: 13, name: 'Luna-Rae', votes: 2954, voteCount: 823, photo: 'https://i.pravatar.cc/150?img=13' },
            { id: 14, name: 'Jaytannic', votes: 2743, voteCount: 765, photo: 'https://i.pravatar.cc/150?img=14' },
            { id: 15, name: 'Juliana', votes: 2567, voteCount: 712, photo: 'https://i.pravatar.cc/150?img=15' }
        ]
    };
}

// Auto-refresh leaderboard every 30 seconds
setInterval(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const contestId = urlParams.get('contest') || '1';
    loadContestData(contestId);
}, 30000);
