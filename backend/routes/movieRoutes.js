// This file defines all the movie-related routes

const express = require('express');
const router = express.Router();
const { 
    getAllMovies,
    getGenres,
    getLanguages,
    getMovieById,
    addMovie,
    updateMovie,
    deleteMovie,
    toggleHidden,
    addView,
    addComment,
    deleteComment,
    addReaction,
    reportMovie,
    getReports,
    clearReports
} = require('../controllers/movieController.js');

// GET all movies
router.get('/', getAllMovies);

// GET genres list
router.get('/genres', getGenres);

// GET languages list
router.get('/languages', getLanguages);

// GET single movie
router.get('/:id', getMovieById);

// POST new movie
router.post('/', addMovie);

// PUT update movie
router.put('/:id', updateMovie);

// DELETE movie
router.delete('/:id', deleteMovie);

// PUT toggle hidden status
router.put('/:id/toggle-hidden', toggleHidden);

// POST add view
router.post('/:id/view', addView);

// POST add comment
router.post('/:id/comment', addComment);

// DELETE comment
router.delete('/:id/comment/:commentId', deleteComment);

// POST add reaction
router.post('/:id/reaction', addReaction);

// POST report movie
router.post('/:id/report', reportMovie);

// GET reports
router.get('/:id/reports', getReports);

// DELETE clear reports
router.delete('/:id/reports', clearReports);

module.exports = router;