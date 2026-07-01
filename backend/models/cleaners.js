function getAll(db, { suburb, minRating, maxRate } = {}) {
  let query = `
    SELECT cp.*, u.name, u.email
    FROM cleaner_profiles cp
    JOIN users u ON u.id = cp.userId
    WHERE 1=1
  `;
  const params = [];
  if (suburb) { query += ' AND cp.suburb LIKE ?'; params.push(`%${suburb}%`); }
  if (minRating) { query += ' AND cp.rating >= ?'; params.push(Number(minRating)); }
  if (maxRate) { query += ' AND cp.hourlyRate <= ?'; params.push(Number(maxRate)); }
  query += ' ORDER BY cp.rating DESC';
  return db.prepare(query).all(...params);
}

function getById(db, id) {
  return db.prepare(`
    SELECT cp.*, u.name, u.email
    FROM cleaner_profiles cp
    JOIN users u ON u.id = cp.userId
    WHERE cp.id = ?
  `).get(id);
}

function getByUserId(db, userId) {
  return db.prepare(`
    SELECT cp.*, u.name, u.email
    FROM cleaner_profiles cp
    JOIN users u ON u.id = cp.userId
    WHERE cp.userId = ?
  `).get(userId);
}

function create(db, { userId, bio, hourlyRate, suburb, avatarUrl }) {
  const result = db.prepare(
    'INSERT INTO cleaner_profiles (userId, bio, hourlyRate, rating, suburb, avatarUrl) VALUES (?, ?, ?, 0, ?, ?)'
  ).run(userId, bio || '', hourlyRate || 0, suburb || '', avatarUrl || '');
  return getById(db, result.lastInsertRowid);
}

function getReviews(db, cleanerId) {
  return db.prepare(`
    SELECT r.*, u.name as homeownerName
    FROM reviews r
    JOIN users u ON u.id = r.homeownerId
    WHERE r.cleanerId = ?
    ORDER BY r.createdAt DESC
  `).all(cleanerId);
}

function getAvailability(db, cleanerId) {
  return db.prepare('SELECT * FROM availability WHERE cleanerId = ? ORDER BY dayOfWeek').all(cleanerId);
}

function updateRating(db, cleanerId) {
  const { avg } = db.prepare('SELECT AVG(rating) as avg FROM reviews WHERE cleanerId = ?').get(cleanerId);
  db.prepare('UPDATE cleaner_profiles SET rating = ? WHERE id = ?').run(avg || 0, cleanerId);
}

module.exports = { getAll, getById, getByUserId, create, getReviews, getAvailability, updateRating };
