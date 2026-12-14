const router = require('express').Router();
const c = require('../controllers/productController');
const { requireLogin } = require('../middleware/authMiddleware');

router.get('/', c.list);
router.get('/:slug', c.details);
router.post('/:id/reviews', requireLogin, c.addReview);

module.exports = router;
