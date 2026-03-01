const express = require('express');
const router = express.Router();
const Event = require('../../models/event'); // Mongoose модель
const Company = require('../../models/company');


function auth(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.redirect('/login');
  }
  next();
}

router.get('/', auth, async (req, res) => {
  try {
    const events = await Event.find({ company: req.user.company })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(); // lean возвращает обычные объекты для EJS

    res.render('dashboard/index.ejs', { user: req.user, events });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

router.get('/post/:id', auth, async (req, res) => {
  try {
    const post = await Event.findById(req.params.id).lean();

    if (!post) return res.status(404).send('Post not found');

    res.render('event/index.ejs', { post, user: req.user });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { title, content, priority } = req.body;

    await Event.create({
      title,
      content,
      priority: priority || 'medium',
      company: req.user.company,
      created_by: req.user._id
    });

    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;