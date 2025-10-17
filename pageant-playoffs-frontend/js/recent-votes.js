// Recent Votes Module

const API_BASE_URL = 'https://2fe3d087-ab3c-4da5-911c-c7d8a112a4c3-00-95ej998s15rr.kirk.replit.dev';

// Load recent votes on page load
window.addEventListener('load', () => {
    loadRecentVotes();
});

// Load recent votes from backend
async function loadRecentVotes() {
    const votesList = document.getElementById('recent-votes-list');
    if (!votesList) return;
    
    try {
        // Fetch recent votes from backend
        const response = await fetch(`${API_BASE_URL}/api/votes/recent`, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch recent votes');
        }
        
        const votes = await response.json();
        
        // Render recent votes
        if (votes && votes.length > 0) {
            votesList.innerHTML = votes.slice(0, 9).map(vote => renderVoteItem(vote)).join('');
        } else {
            // Show sample votes if no data
            votesList.innerHTML = getSampleVotes().map(vote => renderVoteItem(vote)).join('');
        }
    } catch (error) {
        console.error('Error loading recent votes:', error);
        // Show sample votes on error
        votesList.innerHTML = getSampleVotes().map(vote => renderVoteItem(vote)).join('');
    }
}

// Render a single vote item
function renderVoteItem(vote) {
    const voterName = vote.voter_name || vote.voterName || 'Anonymous';
    const contestantName = vote.contestant_name || vote.contestantName || 'Contestant';
    const voterAvatar = vote.voter_avatar || vote.voterAvatar || `https://i.pravatar.cc/40?img=${Math.floor(Math.random() * 70)}`;
    
    return `
        <div class="vote-item">
            <img src="${voterAvatar}" alt="${voterName}" class="voter-avatar" onerror="this.src='https://i.pravatar.cc/40?img=1'">
            <div class="vote-info">
                <span class="voter-name">${voterName}</span>
                <span class="voted-for"> voted for <span class="contestant-name">${contestantName}</span></span>
            </div>
        </div>
    `;
}

// Get sample votes for fallback
function getSampleVotes() {
    return [
        {
            voter_name: 'Nathalie Zgaper',
            contestant_name: 'James',
            voter_avatar: 'https://i.pravatar.cc/40?img=5'
        },
        {
            voter_name: 'Nathalie L.',
            contestant_name: 'Holland',
            voter_avatar: 'https://i.pravatar.cc/40?img=10'
        },
        {
            voter_name: 'Rama A.',
            contestant_name: 'Lorenzo',
            voter_avatar: 'https://i.pravatar.cc/40?img=15'
        },
        {
            voter_name: 'Maxx',
            contestant_name: 'Mathias',
            voter_avatar: 'https://i.pravatar.cc/40?img=20'
        },
        {
            voter_name: 'Ibtisem T.',
            contestant_name: 'Holland',
            voter_avatar: 'https://i.pravatar.cc/40?img=25'
        },
        {
            voter_name: 'Pascale E.',
            contestant_name: 'Khaleecy',
            voter_avatar: 'https://i.pravatar.cc/40?img=30'
        },
        {
            voter_name: 'Shannon D.',
            contestant_name: 'Rian Colby',
            voter_avatar: 'https://i.pravatar.cc/40?img=35'
        },
        {
            voter_name: 'David H',
            contestant_name: 'Khaleecy',
            voter_avatar: 'https://i.pravatar.cc/40?img=40'
        },
        {
            voter_name: 'Maite H',
            contestant_name: 'Khaleecy',
            voter_avatar: 'https://i.pravatar.cc/40?img=45'
        }
    ];
}
