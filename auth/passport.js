const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const User = require('../models/user');
const Company = require('../models/company');

passport.use(new LocalStrategy({
    usernameField: 'email',
    passReqToCallback: true
  },
  async (req, email, password, done) => {
    try {
      const { company } = req.body;
      if (!company) return done(null, false, { message: 'Company required' });

      const companyId = new mongoose.Types.ObjectId(company); // ✅ обязательно с new

      let user = await User.findOne({ email, company: companyId });

      if (!user) {
        const existingCompany = await Company.findById(companyId);
        if (!existingCompany) return done(null, false, { message: 'Invalid company' });

        const hashed = await bcrypt.hash(password, 12);
        user = await User.create({
          email,
          password: hashed,
          name: email.split('@')[0],
          company: companyId
        });

        return done(null, user);
      }

      const match = await bcrypt.compare(password, user.password);
      if (!match) return done(null, false, { message: 'Wrong password' });

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }
));

passport.serializeUser((user, done) => done(null, user._id));

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id).populate('company');
    done(null, user);
  } catch (err) {
    done(err);
  }
});

module.exports = passport;