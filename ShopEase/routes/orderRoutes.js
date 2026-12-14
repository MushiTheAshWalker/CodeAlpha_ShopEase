const router = require('express').Router();
const c = require('../controllers/orderController');
const { requireLogin } = require('../middleware/authMiddleware');

router.use(requireLogin);
router.post('/', c.checkout);
router.get('/', c.myOrders);

module.exports = router;
