// Authentication Module

let authState = {
    user: null,
    isLoading: false,
    redirectUrl: null
};

// Initialize auth
document.addEventListener('DOMContentLoaded', () => {
    initializeAuth();
});

// Initialize authentication
function initializeAuth() {
    // Check for existing token
    checkAuthStatus();
    
    // Setup form handlers
    setupFormHandlers();
    
    // Setup Facebook SDK
    setupFacebookSDK();
    
    // Check for redirect URL
    const urlParams = new URLSearchParams(window.location.search);
    authState.redirectUrl = urlParams.get('redirect') || '/';
}

// Check authentication status
async function checkAuthStatus() {
    const token = localStorage.getItem('token');
    if (token) {
        try {
            const user = await api.auth.getCurrentUser();
            authState.user = user;
            updateAuthUI();
        } catch (error) {
            console.error('Auth check failed:', error);
            logout();
        }
    }
}

// Setup form handlers
function setupFormHandlers() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

// Handle login
async function handleLogin(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const email = formData.get('email');
    const password = formData.get('password');
    const remember = formData.get('remember') === 'on';
    
    // Validate
    if (!utils.validateEmail(email)) {
        showFieldError('email', 'Please enter a valid email');
        return;
    }
    
    const passwordValidation = utils.validatePassword(password);
    if (!passwordValidation.isValid) {
        showFieldError('password', passwordValidation.errors[0]);
        return;
    }
    
    try {
        showLoading(true);
        
        const result = await api.auth.login({ email, password });
        
        console.log('Login result:', result);
        
        if (result.token) {
            localStorage.setItem('token', result.token);
            localStorage.setItem('user', JSON.stringify(result.user));
            
            if (remember) {
                localStorage.setItem('remember', 'true');
            }
            
            utils.showToast('Login successful!');
            
            // Redirect to contest page or homepage
            const redirectUrl = authState.redirectUrl === '/' ? '/contest.html' : authState.redirectUrl;
            console.log('Redirecting to:', redirectUrl);
            
            setTimeout(() => {
                window.location.href = redirectUrl;
            }, 1000);
        } else {
            showFormError('Invalid email or password');
        }
        
    } catch (error) {
        console.error('Login error:', error);
        
        // Check if it's a network error
        if (error.message && error.message.includes('Cannot connect to server')) {
            showFormError('Cannot connect to server. Please ensure the backend is running on http://localhost:3000');
        } else if (error.message && error.message.includes('Invalid')) {
            showFormError('Invalid email or password. Please check your credentials.');
        } else if (error.message && error.message.includes('not found')) {
            showFormError('No account found with this email. Please register first.');
        } else {
            showFormError(error.message || 'Login failed. Please try again or register if you don\'t have an account.');
        }
    } finally {
        showLoading(false);
    }
}

// Handle registration
async function handleRegister(event) {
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
    if (!validateRegistration(userData)) {
        return;
    }
    
    try {
        showLoading(true);
        
        const result = await api.auth.register({
            name: `${userData.firstName} ${userData.lastName}`,
            email: userData.email,
            password: userData.password
        });
        
        console.log('Registration result:', result);
        
        if (result.token) {
            localStorage.setItem('token', result.token);
            localStorage.setItem('user', JSON.stringify(result.user));
            
            utils.showToast('Registration successful!');
            
            // Redirect to contest page or homepage
            const redirectUrl = authState.redirectUrl === '/' ? '/contest.html' : authState.redirectUrl;
            console.log('Redirecting to:', redirectUrl);
            
            setTimeout(() => {
                window.location.href = redirectUrl;
            }, 1000);
        } else {
            showFormError(result.message || 'Registration failed');
        }
        
    } catch (error) {
        console.error('Registration error:', error);
        
        // Check if it's a network error
        if (error.message && error.message.includes('Cannot connect to server')) {
            showFormError('Cannot connect to server. Please ensure the backend is running on http://localhost:3000');
        } else if (error.message && error.message.includes('already')) {
            showFormError('An account with this email already exists. Please login instead.');
        } else {
            showFormError(error.message || 'Registration failed. Please try again.');
        }
    } finally {
        showLoading(false);
    }
}

// Validate registration
function validateRegistration(userData) {
    let isValid = true;
    
    // Clear previous errors
    clearErrors();
    
    // First name
    if (!userData.firstName.trim()) {
        showFieldError('firstName', 'First name is required');
        isValid = false;
    }
    
    // Last name
    if (!userData.lastName.trim()) {
        showFieldError('lastName', 'Last name is required');
        isValid = false;
    }
    
    // Email
    if (!utils.validateEmail(userData.email)) {
        showFieldError('email', 'Please enter a valid email');
        isValid = false;
    }
    
    // Password - detailed validation
    const passwordValidation = utils.validatePassword(userData.password);
    if (!passwordValidation.isValid) {
        // Show all password errors
        showFieldError('password', passwordValidation.errors.join('. '));
        isValid = false;
    }
    
    // Confirm password
    if (userData.password !== userData.confirmPassword) {
        showFieldError('confirmPassword', 'Passwords do not match');
        isValid = false;
    }
    
    // Terms
    const terms = document.getElementById('terms');
    if (terms && !terms.checked) {
        showFieldError('terms', 'Please agree to the terms and conditions');
        isValid = false;
    }
    
    return isValid;
}

// Facebook login
async function loginWithFacebook() {
    try {
        showLoading(true);
        
        // Initialize Facebook SDK if not already done
        if (!window.FB) {
            await loadFacebookSDK();
        }
        
        window.FB.login(async (response) => {
            if (response.authResponse) {
                const accessToken = response.authResponse.accessToken;
                
                const result = await api.auth.facebookLogin(accessToken);
                
                if (result.token) {
                    localStorage.setItem('token', result.token);
                    localStorage.setItem('user', JSON.stringify(result.user));
                    
                    utils.showToast('Login successful!');
                    window.location.href = authState.redirectUrl;
                } else {
                    showFormError('Facebook login failed');
                }
            } else {
                showFormError('Facebook login cancelled');
            }
            showLoading(false);
        }, { scope: 'email,public_profile' });
        
    } catch (error) {
        console.error('Facebook login error:', error);
        showFormError('Facebook login failed');
        showLoading(false);
    }
}

// Facebook registration
async function registerWithFacebook() {
    await loginWithFacebook();
}

// Setup Facebook SDK
function setupFacebookSDK() {
    window.fbAsyncInit = function() {
        window.FB.init({
            appId: 'your-facebook-app-id', // Replace with actual app ID
            cookie: true,
            xfbml: true,
            version: 'v18.0'
        });
    };
    
    // Load Facebook SDK
    loadFacebookSDK();
}

// Load Facebook SDK
function loadFacebookSDK() {
    return new Promise((resolve) => {
        if (window.FB) {
            resolve();
            return;
        }
        
        const script = document.createElement('script');
        script.src = 'https://connect.facebook.net/en_US/sdk.js';
        script.async = true;
        script.defer = true;
        script.onload = resolve;
        document.head.appendChild(script);
    });
}

// Toggle password visibility
function togglePassword(fieldId) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    
    const type = field.type === 'password' ? 'text' : 'password';
    field.type = type;
    
    const button = field.nextElementSibling;
    if (button) {
        button.textContent = type === 'password' ? '👁️' : '🙈';
    }
}

// Show field error
function showFieldError(fieldName, message) {
    const field = document.getElementById(fieldName);
    const errorEl = document.getElementById(`${fieldName}-error`);
    
    if (field) field.classList.add('error');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.style.display = 'block';
    }
}

// Show form error
function showFormError(message) {
    const form = document.querySelector('.auth-form');
    if (!form) return;
    
    let errorEl = form.querySelector('.form-error');
    if (!errorEl) {
        errorEl = document.createElement('div');
        errorEl.className = 'form-error';
        form.insertBefore(errorEl, form.firstChild);
    }
    
    errorEl.textContent = message;
    errorEl.style.display = 'block';
}

// Clear all errors
function clearErrors() {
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

// Show loading
function showLoading(show) {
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

// Update auth UI
function updateAuthUI() {
    if (authState.user) {
        // Update navigation
        const loginLinks = document.querySelectorAll('.nav-link--login');
        loginLinks.forEach(link => {
            link.textContent = authState.user.name || 'Profile';
            link.href = '#profile';
        });
    }
}

// Logout
async function logout() {
    try {
        await api.auth.logout();
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('remember');
        authState.user = null;
        window.location.href = '/';
    }
}

// Check if user is logged in
function isLoggedIn() {
    return !!localStorage.getItem('token');
}

// Get current user
function getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

// Require authentication
function requireAuth() {
    if (!isLoggedIn()) {
        const currentUrl = encodeURIComponent(window.location.pathname + window.location.search);
        window.location.href = `/login.html?redirect=${currentUrl}`;
        return false;
    }
    return true;
}

// Auto-login if remember me
function autoLogin() {
    const remember = localStorage.getItem('remember');
    const token = localStorage.getItem('token');
    
    if (remember === 'true' && token) {
        checkAuthStatus();
    }
}

// Export auth functions
window.auth = {
    login: handleLogin,
    register: handleRegister,
    logout,
    isLoggedIn,
    getCurrentUser,
    requireAuth,
    loginWithFacebook,
    registerWithFacebook
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    autoLogin();
});
