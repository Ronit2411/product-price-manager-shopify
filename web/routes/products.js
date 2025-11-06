import express from 'express';
import {
	getAllProducts,
	getProduct,
	getPriceHistoryForVariant,
	updateProductPrice,
} from '../controller/productController.js';

const router = express.Router();

// Get all products
router.get('/products', getAllProducts);

// Get product details
router.post('/product', getProduct);

// Get price history for a variant
router.post('/product/history', getPriceHistoryForVariant);

// Update product variant price
router.put('/product/price', updateProductPrice);

export default router;
