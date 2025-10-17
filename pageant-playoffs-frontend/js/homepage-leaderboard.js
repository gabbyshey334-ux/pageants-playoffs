// Homepage Live Leaderboard Module

const API_BASE_URL = 'https://2fe3d087-ab3c-4da5-911c-c7d8a112a4c3-00-95ej998s15rr.kirk.replit.dev';

// Initialize on page load
window.addEventListener('load', () => {
    loadLiveLeaderboard();
    // Refresh every 30 seconds for real-time updates
    setInterval(loadLiveLeaderboard, 30000);
});

// Load live leaderboard
async function loadLiveLeaderboard() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/leaderboard/top10`);
        const data = await response.json();
        
        if (data && data.length > 0) {
            renderLeaderboard(data);
        } else {
            renderSampleLeaderboard();
        }
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        renderSampleLeaderboard();
    }
}

// Render leaderboard
function renderLeaderboard(contestants) {
    const roadmap = document.getElementById('leaderboard-roadmap');
    if (!roadmap) return;
    
    const maxVotes = Math.max(...contestants.map(c => c.votes || c.vote_count || 0));
    
    roadmap.innerHTML = contestants.slice(0, 10).map((contestant, index) => {
        const rank = index + 1;
        const votes = contestant.votes || contestant.vote_count || 0;
        const name = contestant.name || contestant.contestant_name || 'Contestant';
        const level = contestant.level || contestant.contest_level || 'City';
        const image = contestant.image_url || contestant.image || `https://i.pravatar.cc/80?img=${rank}`;
        const progress = maxVotes > 0 ? (votes / maxVotes) * 100 : 0;
        
        return renderLeaderboardItem(rank, name, level, votes, image, progress);
    }).join('');
}

// Render individual leaderboard item
function renderLeaderboardItem(rank, name, level, votes, image, progress) {
    const rankClass = rank <= 3 ? `rank-${rank}` : '';
    const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '';
    
    return `
        <div class="leaderboard-item ${rankClass}" data-rank="${rank}">
            <div class="rank-badge ${rankClass}">
                ${medal || `#${rank}`}
            </div>
            
            <img src="${image}" alt="${name}" class="contestant-photo" onerror="this.src='https://i.pravatar.cc/80?img=${rank}'">
            
            <div class="contestant-info">
                <div class="contestant-name">${name}</div>
                <div class="contestant-level">${level} Level</div>
                <div class="vote-progress">
                    <div class="vote-progress-bar" style="width: ${progress}%"></div>
                </div>
            </div>
            
            <div class="vote-count">
                <div class="vote-number">${formatNumber(votes)}</div>
                <div class="vote-label">Votes</div>
            </div>
        </div>
    `;
}

// Render sample leaderboard for demo
function renderSampleLeaderboard() {
    const sampleData = [
        { rank: 1, name: 'Emma Johnson', level: 'National', votes: 15234, image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=60' },
        { rank: 2, name: 'Sophia Martinez', level: 'State', votes: 12891, image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=60' },
        { rank: 3, name: 'Olivia Davis', level: 'State', votes: 10567, image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=80&auto=format&fit=crop&q=60' },
        { rank: 4, name: 'Ava Thompson', level: 'City', votes: 8934, image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=80&auto=format&fit=crop&q=60' },
        { rank: 5, name: 'Isabella Garcia', level: 'City', votes: 7456, image: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=80&auto=format&fit=crop&q=60' },
        { rank: 6, name: 'Mia Rodriguez', level: 'City', votes: 6234, image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=80&auto=format&fit=crop&q=60' },
        { rank: 7, name: 'Charlotte Wilson', level: 'City', votes: 5678, image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=60' },
        { rank: 8, name: 'Amelia Brown', level: 'City', votes: 4892, image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&auto=format&fit=crop&q=60' },
        { rank: 9, name: 'Harper Lee', level: 'City', votes: 4123, image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&auto=format&fit=crop&q=60' },
        { rank: 10, name: 'Evelyn Clark', level: 'City', votes: 3567, image: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&auto=format&fit=crop&q=60' }
    ];
    
    const roadmap = document.getElementById('leaderboard-roadmap');
    if (!roadmap) return;
    
    const maxVotes = Math.max(...sampleData.map(c => c.votes));
    
    roadmap.innerHTML = sampleData.map(contestant => {
        const progress = (contestant.votes / maxVotes) * 100;
        return renderLeaderboardItem(
            contestant.rank,
            contestant.name,
            contestant.level,
            contestant.votes,
            contestant.image,
            progress
        );
    }).join('');
}

// Format number with commas
function formatNumber(num) {
    return new Intl.NumberFormat('en-US').format(num);
}

// View contestant details
function viewLeaderboardContestant(rank) {
    // This would navigate to the contestant's profile
    console.log('View contestant at rank:', rank);
    // window.location.href = `contestant.html?rank=${rank}`;
}

// Export for global use
window.viewLeaderboardContestant = viewLeaderboardContestant;
