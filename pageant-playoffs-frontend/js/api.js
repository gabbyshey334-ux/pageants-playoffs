// API Integration Module
(function() {
    // Prevent redeclaration if script loads twice
    if (window.api) {
        console.warn('API module already loaded');
        return;
    }

const API_BASE_URL = 'http://localhost:3000';

// API Headers
function getHeaders() {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
}

// Handle API errors
async function handleApiError(error) {
    console.error('API Error:', error);
    
    if (error.response) {
        // Server responded with error
        let errorData;
        try {
            errorData = await error.response.json();
        } catch (e) {
            errorData = { error: error.response.statusText };
        }
        
        const message = errorData.error || errorData.message || error.response.statusText;
        
        if (error.response.status === 401) {
            // Unauthorized - clear token and redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            if (!window.location.pathname.includes('login.html')) {
                window.location.href = '/login.html';
            }
        }
        
        const errorObj = new Error(message);
        errorObj.status = error.response.status;
        errorObj.data = errorData;
        throw errorObj;
    } else if (error.request) {
        // Request made but no response
        console.error('Network error - no response received');
        throw new Error('Cannot connect to server. Please ensure the backend is running on http://localhost:3000');
    } else {
        // Something else happened
        throw new Error(error.message || 'An unexpected error occurred');
    }
}

// Generic API request
async function apiRequest(endpoint, options = {}) {
    try {
        const url = `${API_BASE_URL}${endpoint}`;
        const config = {
            headers: getHeaders(),
            ...options
        };
        
        console.log(`API Request: ${options.method || 'GET'} ${url}`);
        
        const response = await fetch(url, config);
        
        if (!response.ok) {
            const error = new Error(`HTTP error! status: ${response.status}`);
            error.response = response;
            await handleApiError(error);
        }
        
        const data = await response.json();
        console.log(`API Response:`, data);
        return data;
    } catch (error) {
        if (error.message && (error.status || error.data)) {
            // Already processed by handleApiError
            throw error;
        }
        // Network or other error
        await handleApiError(error);
    }
}

// Contest API calls
const contestApi = {
    // Get all active contests
    async getContests(filters = {}) {
        const params = new URLSearchParams();
        
        if (filters.level) params.append('level', filters.level);
        if (filters.location) params.append('location', filters.location);
        if (filters.status) params.append('status', filters.status);
        
        const query = params.toString() ? `?${params.toString()}` : '';
        return apiRequest(`/api/contests${query}`);
    },
    
    // Get contest by ID
    async getContest(id) {
        return apiRequest(`/api/contests/${id}`);
    },
    
    // Get contest contestants (leaderboard)
    async getContestants(contestId) {
        return apiRequest(`/api/contests/${contestId}/contestants`);
    },
    
    // Get contest stats
    async getContestStats(contestId) {
        return apiRequest(`/api/contests/${contestId}/stats`);
    }
};

// Contestant API calls
const contestantApi = {
    // Get contestant by ID
    async getContestant(id) {
        return apiRequest(`/api/contestants/${id}`);
    },
    
    // Get contestant comments
    async getComments(contestantId) {
        return apiRequest(`/api/contestants/${contestantId}/comments`);
    },
    
    // Post comment
    async postComment(contestantId, comment) {
        return apiRequest(`/api/contestants/${contestantId}/comments`, {
            method: 'POST',
            body: JSON.stringify({ comment })
        });
    }
};

// Voting API calls
const votingApi = {
    // Get vote packs
    async getVotePacks() {
        return apiRequest('/api/votes/vote-packs');
    },
    
    // Cast free vote
    async castFreeVote(contestantId) {
        return apiRequest('/api/votes/free', {
            method: 'POST',
            body: JSON.stringify({ contestantId })
        });
    },
    
    // Cast paid votes
    async castPaidVotes(contestantId, voteCount) {
        return apiRequest('/api/votes/paid', {
            method: 'POST',
            body: JSON.stringify({ contestantId, voteCount })
        });
    },
    
    // Get vote cooldown
    async getVoteCooldown() {
        return apiRequest('/api/votes/cooldown');
    }
};

// Payment API calls
const paymentApi = {
    // Create payment intent
    async createPaymentIntent(votePackId, contestantId) {
        return apiRequest('/api/payments/create-intent', {
            method: 'POST',
            body: JSON.stringify({ votePackId, contestantId })
        });
    },
    
    // Confirm payment
    async confirmPayment(paymentIntentId) {
        return apiRequest('/api/payments/confirm', {
            method: 'POST',
            body: JSON.stringify({ paymentIntentId })
        });
    },
    
    // Get payment history
    async getPaymentHistory() {
        return apiRequest('/api/payments/history');
    }
};

// Authentication API calls
const authApi = {
    // Register user
    async register(userData) {
        return apiRequest('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    },
    
    // Login user
    async login(credentials) {
        return apiRequest('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
    },
    
    // Get current user
    async getCurrentUser() {
        return apiRequest('/api/auth/me');
    },
    
    // Update user profile
    async updateProfile(userData) {
        return apiRequest('/api/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(userData)
        });
    },
    
    // Logout
    async logout() {
        return apiRequest('/api/auth/logout', {
            method: 'POST'
        });
    },

    // Facebook login
    async facebookLogin(accessToken) {
        return apiRequest('/api/auth/facebook', {
            method: 'POST',
            body: JSON.stringify({ access_token: accessToken })
        });
    }
};

// Admin API calls
const adminApi = {
    // Get admin stats
    async getStats() {
        return apiRequest('/api/admin/stats');
    },
    
    // Get all users
    async getUsers(filters = {}) {
        const params = new URLSearchParams(filters);
        const query = params.toString() ? `?${params.toString()}` : '';
        return apiRequest(`/api/admin/users${query}`);
    },
    
    // Get all contests (admin)
    async getAllContests() {
        return apiRequest('/api/admin/contests');
    },
    
    // Create contest
    async createContest(contestData) {
        return apiRequest('/api/admin/contests', {
            method: 'POST',
            body: JSON.stringify(contestData)
        });
    },
    
    // Update contest
    async updateContest(id, contestData) {
        return apiRequest(`/api/admin/contests/${id}`, {
            method: 'PUT',
            body: JSON.stringify(contestData)
        });
    },
    
    // Delete contest
    async deleteContest(id) {
        return apiRequest(`/api/admin/contests/${id}`, {
            method: 'DELETE'
        });
    },
    
    // Upload contestants CSV
    async uploadContestants(contestId, csvData) {
        const formData = new FormData();
        formData.append('file', csvData);
        
        return apiRequest(`/api/admin/contests/${contestId}/contestants/upload`, {
            method: 'POST',
            body: formData,
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
    },
    
    // Process payouts
    async processPayouts(contestId) {
        return apiRequest(`/api/admin/contests/${contestId}/payouts`, {
            method: 'POST'
        });
    }
};
// Real-time updates
const realtimeApi = {
    // Subscribe to contest updates
    subscribeToContest(contestId, callback) {
        // Real-time updates disabled to prevent page reloading
        console.log('Real-time contest updates disabled');
        return () => {}; // Return empty cleanup function
    },
    
    // Subscribe to leaderboard updates
    subscribeToLeaderboard(contestId, callback) {
        return this.subscribeToContest(contestId, callback);
    }
};

// Cache management
const cache = {
    data: new Map(),
    
    set(key, value, ttl = 300000) { // 5 minutes default
        this.data.set(key, {
            value,
            expiry: Date.now() + ttl
        });
    },
    
    get(key) {
        const item = this.data.get(key);
        if (!item) return null;
        
        if (Date.now() > item.expiry) {
            this.data.delete(key);
            return null;
        }
        
        return item.value;
    },
    
    clear() {
        this.data.clear();
    },
    
    clearExpired() {
        const now = Date.now();
        for (const [key, item] of this.data.entries()) {
            if (now > item.expiry) {
                this.data.delete(key);
            }
        }
    }
};

// Export API modules
window.api = {
    contest: contestApi,
    contestant: contestantApi,
    voting: votingApi,
    payment: paymentApi,
    auth: authApi,
    admin: adminApi,
    realtime: realtimeApi,
    cache
};

})(); // End IIFE
