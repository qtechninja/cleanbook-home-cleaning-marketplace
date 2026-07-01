const express = require('express');
const cleaners = require('../models/cleaners');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const { suburb, minRating, maxRate } = req.query;
    const db = req.app.locals.db;
    const data = cleaners.getAll(db, { suburb, minRating, maxRate });
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch cleaners' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const cleaner = cleaners.getById(db, req.params.id);
    if (!cleaner) return res.status(404).json({ error: 'Cleaner not found' });
    const reviews = cleaners.getReviews(db, req.params.id);
    res.json({ data: { ...cleaner, reviews } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch cleaner' });
  }
});

router.get('/:id/availability', (req, res) => {
  try {
    const db = req.app.locals.db;
    const data = cleaners.getAvailability(db, req.params.id);
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch availability' });
  }
});

module.exports = router;
