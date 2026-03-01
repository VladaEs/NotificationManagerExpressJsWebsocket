const express = require('express');
const router = express.Router();
const Event = require('../../models/event'); // Mongoose Event model
const websocket = require('../../websocket');

// 🔹 Middleware to check authentication
function auth(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.redirect('/login');
  }
  next();
}

router.get('/', auth, async (req, res) => {
  res.render('events/index.ejs', { user: req.user });
});

router.post('/', auth, async (req, res) => {
  try {
    const { title, content, priority } = req.body;
    const userId = req.user._id;       
    const companyId = req.user.company; 

    if (!title || !content || !priority) {
      return res.status(400).send('All fields are required');
    }

    if (title.length > 255) {
      return res.status(400).send('Title too long');
    }

    if (!['low', 'medium', 'high'].includes(priority)) {
      return res.status(400).send('Invalid priority');
    }

    const event = await Event.create({
      title,
      content,
      priority,
      created_by: userId,
      company: req.user.company._id, 
      createdAt: new Date()
    });

    websocket.broadcast({
      type: 'new_event',
      event: {
        id: event._id,
        title: event.title,
        content: event.content,
        priority: event.priority,
        created_by: userId,
        company_id: event.company, 
        created_at: event.createdAt
      }
    });

    res.redirect('/dashboard');

  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to create event');
  }
});

module.exports = router;