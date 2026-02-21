var express = require('express');
var router = express.Router();

router.get('/', (req, res)=>{
    req.session.destroy(err=>{
        if(err) console.error('Error destroying session: ' + err);
        res.clearCookie('connect.sid')
        res.redirect('/login');
    });
})
module.exports = router;