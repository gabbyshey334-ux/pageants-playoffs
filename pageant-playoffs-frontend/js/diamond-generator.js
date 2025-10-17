// UNIQUE DIAMOND GENERATOR - MODERN GEOMETRIC STYLE

function createDiamondSVG(color = 'purple', count = 1) {
    const colors = {
        purple: {
            main: '#7C3AED',
            light: '#A78BFA',
            dark: '#5B21B6',
            glow: '#C4B5FD'
        },
        blue: {
            main: '#3B82F6',
            light: '#60A5FA',
            dark: '#1E40AF',
            glow: '#93C5FD'
        },
        pink: {
            main: '#EC4899',
            light: '#F472B6',
            dark: '#BE185D',
            glow: '#F9A8D4'
        },
        gold: {
            main: '#F59E0B',
            light: '#FBBF24',
            dark: '#B45309',
            glow: '#FCD34D'
        },
        green: {
            main: '#10B981',
            light: '#34D399',
            dark: '#047857',
            glow: '#6EE7B7'
        }
    };
    
    const c = colors[color] || colors.purple;
    const id = Math.random().toString(36).substr(2, 9);
    
    return `
        <svg class="diamond-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="mainGrad-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:${c.light};stop-opacity:1" />
                    <stop offset="100%" style="stop-color:${c.main};stop-opacity:1" />
                </linearGradient>
                
                <linearGradient id="darkGrad-${id}" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style="stop-color:${c.main};stop-opacity:1" />
                    <stop offset="100%" style="stop-color:${c.dark};stop-opacity:1" />
                </linearGradient>
                
                <radialGradient id="glowGrad-${id}">
                    <stop offset="0%" style="stop-color:#FFFFFF;stop-opacity:1" />
                    <stop offset="50%" style="stop-color:${c.glow};stop-opacity:0.6" />
                    <stop offset="100%" style="stop-color:${c.glow};stop-opacity:0" />
                </radialGradient>
                
                <filter id="glow-${id}">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                    <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
            </defs>
            
            <g filter="url(#glow-${id})">
                <!-- Main Diamond Body -->
                <polygon points="50,15 35,40 50,85 65,40" 
                         fill="url(#mainGrad-${id})" 
                         stroke="${c.dark}" 
                         stroke-width="1.5"/>
                
                <!-- Top Facet -->
                <polygon points="50,15 35,40 65,40" 
                         fill="${c.light}" 
                         opacity="0.9"/>
                
                <!-- Left Facet -->
                <polygon points="35,40 50,85 50,40" 
                         fill="url(#darkGrad-${id})" 
                         opacity="0.7"/>
                
                <!-- Right Facet -->
                <polygon points="65,40 50,85 50,40" 
                         fill="${c.main}" 
                         opacity="0.8"/>
                
                <!-- Shine -->
                <ellipse cx="50" cy="30" rx="8" ry="6" 
                         fill="url(#glowGrad-${id})" 
                         opacity="0.9"/>
                
                <!-- Sparkle -->
                <circle cx="55" cy="50" r="2" fill="white" opacity="0.9">
                    <animate attributeName="opacity" values="0.9;0.3;0.9" dur="1.8s" repeatCount="indefinite"/>
                </circle>
            </g>
        </svg>
    `;
}

// Initialize diamonds on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeDiamonds();
});

function initializeDiamonds() {
    const votePackCards = document.querySelectorAll('.vote-pack-card');
    
    votePackCards.forEach((card, index) => {
        const iconDiv = card.querySelector('.vote-pack-icon');
        if (!iconDiv) return;
        
        // Clear existing content
        iconDiv.innerHTML = '';
        
        // Determine number of diamonds and colors
        const voteText = card.querySelector('.vote-pack-votes')?.textContent || '';
        let diamondCount = 1;
        let colors = ['cyan'];
        
        if (voteText.includes('Free')) {
            diamondCount = 1;
            colors = ['blue'];
        } else if (voteText.includes('10')) {
            diamondCount = 1;
            colors = ['purple'];
        } else if (voteText.includes('25')) {
            diamondCount = 2;
            colors = ['purple', 'pink'];
        } else if (voteText.includes('60')) {
            diamondCount = 2;
            colors = ['blue', 'purple'];
        } else if (voteText.includes('150')) {
            diamondCount = 3;
            colors = ['purple', 'pink', 'blue'];
        } else if (voteText.includes('400')) {
            diamondCount = 4;
            colors = ['gold', 'purple', 'pink', 'blue'];
        } else if (voteText.includes('900')) {
            diamondCount = 5;
            colors = ['purple', 'pink', 'gold', 'blue', 'green'];
        } else if (voteText.includes('2,000')) {
            diamondCount = 6;
            colors = ['purple', 'pink', 'gold', 'blue', 'green', 'purple'];
        } else if (voteText.includes('5,000')) {
            diamondCount = 7;
            colors = ['gold', 'purple', 'pink', 'blue', 'green', 'gold', 'purple'];
        }
        
        // Add diamonds
        if (diamondCount === 1) {
            iconDiv.innerHTML = createDiamondSVG(colors[0]);
        } else if (diamondCount <= 3) {
            iconDiv.classList.add('multiple');
            for (let i = 0; i < diamondCount; i++) {
                iconDiv.innerHTML += createDiamondSVG(colors[i % colors.length]);
            }
        } else {
            // Stack diamonds for larger packs
            iconDiv.classList.add('stack');
            const displayCount = Math.min(diamondCount, 4);
            for (let i = 0; i < displayCount; i++) {
                iconDiv.innerHTML += createDiamondSVG(colors[i % colors.length]);
            }
        }
    });
}
