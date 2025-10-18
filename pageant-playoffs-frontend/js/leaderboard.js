// Leaderboard functionality

let leaderboardState = {
    contest: null,
    contestants: [],
    currentUser: null,
    unsubscribe: null,
    isLoading: false
};

// Initialize leaderboard
document.addEventListener('DOMContentLoaded', async () => {
    const contestId = getContestIdFromUrl();
    if (!contestId) {
        window.location.href = '/';
        return;
    }
    
    await initializeLeaderboard(contestId);
});

// Get contest ID from URL
function getContestIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

// Initialize leaderboard
async function initializeLeaderboard(contestId) {
    try {
        leaderboardState.isLoading = true;
        showLoading();
        
        // Load contest details
        await loadContest(contestId);
        
        // Load contestants
        await loadContestants(contestId);
        
        // Setup real-time updates
        setupRealTimeUpdates(contestId);
        
        // Setup interactions
        setupInteractions();
        
    } catch (error) {
        console.error('Error initializing leaderboard:', error);
        utils.showToast('Failed to load leaderboard', 'error');
    } finally {
        leaderboardState.isLoading = false;
        hideLoading();
    }
}

// Load contest details
async function loadContest(contestId) {
    try {
        const contest = await api.contest.getContest(contestId);
        leaderboardState.contest = contest;
        
        renderContestHeader(contest);
        updateRoundProgress(contest.currentRound);
        
    } catch (error) {
        console.error('Error loading contest:', error);
    }
}

// Load contestants
async function loadContestants(contestId) {
    try {
        const data = await api.contest.getContestants(contestId);
        leaderboardState.contestants = data.contestants || data;
        
        renderLeaderboard();
        
    } catch (error) {
        console.error('Error loading contestants:', error);
    }
}

// Render contest header
function renderContestHeader(contest) {
    document.getElementById('contest-level').textContent = contest.level?.toUpperCase();
    document.getElementById('contest-title').textContent = contest.title;
    document.getElementById('contest-description').textContent = contest.description;
    
    const prizeEl = document.getElementById('total-prize');
    const contestantsEl = document.getElementById('total-contestants');
    const votesEl = document.getElementById('total-votes-contest');
    
    if (prizeEl) utils.animateNumber(prizeEl, 0, contest.prizePool || 0, true);
    if (contestantsEl) utils.animateNumber(contestantsEl, 0, contest.contestantCount || 0);
    if (votesEl) utils.animateNumber(votesEl, 0, contest.totalVotes || 0);
}

// Update round progress
function updateRoundProgress(currentRound) {
    const steps = document.querySelectorAll('.timeline-step');
    const roundOrder = ['qualifiers', 'quarters', 'semis', 'finals'];
    const currentIndex = roundOrder.indexOf(currentRound);
    
    steps.forEach((step, index) => {
        if (index <= currentIndex) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
}

// Render leaderboard
function renderLeaderboard() {
    const contestants = [...leaderboardState.contestants]
        .sort((a, b) => b.votes - a.votes)
        .map((contestant, index) => ({
            ...contestant,
            rank: index + 1,
            previousRank: contestant.previousRank || index + 1
        }));
    
    renderPodium(contestants.slice(0, 3));
    renderContestantList(contestants.slice(3));
    
    updateLastUpdatedTime();
}

// Render podium (top 3)
function renderPodium(contestants) {
    const podium = document.getElementById('leaderboard-podium');
    if (!podium) return;
    
    if (contestants.length === 0) {
        podium.innerHTML = '<p>No contestants yet</p>';
        return;
    }
    
    const podiumOrder = [1, 0, 2]; // 2nd, 1st, 3rd
    const podiumHTML = podiumOrder.map(index => {
        const contestant = contestants[index];
        if (!contestant) return '';
        
        const rank = index === 0 ? 1 : index === 1 ? 2 : 3;
        const trophy = rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉';
        
        return `
            <div class="podium-contestant rank-${rank}" onclick="openContestant(${contestant.id})">
                <div class="contestant-avatar">
                    <img src="${contestant.image || '/assets/placeholder-avatar.jpg'}" alt="${contestant.name}">
                    <div class="rank-badge">${trophy} #${rank}</div>
                </div>
                <div class="contestant-info">
                    <h3>${contestant.name}</h3>
                    <div class="vote-count">${utils.formatNumber(contestant.votes)} votes</div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${getVotePercentage(contestant.votes)}%"></div>
                    </div>
                </div>
                <button class="btn btn--primary" onclick="event.stopPropagation(); openVoteModal(${contestant.id})">
                    Vote
                </button>
            </div>
        `;
    }).join('');
    
    podium.innerHTML = podiumHTML;
}

// Render contestant list (4+)
function renderContestantList(contestants) {
    const list = document.getElementById('leaderboard-list');
    if (!list) return;
    
    if (contestants.length === 0) {
        list.innerHTML = '';
        return;
    }
    
    const listHTML = contestants.map(contestant => {
        const rankChange = contestant.previousRank - contestant.rank;
        const rankChangeIcon = rankChange > 0 ? '📈' : rankChange < 0 ? '📉' : '➡️';
        const rankChangeText = rankChange !== 0 ? Math.abs(rankChange) : '';
        
        return `
            <div class="contestant-row animate-on-scroll" onclick="openContestant(${contestant.id})">
                <div class="rank">#${contestant.rank}</div>
                <div class="rank-change ${rankChange > 0 ? 'up' : rankChange < 0 ? 'down' : 'same'}">
                    ${rankChangeIcon} ${rankChangeText}
                </div>
                <div class="contestant-avatar">
                    <img src="${contestant.image || '/assets/placeholder-avatar.jpg'}" alt="${contestant.name}">
                </div>
                <div class="contestant-details">
                    <h4>${contestant.name}</h4>
                    <p>${contestant.tagline || ''}</p>
                </div>
                <div class="vote-info">
                    <div class="vote-count">${utils.formatNumber(contestant.votes)}</div>
                    <div class="vote-percentage">${getVotePercentage(contestant.votes).toFixed(1)}%</div>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${getVotePercentage(contestant.votes)}%"></div>
                </div>
                <button class="btn btn--primary btn--small" onclick="event.stopPropagation(); openVoteModal(${contestant.id})">
                    Vote
                </button>
            </div>
        `;
    }).join('');
    
    list.innerHTML = listHTML;
}

// Get vote percentage
function getVotePercentage(votes) {
    const totalVotes = leaderboardState.contestants.reduce((sum, c) => sum + c.votes, 0);
    return totalVotes > 0 ? (votes / totalVotes) * 100 : 0;
}

// Setup real-time updates
function setupRealTimeUpdates(contestId) {
    leaderboardState.unsubscribe = api.realtime.subscribeToLeaderboard(contestId, (data) => {
        leaderboardState.contestants = data.contestants || data;
        renderLeaderboard();
    });
}

// Setup interactions
function setupInteractions() {
    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(button => {
        button.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('active');
        });
    });
    
    // Close modals on backdrop click
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });
    
    // Refresh button
    const refreshBtn = document.querySelector('.leaderboard-controls .btn--secondary');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', refreshLeaderboard);
    }
}

// Open contestant modal
function openContestant(contestantId) {
    const contestant = leaderboardState.contestants.find(c => c.id === contestantId);
    if (!contestant) return;
    
    const modal = document.getElementById('contestant-modal');
    const detail = document.getElementById('contestant-detail');
    
    if (!modal || !detail) return;
    
    detail.innerHTML = `
        <div class="contestant-profile">
            <div class="profile-header">
                <img src="${contestant.image || '/assets/placeholder-avatar.jpg'}" alt="${contestant.name}" class="profile-image">
                <div class="profile-info">
                    <h2>${contestant.name}</h2>
                    <div class="profile-rank">#${contestant.rank} with ${utils.formatNumber(contestant.votes)} votes</div>
                    <div class="profile-badges">
                        ${contestant.badges?.map(badge => `<span class="badge badge--${badge}">${badge}</span>`).join('') || ''}
                    </div>
                </div>
            </div>
            
            <div class="profile-content">
                <div class="profile-section">
                    <h3>About ${contestant.name}</h3>
                    <p>${contestant.bio || 'No bio available'}</p>
                </div>
                
                <div class="profile-stats">
                    <div class="stat">
                        <div class="stat-value">${utils.formatNumber(contestant.votes)}</div>
                        <div class="stat-label">Total Votes</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">#${contestant.rank}</div>
                        <div class="stat-label">Current Rank</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">${getVotePercentage(contestant.votes).toFixed(1)}%</div>
                        <div class="stat-label">Vote Share</div>
                    </div>
                </div>
                
                <div class="profile-actions">
                    <button class="btn btn--primary btn--large" onclick="openVoteModal(${contestant.id})">
                        Vote for ${contestant.name}
                    </button>
                    <div class="social-share">
                        <button class="social-btn social-btn--facebook" onclick="shareContestant(${contestant.id}, 'facebook')">
                            📘
                        </button>
                        <button class="social-btn social-btn--instagram" onclick="shareContestant(${contestant.id}, 'instagram')">
                            📷
                        </button>
                        <button class="social-btn social-btn--tiktok" onclick="shareContestant(${contestant.id}, 'tiktok')">
            🎵
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
}

// Open vote modal
function openVoteModal(contestantId) {
    const contestant = leaderboardState.contestants.find(c => c.id === contestantId);
    if (!contestant) return;
    
    const modal = document.getElementById('vote-modal');
    const packsContainer = document.getElementById('vote-packs');
    
    if (!modal || !packsContainer) return;
    
    // Load vote packs
    loadVotePacks(contestantId);
    
    modal.classList.add('active');
}

// Load vote packs
async function loadVotePacks(contestantId) {
    try {
        const votePacks = await api.voting.getVotePacks();
        const container = document.getElementById('vote-packs');
        
        if (!container) return;
        
        container.innerHTML = votePacks.map(pack => `
            <div class="vote-pack ${pack.popular ? 'vote-pack--popular' : ''} ${pack.bestValue ? 'vote-pack--best-value' : ''}" 
                 onclick="purchaseVotes(${pack.id}, ${contestantId})">
                <div class="vote-pack-votes">${utils.formatNumber(pack.votes)}</div>
                <div class="vote-pack-price">${utils.formatCurrency(pack.price)}</div>
                <div class="vote-pack-per-vote">${utils.formatCurrency(pack.price / pack.votes)} per vote</div>
                <button class="btn btn--primary">Vote Now</button>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading vote packs:', error);
        utils.showToast('Failed to load vote packs', 'error');
    }
}

// Purchase votes
async function purchaseVotes(packId, contestantId) {
    try {
        const { clientSecret } = await api.payment.createPaymentIntent(packId, contestantId);
        
        // Initialize Stripe
        const stripe = Stripe('pk_test_your_stripe_key'); // Replace with actual key
        
        const { error } = await stripe.redirectToCheckout({
            sessionId: clientSecret
        });
        
        if (error) {
            utils.showToast(error.message, 'error');
        }
        
    } catch (error) {
        console.error('Error creating payment:', error);
        utils.showToast('Failed to process payment', 'error');
    }
}

// Refresh leaderboard
async function refreshLeaderboard() {
    try {
        const contestId = getContestIdFromUrl();
        if (!contestId) return;
        
        await loadContestants(contestId);
        utils.showToast('Leaderboard updated!');
        
    } catch (error) {
        console.error('Error refreshing leaderboard:', error);
        utils.showToast('Failed to refresh leaderboard', 'error');
    }
}

// Share contestant
function shareContestant(contestantId, platform) {
    const contestant = leaderboardState.contestants.find(c => c.id === contestantId);
    if (!contestant) return;
    
    const shareUrl = `${window.location.origin}/contestant.html?id=${contestantId}`;
    const shareText = `Vote for ${contestant.name} in the ${leaderboardState.contest?.title || 'contest'}! #PageantPlayoffs`;
    
    switch (platform) {
        case 'facebook':
            // Use Facebook Share Dialog for better integration
            if (window.FB) {
                window.FB.ui({
                    method: 'share',
                    href: shareUrl,
                    quote: shareText
                }, function(response) {
                    if (response && !response.error_message) {
                        utils.showToast('Successfully shared on Facebook!');
                    } else {
                        utils.showToast('Failed to share on Facebook', 'error');
                    }
                });
            } else {
                // Fallback to web share API
                if (navigator.share) {
                    navigator.share({
                        title: `Vote for ${contestant.name}`,
                        text: shareText,
                        url: shareUrl
                    });
                } else {
                    utils.copyToClipboard(shareUrl);
                }
            }
            break;
        default:
            if (navigator.share) {
                navigator.share({
                    title: `Vote for ${contestant.name}`,
                    text: shareText,
                    url: shareUrl
                });
            } else {
                utils.copyToClipboard(shareUrl);
            }
    }
}

// Show loading
function showLoading() {
    const loading = document.getElementById('loading-leaderboard');
    if (loading) loading.style.display = 'block';
}

// Hide loading
function hideLoading() {
    const loading = document.getElementById('loading-leaderboard');
    if (loading) loading.style.display = 'none';
}

// Update last updated time
function updateLastUpdatedTime() {
    const timeEl = document.getElementById('last-updated-time');
    if (timeEl) {
        timeEl.textContent = 'just now';
    }
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (leaderboardState.unsubscribe) {
        leaderboardState.unsubscribe();
    }
});

// Export functions for global use
window.refreshLeaderboard = refreshLeaderboard;
window.openContestant = openContestant;
window.openVoteModal = openVoteModal;
window.purchaseVotes = purchaseVotes;
window.shareContestant = shareContestant;
