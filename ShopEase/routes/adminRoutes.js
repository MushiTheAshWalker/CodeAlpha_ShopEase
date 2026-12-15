const router = require('express').Router();
const store = require('../controllers/adminController');
const catalog = require('../controllers/adminProductController');
const requireAdmin = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(requireAdmin); // every route below is admin-only

router.get('/dashboard', store.dashboard);

router.get('/products', catalog.listProducts);
router.get('/products/:id', catalog.getProduct);
router.post('/products', catalog.saveProduct);
router.put('/products/:id', catalog.saveProduct);
router.delete('/products/:id', catalog.deleteProduct);
router.post('/products/:id/images', upload.array('images', 6), catalog.addImages);
router.put('/products/:id/image-order', catalog.reorderImages);
router.put('/images/:imageId', upload.single('image'), catalog.replaceImage);
router.delete('/images/:imageId', catalog.deleteImage);

router.get('/categories', catalog.listCategories);
router.post('/categories', upload.single('image'), catalog.saveCategory);
router.put('/categories/:id', upload.single('image'), catalog.saveCategory);
router.delete('/categories/:id', catalog.deleteCategory);

router.get('/banners', catalog.listBanners);
router.put('/banners/:slot', upload.single('image'), catalog.saveBanner);

router.get('/orders', store.listOrders);
router.get('/orders/:id', store.getOrder);
router.put('/orders/:id/status', store.updateStatus);
router.put('/orders/:id/delivery', store.updateDelivery);
router.put('/orders/:id/shipment', store.updateShipment);
router.get('/shipments', store.listShipments);

router.get('/customers', store.listCustomers);
router.put('/customers/:id', store.setCustomerActive);
router.post('/customers/:id/reset-password', store.resetCustomerPassword);
router.put('/settings', store.saveSettings);

module.exports = router;
