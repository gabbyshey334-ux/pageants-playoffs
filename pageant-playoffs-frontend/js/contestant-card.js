// CONTESTANT CARD - BIDIBOO STYLE

let contestantData = {};

document.addEventListener('DOMContentLoaded', () => {
    loadContestantData();
    setupEventListeners();
});

// LOAD CONTESTANT DATA
async function loadContestantData() {
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const contestantId = urlParams.get('id') || '1';
        
        // Try to load from API
        if (typeof api !== 'undefined') {
            const response = await api.contestant.getContestant(contestantId);
            
            if (response && response.contestant) {
                // Map API response to contestantData format
                contestantData = {
                    id: response.contestant.id,
                    name: response.contestant.name,
                    photo: response.contestant.photo_url,
                    age: '3 years old', // Default, can be added to DB later
                    city: response.contestant.city,
                    state: response.contestant.state,
                    votes: response.contestant.total_votes || 0,
                    rank: response.contestant.current_rank || 0,
                    prizePlace: 1, // Can be calculated based on rank
                    prizeAmount: response.contestant.prize_amount || 0,
                    contestTitle: response.contestant.contests?.title || 'Contest'
                };
                
                renderContestant();
                return;
            }
        }
        
        // Fallback to mock data
        contestantData = getMockContestantData();
        renderContestant();
    } catch (error) {
        console.error('Error loading contestant:', error);
        contestantData = getMockContestantData();
        renderContestant();
    }
}

// RENDER CONTESTANT
function renderContestant() {
    // Main photo and name
    document.getElementById('contestant-photo').src = contestantData.photo || 'https://i.pravatar.cc/400?img=1';
    document.getElementById('contestant-name').textContent = contestantData.name || 'Kingston';
    document.getElementById('contestant-age').textContent = contestantData.age || '3 years old';
    
    // Stats
    document.getElementById('stat-rank').innerHTML = formatRank(contestantData.rank || 11);
    document.getElementById('stat-prize').innerHTML = formatRank(contestantData.prizePlace || 1);
    document.getElementById('stat-votes').textContent = (contestantData.votes || 20686).toLocaleString();
    
    // Bio
    document.getElementById('bio-text').textContent = contestantData.bio || 'The most adorable contestant!';
    
    // Supporters
    renderSupporters(contestantData.supporters || []);
    
    // Photos
    renderPhotos(contestantData.photos || []);
    
    // Comments
    renderComments(contestantData.comments || []);
}

// FORMAT RANK WITH ORDINAL
function formatRank(rank) {
    const suffixes = ['th', 'st', 'nd', 'rd'];
    const v = rank % 100;
    return rank + '<sup>' + (suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]) + '</sup>';
}

// RENDER SUPPORTERS
function renderSupporters(supporters) {
    const container = document.getElementById('supporters-avatars');
    container.innerHTML = '';
    
    supporters.slice(0, 8).forEach(supporter => {
        const avatar = document.createElement('img');
        avatar.className = 'supporter-avatar';
        avatar.src = supporter.avatar || `https://i.pravatar.cc/40?img=${Math.random() * 70}`;
        avatar.alt = supporter.name || 'Supporter';
        container.appendChild(avatar);
    });
}

// RENDER PHOTOS
function renderPhotos(photos) {
    const container = document.getElementById('photos-grid');
    container.innerHTML = '';
    
    const displayPhotos = photos.slice(0, 6);
    displayPhotos.forEach(photo => {
        const photoItem = document.createElement('div');
        photoItem.className = 'photo-item';
        
        const img = document.createElement('img');
        img.src = photo.url || `https://picsum.photos/200/200?random=${Math.random()}`;
        img.alt = 'Photo';
        
        photoItem.appendChild(img);
        container.appendChild(photoItem);
    });
    
    // Update load more button
    const loadMoreBtn = document.getElementById('load-more-photos');
    const remaining = photos.length - 6;
    if (remaining > 0) {
        loadMoreBtn.textContent = `+ ${remaining} Photos`;
        loadMoreBtn.style.display = 'block';
    } else {
        loadMoreBtn.style.display = 'none';
    }
}

// RENDER COMMENTS
function renderComments(comments) {
    const container = document.getElementById('comments-list');
    container.innerHTML = '';
    
    if (comments.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #9CA3AF; padding: 2rem;">No comments yet. Be the first to comment!</p>';
        return;
    }
    
    comments.forEach(comment => {
        const commentItem = document.createElement('div');
        commentItem.className = 'comment-item';
        
        const avatar = document.createElement('img');
        avatar.className = 'comment-item-avatar';
        avatar.src = comment.avatar || `https://i.pravatar.cc/36?img=${Math.random() * 70}`;
        avatar.alt = comment.author;
        
        const content = document.createElement('div');
        content.className = 'comment-content';
        
        const author = document.createElement('div');
        author.className = 'comment-author';
        author.textContent = comment.author;
        
        const text = document.createElement('div');
        text.className = 'comment-text';
        text.textContent = comment.text;
        
        const time = document.createElement('div');
        time.className = 'comment-time';
        time.textContent = comment.time || 'Just now';
        
        content.appendChild(author);
        content.appendChild(text);
        content.appendChild(time);
        
        commentItem.appendChild(avatar);
        commentItem.appendChild(content);
        
        container.appendChild(commentItem);
    });
}

// SETUP EVENT LISTENERS
function setupEventListeners() {
    // Vote button
    document.getElementById('vote-btn').addEventListener('click', handleVote);
    
    // Send comment button
    document.querySelector('.send-comment-btn').addEventListener('click', handleSendComment);
    
    // Comment input - send on Enter
    document.querySelector('.comment-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSendComment();
        }
    });
    
    // Load more photos
    document.getElementById('load-more-photos').addEventListener('click', handleLoadMorePhotos);
}

// HANDLE VOTE
function handleVote() {
    // Redirect to premium vote packs page instead of opening modal
    window.location.href = 'premium-vote-packs.html';
}

// OPEN VOTE MODAL - No longer needed since we're redirecting
/*
function openVoteModal() {
    const modal = document.getElementById('vote-modal');
    if (!modal) return;
    
    // Get current vote count from the main display
    const currentVoteElement = document.getElementById('stat-votes');
    const currentVotes = currentVoteElement ? 
        parseInt(currentVoteElement.textContent.replace(/,/g, '')) : 
        (contestantData.votes || 20686);
    
    // Update modal with contestant data (always use latest vote count)
    document.getElementById('vote-modal-avatar').src = contestantData.photo || 'https://i.pravatar.cc/60?img=1';
    document.getElementById('vote-modal-name').textContent = contestantData.name || 'Kingston';
    document.getElementById('vote-modal-rank').innerHTML = formatRank(contestantData.rank || 11);
    document.getElementById('vote-modal-prize').innerHTML = formatRank(contestantData.prizePlace || 1);
    document.getElementById('vote-modal-votes').textContent = currentVotes.toLocaleString();
    
    modal.classList.add('active');
}
*/

// CLOSE VOTE MODAL - No longer needed
/*
function closeVoteModal() {
    const modal = document.getElementById('vote-modal');
    modal.classList.remove('active');
    
    // Reset modal state
    setTimeout(() => {
        document.getElementById('vote-packs-section').style.display = 'block';
        document.getElementById('payment-section').classList.remove('active');
        document.getElementById('success-message').classList.remove('active');
    }, 300);
}

*/

// HANDLE SEND COMMENT
function handleSendComment() {
    const input = document.querySelector('.comment-input');
    const text = input.value.trim();
    
    if (!text) return;
    
    // Add comment to list
    const newComment = {
        author: 'You',
        text: text,
        time: 'Just now',
        avatar: 'https://i.pravatar.cc/36?img=30'
    };
    
    contestantData.comments = contestantData.comments || [];
    contestantData.comments.unshift(newComment);
    
    renderComments(contestantData.comments);
    input.value = '';
    
    // TODO: Send to API
}

// HANDLE LOAD MORE PHOTOS
function handleLoadMorePhotos() {
    alert('Load more photos - integrate with your photo gallery system');
}

// MOCK DATA
function getMockContestantData() {
    return {
        id: 1,
        name: 'Kingston',
        age: '3 years old',
        photo: 'https://i.pravatar.cc/400?img=1',
        rank: 11,
        prizePlace: 1,
        votes: 20686,
        bio: 'The most adorable, caring little boy a one of a kind ball of energy! He loves 🦕 & 🦖 & 🦈! He loves to be thanked around and tickled. Loves playing with his cars & dinosaurs. Loves counting and coloring.',
        supporters: [
            { name: 'User 1', avatar: 'https://i.pravatar.cc/40?img=10' },
            { name: 'User 2', avatar: 'https://i.pravatar.cc/40?img=11' },
            { name: 'User 3', avatar: 'https://i.pravatar.cc/40?img=12' },
            { name: 'User 4', avatar: 'https://i.pravatar.cc/40?img=13' },
            { name: 'User 5', avatar: 'https://i.pravatar.cc/40?img=14' },
            { name: 'User 6', avatar: 'https://i.pravatar.cc/40?img=15' },
            { name: 'User 7', avatar: 'https://i.pravatar.cc/40?img=16' },
            { name: 'User 8', avatar: 'https://i.pravatar.cc/40?img=17' }
        ],
        photos: [
            { url: 'https://picsum.photos/200/200?random=1' },
            { url: 'https://picsum.photos/200/200?random=2' },
            { url: 'https://picsum.photos/200/200?random=3' },
            { url: 'https://picsum.photos/200/200?random=4' },
            { url: 'https://picsum.photos/200/200?random=5' },
            { url: 'https://picsum.photos/200/200?random=6' },
            { url: 'https://picsum.photos/200/200?random=7' },
            { url: 'https://picsum.photos/200/200?random=8' }
        ],
        comments: [
            {
                author: 'Alexus K.',
                text: 'He is too adorable',
                time: '2 hours ago',
                avatar: 'https://i.pravatar.cc/36?img=20'
            },
            {
                author: 'Alexus K.',
                text: '11/09/11 💜',
                time: '2 hours ago',
                avatar: 'https://i.pravatar.cc/36?img=20'
            },
            {
                author: 'Alexus K.',
                text: '1st from 🎃 Madison 💜',
                time: '2 hours ago',
                avatar: 'https://i.pravatar.cc/36?img=20'
            },
            {
                author: 'Hayleigh M.',
                text: 'Cute',
                time: '3 hours ago',
                avatar: 'https://i.pravatar.cc/36?img=21'
            },
            {
                author: 'May E.',
                text: 'He is so handsome! Highest rank!',
                time: '5 hours ago',
                avatar: 'https://i.pravatar.cc/36?img=22'
            },
            {
                author: 'Kensi Y.',
                text: 'Thank you!! 🧡',
                time: '5 hours ago',
                avatar: 'https://i.pravatar.cc/36?img=23'
            },
            {
                author: 'Alicia P.',
                text: 'Aww handsome baby boy 😍 🥰',
                time: '1 day ago',
                avatar: 'https://i.pravatar.cc/36?img=24'
            },
            {
                author: 'Dal B.',
                text: 'What a cutie! 😍',
                time: '1 day ago',
                avatar: 'https://i.pravatar.cc/36?img=25'
            },
            {
                author: 'Kensi Y.',
                text: 'Thank you!! 🧡',
                time: '1 day ago',
                avatar: 'https://i.pravatar.cc/36?img=23'
            }
        ]
    };
}
