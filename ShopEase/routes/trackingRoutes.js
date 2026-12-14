const router = require('express').Router();
const c = require('../controllers/trackingController');
const { requireLogin } = require('../middleware/authMiddleware');

router.get('/:orderNumber', requireLogin, c.track);

module.exports = router;
