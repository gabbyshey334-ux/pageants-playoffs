// Homepage New - Dynamic Functionality

// Mobile Navigation Toggle
document.addEventListener('DOMContentLoaded', function() {
    const navToggle = document.querySelector('.nav-toggle-new');
    const navLinks = document.querySelector('.nav-links-new');
    
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            this.classList.toggle('active');
        });
    }

    // Initialize dynamic stats
    loadHeroStats();
    
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add scroll animation effects
    observeElements();
});

// Load Hero Stats from API
async function loadHeroStats() {
    try {
        // Check if API_BASE_URL is defined
        if (typeof API_BASE_URL === 'undefined') {
            console.log('API_BASE_URL not defined, using fallback stats');
            return;
        }
        
        const response = await fetch(`${API_BASE_URL}/api/stats/homepage`);
        
        if (response.ok) {
            const stats = await response.json();
            updateHeroStats(stats);
            updateHeaderPrizePool(stats.totalPrizePool);
        } else {
            // Use fallback stats if API fails
            console.log('Using fallback stats');
        }
    } catch (error) {
        console.error('Error loading hero stats:', error);
        // Fallback stats are already in HTML
    }
    
    // Refresh stats every 30 seconds
    setInterval(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/stats/homepage`);
            if (response.ok) {
                const stats = await response.json();
                updateHeroStats(stats);
                updateHeaderPrizePool(stats.totalPrizePool);
            }
        } catch (error) {
            console.error('Error refreshing stats:', error);
        }
    }, 30000);
}

// Update Hero Stats with Animation
function updateHeroStats(stats) {
    if (stats.totalContestants) {
        animateNumber('hero-contestants', stats.totalContestants);
    }
    
    if (stats.totalPrizePool !== undefined) {
        animateNumber('hero-prize', stats.totalPrizePool, true);
    }
    
    if (stats.activeContests) {
        animateNumber('hero-contests', stats.activeContests);
    }
    
    if (stats.votesToday) {
        animateNumber('hero-votes', stats.votesToday);
    }
}

// Update Header Prize Pool
function updateHeaderPrizePool(amount) {
    const headerPrizePool = document.getElementById('header-prize-pool');
    if (headerPrizePool && amount !== undefined) {
        animateNumber('header-prize-pool', amount, true);
    }
}

// Animate Number Counter
function animateNumber(elementId, targetValue, isCurrency = false) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const duration = 2000; // 2 seconds
    const startValue = 0;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentValue = Math.floor(startValue + (targetValue - startValue) * easeOutQuart);
        
        if (isCurrency) {
            element.textContent = formatCurrency(currentValue);
        } else {
            element.textContent = formatNumber(currentValue);
        }
        
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            // Set final value
            if (isCurrency) {
                element.textContent = formatCurrency(targetValue);
            } else {
                element.textContent = formatNumber(targetValue);
            }
        }
    }
    
    requestAnimationFrame(update);
}

// Format Number with Commas and Abbreviations
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toLocaleString();
}

// Format Currency
function formatCurrency(amount) {
    if (amount >= 1000000) {
        return '$' + (amount / 1000000).toFixed(1) + 'M';
    } else if (amount >= 1000) {
        return '$' + (amount / 1000).toFixed(0) + 'K';
    }
    return '$' + amount.toLocaleString();
}

// Intersection Observer for Scroll Animations
function observeElements() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe feature cards
    document.querySelectorAll('.feature-card, .category-card, .testimonial-card, .journey-step, .level-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// Category Card Click Handler
document.addEventListener('DOMContentLoaded', function() {
    const categoryCards = document.querySelectorAll('.category-card');
    
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const categoryName = this.querySelector('h3').textContent;
            // Redirect to contests page with category filter
            window.location.href = `contest.html?category=${categoryName.toLowerCase()}`;
        });
    });
});

// Add ripple effect to buttons
document.addEventListener('DOMContentLoaded', function() {
    const buttons = document.querySelectorAll('.btn-primary-new, .btn-secondary-new, .btn-cta-primary, .btn-cta-secondary, .btn-cta-header');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple-effect');
            
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
});

// Add CSS for ripple effect dynamically
const style = document.createElement('style');
style.textContent = `
    .btn-primary-new, .btn-secondary-new, .btn-cta-primary, .btn-cta-secondary, .btn-cta-header {
        position: relative;
        overflow: hidden;
    }
    
    .ripple-effect {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.5);
        transform: scale(0);
        animation: ripple-animation 0.6s ease-out;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .nav-links-new.active {
        display: flex;
        flex-direction: column;
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%);
        padding: 1rem 2rem;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        z-index: 1000;
    }
    
    .nav-toggle-new.active span:nth-child(1) {
        transform: rotate(45deg) translate(5px, 5px);
    }
    
    .nav-toggle-new.active span:nth-child(2) {
        opacity: 0;
    }
    
    .nav-toggle-new.active span:nth-child(3) {
        transform: rotate(-45deg) translate(7px, -6px);
    }
    
    @media (min-width: 769px) {
        .nav-links-new.active {
            display: flex;
            flex-direction: row;
            position: static;
            padding: 0;
            box-shadow: none;
        }
    }
`;
document.head.appendChild(style);

// Parallax effect for hero section
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const heroSection = document.querySelector('.hero-new');
    const heroOverlay = document.querySelector('.hero-background-overlay');
    
    if (heroSection && scrolled < window.innerHeight) {
        // Subtle parallax on background
        heroSection.style.backgroundPosition = `center ${scrolled * 0.3}px`;
        
        // Fade overlay slightly
        if (heroOverlay) {
            heroOverlay.style.opacity = 1 - (scrolled / window.innerHeight) * 0.3;
        }
    }
});

// Add hover effect to stat boxes
document.addEventListener('DOMContentLoaded', function() {
    const statBoxes = document.querySelectorAll('.stat-box');
    
    statBoxes.forEach(box => {
        box.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.05)';
        });
        
        box.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
});

// Testimonial card animation on scroll
document.addEventListener('DOMContentLoaded', function() {
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    
    const testimonialObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
            }
        });
    }, {
        threshold: 0.2
    });
    
    testimonialCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(50px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        testimonialObserver.observe(card);
    });
});

// Journey step animation
document.addEventListener('DOMContentLoaded', function() {
    const journeySteps = document.querySelectorAll('.journey-step');
    
    const journeyObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'scale(1)';
                }, index * 150);
            }
        });
    }, {
        threshold: 0.3
    });
    
    journeySteps.forEach(step => {
        step.style.opacity = '0';
        step.style.transform = 'scale(0.8)';
        step.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        journeyObserver.observe(step);
    });
});

// Level card hover effect
document.addEventListener('DOMContentLoaded', function() {
    const levelCards = document.querySelectorAll('.level-card');
    
    levelCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-15px) scale(1.05)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
});

// Feature card stagger animation
document.addEventListener('DOMContentLoaded', function() {
    const featureCards = document.querySelectorAll('.feature-card');
    
    const featureObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0) rotate(0deg)';
                }, index * 100);
            }
        });
    }, {
        threshold: 0.2
    });
    
    featureCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px) rotate(-2deg)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        featureObserver.observe(card);
    });
});

// Category card stagger animation
document.addEventListener('DOMContentLoaded', function() {
    const categoryCards = document.querySelectorAll('.category-card');
    
    const categoryObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 80);
            }
        });
    }, {
        threshold: 0.2
    });
    
    categoryCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        categoryObserver.observe(card);
    });
});

console.log('Homepage New JS Loaded Successfully');
