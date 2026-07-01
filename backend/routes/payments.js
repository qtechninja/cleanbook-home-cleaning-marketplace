const express = require('express');
const bookings = require('../models/bookings');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/checkout', authenticate, (req, res) => {
  try {
    const { bookingId, cardNumber } = req.body;
    if (!bookingId) {
      return res.status(400).json({ error: 'bookingId is required' });
    }

    const db = req.app.locals.db;
    const booking = bookings.getById(db, bookingId);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.homeownerId !== req.user.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ error: 'This booking has already been paid' });
    }

    // Generate a mock receipt ID
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let suffix = '';
    for (let i = 0; i < 6; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
    const receiptId = `RCP-${Date.now()}-${suffix}`;

    const updated = bookings.updatePayment(db, bookingId, 'paid');

    res.json({
      data: {
        success: true,
        receiptId,
        booking: updated,
        amount: booking.totalAmount,
        last4: String(cardNumber || '4242').replace(/\s/g, '').slice(-4),
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Payment processing failed' });
  }
});

module.exports = router;
