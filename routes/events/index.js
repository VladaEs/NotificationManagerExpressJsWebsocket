const express = require('express');
var router = express.Router();
const db = require('../../database/db'); // your mysql2/promise pool
const websocket = require('../../websocket');

function auth(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.redirect('/login');
  }
  next();
}

router.get('/', auth, async (req, res)=>{
    res.render('events/index.ejs', { user: req.user });
});

router.post('/', auth, async (req, res)=>{
    // i am getting a form here with new event details, need to insert into database and then redirect back to dashboard
    const {title, content, priority} = req.body;
    const userId = req.user.id; // from passport session
    const companyId = req.user.company_id; // from passport session
    if (!title || !content || !priority) {
        return res.status(400).send('All fields are required');
    }

    if (title.length > 255) {
        return res.status(400).send('Title too long');
    }

    if (!['low', 'medium', 'high'].includes(priority)) {
        return res.status(400).send('Invalid priority');
    }

    const [result] = await db.query('INSERT INTO events (title, content, priority, created_by, company_id, created_at) VALUES (?, ?, ?, ?, ?, ?)', [title, content, priority, userId, companyId, new Date()]);
    if(result.affectedRows === 1){
        websocket.broadcast({ type: 'new_event', event: { id: result.insertId, title, content, priority, created_by: userId, company_id: companyId, created_at: new Date() } });
        res.redirect('/dashboard');
    }
    else {
        res.status(500).send('Failed to create event');
    }

});
module.exports = router;