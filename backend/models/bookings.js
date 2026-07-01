function getAll(db, { homeownerId, cleanerId } = {}) {
  let query = `
    SELECT b.*,
      u.name as homeownerName,
      cu.name as cleanerName,
      cu.email as cleanerEmail,
      cp.hourlyRate, cp.suburb as cleanerSuburb, cp.avatarUrl as cleanerAvatar
    FROM bookings b
    JOIN users u ON u.id = b.homeownerId
    JOIN cleaner_profiles cp ON cp.id = b.cleanerId
    JOIN users cu ON cu.id = cp.userId
    WHERE 1=1
  `;
  const params = [];
  if (homeownerId) { query += ' AND b.homeownerId = ?'; params.push(homeownerId); }
  if (cleanerId) { query += ' AND b.cleanerId = ?'; params.push(cleanerId); }
  query += ' ORDER BY b.scheduledAt ASC';
  return db.prepare(query).all(...params);
}

function getById(db, id) {
  return db.prepare(`
    SELECT b.*,
      u.name as homeownerName,
      cu.name as cleanerName,
      cp.hourlyRate, cp.suburb as cleanerSuburb, cp.avatarUrl as cleanerAvatar
    FROM bookings b
    JOIN users u ON u.id = b.homeownerId
    JOIN cleaner_profiles cp ON cp.id = b.cleanerId
    JOIN users cu ON cu.id = cp.userId
    WHERE b.id = ?
  `).get(id);
}

function create(db, { homeownerId, cleanerId, scheduledAt, durationHours, totalAmount }) {
  const result = db.prepare(
    'INSERT INTO bookings (homeownerId, cleanerId, scheduledAt, durationHours, totalAmount) VALUES (?, ?, ?, ?, ?)'
  ).run(homeownerId, cleanerId, scheduledAt, durationHours, totalAmount);
  return getById(db, result.lastInsertRowid);
}

function updateStatus(db, id, status) {
  db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, id);
  return getById(db, id);
}

function updatePayment(db, id, paymentStatus) {
  db.prepare('UPDATE bookings SET paymentStatus = ? WHERE id = ?').run(paymentStatus, id);
  return getById(db, id);
}

module.exports = { getAll, getById, create, updateStatus, updatePayment };
