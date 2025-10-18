// VOTE PACKS - BIDIBOO STYLE

let selectedPack = null;
let currentContestantId = null;

// Map frontend vote counts to backend vote pack IDs
const VOTE_PACK_MAP = {
    150: '1',    // Starter Pack - 150 votes -> $3.99
    400: '2',    // Value Pack - 400 votes -> $7.99
    1000: '3',   // Popular Pack - 1,000 votes -> $12.99
    2000: '4',   // Power Pack - 2,000 votes -> $24.99
    5000: '5',   // Mega Pack - 5,000 votes -> $54.99
    10000: '6',  // Ultra Pack - 10,000 votes -> $99.99
    25000: '7',  // Premium Pack - 25,000 votes -> $199.99
    50000: '8'   // Champion Pack - 50,000 votes -> $349.99
};

// SELECT PACK
function selectPack(votes, price = 0) {
    selectedPack = { votes, price };
    
    if (votes === 'free') {
        // Handle free vote
        castFreeVote();
    } else {
        // Show payment section
        showPaymentSection(votes, price);
    }
}

// CAST FREE VOTE
async function castFreeVote() {
    try {
        // Get contestant ID from URL or contestantData
        const urlParams = new URLSearchParams(window.location.search);
        const contestantId = urlParams.get('id') || 
                           (typeof contestantData !== 'undefined' ? contestantData.id : null);
        
        if (!contestantId) {
            alert('Contestant ID not found');
            return;
        }
        
        // Check if user is logged in
        const token = localStorage.getItem('token');
        if (!token) {
            alert('Please log in to vote');
            window.location.href = '/login.html';
            return;
        }
        
        // Call API
        const response = await api.voting.castFreeVote(contestantId);
        
        if (response.success) {
            // Update vote counts
            updateContestantVotes(1);
            showSuccess(1);
        }
    } catch (error) {
        console.error('Free vote error:', error);
        
        // Handle cooldown error
        if (error.response?.data?.cooldownRemainingMs) {
            const remainingMs = error.response.data.cooldownRemainingMs;
            const remainingMin = Math.ceil(remainingMs / 1000 / 60);
            alert(`Please wait ${remainingMin} more minutes before casting another free vote.`);
        } else {
            alert(error.response?.data?.error || 'Failed to cast vote. Please try again.');
        }
    }
}

// SHOW PAYMENT SECTION
function showPaymentSection(votes, price) {
    document.getElementById('vote-packs-section').style.display = 'none';
    document.getElementById('payment-section').classList.add('active');
    document.getElementById('payment-amount').textContent = `$${price.toFixed(2)}`;
    
    // Store for success message
    selectedPack = { votes, price };
}

// HANDLE PAYMENT FORM
document.getElementById('payment-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    processPayment();
});

// PROCESS PAYMENT
async function processPayment() {
    try {
        const button = document.querySelector('.payment-button');
        const originalText = button.innerHTML;
        button.innerHTML = 'Processing...';
        button.disabled = true;
        
        // Get contestant ID
        const urlParams = new URLSearchParams(window.location.search);
        const contestantId = urlParams.get('id') || 
                           (typeof contestantData !== 'undefined' ? contestantData.id : null);
        
        if (!contestantId) {
            throw new Error('Contestant ID not found');
        }
        
        // Check if user is logged in
        const token = localStorage.getItem('token');
        if (!token) {
            alert('Please log in to purchase votes');
            window.location.href = '/login.html';
            return;
        }
        
        // Get vote pack ID from map
        const votePackId = VOTE_PACK_MAP[selectedPack.votes] || '1';
        
        // Create payment intent
        const { clientSecret, paymentIntentId } = await api.payment.createPaymentIntent(
            votePackId,
            contestantId
        );
        
        // Initialize Stripe (assuming Stripe.js is loaded)
        if (typeof Stripe === 'undefined') {
            throw new Error('Stripe not loaded');
        }
        
        const stripe = Stripe(window.STRIPE_PUBLIC_KEY || 'pk_test_placeholder');
        
        // Confirm payment with card details
        const cardElement = document.getElementById('card-number');
        const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: {
                    number: cardElement.value,
                    exp_month: document.getElementById('expiry').value.split('/')[0],
                    exp_year: document.getElementById('expiry').value.split('/')[1],
                    cvc: document.getElementById('cvv').value
                }
            }
        });
        
        if (error) {
            throw error;
        }
        
        if (paymentIntent.status === 'succeeded') {
            // Payment successful - votes will be added via webhook
            // Refresh contestant data to get updated vote count
            await refreshContestantData(contestantId);
            showSuccess(selectedPack.votes);
        }
        
        button.innerHTML = originalText;
        button.disabled = false;
        
    } catch (error) {
        console.error('Payment error:', error);
        
        const button = document.querySelector('.payment-button');
        button.innerHTML = 'Pay Now';
        button.disabled = false;
        
        alert(error.message || 'Payment failed. Please try again.');
    }
}

// REFRESH CONTESTANT DATA
async function refreshContestantData(contestantId) {
    try {
        const response = await api.contestant.getContestant(contestantId);
        if (response.contestant) {
            // Update global contestantData
            if (typeof contestantData !== 'undefined') {
                contestantData.total_votes = response.contestant.total_votes;
                contestantData.current_rank = response.contestant.current_rank;
            }
            
            // Update display
            const voteElement = document.getElementById('stat-votes');
            if (voteElement) {
                voteElement.textContent = response.contestant.total_votes.toLocaleString();
            }
            
            const modalVoteElement = document.getElementById('vote-modal-votes');
            if (modalVoteElement) {
                modalVoteElement.textContent = response.contestant.total_votes.toLocaleString();
            }
        }
    } catch (error) {
        console.error('Failed to refresh contestant data:', error);
    }
}

// SHOW SUCCESS MESSAGE
function showSuccess(votes) {
    document.getElementById('vote-packs-section').style.display = 'none';
    document.getElementById('payment-section').classList.remove('active');
    document.getElementById('success-message').classList.add('active');
    document.getElementById('success-votes').textContent = votes.toLocaleString();
    
    // Update contestant votes (if on contestant page)
    updateContestantVotes(votes);
}

// UPDATE CONTESTANT VOTES
function updateContestantVotes(votes) {
    // Update main contestant card vote count
    const voteElement = document.getElementById('stat-votes');
    if (voteElement) {
        const currentVotes = parseInt(voteElement.textContent.replace(/,/g, ''));
        const newVotes = currentVotes + votes;
        voteElement.textContent = newVotes.toLocaleString();
        
        // Also update contestantData if it exists
        if (typeof contestantData !== 'undefined') {
            contestantData.votes = newVotes;
        }
    }
    
    // Update modal vote count
    const modalVoteElement = document.getElementById('vote-modal-votes');
    if (modalVoteElement) {
        const currentModalVotes = parseInt(modalVoteElement.textContent.replace(/,/g, ''));
        const newModalVotes = currentModalVotes + votes;
        modalVoteElement.textContent = newModalVotes.toLocaleString();
    }
}

// CLOSE ON OVERLAY CLICK
document.getElementById('vote-modal')?.addEventListener('click', function(e) {
    if (e.target === this) {
        if (typeof closeVoteModal === 'function') {
            closeVoteModal();
        }
    }
});

// CLOSE ON ESC KEY
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        if (typeof closeVoteModal === 'function') {
            closeVoteModal();
        }
    }
});

// FORMAT CARD NUMBER INPUT
document.querySelector('.payment-form input[placeholder*="1234"]')?.addEventListener('input', function(e) {
    let value = e.target.value.replace(/\s/g, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    e.target.value = formattedValue;
});

// FORMAT EXPIRY DATE INPUT
document.querySelector('.payment-form input[placeholder*="MM/YY"]')?.addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2, 4);
    }
    e.target.value = value;
});

// ONLY NUMBERS FOR CVV
document.querySelector('.payment-form input[placeholder*="123"]')?.addEventListener('input', function(e) {
    e.target.value = e.target.value.replace(/\D/g, '');
});