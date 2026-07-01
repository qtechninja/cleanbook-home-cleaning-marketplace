const bcrypt = require('bcryptjs');

function seedDatabase(db) {
  const { count } = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (count > 0) return;

  const homeownerHash = bcrypt.hashSync('password123', 10);
  const cleanerHash = bcrypt.hashSync('cleaner123', 10);

  const insertUser = db.prepare(
    'INSERT INTO users (name, email, passwordHash, role) VALUES (?, ?, ?, ?)'
  );
  const insertProfile = db.prepare(
    'INSERT INTO cleaner_profiles (userId, bio, hourlyRate, rating, suburb, avatarUrl) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertAvail = db.prepare(
    'INSERT INTO availability (cleanerId, dayOfWeek, startTime, endTime) VALUES (?, ?, ?, ?)'
  );
  const insertReview = db.prepare(
    'INSERT INTO reviews (cleanerId, homeownerId, rating, comment, createdAt) VALUES (?, ?, ?, ?, ?)'
  );
  const insertBooking = db.prepare(
    'INSERT INTO bookings (homeownerId, cleanerId, scheduledAt, durationHours, status, totalAmount, paymentStatus) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );

  // Homeowners
  const h1 = insertUser.run('Sarah Mitchell', 'sarah@example.com', homeownerHash, 'homeowner').lastInsertRowid;
  const h2 = insertUser.run('James Chen', 'james@example.com', homeownerHash, 'homeowner').lastInsertRowid;

  // Cleaners
  const cleanerData = [
    ['Maria Santos', 'maria@cleanbook.com', 'Professional cleaner with 8 years of experience. Specialising in deep cleaning and eco-friendly products. I bring all my own premium supplies and treat every home with care.', 45, 4.9, 'Bondi', 'https://i.pravatar.cc/150?img=1'],
    ['Emma Thompson', 'emma@cleanbook.com', 'Detail-oriented home cleaning expert. I treat every home like my own and am available on weekdays and weekends. Speciality in kitchen and bathroom deep cleans.', 38, 4.7, 'Surry Hills', 'https://i.pravatar.cc/150?img=2'],
    ['Lily Park', 'lily@cleanbook.com', 'Certified cleaning professional with experience in both residential and commercial properties. Punctual, reliable and always professional.', 42, 4.8, 'Newtown', 'https://i.pravatar.cc/150?img=3'],
    ['Priya Patel', 'priya@cleanbook.com', 'Specialising in post-construction clean-up and move-in/move-out cleaning. Over 10 years experience. Bring premium supplies including steam cleaner.', 55, 4.6, 'Manly', 'https://i.pravatar.cc/150?img=4'],
    ['Anna Kowalski', 'anna@cleanbook.com', 'Former hotel housekeeper with a keen eye for detail. My specialty is making bathrooms and kitchens absolutely sparkle. No streaks guaranteed.', 40, 4.5, 'Glebe', 'https://i.pravatar.cc/150?img=5'],
    ['Carmen Rodriguez', 'carmen@cleanbook.com', 'Experienced in family homes with pets. I use only pet-safe and child-safe cleaning products. Weekend availability.', 35, 4.8, 'Paddington', 'https://i.pravatar.cc/150?img=6'],
    ['Sophie Williams', 'sophie@cleanbook.com', 'Systematic cleaner who follows detailed checklists for consistent results every visit. Same-day bookings available for urgent requests.', 48, 4.7, 'Balmain', 'https://i.pravatar.cc/150?img=7'],
    ['Mia Johnson', 'mia@cleanbook.com', 'Green cleaning advocate using only natural, non-toxic products. Perfect for allergy sufferers and families. Flexible scheduling available.', 50, 4.9, 'Coogee', 'https://i.pravatar.cc/150?img=8'],
    ['Zoe Adams', 'zoe@cleanbook.com', 'Organised and efficient cleaner with a background in facilities management. Trusted by over 50 regular clients across the Eastern Suburbs.', 44, 4.6, 'Double Bay', 'https://i.pravatar.cc/150?img=9'],
    ['Rachel Kim', 'rachel@cleanbook.com', 'Friendly and thorough cleaner specialising in apartment deep cleans. All supplies provided. Flexible hours including early mornings.', 36, 4.4, 'Pyrmont', 'https://i.pravatar.cc/150?img=10'],
  ];

  const cleanerIds = cleanerData.map(([name, email, bio, rate, rating, suburb, avatar]) => {
    const userId = insertUser.run(name, email, cleanerHash, 'cleaner').lastInsertRowid;
    const profileId = insertProfile.run(userId, bio, rate, rating, suburb, avatar).lastInsertRowid;
    return { userId, profileId };
  });

  // Availability patterns (dayOfWeek: 0=Sun, 1=Mon ... 6=Sat)
  const patterns = [
    [1, 2, 3, 4, 5],        // weekdays
    [1, 3, 5, 6],           // Mon, Wed, Fri, Sat
    [0, 6],                  // weekends
    [1, 2, 3, 4, 5, 6],    // Mon-Sat
    [2, 3, 4, 5, 6],       // Tue-Sat
    [1, 2, 3, 4],           // Mon-Thu
    [1, 2, 3, 4, 5],        // weekdays
    [0, 1, 5, 6],           // Sun, Mon, Fri, Sat
    [1, 2, 3, 4, 5, 6],    // Mon-Sat
    [1, 3, 5],              // Mon, Wed, Fri
  ];

  cleanerIds.forEach(({ profileId }, i) => {
    const days = patterns[i % patterns.length];
    days.forEach(day => insertAvail.run(profileId, day, '08:00', '18:00'));
  });

  // Reviews
  const reviewComments = [
    [5, 'Absolutely incredible! The place looks brand new. Highly recommend!'],
    [5, 'Best cleaning service I have ever used. Super professional and thorough.'],
    [4, 'Great job overall. Very happy with the result.'],
    [5, 'My home has never looked so clean. Will definitely book again!'],
    [4, 'Very professional and efficient. Used eco-friendly products as requested.'],
    [5, 'Exceeded all expectations. Every corner was spotless.'],
    [4, 'Wonderful cleaner, arrived on time and did a fantastic job.'],
    [5, 'So impressed! Would 100% recommend to anyone looking for a reliable cleaner.'],
    [3, 'Good service, cleaning itself was great.'],
    [5, 'Amazing attention to detail. My bathroom has never been so clean!'],
    [4, 'Really happy with the service. Friendly and professional.'],
    [5, 'Outstanding work from start to finish. Will be booking every week!'],
  ];

  const baseDate = new Date('2026-06-01T10:00:00.000Z');
  cleanerIds.slice(0, 5).forEach(({ profileId }, ci) => {
    const numReviews = 2 + (ci % 3);
    reviewComments.slice(0, numReviews).forEach(([rating, comment], ri) => {
      const d = new Date(baseDate.getTime() - (ri * 5 + ci * 2) * 86400000);
      insertReview.run(profileId, ri % 2 === 0 ? h1 : h2, rating, comment, d.toISOString());
    });
  });

  // Bookings
  const future = (days, hour = 10) => {
    const d = new Date('2026-07-01T00:00:00.000Z');
    d.setDate(d.getDate() + days);
    d.setUTCHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  const past = (days, hour = 10) => {
    const d = new Date('2026-07-01T00:00:00.000Z');
    d.setDate(d.getDate() - days);
    d.setUTCHours(hour, 0, 0, 0);
    return d.toISOString();
  };

  insertBooking.run(h1, cleanerIds[0].profileId, future(3), 3, 'approved', 135, 'paid');
  insertBooking.run(h1, cleanerIds[1].profileId, future(7), 2, 'pending', 76, 'unpaid');
  insertBooking.run(h1, cleanerIds[2].profileId, past(5), 4, 'completed', 168, 'paid');
  insertBooking.run(h1, cleanerIds[4].profileId, future(14), 3, 'pending', 120, 'unpaid');
  insertBooking.run(h2, cleanerIds[0].profileId, future(2), 3, 'pending', 135, 'unpaid');
  insertBooking.run(h2, cleanerIds[3].profileId, past(10), 2, 'completed', 110, 'paid');
  insertBooking.run(h2, cleanerIds[6].profileId, future(5), 4, 'approved', 192, 'unpaid');
}

module.exports = { seedDatabase };
