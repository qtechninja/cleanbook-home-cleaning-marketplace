function createSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      passwordHash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('homeowner', 'cleaner')),
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cleaner_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL UNIQUE,
      bio TEXT DEFAULT '',
      hourlyRate REAL NOT NULL DEFAULT 0,
      rating REAL NOT NULL DEFAULT 0,
      suburb TEXT DEFAULT '',
      avatarUrl TEXT DEFAULT '',
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cleanerId INTEGER NOT NULL,
      homeownerId INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      comment TEXT DEFAULT '',
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (cleanerId) REFERENCES cleaner_profiles(id),
      FOREIGN KEY (homeownerId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS availability (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cleanerId INTEGER NOT NULL,
      dayOfWeek INTEGER NOT NULL CHECK(dayOfWeek BETWEEN 0 AND 6),
      startTime TEXT NOT NULL,
      endTime TEXT NOT NULL,
      FOREIGN KEY (cleanerId) REFERENCES cleaner_profiles(id)
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      homeownerId INTEGER NOT NULL,
      cleanerId INTEGER NOT NULL,
      scheduledAt TEXT NOT NULL,
      durationHours REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected', 'completed')),
      totalAmount REAL NOT NULL,
      paymentStatus TEXT NOT NULL DEFAULT 'unpaid' CHECK(paymentStatus IN ('unpaid', 'paid')),
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (homeownerId) REFERENCES users(id),
      FOREIGN KEY (cleanerId) REFERENCES cleaner_profiles(id)
    );
  `);
}

module.exports = { createSchema };
