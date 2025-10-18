// PREMIUM LEADERBOARD - ULTIMIMATE WOW FACTOR

let contestants = [];
let contestData = {};
let particlesArray = [];
let selectedContestant = null;
let lastVoteTime = localStorage.getItem('lastVoteTime') ? parseInt(localStorage.getItem('lastVoteTime')) : 0;
let votePacks = [
    { votes: 5, price: 3.99 },
    { votes: 15, price: 9.99 },
    { votes: 35, price: 19.99 },
    { votes: 75, price: 34.99 },
    { votes: 185, price: 74.99 },
    { votes: 425, price: 149.99 },
    { votes: 999, price: 299.99 },
    { votes: 2499, price: 349.99 }
];

document.addEventListener('DOMContentLoaded', () => {
    initializePremiumLeaderboard();
    setupScrollButton();
    setupViewToggle();
    setupSearch();
    setupModal();
    loadContestData();
    updateCooldownDisplay();
});

function initializePremiumLeaderboard() {
    initParticles();
    animateParticles();
}

// PARTICLES SYSTEM
function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    const container = document.getElementById('leaderboard-container');
    canvas.height = container ? container.offsetHeight : window.innerHeight;
    
    const particleCount = 150;
    
    for (let i = 0; i < particleCount; i++) {
        particlesArray.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 4 + 1,
            speedX: Math.random() * 3 - 1.5,
            speedY: Math.random() * 3 - 1.5,
            color: `rgba(${124 + Math.random() * 100}, ${58 + Math.random() * 100}, ${237}, ${Math.random() * 0.7})`
        });
    }
}

function animateParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particlesArray.forEach(particle => {
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
            
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            
            if (particle.x < 0 || particle.x > canvas.width) particle.speedX *= -1;
            if (particle.y < 0 || particle.y > canvas.height) particle.speedY *= -1;
        });
        
        requestAnimationFrame(draw);
    }
    
    draw();
}

// LOAD CONTEST DATA
async function loadContestData() {
    try {
        if (typeof API_BASE_URL === 'undefined') {
            contestData = getMockData();
            contestants = contestData.contestants;
            updateUI();
            renderLeaderboard();
            renderListView();
            return;
        }
        
        const urlParams = new URLSearchParams(window.location.search);
        const contestId = urlParams.get('contest') || '1';
        const response = await fetch(`${API_BASE_URL}/api/contests/${contestId}/leaderboard`);
        
        if (response.ok) {
            const data = await response.json();
            contestData = data;
            contestants = data.contestants || [];
        } else {
            contestData = getMockData();
            contestants = contestData.contestants;
        }
        
        updateUI();
        renderLeaderboard();
        renderListView();
    } catch (error) {
        console.error('Error:', error);
        contestData = getMockData();
        contestants = contestData.contestants;
        updateUI();
        renderLeaderboard();
        renderListView();
    }
}

// UPDATE UI
function updateUI() {
    document.getElementById('contest-name').textContent = contestData.name || '👑 Halloween 🎃 Contest';
    document.getElementById('contest-stage').textContent = contestData.stage || 'PREMIUM QUALIFICATION';
    document.getElementById('total-contestants').textContent = (contestData.totalContestants || contestants.length).toLocaleString();
    document.getElementById('time-left').textContent = calculateTimeLeft(contestData.endDate);
    document.getElementById('prize-pool').textContent = formatCurrency(contestData.prizePool || 3615);
}

// RENDER LEADERBOARD
function renderLeaderboard() {
    const container = document.getElementById('leaderboard-container');
    const svg = document.getElementById('premium-path-svg');
    const contestantsContainer = document.getElementById('contestants-premium');
    const decorationsContainer = document.getElementById('decorations-premium');
    
    if (!container || !svg || !contestantsContainer || !decorationsContainer) return;
    
    contestantsContainer.innerHTML = '';
    decorationsContainer.innerHTML = '';
    
    const containerWidth = container.offsetWidth;
    const spacing = 300;
    const totalHeight = contestants.length * spacing + 600;
    
    container.style.minHeight = totalHeight + 'px';
    svg.setAttribute('height', totalHeight);
    svg.setAttribute('width', containerWidth);
    
    // Generate path points
    const pathPoints = generatePremiumPath(contestants.length, containerWidth, totalHeight);
    
    // Draw SVG path
    drawPremiumPath(svg, pathPoints);
    
    // Render contestants
    contestants.forEach((contestant, index) => {
        const point = pathPoints[index];
        const node = createContestantNode(contestant, index + 1);
        node.style.left = point.x + 'px';
        node.style.top = point.y + 'px';
        node.style.animationDelay = (index * 0.15) + 's';
        contestantsContainer.appendChild(node);
    });
    
    // Add decorations
    addPremiumDecorations(pathPoints, decorationsContainer, contestData.theme);
}

// GENERATE PREMIUM PATH
function generatePremiumPath(count, width, height) {
    const points = [];
    const centerX = width / 2;
    const amplitude = Math.min(width * 0.4, 300);
    const verticalSpacing = height / (count + 1);
    
    for (let i = 0; i < count; i++) {
        const progress = i / Math.max(count - 1, 1);
        const y = verticalSpacing * (i + 1);
        
        // Enhanced wave pattern with multiple frequencies
        const wave1 = Math.sin(progress * Math.PI * 3);
        const wave2 = Math.sin(progress * Math.PI * 1.8) * 0.7;
        const wave3 = Math.sin(progress * Math.PI * 0.9) * 0.4;
        const combined = wave1 + wave2 + wave3;
        
        const x = centerX + (combined * amplitude);
        
        points.push({ x, y });
    }
    
    return points;
}

// DRAW PREMIUM PATH
function drawPremiumPath(svg, points) {
    if (points.length === 0) return;
    
    // Clear previous content
    while (svg.firstChild) {
        svg.removeChild(svg.firstChild);
    }
    
    // Create gradient for path
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    gradient.setAttribute('id', 'pathGradient');
    gradient.setAttribute('x1', '0%');
    gradient.setAttribute('y1', '0%');
    gradient.setAttribute('x2', '0%');
    gradient.setAttribute('y2', '100%');
    
    const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop1.setAttribute('offset', '0%');
    stop1.setAttribute('style', 'stop-color:#7C3AED;stop-opacity:0.9');
    
    const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop2.setAttribute('offset', '50%');
    stop2.setAttribute('style', 'stop-color:#EC4899;stop-opacity:0.9');
    
    const stop3 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop3.setAttribute('offset', '100%');
    stop3.setAttribute('style', 'stop-color:#F59E0B;stop-opacity:0.9');
    
    gradient.appendChild(stop1);
    gradient.appendChild(stop2);
    gradient.appendChild(stop3);
    defs.appendChild(gradient);
    svg.appendChild(defs);
    
    // Create path
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    let d = `M ${points[0].x} ${points[0].y}`;
    
    for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const cpX = (prev.x + curr.x) / 2;
        const cpY = (prev.y + curr.y) / 2;
        d += ` Q ${cpX} ${cpY} ${curr.x} ${curr.y}`;
    }
    
    path.setAttribute('d', d);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'url(#pathGradient)');
    path.setAttribute('stroke-width', '15');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('filter', 'drop-shadow(0 0 25px rgba(124, 58, 237, 0.9))');
    
    svg.appendChild(path);
}

// CREATE CONTESTANT NODE
function createContestantNode(contestant, rank) {
    const node = document.createElement('div');
    node.className = `contestant-premium rank-${rank <= 3 ? rank : 'other'}`;
    node.dataset.id = contestant.id;
    
    const avatarWrapper = document.createElement('div');
    avatarWrapper.className = 'avatar-premium-wrapper';
    
    const ring = document.createElement('div');
    ring.className = 'avatar-premium-ring';
    
    const avatar = document.createElement('img');
    avatar.className = 'avatar-premium';
    avatar.src = contestant.photo || `https://i.pravatar.cc/150?img=${rank}`;
    avatar.alt = contestant.name;
    
    const rankBadge = document.createElement('div');
    rankBadge.className = 'rank-badge-premium';
    rankBadge.textContent = rank === 1 ? '👑 ' + rank : rank;
    
    avatarWrapper.appendChild(ring);
    avatarWrapper.appendChild(avatar);
    avatarWrapper.appendChild(rankBadge);
    
    const info = document.createElement('div');
    info.className = 'contestant-info-premium';
    
    const name = document.createElement('div');
    name.className = 'contestant-name-premium';
    name.textContent = contestant.name;
    
    const votes = document.createElement('div');
    votes.className = 'contestant-votes-premium';
    votes.textContent = `🔥 ${contestant.votes.toLocaleString()}`;
    
    const voteCount = document.createElement('div');
    voteCount.className = 'vote-count-premium';
    voteCount.textContent = `${contestant.voteCount || 0} votes`;
    
    info.appendChild(name);
    info.appendChild(votes);
    info.appendChild(voteCount);
    
    node.appendChild(avatarWrapper);
    node.appendChild(info);
    
    node.addEventListener('click', () => {
        openVoteModal(contestant, rank);
    });
    
    return node;
}

// ADD PREMIUM DECORATIONS
function addPremiumDecorations(points, container, theme = 'halloween') {
    const decorations = getThemeDecorations(theme);
    const numDecorations = Math.min(points.length * 4, 70);
    
    for (let i = 0; i < numDecorations; i++) {
        const decoration = document.createElement('div');
        decoration.className = i % 3 === 0 ? 'decoration-premium sparkle' : 'decoration-premium';
        decoration.textContent = decorations[Math.floor(Math.random() * decorations.length)];
        
        const randomPoint = points[Math.floor(Math.random() * points.length)];
        const offsetX = (Math.random() - 0.5) * 500;
        const offsetY = (Math.random() - 0.5) * 400;
        
        decoration.style.left = (randomPoint.x + offsetX) + 'px';
        decoration.style.top = (randomPoint.y + offsetY) + 'px';
        decoration.style.animationDelay = (Math.random() * 4) + 's';
        decoration.style.color = getRandomColor();
        decoration.style.fontSize = (Math.random() * 2 + 1) + 'rem';
        
        container.appendChild(decoration);
    }
}

// THEME DECORATIONS
function getThemeDecorations(theme) {
    const themes = {
        halloween: ['🎃', '👻', '🦇', '🕷️', '🕸️', '🧙', '🏰', '⚡', '✨', '🌙', '💀', '🔮', '🔥'],
        christmas: ['🎄', '⛄', '🎅', '🎁', '❄️', '⭐', '🔔', '🕯️', '🎀', '🦌', '🌟'],
        default: ['✨', '⭐', '💫', '🌟', '💖', '🎀', '🎊', '🎉', '💎', '🔮', '🔥', '⚡']
    };
    return themes[theme] || themes.default;
}

function getRandomColor() {
    const colors = ['#7C3AED', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444'];
    return colors[Math.floor(Math.random() * colors.length)];
}

// RENDER LIST VIEW
function renderListView() {
    const listBody = document.getElementById('list-body');
    if (!listBody) return;
    
    listBody.innerHTML = '';
    
    contestants.forEach((contestant, index) => {
        const rank = index + 1;
        const item = document.createElement('div');
        item.className = 'list-item';
        item.dataset.id = contestant.id;
        
        const rankClass = rank === 1 ? 'top-1' : rank === 2 ? 'top-2' : rank === 3 ? 'top-3' : '';
        
        item.innerHTML = `
            <div class="list-col list-rank ${rankClass}">${rank === 1 ? '👑 ' + rank : rank}</div>
            <div class="list-col list-contestant">
                <img src="${contestant.photo || `https://i.pravatar.cc/150?img=${rank}`}" alt="${contestant.name}" class="list-avatar">
                <div class="list-name">${contestant.name}</div>
            </div>
            <div class="list-col list-votes">${contestant.votes.toLocaleString()}</div>
            <div class="list-col list-actions">
                <button class="vote-btn-list" data-id="${contestant.id}">Vote</button>
            </div>
        `;
        
        listBody.appendChild(item);
    });
    
    // Add event listeners to vote buttons
    document.querySelectorAll('.vote-btn-list').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            const contestant = contestants.find(c => c.id === id);
            const rank = contestants.findIndex(c => c.id === id) + 1;
            openVoteModal(contestant, rank);
        });
    });
}

// VIEW TOGGLE
function setupViewToggle() {
    const toggleButtons = document.querySelectorAll('.toggle-btn');
    const visualView = document.querySelector('.leaderboard-premium');
    const listView = document.getElementById('list-view');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Update active button
            document.querySelectorAll('.toggle-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            button.classList.add('active');
            
            // Toggle views
            const view = button.dataset.view;
            if (view === 'visual') {
                visualView.style.display = 'block';
                listView.classList.remove('active');
            } else {
                visualView.style.display = 'none';
                listView.classList.add('active');
            }
        });
    });
}

// SEARCH FUNCTIONALITY
function setupSearch() {
    const searchInput = document.getElementById('search-contestant');
    if (!searchInput) return;
    
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const items = document.querySelectorAll('.list-item');
        
        items.forEach(item => {
            const name = item.querySelector('.list-name').textContent.toLowerCase();
            if (name.includes(searchTerm)) {
                item.style.display = 'grid';
            } else {
                item.style.display = 'none';
            }
        });
    });
}

// SCROLL BUTTON
function setupScrollButton() {
    const scrollBtn = document.getElementById('scroll-top');
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 500) {
            scrollBtn.classList.add('visible');
        } else {
            scrollBtn.classList.remove('visible');
        }
    });
    
    scrollBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// VOTE MODAL
function setupModal() {
    const modal = document.getElementById('vote-modal');
    const closeModal = document.querySelector('.close-modal');
    const confirmVoteBtn = document.getElementById('confirm-vote');
    const freeVoteBtn = document.getElementById('free-vote-btn');
    
    if (closeModal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    if (confirmVoteBtn) {
        confirmVoteBtn.addEventListener('click', () => {
            // In a real implementation, this would send the vote to the server
            alert(`Thank you for voting for ${selectedContestant.name}!`);
            modal.style.display = 'none';
            // Refresh data
            loadContestData();
        });
    }
    
    if (freeVoteBtn) {
        freeVoteBtn.addEventListener('click', () => {
            if (canVoteFree()) {
                // In a real implementation, this would send the vote to the server
                alert(`Thank you for your free vote for ${selectedContestant.name}!`);
                lastVoteTime = Date.now();
                localStorage.setItem('lastVoteTime', lastVoteTime.toString());
                updateCooldownDisplay();
                modal.style.display = 'none';
                // Refresh data
                loadContestData();
            } else {
                const remaining = getCooldownRemaining();
                alert(`You can vote again in ${Math.ceil(remaining / 60)} minutes!`);
            }
        });
    }
}

function openVoteModal(contestant, rank) {
    selectedContestant = contestant;
    
    const modal = document.getElementById('vote-modal');
    const nameElement = document.getElementById('modal-contestant-name');
    const photoElement = document.getElementById('modal-contestant-photo');
    const votesElement = document.getElementById('modal-current-votes');
    const rankElement = document.getElementById('modal-rank');
    
    if (nameElement) nameElement.textContent = contestant.name;
    if (photoElement) photoElement.src = contestant.photo || `https://i.pravatar.cc/150?img=${rank}`;
    if (votesElement) votesElement.textContent = contestant.votes.toLocaleString();
    if (rankElement) rankElement.textContent = rank;
    
    // Populate vote packs
    const packsContainer = document.getElementById('vote-packs-container');
    if (packsContainer) {
        packsContainer.innerHTML = '';
        votePacks.forEach(pack => {
            const packElement = document.createElement('div');
            packElement.className = 'vote-pack';
            packElement.innerHTML = `
                <div class="pack-votes">${pack.votes} Votes</div>
                <div class="pack-price">$${pack.price.toFixed(2)}</div>
            `;
            packElement.addEventListener('click', () => {
                // In a real implementation, this would initiate the payment process
                alert(`You selected ${pack.votes} votes for $${pack.price.toFixed(2)}. Payment integration would go here.`);
            });
            packsContainer.appendChild(packElement);
        });
    }
    
    updateCooldownDisplay();
    if (modal) modal.style.display = 'block';
}

function canVoteFree() {
    const now = Date.now();
    const tenMinutes = 10 * 60 * 1000; // 10 minutes in milliseconds
    return (now - lastVoteTime) >= tenMinutes;
}

function getCooldownRemaining() {
    const now = Date.now();
    const tenMinutes = 10 * 60 * 1000; // 10 minutes in milliseconds
    const elapsed = now - lastVoteTime;
    return Math.max(0, tenMinutes - elapsed);
}

function updateCooldownDisplay() {
    const timerElement = document.getElementById('cooldown-timer');
    if (!timerElement) return;
    
    if (canVoteFree()) {
        timerElement.textContent = '(Available now!)';
        timerElement.style.color = '#10B981';
    } else {
        const remaining = getCooldownRemaining();
        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);
        timerElement.textContent = `(${minutes}:${seconds.toString().padStart(2, '0')} remaining)`;
        timerElement.style.color = '#EF4444';
    }
}

// HELPER FUNCTIONS
function calculateTimeLeft(endDate) {
    if (!endDate) return '12 Days';
    const end = new Date(endDate);
    const now = new Date();
    const diff = end - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? `${days} Days` : 'Ended';
}

function formatCurrency(amount) {
    return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

// MOCK DATA
function getMockData() {
    return {
        name: '👑 Halloween 🎃 Contest',
        stage: 'PREMIUM QUALIFICATION',
        totalContestants: 1922,
        endDate: '2024-10-31',
        prizePool: 3615,
        theme: 'halloween',
        contestants: [
            { id: 1, name: 'Havennaha', votes: 8407, voteCount: 3615, photo: 'https://i.pravatar.cc/150?img=1' },
            { id: 2, name: 'Naomi', votes: 7263, voteCount: 2900, photo: 'https://i.pravatar.cc/150?img=2' },
            { id: 3, name: 'Elyse', votes: 6584, voteCount: 2563, photo: 'https://i.pravatar.cc/150?img=3' },
            { id: 4, name: 'Mathis', votes: 5932, voteCount: 2100, photo: 'https://i.pravatar.cc/150?img=4' },
            { id: 5, name: 'Nathan', votes: 5421, voteCount: 1890, photo: 'https://i.pravatar.cc/150?img=5' },
            { id: 6, name: 'Lorenzo', votes: 4876, voteCount: 1654, photo: 'https://i.pravatar.cc/150?img=6' },
            { id: 7, name: 'Madi', votes: 4523, voteCount: 1432, photo: 'https://i.pravatar.cc/150?img=7' },
            { id: 8, name: 'Avery', votes: 4187, voteCount: 1278, photo: 'https://i.pravatar.cc/150?img=8' },
            { id: 9, name: 'Tynnleanne', votes: 3945, voteCount: 1156, photo: 'https://i.pravatar.cc/150?img=9' },
            { id: 10, name: 'Christian', votes: 3678, voteCount: 1045, photo: 'https://i.pravatar.cc/150?img=10' },
            { id: 11, name: 'Rian', votes: 3421, voteCount: 967, photo: 'https://i.pravatar.cc/150?img=11' },
            { id: 12, name: 'Daniella', votes: 3198, voteCount: 892, photo: 'https://i.pravatar.cc/150?img=12' },
            { id: 13, name: 'Luna-Rae', votes: 2954, voteCount: 823, photo: 'https://i.pravatar.cc/150?img=13' },
            { id: 14, name: 'Jaytannic', votes: 2743, voteCount: 765, photo: 'https://i.pravatar.cc/150?img=14' },
            { id: 15, name: 'Juliana', votes: 2567, voteCount: 712, photo: 'https://i.pravatar.cc/150?img=15' },
            { id: 16, name: 'Eliana', votes: 2389, voteCount: 654, photo: 'https://i.pravatar.cc/150?img=16' },
            { id: 17, name: 'Marcus', votes: 2156, voteCount: 598, photo: 'https://i.pravatar.cc/150?img=17' },
            { id: 18, name: 'Sophia', votes: 1987, voteCount: 543, photo: 'https://i.pravatar.cc/150?img=18' },
            { id: 19, name: 'Oliver', votes: 1834, voteCount: 492, photo: 'https://i.pravatar.cc/150?img=19' },
            { id: 20, name: 'Emma', votes: 1678, voteCount: 445, photo: 'https://i.pravatar.cc/150?img=20' }
        ]
    };
}

// AUTO REFRESH AND COOLDOWN UPDATE
setInterval(() => {
    loadContestData();
    updateCooldownDisplay();
}, 30000);

// RESIZE HANDLER
window.addEventListener('resize', () => {
    const canvas = document.getElementById('particles-canvas');
    if (canvas) {
        canvas.width = window.innerWidth;
        const container = document.getElementById('leaderboard-container');
        canvas.height = container ? container.offsetHeight : window.innerHeight;
    }
    renderLeaderboard();
});