import { getPriceHistory, savePriceHistory } from '../utils/database.js';
import { graphQLService } from '../services/graphQl.js';
import { shopName } from '../constant/index.js';

// Get all products
export const getAllProducts = async (req, res) => {
	try {
		const { after, first = 10 } = req.query;
		const query = `
			query getProducts($first: Int!, $after: String) {
				products(first: $first, after: $after) {
					edges {
						node {
							id
							title
							handle
							featuredImage {
								url
								altText
							}
							variants(first: 1) {
								edges {
									node {
										id
										price
									}
								}
							}
						}
					}
					pageInfo {
						hasNextPage
						endCursor
					}
				}
			}
		`;

		const variables = { first: parseInt(first, 10) };
		if (after) {
			variables.after = after;
		}

		const { data: response } = await graphQLService.request({
			data: {
				query,
				variables,
			},
		});

		const products = response.data.products.edges.map((edge) => ({
			id: edge.node.id,
			title: edge.node.title,
			handle: edge.node.handle,
			image: edge.node.featuredImage?.url || null,
			price: edge.node.variants.edges[0]?.node.price || '0.00',
		}));

		res.json({ products, pageInfo: response.data.products.pageInfo });
	} catch (error) {
		console.error('Error fetching products:', error);
		res.status(500).json({ error: error.message });
	}
};

// Get product details
export const getProduct = async (req, res) => {
	try {
		const { id: productId } = req.body;

		const query = `
			query getProduct($id: ID!) {
				product(id: $id) {
					id
					title
					description
					handle
					featuredImage {
						url
						altText
					}
					variants(first: 10) {
						edges {
							node {
								id
								title
								price
								sku
								inventoryQuantity
							}
						}
					}
				}
			}
		`;

		const { data: response } = await graphQLService.request({
			data: {
				query,
				variables: { id: productId },
			},
		});

		const product = response.data.product;

		if (!product) {
			return res.status(404).json({ error: 'Product not found' });
		}

		// Get price history for first variant
		const firstVariant = product.variants.edges[0]?.node;
		let priceHistory = [];

		if (firstVariant) {
			priceHistory = await getPriceHistory(
				shopName,
				productId,
				firstVariant.id,
			);
		}

		res.json({
			product: {
				id: product.id,
				title: product.title,
				description: product.description,
				handle: product.handle,
				image: product.featuredImage?.url || null,
				variants: product.variants.edges.map((edge) => ({
					id: edge.node.id,
					title: edge.node.title,
					price: edge.node.price,
					sku: edge.node.sku,
					inventoryQuantity: edge.node.inventoryQuantity,
				})),
			},
			priceHistory,
		});
	} catch (error) {
		console.error('Error fetching product:', error);
		res.status(500).json({ error: error.message });
	}
};

// Get price history for a variant
export const getPriceHistoryForVariant = async (req, res) => {
	try {
		const { productId, variantId } = req.body;

		const priceHistory = await getPriceHistory(shopName, productId, variantId);

		res.json({ priceHistory });
	} catch (error) {
		console.error('Error fetching price history:', error);
		res.status(500).json({ error: error.message });
	}
};

// Update product variant price
export const updateProductPrice = async (req, res) => {
	try {
		const { productId, variantId, price } = req.body;

		if (!price || isNaN(parseFloat(price))) {
			return res.status(400).json({ error: 'Valid price is required' });
		}

		// First, get current price
		const getVariantQuery = `
				query getVariant($id: ID!) {
					productVariant(id: $id) {
						id
						price
					}
				}
			`;

		const { data: currentVariantResponse } = await graphQLService.request({
			data: {
				query: getVariantQuery,
				variables: { id: variantId },
			},
		});

		const currentPrice = currentVariantResponse.data.productVariant?.price;

		// Update price in Shopify using productVariantsBulkUpdate
		const updateMutation = `
			mutation productVariantsBulkUpdate($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
				productVariantsBulkUpdate(productId: $productId, variants: $variants) {
					product {
						id
					}
					productVariants {
						id
						price
					}
					userErrors {
						field
						message
					}
				}
			}
		`;

		const { data: updateResponse } = await graphQLService.request({
			data: {
				query: updateMutation,
				variables: {
					productId: productId,
					variants: [
						{
							id: variantId,
							price: price,
						},
					],
				},
			},
		});

		const result = updateResponse.data.productVariantsBulkUpdate;

		if (result.userErrors && result.userErrors.length > 0) {
			return res.status(400).json({ error: result.userErrors[0].message });
		}

		// Get the updated variant from the response
		const updatedVariant = result.productVariants?.[0];

		if (!updatedVariant) {
			return res.status(500).json({ error: 'Failed to update variant' });
		}

		// Save price history (save the old price before update)
		if (currentPrice && currentPrice !== price) {
			await savePriceHistory(shopName, productId, variantId, currentPrice);
		}

		// Get updated price history
		const priceHistory = await getPriceHistory(shopName, productId, variantId);

		res.json({
			success: true,
			variant: updatedVariant,
			priceHistory,
		});
	} catch (error) {
		console.error('Error updating price:', error);
		res.status(500).json({ error: error.message });
	}
};
