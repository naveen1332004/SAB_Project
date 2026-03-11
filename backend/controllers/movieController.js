// This file handles the logic for movie requests

var path = require('path');
var fs = require('fs');

var FILE = path.join(__dirname, '../database/moviesData.json');

var genres = {
    1: 'Drama', 2: 'Action', 3: 'Sci-Fi', 4: 'Comedy',
    5: 'Horror', 6: 'Romance', 7: 'Documentary', 8: 'Thriller',
    9: 'Animation', 10: 'Fantasy', 11: 'Other'
};

var languages = {
    1: 'English', 2: 'Tamil', 3: 'Spanish', 4: 'French',
    5: 'Hindi', 6: 'Japanese', 7: 'German', 8: 'Chinese',
    9: 'Italian', 10: 'Russian', 11: 'Other'
};

function read() {
    try { return JSON.parse(fs.readFileSync(FILE, 'utf-8')); }
    catch (e) { return []; }
}

function write(data) {
    try { fs.writeFileSync(FILE, JSON.stringify(data, null, 4)); return true; }
    catch (e) { return false; }
}

function find(id) {
    var movies = read();
    for (var i = 0; i < movies.length; i++) {
        if (movies[i].id === id) return { movies: movies, idx: i };
    }
    return { movies: movies, idx: -1 };
}

// GET all movies
function getAllMovies(req, res) {
    var movies = read();
    var show = req.query.includeHidden === 'true';

    if (!show) {
        var filtered = [];
        for (var i = 0; i < movies.length; i++) {
            if (!movies[i].isHidden) filtered.push(movies[i]);
        }
        movies = filtered;
    }

    var result = [];
    for (var j = 0; j < movies.length; j++) {
        var m = movies[j];
        result.push({
            id: m.id,
            title: m.title,
            description: m.description,
            genre: m.genre,
            language: m.language,
            image: m.image,
            rating: m.rating,
            isHidden: m.isHidden,
            views: m.views,
            comments: m.comments,
            reactions: m.reactions,
            reports: m.reports,
            genreName: m.customGenre || genres[m.genre] || 'Unknown',
            languageName: m.customLanguage || languages[m.language] || 'Unknown',
            viewCount: m.views ? m.views.length : 0,
            commentCount: m.comments ? m.comments.length : 0,
            reportCount: m.reports ? m.reports.length : 0
        });
    }
    res.json(result);
}

// GET genres
function getGenres(req, res) { res.json(genres); }

// GET languages
function getLanguages(req, res) { res.json(languages); }

// GET one movie
function getMovieById(req, res) {
    var id = parseInt(req.params.id);
    var data = find(id);

    if (data.idx === -1) {
        return res.status(404).json({ message: 'Not found' });
    }

    var m = data.movies[data.idx];
    m.genreName = m.customGenre || genres[m.genre] || 'Unknown';
    m.languageName = m.customLanguage || languages[m.language] || 'Unknown';
    m.viewCount = m.views ? m.views.length : 0;
    m.commentCount = m.comments ? m.comments.length : 0;
    res.json(m);
}

// POST add movie
function addMovie(req, res) {
    var b = req.body;

    if (!b.title || !b.description) {
        return res.status(400).json({ message: 'Title and description required' });
    }

    var movies = read();
    var maxId = 0;
    for (var i = 0; i < movies.length; i++) {
        if (movies[i].id > maxId) maxId = movies[i].id;
    }

    var movie = {
        id: maxId + 1,
        title: b.title.trim(),
        description: b.description.trim(),
        genre: parseInt(b.genre) || 11,
        customGenre: b.customGenre || null,
        language: parseInt(b.language) || 1,
        customLanguage: b.customLanguage || null,
        image: b.image || null,
        rating: b.rating || 'Not rated',
        views: [],
        comments: [],
        reactions: [],
        reports: [],
        isHidden: false,
        submittedBy: b.submittedBy || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    movies.push(movie);
    if (!write(movies)) {
        return res.status(500).json({ message: 'Save failed' });
    }
    res.status(201).json(movie);
}

// PUT update movie
function updateMovie(req, res) {
    var id = parseInt(req.params.id);
    var b = req.body;
    var data = find(id);

    if (data.idx === -1) {
        return res.status(404).json({ message: 'Not found' });
    }

    var m = data.movies[data.idx];
    if (b.title) m.title = b.title;
    if (b.description) m.description = b.description;
    if (b.genre) m.genre = b.genre;
    if (b.customGenre !== undefined) m.customGenre = b.customGenre;
    if (b.language) m.language = b.language;
    if (b.customLanguage !== undefined) m.customLanguage = b.customLanguage;
    if (b.image !== undefined) m.image = b.image;
    if (b.rating) m.rating = b.rating;
    m.updatedAt = new Date().toISOString();

    
    if (!write(data.movies)) {
        return res.status(500).json({ message: 'Save failed' });
    }
    res.json(m);
}

// DELETE movie
function deleteMovie(req, res) {
    var id = parseInt(req.params.id);
    var data = find(id);

    if (data.idx === -1) {
        return res.status(404).json({ message: 'Not found' });
    }

    var deleted = data.movies.splice(data.idx, 1)[0];
    if (!write(data.movies)) {
        return res.status(500).json({ message: 'Delete failed' });
    }
    res.json({ message: 'Deleted', movie: deleted });
}

// PUT toggle hidden
function toggleHidden(req, res) {
    var id = parseInt(req.params.id);
    var data = find(id);

    if (data.idx === -1) {
        return res.status(404).json({ message: 'Not found' });
    }

    data.movies[data.idx].isHidden = !data.movies[data.idx].isHidden;
    data.movies[data.idx].updatedAt = new Date().toISOString();

    if (!write(data.movies)) {
        return res.status(500).json({ message: 'Save failed' });
    }
    res.json({ isHidden: data.movies[data.idx].isHidden });
}

// POST add view
function addView(req, res) {
    var id = parseInt(req.params.id);
    var userId = req.body.userId;

    if (!userId) {
        return res.status(400).json({ message: 'User ID required' });
    }

    var data = find(id);
    if (data.idx === -1) {
        return res.status(404).json({ message: 'Not found' });
    }

    var m = data.movies[data.idx];
    if (!m.views) m.views = [];
    m.views.push({ userId: userId, viewedAt: new Date().toISOString() });

    if (!write(data.movies)) {
        return res.status(500).json({ message: 'Save failed' });
    }
    res.json({ viewCount: m.views.length });
}

// POST add comment
function addComment(req, res) {
    var id = parseInt(req.params.id);
    var b = req.body;

    if (!b.userId || !b.text) {
        return res.status(400).json({ message: 'User ID and text required' });
    }

    var data = find(id);
    if (data.idx === -1) {
        return res.status(404).json({ message: 'Not found' });
    }

    var m = data.movies[data.idx];
    if (!m.comments) m.comments = [];

    var comment = {
        id: m.comments.length + 1,
        userId: b.userId,
        username: b.username || 'Anonymous',
        text: b.text.trim(),
        createdAt: new Date().toISOString()
    };
    m.comments.push(comment);

    if (!write(data.movies)) {
        return res.status(500).json({ message: 'Save failed' });
    }
    res.status(201).json({ comment: comment });
}

// DELETE comment
function deleteComment(req, res) {
    var id = parseInt(req.params.id);
    var cid = parseInt(req.params.commentId);
    var data = find(id);

    if (data.idx === -1) {
        return res.status(404).json({ message: 'Movie not found' });
    }

    var m = data.movies[data.idx];
    if (!m.comments) {
        return res.status(404).json({ message: 'Comment not found' });
    }

    var cidx = -1;
    for (var j = 0; j < m.comments.length; j++) {
        if (m.comments[j].id === cid) { cidx = j; break; }
    }

    if (cidx === -1) {
        return res.status(404).json({ message: 'Comment not found' });
    }

    m.comments.splice(cidx, 1);
    if (!write(data.movies)) {
        return res.status(500).json({ message: 'Delete failed' });
    }
    res.json({ message: 'Deleted' });
}

// POST add reaction
function addReaction(req, res) {
    var id = parseInt(req.params.id);
    var userId = req.body.userId;
    var emoji = req.body.emoji;

    if (!userId || !emoji) {
        return res.status(400).json({ message: 'User ID and emoji required' });
    }

    var data = find(id);
    if (data.idx === -1) {
        return res.status(404).json({ message: 'Not found' });
    }

    var m = data.movies[data.idx];
    if (!m.reactions) m.reactions = [];

    var found = -1;
    for (var j = 0; j < m.reactions.length; j++) {
        if (m.reactions[j].userId === userId) { found = j; break; }
    }

    if (found !== -1) {
        m.reactions[found].emoji = emoji;
    } else {
        m.reactions.push({ userId: userId, emoji: emoji });
    }

    if (!write(data.movies)) {
        return res.status(500).json({ message: 'Save failed' });
    }
    res.json({ reactions: m.reactions });
}

// POST report movie
function reportMovie(req, res) {
    var id = parseInt(req.params.id);
    var userId = req.body.userId;
    var reason = req.body.reason;

    if (!userId || !reason) {
        return res.status(400).json({ message: 'User ID and reason required' });
    }

    var data = find(id);
    if (data.idx === -1) {
        return res.status(404).json({ message: 'Not found' });
    }

    var m = data.movies[data.idx];
    if (!m.reports) m.reports = [];

    for (var j = 0; j < m.reports.length; j++) {
        if (m.reports[j].userId === userId) {
            return res.status(400).json({ message: 'Already reported' });
        }
    }

    m.reports.push({
        userId: userId,
        reason: reason.trim(),
        reportedAt: new Date().toISOString()
    });

    if (!write(data.movies)) {
        return res.status(500).json({ message: 'Save failed' });
    }
    res.json({ reportCount: m.reports.length });
}

// GET reports
function getReports(req, res) {
    var id = parseInt(req.params.id);
    var data = find(id);

    if (data.idx === -1) {
        return res.status(404).json({ message: 'Not found' });
    }
    res.json(data.movies[data.idx].reports || []);
}

// DELETE clear reports
function clearReports(req, res) {
    var id = parseInt(req.params.id);
    var data = find(id);

    if (data.idx === -1) {
        return res.status(404).json({ message: 'Not found' });
    }

    data.movies[data.idx].reports = [];
    if (!write(data.movies)) {
        return res.status(500).json({ message: 'Clear failed' });
    }
    res.json({ message: 'Reports cleared' });
}

module.exports = {
    getAllMovies: getAllMovies,
    getGenres: getGenres,
    getLanguages: getLanguages,
    getMovieById: getMovieById,
    addMovie: addMovie,
    updateMovie: updateMovie,
    deleteMovie: deleteMovie,
    toggleHidden: toggleHidden,
    addView: addView,
    addComment: addComment,
    deleteComment: deleteComment,
    addReaction: addReaction,
    reportMovie: reportMovie,
    getReports: getReports,
    clearReports: clearReports
};