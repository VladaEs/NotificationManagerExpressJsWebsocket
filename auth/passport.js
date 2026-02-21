const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const db = require('../database/db');

// passport.use(
//   new LocalStrategy(
//     { usernameField: 'email' },
//     async (email, password, done) => {
//       try {
//         const [rows] = await db.query(
//           'SELECT * FROM users WHERE email = ?',
//           [email]
//         );

//         const user = rows[0];
//         if (!user) {
//           return done(null, false, { message: 'User not found' });
//         }

//         const match = await bcrypt.compare(password, user.password);
//         if (!match) {
//           return done(null, false, { message: 'Wrong password' });
//         }

//         return done(null, user);
//       } catch (err) {
//         return done(err);
//       }
//     }
//   )
// );

passport.use(new LocalStrategy(
  {
    usernameField: 'email',
    passReqToCallback: true   // ← needed for company
  },
  async (req, email, password, done) => {
    try {
      const { company } = req.body;

      const [rows] = await db.query(
        'SELECT * FROM users WHERE email = ? LIMIT 1',
        [email]
      );

      let user = rows[0];

      // 🟢 If user does NOT exist → create
      if (!user) {
        if (!company)
          return done(null, false, { message: 'Company required' });

        const hashed = await bcrypt.hash(password, 12);

        const [result] = await db.query(
          'INSERT INTO users (email, password, name, company_id) VALUES (?, ?, ?, ?)',
          [email, hashed, email.split('@')[0], company]
        );

        user = {
          id: result.insertId,
          email,
          password: hashed,
          company_id: company
        };

        return done(null, user);
      }

      // 🔵 If user exists → check password
      const match = await bcrypt.compare(password, user.password);
      if (!match)
        return done(null, false, { message: 'Wrong password' });

      return done(null, user);

    } catch (err) {
      return done(err);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  const [rows] = await db.query(
    'SELECT * FROM users WHERE id = ?',
    [id]
  );
  done(null, rows[0]);
});




passport.deserializeUser(async (id, done) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    done(null, rows[0]);
  } catch (err) {
    done(err);
  }
});

module.exports = passport;