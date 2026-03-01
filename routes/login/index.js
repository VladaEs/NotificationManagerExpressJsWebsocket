const express = require('express');
var router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../../database/db'); // your mysql2/promise pool
//const Company = require('../../models/Company');
const Company = require('../../models/company');



const passport = require('../../auth/passport');
router.get('/', async (req, res)=>{
   try {
    const companies = await Company.find().limit(100).lean();
    res.render('login/login.ejs', { companies });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

router.post('/',
  passport.authenticate('local', {
    successRedirect: '/dashboard',
    failureRedirect: '/login'
  })
);


module.exports = router;