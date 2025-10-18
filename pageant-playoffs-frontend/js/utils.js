// Utility functions and helpers

// Format number with commas
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Format time remaining
function formatTimeRemaining(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (days > 0) {
        return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
        return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
        return `${minutes}m ${secs}s`;
    } else {
        return `${secs}s`;
    }
}

// Format countdown timer
function formatCountdown(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Show toast notification
function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-icon">${type === 'success' ? '✅' : '❌'}</div>
        <div class="toast-message">${message}</div>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 5000);
}

// Create confetti animation
function createConfetti() {
    const colors = ['#8B5CF6', '#F59E0B', '#EC4899', '#14B8A6', '#F97316'];
    const confettiCount = 50;

    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 3 + 's';
        confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
        
        document.body.appendChild(confetti);
        
        setTimeout(() => {
            confetti.remove();
        }, 5000);
    }
}

// Smooth scroll to element
function scrollToElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Check if element is in viewport
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// Add animation on scroll
function animateOnScroll() {
    const elements = document.querySelectorAll('.animate-on-scroll');
    
    elements.forEach(element => {
        if (isInViewport(element)) {
            element.classList.add('animate-fade-in-up');
        }
    });
}

// Handle loading states
function showLoading(element) {
    if (element) {
        element.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';
    }
}

function hideLoading(element) {
    if (element) {
        const spinner = element.querySelector('.loading-spinner');
        if (spinner) {
            spinner.remove();
        }
    }
}

// Create skeleton loader
function createSkeleton(type = 'card') {
    const skeleton = document.createElement('div');
    skeleton.className = 'skeleton';
    
    if (type === 'card') {
        skeleton.innerHTML = `
            <div class="skeleton-image loading-skeleton" style="height: 200px; margin-bottom: 1rem;"></div>
            <div class="skeleton-text loading-skeleton" style="height: 20px; width: 80%; margin-bottom: 0.5rem;"></div>
            <div class="skeleton-text loading-skeleton" style="height: 16px; width: 60%; margin-bottom: 1rem;"></div>
            <div class="skeleton-text loading-skeleton" style="height: 16px; width: 40%;"></div>
        `;
    }
    
    return skeleton;
}

// Validate email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Validate password
function validatePassword(password) {
    return password.length >= 6;
}

// Store data in localStorage
function storeData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error('Error storing data:', error);
    }
}

// Get data from localStorage
function getData(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error retrieving data:', error);
        return null;
    }
}

// Remove data from localStorage
function removeData(key) {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.error('Error removing data:', error);
    }
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Copy to clipboard
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast('Copied to clipboard!');
    } catch (error) {
        console.error('Error copying to clipboard:', error);
        showToast('Failed to copy to clipboard', 'error');
    }
}

// Share functionality
async function shareContest(contest) {
    if (navigator.share) {
        try {
            await navigator.share({
                title: contest.title,
                text: `Vote for your favorite contestants in ${contest.title}!`,
                url: window.location.href + '#/contest/' + contest.id
            });
        } catch (error) {
            console.error('Error sharing:', error);
        }
    } else {
        // Fallback for browsers that don't support Web Share API
        const shareUrl = window.location.href + '#/contest/' + contest.id;
        copyToClipboard(shareUrl);
    }
}

// Initialize Facebook SDK if not already loaded
function initializeFacebookSDK() {
    if (window.FB) return Promise.resolve();
    
    return new Promise((resolve) => {
        // Check if SDK script is already being loaded
        if (document.getElementById('facebook-jssdk')) {
            // Wait for SDK to load
            const checkFB = setInterval(() => {
                if (window.FB) {
                    clearInterval(checkFB);
                    resolve();
                }
            }, 100);
            return;
        }
        
        // Load Facebook SDK
        window.fbAsyncInit = function() {
            window.FB.init({
                appId: '123456789012345', // Replace with your Facebook App ID
                cookie: true,
                xfbml: true,
                version: 'v18.0'
            });
            resolve();
        };

        // Add SDK script
        (function(d, s, id) {
            var js, fjs = d.getElementsByTagName(s)[0];
            if (d.getElementById(id)) return;
            js = d.createElement(s); js.id = id;
            js.src = "https://connect.facebook.net/en_US/sdk.js";
            js.onload = function() {
                if (!window.fbAsyncInit) {
                    // If fbAsyncInit wasn't called, resolve anyway
                    resolve();
                }
            };
            fjs.parentNode.insertBefore(js, fjs);
        }(document, 'script', 'facebook-jssdk'));
    });
}

// Facebook sharing functionality
async function shareOnFacebook(url, title, description) {
    // Ensure Facebook SDK is loaded
    await initializeFacebookSDK();
    
    if (window.FB) {
        window.FB.ui({
            method: 'share',
            href: url || window.location.href,
            quote: description || document.querySelector('meta[property="og:description"]')?.content || document.querySelector('meta[name="description"]')?.content
        }, function(response) {
            if (response && !response.error_message) {
                showToast('Successfully shared on Facebook!');
            } else {
                showToast('Failed to share on Facebook', 'error');
            }
        });
    } else {
        // Fallback to Facebook share dialog URL
        const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url || window.location.href)}`;
        window.open(facebookShareUrl, '_blank', 'width=600,height=400');
    }
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Get relative time
function getRelativeTime(date) {
    const now = new Date();
    const diff = now - new Date(date);
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
        return days === 1 ? '1 day ago' : `${days} days ago`;
    } else if (hours > 0) {
        return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    } else if (minutes > 0) {
        return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`;
    } else {
        return 'just now';
    }
}

// Export utilities
window.utils = {
    formatNumber,
    formatCurrency,
    formatTimeRemaining,
    formatCountdown,
    debounce,
    throttle,
    showToast,
    createConfetti,
    scrollToElement,
    isInViewport,
    animateOnScroll,
    showLoading,
    hideLoading,
    createSkeleton,
    validateEmail,
    validatePassword,
    storeData,
    getData,
    removeData,
    generateId,
    copyToClipboard,
    shareContest,
    shareOnFacebook,
    initializeFacebookSDK,
    formatFileSize,
    getRelativeTime,
    API_BASE_URL
};
