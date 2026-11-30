const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const auth = require('../controllers/authController');
const produce = require('../controllers/produceController');
const order = require('../controllers/orderController');
const mandi = require('../controllers/mandiController');

// auth
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.post('/auth/refresh', auth.refresh);
router.post('/auth/logout', protect, auth.logout);
router.get('/auth/me', protect, auth.me);

// produce
router.get('/produce', protect, produce.list);
router.post('/produce', protect, authorize('farmer'), produce.create);
router.delete('/produce/:id', protect, authorize('farmer'), produce.remove);

// orders
router.post('/orders', protect, authorize('buyer'), order.place);
router.get('/orders', protect, authorize('buyer', 'farmer'), order.mine);
router.patch('/orders/:id/status', protect, authorize('farmer'), order.setStatus);

// mandi
router.post('/mandi', protect, authorize('admin'), mandi.add);
router.get('/mandi/latest', protect, mandi.latest);
router.get('/mandi/trend', protect, mandi.trend);

module.exports = router;
