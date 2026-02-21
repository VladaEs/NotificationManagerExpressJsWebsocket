const express = require('express');
var router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../../database/db'); // your mysql2/promise pool
const passport = require('../../auth/passport');
router.get('/', async (req, res)=>{
    const [rows] = await db.query('SELECT * FROM companies LIMIT 100' );
    console.info(rows);
    res.render('login/login.ejs', {companies: rows})
});

router.post('/',  passport.authenticate('local', {
    successRedirect: '/dashboard',
    failureRedirect: '/login',
  })
//   async (req, res)=>{
//     const {email, password , company} = req.body;
    
//       if (!email || !password || !company) return res.status(400).send('Email, password, and company required');
//       try{
//         const [rows] = await db.query('SELECT * FROM users WHERE email = ? LIMIT 1', email);
//         let user = rows[0];
//         if(user){ // if user exists
//             const match = await bcrypt.compare(password, user.password);
//             if (!match) return res.status(401).send('Wrong password');
//             return res.redirect('/dashboard');
//         }
//         const hashed = await bcrypt.hash(password, 12);
//         const [result] = await db.query(
//       'INSERT INTO users (email, password, name, company_id) VALUES (?, ?, ?, ?)',
//       [email, hashed, email.split('@')[0], company] // simple name from email
//     );
//     req.session.userId = result.insertId;
//     return res.redirect('/dashboard');
//       }catch(err){
//         console.error(err);
//         return res.status(500).redirect(['/login']);
//       }

// }
);
module.exports = router;