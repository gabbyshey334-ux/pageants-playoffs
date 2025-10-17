// Debug script to prevent automatic page reloading

// Override all location changes
const originalLocation = window.location;
Object.defineProperty(window, 'location', {
    get: () => originalLocation,
    set: (value) => {
        console.log('Location change prevented:', value);
        // Only allow manual navigation
        if (confirm('Do you want to navigate to: ' + value)) {
            originalLocation.href = value;
        }
    }
});

// Disable all timers
const originalSetInterval = window.setInterval;
const originalSetTimeout = window.setTimeout;

window.setInterval = function() {
    console.log('setInterval prevented:', arguments);
    return null;
};

window.setTimeout = function() {
    console.log('setTimeout prevented:', arguments);
    return null;
};

// Log all location changes
window.addEventListener('beforeunload', (e) => {
    console.log('Page unload prevented');
    e.preventDefault();
    e.returnValue = '';
});

console.log('Debug mode activated - all reloads prevented');
