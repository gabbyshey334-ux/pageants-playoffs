// Voting and Payment Module

let votingState = {
    contestantId: null,
    selectedVotePack: null,
    stripe: null,
    cardElement: null,
    isProcessing: false
};

// Initialize Stripe
function initializeStripe() {
    if (!window.Stripe) {
        console.error('Stripe.js not loaded');
        return;
    }
    
    // Use test key for development
    votingState.stripe = window.Stripe('pk_test_6pRNASCoBOKtIshFeQd4XMUh');
}

// Vote pack data
const votePacks = [
    {
        id: 1,
        name: 'Starter Pack',
        votes: 150,
        price: 3.99,
        popular: false,
        bestValue: false,
        color: '#8B5CF6'
    },
    {
        id: 2,
        name: 'Value Pack',
        votes: 400,
        price: 7.99,
        popular: false,
        bestValue: false,
        color: '#14B8A6'
    },
    {
        id: 3,
        name: 'Popular Pack',
        votes: 1000,
        price: 12.99,
        popular: true,
        bestValue: false,
        color: '#EC4899'
    },
    {
        id: 4,
        name: 'Power Pack',
        votes: 2000,
        price: 24.99,
        popular: false,
        bestValue: false,
        color: '#F59E0B'
    },
    {
        id: 5,
        name: 'Mega Pack',
        votes: 5000,
        price: 54.99,
        popular: false,
        bestValue: false,
        color: '#8B5CF6'
    },
    {
        id: 6,
        name: 'Ultra Pack',
        votes: 10000,
        price: 99.99,
        popular: false,
        bestValue: false,
        color: '#14B8A6'
    },
    {
        id: 7,
        name: 'Premium Pack',
        votes: 25000,
        price: 199.99,
        popular: false,
        bestValue: false,
        color: '#EC4899'
    },
    {
        id: 8,
        name: 'Champion Pack',
        votes: 50000,
        price: 349.99,
        popular: false,
        bestValue: true,
        color: '#F59E0B'
    }
];

// Initialize voting
document.addEventListener('DOMContentLoaded', () => {
    initializeStripe();
    setupVoteHandlers();
});

// Setup vote handlers
function setupVoteHandlers() {
    // Vote pack selection
    document.addEventListener('click', (e) => {
        if (e.target.closest('.vote-pack')) {
            const pack = e.target.closest('.vote-pack');
            const packId = parseInt(pack.dataset.packId);
            selectVotePack(packId);
        }
    });
    
    // Payment form submission
    const paymentForm = document.getElementById('payment-form');
    if (paymentForm) {
        paymentForm.addEventListener('submit', handlePayment);
    }
}

// Select vote pack
function selectVotePack(packId) {
    const pack = votePacks.find(p => p.id === packId);
    if (!pack) return;
    
    votingState.selectedVotePack = pack;
    
    // Update UI
    updateSelectedPack(pack);
    
    // Open payment modal
    openPaymentModal();
}

// Update selected pack UI
function updateSelectedPack(pack) {
    const elements = document.querySelectorAll('.vote-pack');
    elements.forEach(el => el.classList.remove('selected'));
    
    const selected = document.querySelector(`[data-pack-id="${pack.id}"]`);
    if (selected) {
        selected.classList.add('selected');
    }
}

// Open payment modal
function openPaymentModal() {
    if (!votingState.selectedVotePack) return;
    
    const modal = document.getElementById('payment-modal');
    if (!modal) return;
    
    renderPaymentForm();
    modal.classList.add('active');
}

// Render payment form
function renderPaymentForm() {
    const form = document.getElementById('payment-form');
    if (!form) return;
    
    const pack = votingState.selectedVotePack;
    
    form.innerHTML = `
        <div class="payment-summary">
            <h3>Order Summary</h3>
            <div class="summary-item">
                <span>${pack.name}</span>
                <span>${utils.formatCurrency(pack.price)}</span>
            </div>
            <div class="summary-item">
                <span>${utils.formatNumber(pack.votes)} votes</span>
                <span>${utils.formatCurrency(pack.price / pack.votes)}/vote</span>
            </div>
            <div class="summary-total">
                <span>Total</span>
                <span>${utils.formatCurrency(pack.price)}</span>
            </div>
        </div>
        
        <div class="payment-form">
            <div class="form-group">
                <label for="email">Email</label>
                <input type="email" id="email" placeholder="Enter your email" required>
            </div>
            
            <div class="form-group">
                <label for="card-element">Card Information</label>
                <div id="card-element" class="stripe-element">
                    <!-- Stripe Elements will be mounted here -->
                </div>
                <div id="card-errors" class="error-message"></div>
            </div>
            
            <button type="submit" class="btn btn--primary btn--large" id="submit-payment" disabled>
                Complete Purchase
            </button>
        </div>
    `;
    
    // Initialize Stripe Elements
    initializeStripeElements();
}

// Initialize Stripe Elements
function initializeStripeElements() {
    if (!votingState.stripe) {
        console.error('Stripe not initialized');
        return;
    }
    
    const elements = votingState.stripe.elements();
    
    // Create card element
    votingState.cardElement = elements.create('card', {
        style: {
            base: {
                fontSize: '16px',
                color: '#1F2937',
                '::placeholder': {
                    color: '#6B7280'
                }
            },
            invalid: {
                color: '#EF4444',
                iconColor: '#EF4444'
            }
        }
    });
    
    // Mount card element
    votingState.cardElement.mount('#card-element');
    
    // Handle card errors
    votingState.cardElement.addEventListener('change', (event) => {
        const displayError = document.getElementById('card-errors');
        if (event.error) {
            displayError.textContent = event.error.message;
        } else {
            displayError.textContent = '';
        }
    });
    
    // Enable submit button
    const submitBtn = document.getElementById('submit-payment');
    if (submitBtn) {
        submitBtn.disabled = false;
    }
}

// Handle payment
async function handlePayment(event) {
    event.preventDefault();
    
    if (votingState.isProcessing) return;
    
    const pack = votingState.selectedVotePack;
    const contestantId = getContestantId();
    const email = document.getElementById('email')?.value;
    
    if (!pack || !contestantId || !email) {
        utils.showToast('Please complete all fields', 'error');
        return;
    }
    
    votingState.isProcessing = true;
    showProcessing(true);
    
    try {
        // Create payment intent
        const { clientSecret } = await api.payment.createPaymentIntent(pack.id, contestantId);
        
        // Confirm payment
        const { error, paymentIntent } = await votingState.stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: votingState.cardElement,
                billing_details: {
                    email: email
                }
            }
        });
        
        if (error) {
            showPaymentError(error.message);
        } else if (paymentIntent.status === 'succeeded') {
            onPaymentSuccess(pack.votes);
        }
        
    } catch (error) {
        console.error('Payment error:', error);
        showPaymentError('Payment failed. Please try again.');
    } finally {
        votingState.isProcessing = false;
        showProcessing(false);
    }
}

// Handle payment success
function onPaymentSuccess(votes) {
    // Close payment modal
    document.getElementById('payment-modal')?.classList.remove('active');
    
    // Show success modal
    showSuccessModal(votes);
    
    // Update UI
    updateVoteCount(votes);
    
    // Create confetti
    utils.createConfetti();
    
    // Track analytics
    trackPurchase(votes);
}

// Show success modal
function showSuccessModal(votes) {
    const modal = document.getElementById('success-modal');
    if (!modal) return;
    
    const message = modal.querySelector('#success-message');
    if (message) {
        message.textContent = `Successfully purchased ${utils.formatNumber(votes)} votes!`;
    }
    
    modal.classList.add('active');
}

// Update vote count
function updateVoteCount(votes) {
    const contestantId = getContestantId();
    if (!contestantId) return;
    
    // Update contestant vote count
    const votesEl = document.getElementById('total-votes');
    if (votesEl) {
        const currentVotes = parseInt(votesEl.textContent.replace(/,/g, '')) || 0;
        votesEl.textContent = utils.formatNumber(currentVotes + votes);
    }
    
    // Update progress bar
    const progressBars = document.querySelectorAll('.progress-fill');
    progressBars.forEach(bar => {
        const newWidth = Math.min(100, parseFloat(bar.style.width) + 5);
        bar.style.width = `${newWidth}%`;
    });
}

// Track purchase analytics
function trackPurchase(votes) {
    // Track in analytics
    if (window.gtag) {
        window.gtag('event', 'purchase', {
            transaction_id: generateTransactionId(),
            value: votingState.selectedVotePack.price,
            currency: 'USD',
            items: [{
                item_id: votingState.selectedVotePack.id,
                item_name: votingState.selectedVotePack.name,
                price: votingState.selectedVotePack.price,
                quantity: 1
            }]
        });
    }
}

// Generate transaction ID
function generateTransactionId() {
    return 'txn_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Get contestant ID from URL
function getContestantId() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id') || votingState.contestantId;
}

// Show processing state
function showProcessing(show) {
    const submitBtn = document.getElementById('submit-payment');
    if (submitBtn) {
        submitBtn.disabled = show;
        submitBtn.textContent = show ? 'Processing...' : 'Complete Purchase';
    }
}

// Show payment error
function showPaymentError(message) {
    const errorEl = document.getElementById('card-errors');
    if (errorEl) {
        errorEl.textContent = message;
    }
}

// Close success modal
function closeSuccessModal() {
    document.getElementById('success-modal')?.classList.remove('active');
}

// Free vote functionality
async function castFreeVote(contestantId) {
    if (!auth.requireAuth()) return;
    
    try {
        const result = await api.voting.castFreeVote(contestantId);
        
        if (result.success) {
            utils.showToast('Free vote cast successfully!');
            utils.createConfetti();
            
            // Update UI
            updateVoteCount(1);
            
            // Update cooldown
            startCooldownTimer(result.cooldownRemainingMs);
            
        } else if (result.cooldownRemainingMs) {
            utils.showToast('Please wait for cooldown', 'error');
            startCooldownTimer(result.cooldownRemainingMs);
        }
        
    } catch (error) {
        console.error('Free vote error:', error);
        utils.showToast('Failed to cast vote', 'error');
    }
}

// Start cooldown timer
function startCooldownTimer(remainingMs) {
    const cooldownEl = document.getElementById('free-vote-cooldown');
    const timerEl = document.getElementById('cooldown-timer');
    const buttonEl = document.getElementById('free-vote-btn');
    
    if (!cooldownEl || !timerEl || !buttonEl) return;
    
    let remaining = Math.ceil(remainingMs / 1000);
    
    // Single update instead of interval
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    timerEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    buttonEl.disabled = true;
    buttonEl.textContent = 'On Cooldown';
}

// Calculate savings
function calculateSavings(pack) {
    const basePrice = 3.99;
    const baseVotes = 150;
    const baseRate = basePrice / baseVotes;
    const currentRate = pack.price / pack.votes;
    const savings = ((baseRate - currentRate) / baseRate) * 100;
    
    return Math.round(savings);
}

// Export voting functions
window.voting = {
    selectVotePack,
    handlePayment,
    castFreeVote,
    closeSuccessModal,
    calculateSavings
};