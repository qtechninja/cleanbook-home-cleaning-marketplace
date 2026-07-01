function getByEmail(db, email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

function getById(db, id) {
  return db.prepare('SELECT id, name, email, role, createdAt FROM users WHERE id = ?').get(id);
}

function create(db, { name, email, passwordHash, role }) {
  const result = db.prepare(
    'INSERT INTO users (name, email, passwordHash, role) VALUES (?, ?, ?, ?)'
  ).run(name, email, passwordHash, role);
  return getById(db, result.lastInsertRowid);
}

module.exports = { getByEmail, getById, create };
