import { createAuthenticatedService } from './index.js';

export const productService = {
	// Get all products with pagination support
	getProducts: async (after = null, first = 10) => {
		const service = createAuthenticatedService();
		const params = new URLSearchParams({ first: first.toString() });
		if (after) {
			params.append('after', after);
		}
		const response = await service.get(`/products?${params.toString()}`);
		return response.data;
	},

	// Get product details
	getProduct: async (productId) => {
		const service = createAuthenticatedService();
		const response = await service.post('/product', {
			id: productId,
		});
		return response.data;
	},

	// Get price history for a variant
	getPriceHistory: async (productId, variantId) => {
		const service = createAuthenticatedService();
		const response = await service.post('/product/history', {
			productId,
			variantId,
		});
		return response.data;
	},

	// Update product variant price
	updatePrice: async (productId, variantId, price) => {
		const service = createAuthenticatedService();
		const response = await service.put('/product/price', {
			productId,
			variantId,
			price,
		});
		return response.data;
	},
};
