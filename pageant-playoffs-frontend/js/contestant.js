// Contestant profile functionality

let contestantState = {
    contestant: null,
    contest: null,
    comments: [],
    voteCooldown: 0,
    isLoading: false,
    selectedVotePack: null
};

// Initialize contestant profile
document.addEventListener('DOMContentLoaded', async () => {
    const contestantId = getContestantIdFromUrl();
    if (!contestantId) {
        window.location.href = '/';
        return;
    }
    
    await initializeContestantProfile(contestantId);
    
    // Update Open Graph tags dynamically
    updateOpenGraphTags();
});

// Get contestant ID from URL
function getContestantIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

// Initialize contestant profile
async function initializeContestantProfile(contestantId) {
    try {
        contestantState.isLoading = true;
        showLoading();
        
        // Load contestant details
        await loadContestant(contestantId);
        
        // Load contest details
        await loadContest();
        
        // Load comments
        await loadComments(contestantId);
        
        // Check vote cooldown
        await checkVoteCooldown();
        
        // Setup interactions
        setupInteractions();
        
        // Setup real-time updates
        setupRealTimeUpdates(contestantId);
        
    } catch (error) {
        console.error('Error initializing contestant profile:', error);
        utils.showToast('Failed to load contestant profile', 'error');
    } finally {
        contestantState.isLoading = false;
        hideLoading();
    }
}

// Load contestant details
async function loadContestant(contestantId) {
    try {
        const contestant = await api.contestant.getContestant(contestantId);
        contestantState.contestant = contestant;
        
        renderContestantProfile(contestant);
        
    } catch (error) {
        console.error('Error loading contestant:', error);
    }
}

// Load contest details
async function loadContest() {
    if (!contestantState.contestant?.contestId) return;
    
    try {
        const contest = await api.contest.getContest(contestantState.contestant.contestId);
        contestantState.contest = contest;
        
        // Update contest-related UI elements
        updateContestUI(contest);
        
    } catch (error) {
        console.error('Error loading contest:', error);
    }
}

// Load comments
async function loadComments(contestantId) {
    try {
        const comments = await api.contestant.getComments(contestantId);
        contestantState.comments = comments;
        
        renderComments(comments);
        
    } catch (error) {
        console.error('Error loading comments:', error);
    }
}

// Check vote cooldown
async function checkVoteCooldown() {
    try {
        const cooldown = await api.voting.getVoteCooldown();
        contestantState.voteCooldown = cooldown.remainingMs || 0;
        
        updateVoteButton();
        
    } catch (error) {
        console.error('Error checking vote cooldown:', error);
    }
}

// Render contestant profile
function renderContestantProfile(contestant) {
    // Basic info
    document.getElementById('contestant-name').textContent = contestant.name;
    document.getElementById('contestant-image').src = contestant.image || '/assets/placeholder-avatar.jpg';
    document.getElementById('contestant-image').alt = contestant.name;
    
    // Rank and stats
    document.getElementById('current-rank').textContent = `#${contestant.rank || 1}`;
    document.getElementById('total-votes').textContent = utils.formatNumber(contestant.votes || 0);
    document.getElementById('prize-amount').textContent = utils.formatCurrency(contestant.prizeAmount || 0);
    
    // Title and bio
    const title = contestant.rank === 1 ? `Top ${contestant.category || 'Contestant'} of ${contestant.location || 'Contest'}` :
                  contestant.rank === 2 ? `Runner-up` :
                  contestant.rank === 3 ? `Third Place` :
                  `#${contestant.rank} Finalist`;
    
    document.getElementById('contestant-title').textContent = title;
    document.getElementById('contestant-bio').textContent = contestant.bio || 'No bio available';
    
    // Rank trend
    const trendEl = document.getElementById('rank-trend');
    if (contestant.previousRank) {
        const change = contestant.previousRank - contestant.rank;
        const icon = change > 0 ? '↗️' : change < 0 ? '↘️' : '➡️';
        const text = change !== 0 ? `${icon} ${Math.abs(change)}` : '➡️';
        trendEl.textContent = text;
        trendEl.className = `trend ${change > 0 ? 'up' : change < 0 ? 'down' : 'same'}`;
    } else {
        trendEl.textContent = '➡️';
        trendEl.className = 'trend same';
    }
    
    // Badges
    renderBadges(contestant);
    
    // Round badges
    renderRoundBadges(contestant);
}

// Update contest UI
function updateContestUI(contest) {
    // Update page title
    document.title = `${contestantState.contestant.name} - ${contest.title} - PageantPlayoffs`;
}

// Render badges
function renderBadges(contestant) {
    const container = document.getElementById('contestant-badges');
    if (!container) return;
    
    const badges = [];
    
    if (contestant.rank <= 3) {
        badges.push({ type: 'winner', text: '🏆 Finalist' });
    }
    
    if (contestant.round === 'finals') {
        badges.push({ type: 'finalist', text: '🥇 Finals' });
    } else if (contestant.round === 'semis') {
        badges.push({ type: 'semifinalist', text: '🥈 Semifinals' });
    } else if (contestant.round === 'quarters') {
        badges.push({ type: 'quarterfinalist', text: '🥉 Quarterfinals' });
    }
    
    container.innerHTML = badges.map(badge => 
        `<span class="badge badge--${badge.type}">${badge.text}</span>`
    ).join('');
}

// Render round badges
function renderRoundBadges(contestant) {
    const container = document.getElementById('round-badges');
    if (!container) return;
    
    const rounds = [
        { name: 'Qualifiers', completed: true, icon: '1️⃣' },
        { name: 'Quarterfinals', completed: contestant.round !== 'qualifiers', icon: '2️⃣' },
        { name: 'Semifinals', completed: ['semis', 'finals'].includes(contestant.round), icon: '3️⃣' },
        { name: 'Finals', completed: contestant.round === 'finals', icon: '4️⃣' }
    ];
    
    container.innerHTML = rounds.map(round => `
        <div class="round-badge ${round.completed ? 'completed' : 'pending'}">
            <div class="round-icon">${round.icon}</div>
            <span>${round.name}</span>
        </div>
    `).join('');
}

// Render comments
function renderComments(comments) {
    const container = document.getElementById('comments-list');
    if (!container) return;
    
    if (comments.length === 0) {
        container.innerHTML = '<p class="no-comments">No comments yet. Be the first to support!</p>';
        return;
    }
    
    container.innerHTML = comments.map(comment => `
        <div class="comment">
            <div class="comment-avatar">
                <img src="${comment.user?.avatar || '/assets/placeholder-avatar.jpg'}" alt="${comment.user?.name || 'User'}">
            </div>
            <div class="comment-content">
                <div class="comment-header">
                    <span class="comment-author">${comment.user?.name || 'Anonymous'}</span>
                    <span class="comment-time">${utils.getRelativeTime(comment.createdAt)}</span>
                </div>
                <p class="comment-text">${comment.text}</p>
                <div class="comment-actions">
                    <button class="btn--like" onclick="likeComment(${comment.id})">
                        👍 ${comment.likes || 0}
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Update vote button
function updateVoteButton() {
    const freeVoteBtn = document.getElementById('free-vote-btn');
    const cooldownDiv = document.getElementById('free-vote-cooldown');
    const cooldownTimer = document.getElementById('cooldown-timer');
    
    if (!freeVoteBtn || !cooldownDiv || !cooldownTimer) return;
    
    if (contestantState.voteCooldown > 0) {
        freeVoteBtn.disabled = true;
        freeVoteBtn.textContent = 'On Cooldown';
        cooldownDiv.style.display = 'block';
        
        startCooldownTimer();
    } else {
        freeVoteBtn.disabled = false;
        freeVoteBtn.textContent = '🗳️ Cast Free Vote';
        cooldownDiv.style.display = 'none';
    }
}

    // Update cooldown timer - DISABLED setInterval
    function updateCooldownTimer() {
        const cooldownTimer = document.getElementById('cooldown-timer');
        if (!cooldownTimer) return;
        
        // Single update instead of interval
        const minutes = Math.floor(contestantState.voteCooldown / 60000);
        const seconds = Math.floor((contestantState.voteCooldown % 60000) / 1000);
        cooldownTimer.textContent = `Next free vote in ${minutes}:${seconds.toString().padStart(2, '0')}`;
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });
    
    // Enter key for comment
    const commentInput = document.getElementById('comment-input');
    if (commentInput) {
        commentInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                postComment();
            }
        });
    }
}

// Setup real-time updates
function setupRealTimeUpdates(contestantId) {
    console.log('Real-time updates disabled for contestant page');
    // Real-time updates are disabled to prevent constant page reloading
}

// Cast free vote
async function castFreeVote() {
    if (!contestantState.contestant) return;
    
    try {
        const result = await api.voting.castFreeVote(contestantState.contestant.id);
        
        if (result.success) {
            utils.showToast('Free vote cast successfully!');
            utils.createConfetti();
            
            // Update vote count
            contestantState.contestant.votes += 1;
            document.getElementById('total-votes').textContent = utils.formatNumber(contestantState.contestant.votes);
            
            // Update cooldown
            contestantState.voteCooldown = 600000; // 10 minutes
            updateVoteButton();
            
        } else if (result.cooldownRemainingMs) {
            contestantState.voteCooldown = result.cooldownRemainingMs;
            updateVoteButton();
            utils.showToast('Please wait for cooldown', 'error');
        }
        
    } catch (error) {
        console.error('Error casting free vote:', error);
        utils.showToast('Failed to cast vote', 'error');
    }
}

// Open vote packs
function openVotePacks() {
    const modal = document.getElementById('vote-packs-modal');
    if (!modal) return;
    
    loadVotePacks();
    modal.classList.add('active');
}

// Load vote packs
async function loadVotePacks() {
    try {
        const votePacks = await api.voting.getVotePacks();
        const container = document.getElementById('vote-packs-grid');
        
        if (!container) return;
        
        container.innerHTML = votePacks.map(pack => `
            <div class="vote-pack ${pack.popular ? 'vote-pack--popular' : ''} ${pack.bestValue ? 'vote-pack--best-value' : ''}" 
                 onclick="selectVotePack(${pack.id}, ${pack.votes}, ${pack.price})">
                <div class="vote-pack-header">
                    <div class="vote-pack-votes">${utils.formatNumber(pack.votes)}</div>
                    <div class="vote-pack-price">${utils.formatCurrency(pack.price)}</div>
                </div>
                <div class="vote-pack-per-vote">${utils.formatCurrency(pack.price / pack.votes)} per vote</div>
                ${pack.popular ? '<div class="popular-badge">⭐ Most Popular</div>' : ''}
                ${pack.bestValue ? '<div class="best-value-badge">🏆 Best Value</div>' : ''}
                <button class="btn btn--primary">Select</button>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading vote packs:', error);
        utils.showToast('Failed to load vote packs', 'error');
    }
}

// Select vote pack
function selectVotePack(packId, votes, price) {
    contestantState.selectedVotePack = { packId, votes, price };
    
    // Close vote packs modal
    document.getElementById('vote-packs-modal')?.classList.remove('active');
    
    // Open payment modal
    openPaymentModal();
}

// Open payment modal
function openPaymentModal() {
    const modal = document.getElementById('payment-modal');
    if (!modal || !contestantState.selectedVotePack) return;
    
    const form = document.getElementById('payment-form');
    if (!form) return;
    
    form.innerHTML = `
        <div class="payment-summary">
            <h3>Order Summary</h3>
            <div class="summary-item">
                <span>${utils.formatNumber(contestantState.selectedVotePack.votes)} votes for ${contestantState.contestant.name}</span>
                <span>${utils.formatCurrency(contestantState.selectedVotePack.price)}</span>
            </div>
            <div class="summary-total">
                <span>Total</span>
                <span>${utils.formatCurrency(contestantState.selectedVotePack.price)}</span>
            </div>
        </div>
        
        <div id="stripe-element">
            <!-- Stripe Elements will be mounted here -->
        </div>
        
        <button class="btn btn--primary btn--large" id="submit-payment">
            Complete Purchase
        </button>
    `;
    
    // Initialize Stripe
    initializeStripe();
    
    modal.classList.add('active');
}

// Initialize Stripe
async function initializeStripe() {
    try {
        const { clientSecret } = await api.payment.createPaymentIntent(
            contestantState.selectedVotePack.packId,
            contestantState.contestant.id
        );
        
        const stripe = Stripe('pk_test_your_stripe_key'); // Replace with actual key
        const elements = stripe.elements();
        const cardElement = elements.create('card');
        
        cardElement.mount('#stripe-element');
        
        const submitBtn = document.getElementById('submit-payment');
        if (submitBtn) {
            submitBtn.addEventListener('click', async () => {
                const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
                    payment_method: {
                        card: cardElement
                    }
                });
                
                if (error) {
                    utils.showToast(error.message, 'error');
                } else if (paymentIntent.status === 'succeeded') {
                    onPaymentSuccess(contestantState.selectedVotePack.votes);
                }
            });
        }
        
    } catch (error) {
        console.error('Error initializing Stripe:', error);
        utils.showToast('Failed to initialize payment', 'error');
    }
}

// Handle payment success
function onPaymentSuccess(votes) {
    document.getElementById('payment-modal')?.classList.remove('active');
    
    const successModal = document.getElementById('success-modal');
    const successMessage = document.getElementById('success-message');
    
    if (successModal && successMessage) {
        successMessage.textContent = `Successfully purchased ${utils.formatNumber(votes)} votes!`;
        successModal.classList.add('active');
        
        // Update vote count
        contestantState.contestant.votes += votes;
        document.getElementById('total-votes').textContent = utils.formatNumber(contestantState.contestant.votes);
        
        utils.createConfetti();
    }
}

// Post comment
async function postComment() {
    const input = document.getElementById('comment-input');
    if (!input || !input.value.trim()) return;
    
    try {
        const result = await api.contestant.postComment(
            contestantState.contestant.id,
            input.value.trim()
        );
        
        if (result.success) {
            utils.showToast('Comment posted successfully!');
            input.value = '';
            
            // Reload comments
            await loadComments(contestantState.contestant.id);
        }
        
    } catch (error) {
        console.error('Error posting comment:', error);
        utils.showToast('Failed to post comment', 'error');
    }
}

// Like comment
async function likeComment(commentId) {
    try {
        // Implement like functionality
        utils.showToast('Comment liked!');
    } catch (error) {
        console.error('Error liking comment:', error);
    }
}

// Share contestant
function shareContestant(platform) {
    if (!contestantState.contestant) return;
    
    const shareUrl = `${window.location.origin}/contestant.html?id=${contestantState.contestant.id}`;
    const shareText = `Vote for ${contestantState.contestant.name} in the ${contestantState.contest?.title || 'contest'}! #PageantPlayoffs`;
    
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
                        title: `Vote for ${contestantState.contestant.name}`,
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
                    title: `Vote for ${contestantState.contestant.name}`,
                    text: shareText,
                    url: shareUrl
                });
            } else {
                utils.copyToClipboard(shareUrl);
            }
    }
}

// Close success modal
function closeSuccessModal() {
    document.getElementById('success-modal')?.classList.remove('active');
}

// Show loading
function showLoading() {
    const loadingElements = document.querySelectorAll('.loading-spinner');
    loadingElements.forEach(el => el.style.display = 'flex');
}

// Hide loading
function hideLoading() {
    const loadingElements = document.querySelectorAll('.loading-spinner');
    loadingElements.forEach(el => el.style.display = 'none');
}

// Update Open Graph tags dynamically
function updateOpenGraphTags() {
    if (!contestantState.contestant) return;
    
    // Update title
    document.title = `Vote for ${contestantState.contestant.name} - PageantPlayoffs`;
    
    // Update meta tags
    updateMetaTag('og:title', `Vote for ${contestantState.contestant.name} - PageantPlayoffs`);
    updateMetaTag('og:description', `Support ${contestantState.contestant.name} in the ${contestantState.contest?.title || 'pageant'} competition. Vote now and help them win! #PageantPlayoffs`);
    updateMetaTag('og:url', window.location.href);
    
    // Update image if available
    if (contestantState.contestant.image) {
        updateMetaTag('og:image', contestantState.contestant.image);
    }
    
    // Update Twitter tags
    updateMetaTag('twitter:title', `Vote for ${contestantState.contestant.name} - PageantPlayoffs`);
    updateMetaTag('twitter:description', `Support ${contestantState.contestant.name} in the ${contestantState.contest?.title || 'pageant'} competition. Vote now and help them win! #PageantPlayoffs`);
    
    if (contestantState.contestant.image) {
        updateMetaTag('twitter:image', contestantState.contestant.image);
    }
}

// Helper function to update meta tags
function updateMetaTag(property, content) {
    let metaTag = document.querySelector(`meta[property="${property}"]`);
    if (!metaTag) {
        metaTag = document.createElement('meta');
        metaTag.setAttribute('property', property);
        document.head.appendChild(metaTag);
    }
    metaTag.setAttribute('content', content);
}

// Export functions for global use
window.castFreeVote = castFreeVote;
window.openVotePacks = openVotePacks;
window.selectVotePack = selectVotePack;
window.postComment = postComment;
window.likeComment = likeComment;
window.shareContestant = shareContestant;
window.closeSuccessModal = closeSuccessModal;
