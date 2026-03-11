// ============================================
// Movie Reviews Frontend - API Communication
// ============================================

// API URL
const API_URL = 'https://port4000-workspaces-ws-axda2.us10.trial.applicationstudio.cloud.sap/api';

// Current user
let currentUser = null;

// Emoji options
const emojis = ['❤️', '👍', '😂', '😢', '😮', '🔥', '👏', '😎'];

// DOM Elements
const moviesContainer = document.getElementById('movies-container');
const moviesSection = document.getElementById('movies-section');
const addMovieSection = document.getElementById('add-movie-section');
const movieForm = document.getElementById('movie-form');
const refreshBtn = document.getElementById('refresh-btn');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('error');
const userInfo = document.getElementById('user-info');
const adminBadge = document.getElementById('admin-badge');
const adminControls = document.getElementById('admin-controls');
const logoutBtn = document.getElementById('logout-btn');
const movieModal = document.getElementById('movie-modal');
const reportModal = document.getElementById('report-modal');
const reportsModal = document.getElementById('reports-modal');
const addMovieLink = document.getElementById('add-movie-link');
const cancelFormBtn = document.getElementById('cancel-form-btn');
const showHiddenCheckbox = document.getElementById('show-hidden');
const genreSelect = document.getElementById('genre');
const languageSelect = document.getElementById('language');
const customGenreGroup = document.getElementById('custom-genre-group');
const customLanguageGroup = document.getElementById('custom-language-group');

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const userData = localStorage.getItem('user');
    
    if (!userData) {
        window.location.href = '/';
        return;
    }
    
    currentUser = JSON.parse(userData);
    
    // Display user info
    userInfo.textContent = 'Welcome, ' + currentUser.username;
    
    // Show admin controls if admin
    if (currentUser.isAdmin) {
        adminBadge.style.display = 'inline-block';
        adminControls.style.display = 'block';
    }
    
    // Load movies
    fetchMovies();
    
    // Setup event listeners
    setupEventListeners();
});

// ============================================
// EVENT LISTENERS
// ============================================
function setupEventListeners() {
    // Logout
    logoutBtn.addEventListener('click', function() {
        localStorage.removeItem('user');
        window.location.href = '/';
    });

    // Refresh movies
    refreshBtn.addEventListener('click', fetchMovies);

    // Add movie link
    addMovieLink.addEventListener('click', function(e) {
        e.preventDefault();
        showAddMovieForm();
    });

    // Cancel form
    cancelFormBtn.addEventListener('click', function() {
        hideAddMovieForm();
    });

    // Show hidden checkbox
    if (showHiddenCheckbox) {
        showHiddenCheckbox.addEventListener('change', fetchMovies);
    }

    // Genre custom input toggle
    genreSelect.addEventListener('change', function() {
        if (this.value === '11') {
            customGenreGroup.style.display = 'block';
        } else {
            customGenreGroup.style.display = 'none';
            document.getElementById('custom-genre').value = '';
        }
    });

    // Language custom input toggle
    languageSelect.addEventListener('change', function() {
        if (this.value === '11') {
            customLanguageGroup.style.display = 'block';
        } else {
            customLanguageGroup.style.display = 'none';
            document.getElementById('custom-language').value = '';
        }
    });

    // Movie form submission
    movieForm.addEventListener('submit', handleMovieFormSubmit);

    // Report form submission
    document.getElementById('report-form').addEventListener('submit', handleReportSubmit);

    // Clear reports button
    document.getElementById('clear-reports-btn').addEventListener('click', handleClearReports);

    // Close modals
    document.querySelectorAll('.close-modal').forEach(function(btn) {
        btn.addEventListener('click', closeAllModals);
    });

    // Close modal on outside click
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeAllModals();
        }
    });
}

// ============================================
// FETCH MOVIES
// ============================================
async function fetchMovies() {
    loadingDiv.style.display = 'block';
    errorDiv.style.display = 'none';
    moviesContainer.innerHTML = '';
    
    try {
        let url = API_URL + '/movies';
        
        // Include hidden movies for admin if checkbox is checked
        if (currentUser.isAdmin && showHiddenCheckbox && showHiddenCheckbox.checked) {
            url += '?includeHidden=true';
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Failed to fetch movies');
        }
        
        const movies = await response.json();
        displayMovies(movies);
        
    } catch (error) {
        console.error('Error:', error);
        errorDiv.textContent = 'Failed to load movies. Is backend running?';
        errorDiv.style.display = 'block';
    } finally {
        loadingDiv.style.display = 'none';
    }
}

// ============================================
// DISPLAY MOVIES
// ============================================
function displayMovies(movies) {
    if (!movies || movies.length === 0) {
        moviesContainer.innerHTML = '<p class="empty-state">No movies found. Add your first movie!</p>';
        return;
    }
    
    movies.forEach(function(movie) {
        const card = createMovieCard(movie);
        moviesContainer.appendChild(card);
    });
}

function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card' + (movie.isHidden ? ' hidden-movie' : '');
    
    // Get reaction summary
    const reactionSummary = getReactionSummary(movie.reactions || []);
    
    // Admin actions HTML
    let adminActions = '';
    if (currentUser.isAdmin) {
        adminActions = 
            '<div class="admin-actions">' +
                '<button class="action-btn edit-btn" data-id="' + movie.id + '" title="Edit">✏️</button>' +
                '<button class="action-btn hide-btn" data-id="' + movie.id + '" title="' + (movie.isHidden ? 'Show' : 'Hide') + '">' + (movie.isHidden ? '👁️' : '🙈') + '</button>' +
                '<button class="action-btn reports-btn" data-id="' + movie.id + '" title="Reports">' +
                    '🚩 <span class="report-count">' + (movie.reportCount || 0) + '</span>' +
                '</button>' +
                '<button class="action-btn delete-btn" data-id="' + movie.id + '" title="Delete">🗑️</button>' +
            '</div>';
    }
    
    card.innerHTML = 
        (movie.isHidden ? '<div class="hidden-badge">HIDDEN</div>' : '') +
        '<div class="movie-image">' +
            (movie.image ? '<img src="' + movie.image + '" alt="' + movie.title + '">' : '<div class="no-image">🎬</div>') +
        '</div>' +
        '<div class="movie-info">' +
            '<h3>' + escapeHtml(movie.title) + ' <span class="movie-id">#' + movie.id + '</span></h3>' +
            '<p class="movie-meta">' +
                '<span class="genre">' + escapeHtml(movie.genreName) + '</span>' +
                '<span class="language">' + escapeHtml(movie.languageName) + '</span>' +
            '</p>' +
            '<p class="movie-description">' + escapeHtml(movie.description.substring(0, 80)) + '...</p>' +
            '<div class="movie-stats">' +
                '<span class="views">👁️ ' + movie.viewCount + '</span>' +
                '<span class="comments">💬 ' + movie.commentCount + '</span>' +
                '<span class="rating">' + movie.rating + '</span>' +
            '</div>' +
            '<div class="movie-reactions">' + reactionSummary + '</div>' +
            adminActions +
        '</div>';
    
    // Click to view details (not on admin buttons)
    card.addEventListener('click', function(e) {
        if (!e.target.closest('.admin-actions')) {
            showMovieDetail(movie);
        }
    });
    
    // Admin action handlers
    if (currentUser.isAdmin) {
        const editBtn = card.querySelector('.edit-btn');
        const hideBtn = card.querySelector('.hide-btn');
        const reportsBtn = card.querySelector('.reports-btn');
        const deleteBtn = card.querySelector('.delete-btn');
        
        editBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            editMovie(movie);
        });
        
        hideBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleHidden(movie.id);
        });
        
        reportsBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            showReports(movie.id);
        });
        
        deleteBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            deleteMovie(movie.id, movie.title);
        });
    }
    
    return card;
}

// ============================================
// MOVIE DETAIL MODAL
// ============================================
async function showMovieDetail(movie) {
    const detailDiv = document.getElementById('movie-detail');
    
    // Add view
    await addView(movie.id);
    
    // Get user's current reaction
    const userReaction = movie.reactions ? movie.reactions.find(function(r) {
        return r.userId === currentUser.id;
    }) : null;
    
    // Build emoji buttons
    let emojiButtons = '';
    emojis.forEach(function(emoji) {
        const isActive = userReaction && userReaction.emoji === emoji ? ' active' : '';
        emojiButtons += '<button class="emoji-btn' + isActive + '" data-emoji="' + emoji + '">' + emoji + '</button>';
    });
    
    // Build comments HTML
    let commentsHtml = '';
    if (movie.comments && movie.comments.length > 0) {
        movie.comments.forEach(function(comment) {
            commentsHtml += 
                '<div class="comment">' +
                    '<div class="comment-header">' +
                        '<strong>' + escapeHtml(comment.username) + '</strong>' +
                        '<span class="comment-date">' + formatDate(comment.createdAt) + '</span>' +
                    '</div>' +
                    '<p>' + escapeHtml(comment.text) + '</p>' +
                '</div>';
        });
    } else {
        commentsHtml = '<p class="no-comments">No comments yet. Be the first to comment!</p>';
    }
    
    detailDiv.innerHTML = 
        '<div class="movie-detail-header">' +
            (movie.image ? '<img src="' + movie.image + '" alt="' + movie.title + '">' : '<div class="no-image-large">🎬</div>') +
            '<div class="movie-detail-info">' +
                '<h2>' + escapeHtml(movie.title) + '</h2>' +
                '<p class="movie-meta">' +
                    '<span class="genre">' + escapeHtml(movie.genreName) + '</span>' +
                    '<span class="language">' + escapeHtml(movie.languageName) + '</span>' +
                    '<span class="rating">' + movie.rating + '</span>' +
                '</p>' +
                '<p class="views">👁️ ' + (movie.viewCount + 1) + ' views</p>' +
            '</div>' +
        '</div>' +
        '<div class="movie-detail-body">' +
            '<h3>Description</h3>' +
            '<p>' + escapeHtml(movie.description) + '</p>' +
            
            '<h3>React to this movie</h3>' +
            '<div class="emoji-picker" data-movie-id="' + movie.id + '">' + emojiButtons + '</div>' +
            '<div class="reactions-list">' + getReactionSummary(movie.reactions) + '</div>' +
            
            '<h3>Comments (' + (movie.comments ? movie.comments.length : 0) + ')</h3>' +
            '<div class="comments-section">' +
                '<form id="comment-form" class="comment-form">' +
                    '<input type="hidden" id="comment-movie-id" value="' + movie.id + '">' +
                    '<textarea id="comment-text" placeholder="Write a comment..." required></textarea>' +
                    '<button type="submit" class="btn btn-primary btn-small">Post Comment</button>' +
                '</form>' +
                '<div class="comments-list">' + commentsHtml + '</div>' +
            '</div>' +
            
            '<div class="movie-actions">' +
                '<button class="btn btn-secondary" id="report-btn" data-id="' + movie.id + '">🚩 Report Movie</button>' +
            '</div>' +
        '</div>';
    
    // Add event listeners
    setupMovieDetailListeners(movie.id);
    
    movieModal.style.display = 'flex';
}

function setupMovieDetailListeners(movieId) {
    // Emoji buttons
    document.querySelectorAll('.emoji-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            addReaction(movieId, btn.dataset.emoji);
        });
    });
    
    // Comment form
    document.getElementById('comment-form').addEventListener('submit', function(e) {
        e.preventDefault();
        addComment(movieId);
    });
    
    // Report button
    document.getElementById('report-btn').addEventListener('click', function() {
        openReportModal(movieId);
    });
}

// ============================================
// ADD/EDIT MOVIE FORM
// ============================================
function showAddMovieForm() {
    // Reset form
    movieForm.reset();
    document.getElementById('edit-movie-id').value = '';
    document.getElementById('form-title').textContent = '➕ Add New Movie';
    document.getElementById('submit-btn').textContent = 'Add Movie';
    customGenreGroup.style.display = 'none';
    customLanguageGroup.style.display = 'none';
    
    // Show form section
    moviesSection.style.display = 'none';
    addMovieSection.style.display = 'block';
}

function hideAddMovieForm() {
    addMovieSection.style.display = 'none';
    moviesSection.style.display = 'block';
}

function editMovie(movie) {
    // Fill form with movie data
    document.getElementById('edit-movie-id').value = movie.id;
    document.getElementById('title').value = movie.title;
    document.getElementById('description').value = movie.description;
    document.getElementById('genre').value = movie.genre;
    document.getElementById('language').value = movie.language;
    document.getElementById('rating').value = movie.rating;
    document.getElementById('image').value = movie.image || '';
    
    // Handle custom genre
    if (movie.customGenre) {
        document.getElementById('genre').value = '11';
        document.getElementById('custom-genre').value = movie.customGenre;
        customGenreGroup.style.display = 'block';
    }
    
    // Handle custom language
    if (movie.customLanguage) {
        document.getElementById('language').value = '11';
        document.getElementById('custom-language').value = movie.customLanguage;
        customLanguageGroup.style.display = 'block';
    }
    
    // Update form title and button
    document.getElementById('form-title').textContent = '✏️ Edit Movie';
    document.getElementById('submit-btn').textContent = 'Update Movie';
    
    // Show form
    moviesSection.style.display = 'none';
    addMovieSection.style.display = 'block';
}

async function handleMovieFormSubmit(e) {
    e.preventDefault();
    
    const editId = document.getElementById('edit-movie-id').value;
    const isEdit = editId !== '';
    
    const movieData = {
        title: document.getElementById('title').value.trim(),
        description: document.getElementById('description').value.trim(),
        genre: parseInt(document.getElementById('genre').value),
        customGenre: document.getElementById('custom-genre').value.trim() || null,
        language: parseInt(document.getElementById('language').value),
        customLanguage: document.getElementById('custom-language').value.trim() || null,
        rating: document.getElementById('rating').value,
        image: document.getElementById('image').value.trim() || null,
        submittedBy: currentUser.id
    };
    
    try {
        let url = API_URL + '/movies';
        let method = 'POST';
        
        if (isEdit) {
            url += '/' + editId;
            method = 'PUT';
        }
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(movieData)
        });
        
        if (!response.ok) {
            throw new Error('Failed to save movie');
        }
        
        alert(isEdit ? 'Movie updated successfully!' : 'Movie added successfully!');
        hideAddMovieForm();
        fetchMovies();
        
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ============================================
// ADMIN ACTIONS
// ============================================
async function toggleHidden(movieId) {
    try {
        const response = await fetch(API_URL + '/movies/' + movieId + '/toggle-hidden', {
            method: 'PUT'
        });
        
        if (!response.ok) {
            throw new Error('Failed to update movie');
        }
        
        fetchMovies();
        
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function deleteMovie(movieId, title) {
    if (!confirm('Are you sure you want to delete "' + title + '"?')) {
        return;
    }
    
    try {
        const response = await fetch(API_URL + '/movies/' + movieId, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Failed to delete movie');
        }
        
        alert('Movie deleted successfully!');
        fetchMovies();
        
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function showReports(movieId) {
    try {
        const response = await fetch(API_URL + '/movies/' + movieId + '/reports');
        
        if (!response.ok) {
            throw new Error('Failed to fetch reports');
        }
        
        const reports = await response.json();
        
        const reportsList = document.getElementById('reports-list');
        
        if (reports.length === 0) {
            reportsList.innerHTML = '<p class="no-reports">No reports for this movie.</p>';
        } else {
            let html = '';
            reports.forEach(function(report) {
                html += 
                    '<div class="report-item">' +
                        '<p><strong>Reason:</strong> ' + escapeHtml(report.reason) + '</p>' +
                        '<p class="report-date">Reported: ' + formatDate(report.reportedAt) + '</p>' +
                    '</div>';
            });
            reportsList.innerHTML = html;
        }
        
        // Store movie ID for clearing
        document.getElementById('clear-reports-btn').dataset.movieId = movieId;
        
        reportsModal.style.display = 'flex';
        
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function handleClearReports() {
    const movieId = this.dataset.movieId;
    
    if (!confirm('Clear all reports for this movie?')) {
        return;
    }
    
    try {
        const response = await fetch(API_URL + '/movies/' + movieId + '/reports', {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Failed to clear reports');
        }
        
        alert('Reports cleared!');
        closeAllModals();
        fetchMovies();
        
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ============================================
// USER ACTIONS
// ============================================
async function addView(movieId) {
    try {
        await fetch(API_URL + '/movies/' + movieId + '/view', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser.id })
        });
    } catch (error) {
        console.error('Error adding view:', error);
    }
}

async function addReaction(movieId, emoji) {
    try {
        const response = await fetch(API_URL + '/movies/' + movieId + '/reaction', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser.id, emoji: emoji })
        });
        
        if (response.ok) {
            // Update active state
            document.querySelectorAll('.emoji-btn').forEach(function(btn) {
                btn.classList.remove('active');
                if (btn.dataset.emoji === emoji) {
                    btn.classList.add('active');
                }
            });
            
            // Refresh movies in background
            fetchMovies();
        }
    } catch (error) {
        console.error('Error adding reaction:', error);
    }
}

async function addComment(movieId) {
    const text = document.getElementById('comment-text').value.trim();
    
    if (!text) {
        alert('Please enter a comment');
        return;
    }
    
    try {
        const response = await fetch(API_URL + '/movies/' + movieId + '/comment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                userId: currentUser.id, 
                username: currentUser.username,
                text: text 
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to add comment');
        }
        
        // Clear input
        document.getElementById('comment-text').value = '';
        
        // Refresh movie detail
        const movieResponse = await fetch(API_URL + '/movies/' + movieId);
        const movie = await movieResponse.json();
        showMovieDetail(movie);
        
        // Refresh movies list
        fetchMovies();
        
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

function openReportModal(movieId) {
    document.getElementById('report-movie-id').value = movieId;
    document.getElementById('report-form').reset();
    movieModal.style.display = 'none';
    reportModal.style.display = 'flex';
}

async function handleReportSubmit(e) {
    e.preventDefault();
    
    const movieId = document.getElementById('report-movie-id').value;
    const reason = document.getElementById('report-reason').value;
    const details = document.getElementById('report-details').value.trim();
    
    const fullReason = details ? reason + ': ' + details : reason;
    
    try {
        const response = await fetch(API_URL + '/movies/' + movieId + '/report', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                userId: currentUser.id, 
                reason: fullReason 
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message);
        }
        
        alert('Report submitted. Thank you!');
        closeAllModals();
        fetchMovies();
        
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ============================================
// HELPER FUNCTIONS
// ============================================
function getReactionSummary(reactions) {
    if (!reactions || reactions.length === 0) {
        return '<span class="no-reactions">No reactions yet</span>';
    }
    
    const counts = {};
    reactions.forEach(function(r) {
        counts[r.emoji] = (counts[r.emoji] || 0) + 1;
    });
    
    let html = '';
    for (const emoji in counts) {
        html += '<span class="reaction">' + emoji + ' ' + counts[emoji] + '</span>';
    }
    
    return html;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
    });
}

function closeAllModals() {
    movieModal.style.display = 'none';
    reportModal.style.display = 'none';
    reportsModal.style.display = 'none';
}