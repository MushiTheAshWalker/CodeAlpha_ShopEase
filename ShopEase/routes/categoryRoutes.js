const router = require('express').Router();
const c = require('../controllers/categoryController');
const { loginLimiter } = require('../middleware/securityMiddleware');

router.get('/categories', c.list);
router.get('/store', c.store);
router.post('/newsletter', loginLimiter, c.subscribe);

module.exports = router;
