const router = require('express').Router();
const c = require('../controllers/cartController');
const { requireLogin } = require('../middleware/authMiddleware');

router.post('/cart/quote', c.quote);
router.get('/cart', requireLogin, c.getCart);
router.put('/cart', requireLogin, c.saveCart);
router.get('/wishlist', requireLogin, c.getWishlist);
router.put('/wishlist/:productId', requireLogin, c.addWish);
router.delete('/wishlist/:productId', requireLogin, c.removeWish);

module.exports = router;
