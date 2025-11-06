import express from 'express';
import productsRoute from './products.js';

const router = express.Router();

router.use(productsRoute);

export default router;
