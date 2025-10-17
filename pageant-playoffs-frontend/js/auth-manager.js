// Global Authentication Manager
const API_BASE_URL = 'http://localhost:3000';

class AuthManager {
    constructor() {
        this.user = null;
        this.isInitialized = false;
        // Don't call init() here - wait for DOM ready
    }

    async init() {
        if (this.isInitialized) return;
        this.isInitialized = true;

        // Check for existing session
        await this.checkAuthStatus();

        // Setup global auth UI
        this.setupGlobalAuthUI();

        // Setup form handlers for login/register pages
        this.setupFormHandlers();

        // Handle page-specific auth requirements
        this.handlePageAuth();
    }

    async checkAuthStatus() {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                // Get user info from API
                const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    const userData = await response.json();
                    this.user = userData.user || userData;
                    this.updateUIForAuthenticatedUser();
                } else {
                    this.logout();
                }
            } catch (error) {
                console.error('Auth check failed:', error);
                this.logout();
            }
        } else {
            this.updateUIForUnauthenticatedUser();
        }
    }

    setupGlobalAuthUI() {
        // Add auth state CSS
        const style = document.createElement('style');
        style.textContent = `
            .auth-only { display: none !important; }
            .no-auth-only { display: block !important; }
            .user-greeting { display: none; }
            .user-menu { display: none; }

            .authenticated .auth-only { display: block !important; }
            .authenticated .no-auth-only { display: none !important; }
            .authenticated .user-greeting { display: block; }
            .authenticated .user-menu { display: block; }
        `;
        document.head.appendChild(style);

        // Add auth state class to body
        document.body.classList.toggle('authenticated', !!this.user);
    }

    updateUIForAuthenticatedUser() {
        if (!this.user) return;

        document.body.classList.add('authenticated');

        // Update navigation
        this.updateNavigation();

        // Show user-specific content
        this.showAuthenticatedContent();

        // Hide auth-only pages
        this.handleAuthPageRedirects();
    }

    updateUIForUnauthenticatedUser() {
        document.body.classList.remove('authenticated');

        // Reset navigation
        this.updateNavigation();

        // Show unauthenticated content
        this.showUnauthenticatedContent();
    }

    updateNavigation() {
        // Update header navigation based on auth status
        const navLinks = document.querySelectorAll('.nav-links-new a');

        if (this.user) {
            // Authenticated user navigation
            navLinks.forEach(link => {
                const href = link.getAttribute('href');
                if (href === 'login.html') {
                    link.textContent = 'My Account';
                    link.href = '#profile';
                    link.classList.add('user-menu');
                }
            });

            // Add logout button
            this.addLogoutButton();

        } else {
            // Unauthenticated user navigation
            navLinks.forEach(link => {
                if (link.classList.contains('user-menu')) {
                    link.textContent = 'Sign In';
                    link.href = 'login.html';
                    link.classList.remove('user-menu');
                }
            });

            // Remove logout button
            this.removeLogoutButton();
        }
    }

    addLogoutButton() {
        // Remove existing logout button
        const existingLogout = document.querySelector('.logout-btn');
        if (existingLogout) existingLogout.remove();

        // Add logout button to navigation
        const navLinks = document.querySelector('.nav-links-new');
        if (navLinks) {
            const logoutBtn = document.createElement('a');
            logoutBtn.href = '#';
            logoutBtn.className = 'nav-link-new auth-only logout-btn';
            logoutBtn.textContent = 'Logout';
            logoutBtn.onclick = (e) => {
                e.preventDefault();
                this.logout();
            };
            navLinks.appendChild(logoutBtn);
        }
    }

    removeLogoutButton() {
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) logoutBtn.remove();
    }

    showAuthenticatedContent() {
        // Show user greeting
        const greeting = document.querySelector('.user-greeting');
        if (greeting && this.user) {
            greeting.textContent = `Welcome back, ${this.user.name || this.user.email}!`;
            greeting.style.display = 'block';
        }

        // Show authenticated-only elements
        document.querySelectorAll('.auth-only').forEach(el => {
            el.style.display = 'block';
        });

        // Hide unauthenticated-only elements
        document.querySelectorAll('.no-auth-only').forEach(el => {
            el.style.display = 'none';
        });
    }

    showUnauthenticatedContent() {
        // Hide user greeting
        const greeting = document.querySelector('.user-greeting');
        if (greeting) {
            greeting.style.display = 'none';
        }

        // Show unauthenticated-only elements
        document.querySelectorAll('.no-auth-only').forEach(el => {
            el.style.display = 'block';
        });

        // Hide authenticated-only elements
        document.querySelectorAll('.auth-only').forEach(el => {
            el.style.display = 'none';
        });
    }

    handlePageAuth() {
        const currentPath = window.location.pathname;

        // Redirect authenticated users away from auth pages
        if (this.user && (currentPath.includes('login.html') || currentPath.includes('register.html'))) {
            window.location.href = 'contest.html';
            return;
        }

        // Require auth for protected pages
        const protectedPages = ['contest.html', 'leaderboard.html', 'contestant.html'];
        if (protectedPages.some(page => currentPath.includes(page)) && !this.user) {
            window.location.href = `login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
            return;
        }
    }

    handleAuthPageRedirects() {
        const currentPath = window.location.pathname;

        // If user is authenticated and on login/register page, redirect
        if (this.user && (currentPath.includes('login.html') || currentPath.includes('register.html'))) {
            setTimeout(() => {
                window.location.href = 'contest.html';
            }, 100);
        }
    }

    setupFormHandlers() {
        // Setup login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Setup register form
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }
    }

    async handleLogin(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const email = formData.get('email');
        const password = formData.get('password');
        const remember = formData.get('remember') === 'on';
        
        // Validate
        if (!utils.validateEmail(email)) {
            this.showFieldError('email', 'Please enter a valid email');
            return;
        }
        
        const passwordValidation = utils.validatePassword(password);
        if (!passwordValidation.isValid) {
            this.showFieldError('password', passwordValidation.errors[0]);
            return;
        }
        
        try {
            this.showLoading(true);
            
            const result = await this.apiRequest('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });
            
            console.log('Login result:', result);
            
            if (result.token) {
                localStorage.setItem('token', result.token);
                localStorage.setItem('user', JSON.stringify(result.user));
                
                if (remember) {
                    localStorage.setItem('remember', 'true');
                }
                
                // Show success message
                this.showFormSuccess('Login successful! Redirecting...');
                
                // Redirect to contest page or homepage
                const redirectUrl = this.redirectUrl === '/' ? '/contest.html' : this.redirectUrl;
                console.log('Redirecting to:', redirectUrl);
                
                setTimeout(() => {
                    window.location.href = redirectUrl;
                }, 1000);
            } else {
                this.showFormError('Login failed. Please check your credentials and try again.');
            }
            
        } catch (error) {
            console.error('Login error:', error);
            
            // Check if it's a network error
            if (error.message && error.message.includes('Cannot connect to server')) {
                this.showFormError('Cannot connect to server. Please ensure the backend is running on http://localhost:3000');
            } else if (error.message && error.message.includes('Invalid')) {
                this.showFormError('Invalid email or password. Please check your credentials.');
            } else if (error.message && error.message.includes('not found')) {
                this.showFormError('No account found with this email. Please register first.');
            } else {
                this.showFormError(error.message || 'Login failed. Please try again or register if you don\'t have an account.');
            }
        } finally {
            this.showLoading(false);
        }
    }

    async handleRegister(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const userData = {
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            password: formData.get('password'),
            confirmPassword: formData.get('confirmPassword')
        };
        
        // Validate
        if (!this.validateRegistration(userData)) {
            return;
        }
        
        try {
            this.showLoading(true);
            
            const result = await this.apiRequest('/api/auth/register', {
                method: 'POST',
                body: JSON.stringify({
                    name: `${userData.firstName} ${userData.lastName}`,
                    email: userData.email,
                    password: userData.password
                })
            });
            
            console.log('Registration result:', result);
            
            if (result.token) {
                localStorage.setItem('token', result.token);
                localStorage.setItem('user', JSON.stringify(result.user));
                
                // Show success message
                this.showFormSuccess('Registration successful! Redirecting...');
                
                // Redirect to contest page or homepage
                const redirectUrl = this.redirectUrl === '/' ? '/contest.html' : this.redirectUrl;
                console.log('Redirecting to:', redirectUrl);
                
                setTimeout(() => {
                    window.location.href = redirectUrl;
                }, 1000);
            } else {
                this.showFormError(result.message || 'Registration failed. Please try again.');
            }
            
        } catch (error) {
            console.error('Registration error:', error);
            
            // Check if it's a network error
            if (error.message && error.message.includes('Cannot connect to server')) {
                this.showFormError('Cannot connect to server. Please ensure the backend is running on http://localhost:3000');
            } else if (error.message && error.message.includes('already')) {
                this.showFormError('An account with this email already exists. Please try logging in instead.');
            } else {
                this.showFormError(error.message || 'Registration failed. Please check your information and try again.');
            }
        } finally {
            this.showLoading(false);
        }
    }

    validateRegistration(userData) {
        let isValid = true;
        
        // Clear previous errors
        this.clearErrors();
        
        // First name
        if (!userData.firstName.trim()) {
            this.showFieldError('firstName', 'First name is required');
            isValid = false;
        }
        
        // Last name
        if (!userData.lastName.trim()) {
            this.showFieldError('lastName', 'Last name is required');
            isValid = false;
        }
        
        // Email
        if (!utils.validateEmail(userData.email)) {
            this.showFieldError('email', 'Please enter a valid email');
            isValid = false;
        }
        
        // Password - detailed validation
        const passwordValidation = utils.validatePassword(userData.password);
        if (!passwordValidation.isValid) {
            // Show all password errors
            this.showFieldError('password', passwordValidation.errors.join('. '));
            isValid = false;
        }
        
        // Confirm password
        if (userData.password !== userData.confirmPassword) {
            this.showFieldError('confirmPassword', 'Passwords do not match');
            isValid = false;
        }
        
        // Terms
        const terms = document.getElementById('terms');
        if (terms && !terms.checked) {
            this.showFieldError('terms', 'Please agree to the terms and conditions');
            isValid = false;
        }
        
        return isValid;
    }

    showFieldError(fieldName, message) {
        const field = document.getElementById(fieldName);
        const errorEl = document.getElementById(`${fieldName}-error`);
        
        if (field) field.classList.add('error');
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.style.display = 'block';
        }
    }

    showFormError(message) {
        const form = document.querySelector('.auth-form');
        if (!form) return;
        
        // Remove any existing error messages
        const existingError = form.querySelector('.form-error');
        if (existingError) {
            existingError.remove();
        }
        
        // Remove any existing success messages
        const existingSuccess = form.querySelector('.form-success');
        if (existingSuccess) {
            existingSuccess.remove();
        }
        
        // Create and insert error message at the top of the form
        const errorEl = document.createElement('div');
        errorEl.className = 'form-error';
        errorEl.textContent = message;
        errorEl.style.display = 'block';
        
        const firstFormElement = form.querySelector('.social-login') || form.firstElementChild;
        form.insertBefore(errorEl, firstFormElement);
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (errorEl.parentNode) {
                errorEl.style.animation = 'slideUp 0.3s ease-out';
                setTimeout(() => errorEl.remove(), 300);
            }
        }, 5000);
    }

    showFormSuccess(message) {
        const form = document.querySelector('.auth-form');
        if (!form) return;
        
        // Remove any existing error messages
        const existingError = form.querySelector('.form-error');
        if (existingError) {
            existingError.remove();
        }
        
        // Remove any existing success messages
        const existingSuccess = form.querySelector('.form-success');
        if (existingSuccess) {
            existingSuccess.remove();
        }
        
        // Create and insert success message at the top of the form
        const successEl = document.createElement('div');
        successEl.className = 'form-success';
        successEl.textContent = message;
        successEl.style.display = 'block';
        
        const firstFormElement = form.querySelector('.social-login') || form.firstElementChild;
        form.insertBefore(successEl, firstFormElement);
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            if (successEl.parentNode) {
                successEl.style.animation = 'slideUp 0.3s ease-out';
                setTimeout(() => successEl.remove(), 300);
            }
        }, 3000);
    }

    clearErrors() {
        document.querySelectorAll('.error-message').forEach(el => {
            el.textContent = '';
            el.style.display = 'none';
        });
        
        document.querySelectorAll('.form-error').forEach(el => {
            el.style.display = 'none';
        });
        
        document.querySelectorAll('.error').forEach(el => {
            el.classList.remove('error');
        });
    }

    showLoading(show) {
        const buttons = document.querySelectorAll('.btn--primary');
        buttons.forEach(button => {
            if (show) {
                button.disabled = true;
                button.innerHTML = '<span class="spinner"></span> Loading...';
            } else {
                button.disabled = false;
                button.innerHTML = button.dataset.originalText || button.textContent;
            }
        });
    }

    async apiRequest(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        const headers = {
            'Content-Type': 'application/json',
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                headers,
                ...options
            });
            
            if (!response.ok) {
                const error = new Error(`HTTP error! status: ${response.status}`);
                error.response = response;
                throw error;
            }
            
            return await response.json();
        } catch (error) {
            if (error.response) {
                let errorData;
                try {
                    errorData = await error.response.json();
                } catch (e) {
                    errorData = { error: error.response.statusText };
                }
                
                const message = errorData.error || errorData.message || error.response.statusText;
                throw new Error(message);
            } else if (error.request) {
                throw new Error('Cannot connect to server. Please ensure the backend is running on http://localhost:3000');
            } else {
                throw new Error(error.message || 'An unexpected error occurred');
            }
        }
    }

    async logout() {
        try {
            // Call logout API if needed
            const token = localStorage.getItem('token');
            if (token) {
                await fetch(`${API_BASE_URL}/api/auth/logout`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
            }
        } catch (error) {
            console.error('Logout API error:', error);
        } finally {
            // Clear local storage
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('remember');

            // Reset state
            this.user = null;

            // Update UI
            this.updateUIForUnauthenticatedUser();

            // Show logout message
            if (typeof utils !== 'undefined' && utils.showToast) {
                utils.showToast('Logged out successfully');
            }

            // Redirect to home
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 500);
        }
    }

    // Public methods
    isAuthenticated() {
        return !!this.user;
    }

    getUser() {
        return this.user;
    }

    requireAuth(redirectUrl = null) {
        if (!this.user) {
            const currentUrl = redirectUrl || window.location.pathname;
            window.location.href = `login.html?redirect=${encodeURIComponent(currentUrl)}`;
            return false;
        }
        return true;
    }
}

// Create global auth manager instance
const authManager = new AuthManager();

// Make it globally available
window.authManager = authManager;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    authManager.init();
});

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthManager;
}
