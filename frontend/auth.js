// API URL
const API_URL = 'https://port4000-workspaces-ws-axda2.us10.trial.applicationstudio.cloud.sap/api';

// DOM Elements
const loginSection = document.getElementById('login-section');
const registerSection = document.getElementById('register-section');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginError = document.getElementById('login-error');
const registerError = document.getElementById('register-error');

// Modal elements
const forgotUsernameModal = document.getElementById('forgot-username-modal');
const forgotPasswordModal = document.getElementById('forgot-password-modal');

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', function() {
    const user = localStorage.getItem('user');
    if (user) {
        window.location.href = '/movies';
    }
});

// Toggle between login and register
document.getElementById('show-register').addEventListener('click', function(e) {
    e.preventDefault();
    loginSection.style.display = 'none';
    registerSection.style.display = 'block';
});

document.getElementById('show-login').addEventListener('click', function(e) {
    e.preventDefault();
    registerSection.style.display = 'none';
    loginSection.style.display = 'block';
});

// Login form submission
loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    
    // Clear previous errors
    loginError.textContent = '';
    loginError.style.display = 'none';
    
    // Validation
    if (!username || !password) {
        loginError.textContent = 'Please fill in all fields';
        loginError.style.display = 'block';
        return;
    }
    
    try {
        const response = await fetch(API_URL + '/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: username, password: password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }
        
        // Save user to localStorage
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // Redirect to movies page
        window.location.href = '/movies';
        
    } catch (error) {
        loginError.textContent = error.message;
        loginError.style.display = 'block';
    }
});

// Register form submission
registerForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const username = document.getElementById('register-username').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const confirm = document.getElementById('register-confirm').value;
    
    // Clear previous errors
    registerError.textContent = '';
    registerError.style.display = 'none';
    
    // Validation
    if (!username || !email || !password || !confirm) {
        registerError.textContent = 'Please fill in all fields';
        registerError.style.display = 'block';
        return;
    }
    
    if (password !== confirm) {
        registerError.textContent = 'Passwords do not match';
        registerError.style.display = 'block';
        return;
    }
    
    if (password.length < 6) {
        registerError.textContent = 'Password must be at least 6 characters';
        registerError.style.display = 'block';
        return;
    }
    
    try {
        const response = await fetch(API_URL + '/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                username: username, 
                email: email, 
                password: password 
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Registration failed');
        }
        
        // Save user and redirect
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href = '/movies';
        
    } catch (error) {
        registerError.textContent = error.message;
        registerError.style.display = 'block';
    }
});

// Forgot username
document.getElementById('forgot-username-link').addEventListener('click', function(e) {
    e.preventDefault();
    forgotUsernameModal.style.display = 'flex';
});

document.getElementById('forgot-username-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const email = document.getElementById('forgot-email').value.trim();
    const resultDiv = document.getElementById('forgot-username-result');
    
    try {
        const response = await fetch(API_URL + '/auth/forgot-username', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message);
        }
        
        resultDiv.textContent = 'Your username is: ' + data.username;
        resultDiv.className = 'result-message success';
        
    } catch (error) {
        resultDiv.textContent = error.message;
        resultDiv.className = 'result-message error';
    }
});

// Forgot password
document.getElementById('forgot-password-link').addEventListener('click', function(e) {
    e.preventDefault();
    forgotPasswordModal.style.display = 'flex';
});

document.getElementById('forgot-password-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const email = document.getElementById('reset-email').value.trim();
    const username = document.getElementById('reset-username').value.trim();
    const resultDiv = document.getElementById('forgot-password-result');
    
    try {
        const response = await fetch(API_URL + '/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email, username: username })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message);
        }
        
        resultDiv.textContent = data.message;
        resultDiv.className = 'result-message success';
        
    } catch (error) {
        resultDiv.textContent = error.message;
        resultDiv.className = 'result-message error';
    }
});

// Close modals
document.querySelectorAll('.close-modal').forEach(function(btn) {
    btn.addEventListener('click', function() {
        forgotUsernameModal.style.display = 'none';
        forgotPasswordModal.style.display = 'none';
    });
});

// Close modal on outside click
window.addEventListener('click', function(e) {
    if (e.target === forgotUsernameModal) {
        forgotUsernameModal.style.display = 'none';
    }
    if (e.target === forgotPasswordModal) {
        forgotPasswordModal.style.display = 'none';
    }
});