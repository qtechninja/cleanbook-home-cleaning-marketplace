const express = require('express');
const bookings = require('../models/bookings');
const cleaners = require('../models/cleaners');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  try {
    const db = req.app.locals.db;
    const { userId, role } = req.user;
    const filter = {};

    if (role === 'homeowner') {
      filter.homeownerId = userId;
    } else {
      const profile = cleaners.getByUserId(db, userId);
      if (!profile) return res.json({ data: [] });
      filter.cleanerId = profile.id;
    }

    const data = bookings.getAll(db, filter);
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

router.post('/', authenticate, (req, res) => {
  try {
    const { cleanerId, scheduledAt, durationHours } = req.body;
    if (!cleanerId || !scheduledAt || !durationHours) {
      return res.status(400).json({ error: 'cleanerId, scheduledAt, and durationHours are required' });
    }
    if (req.user.role !== 'homeowner') {
      return res.status(403).json({ error: 'Only homeowners can create bookings' });
    }

    const db = req.app.locals.db;
    const cleaner = cleaners.getById(db, cleanerId);
    if (!cleaner) return res.status(404).json({ error: 'Cleaner not found' });

    const totalAmount = Math.round(cleaner.hourlyRate * Number(durationHours) * 100) / 100;
    const booking = bookings.create(db, {
      homeownerId: req.user.userId,
      cleanerId: Number(cleanerId),
      scheduledAt,
      durationHours: Number(durationHours),
      totalAmount,
    });
    res.status(201).json({ data: booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

router.patch('/:id/status', authenticate, (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be approved, rejected, or completed' });
    }

    const db = req.app.locals.db;
    const booking = bookings.getById(db, req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    if (req.user.role === 'cleaner') {
      const profile = cleaners.getByUserId(db, req.user.userId);
      if (!profile || profile.id !== booking.cleanerId) {
        return res.status(403).json({ error: 'Not authorized to update this booking' });
      }
    } else if (req.user.role === 'homeowner') {
      if (req.user.userId !== booking.homeownerId) {
        return res.status(403).json({ error: 'Not authorized to update this booking' });
      }
      if (status !== 'completed') {
        return res.status(403).json({ error: 'Homeowners can only mark bookings as completed' });
      }
    }

    const updated = bookings.updateStatus(db, req.params.id, status);
    res.json({ data: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update booking status' });
  }
});

module.exports = router;
