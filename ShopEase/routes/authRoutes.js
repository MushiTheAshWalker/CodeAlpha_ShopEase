const router = require('express').Router();
const c = require('../controllers/authController');
const { requireLogin } = require('../middleware/authMiddleware');
const { loginLimiter, emailLimiter } = require('../middleware/securityMiddleware');

router.post('/register', loginLimiter, c.register);
router.post('/login', loginLimiter, c.login);
router.post('/admin-login', loginLimiter, c.adminLogin);
router.post('/logout', c.logout);
router.get('/me', c.me);
router.post('/verify-email', c.verifyEmail);
router.post('/resend-verification', requireLogin, emailLimiter, c.resendVerification);
router.put('/profile', requireLogin, c.updateProfile);
router.get('/addresses', requireLogin, c.listAddresses);
router.post('/addresses', requireLogin, c.saveAddress);
router.put('/addresses/:id', requireLogin, c.saveAddress);
router.delete('/addresses/:id', requireLogin, c.deleteAddress);

module.exports = router;
