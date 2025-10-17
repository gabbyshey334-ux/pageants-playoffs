// Complete anti-reload protection

// Block all automatic navigation
window.addEventListener('beforeunload', (e) => {
    e.preventDefault();
    e.returnValue = '';
});

// Override all timer functions
const originalSetInterval = window.setInterval;
const originalSetTimeout = window.setTimeout;
const originalLocation = window.location;

window.setInterval = function() {
    console.log('setInterval blocked:', arguments);
    return null;
};

window.setTimeout = function() {
    console.log('setTimeout blocked:', arguments);
    return null;
};

// Block location changes
Object.defineProperty(window, 'location', {
    get: () => originalLocation,
    set: (value) => {
        console.log('Location change blocked:', value);
        // Only allow manual navigation
        if (confirm('Manual navigation to: ' + value)) {
            originalLocation.href = value;
        }
    }
});

// Prevent any automatic redirects
document.addEventListener('DOMContentLoaded', () => {
    console.log('Anti-reload protection active');
    
    // Remove any existing timers
    const highest = setTimeout(() => {}, 0);
    for (let i = 0; i < highest; i++) {
        clearTimeout(i);
        clearInterval(i);
    }
});

console.log('Page reload protection activated');
