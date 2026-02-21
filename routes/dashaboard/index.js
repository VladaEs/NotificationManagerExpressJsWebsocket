const express = require('express');
var router = express.Router();
const db = require('../../database/db'); // your mysql2/promise pool

function auth(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.redirect('/login');
  }
  next();
}

router.get('/', auth, async (req, res)=>{
    // need to fetch events for the user's company and pass to template
    const [rows] = await db.query('SELECT * FROM events WHERE company_id = ? ORDER BY created_at DESC LIMIT 100', [req.user.company_id]);
    res.render('dashboard/index.ejs', {user: req.user, events: rows})

});


router.get('/post/:id', auth, async (req, res) => {
  const postId = req.params.id;
  const [rows] = await db.query('SELECT * FROM events WHERE id = ? LIMIT 1', [postId]);
  if (rows.length === 0) return res.status(404).send('Post not found');

  const post = rows[0];
  res.render('event/index.ejs', { post: post, user: req.user });
});

// router.post('/', async (req, res)=>{
//     // i am getting a form here with new event details, need to insert into database and then redirect back to dashboard
//     const {name, date, company_id} = req.body;
//     await db.query('INSERT INTO events (name, date, company_id) VALUES (?, ?, ?)', [name, date, company_id]);

// });
module.exports = router;