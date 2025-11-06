import pools from '../connection/connect.js';

// Helper function to execute queries
async function query(sql, params = []) {
	const result = await pools.query(sql, params);
	return result.rows;
}

// Get price history for a product variant (last 5)
export async function getPriceHistory(shop, productId, variantId) {
	const sql = `
		SELECT price, created_at
		FROM price_history
		WHERE shop = $1 AND product_id = $2 AND variant_id = $3
		ORDER BY created_at DESC
		LIMIT 5
	`;

	return await query(sql, [shop, productId, variantId]);
}

// Save price history
export async function savePriceHistory(shop, productId, variantId, price) {
	const sql = `
		INSERT INTO price_history (shop, product_id, variant_id, price)
		VALUES ($1, $2, $3, $4)
		RETURNING *
	`;

	await query(sql, [shop, productId, variantId, price]);

	// Keep only last 5 prices per variant
	const deleteSql = `
		DELETE FROM price_history
		WHERE id NOT IN (
			SELECT id FROM price_history
			WHERE shop = $1 AND product_id = $2 AND variant_id = $3
			ORDER BY created_at DESC
			LIMIT 5
		)
		AND shop = $1 AND product_id = $2 AND variant_id = $3
	`;

	await query(deleteSql, [shop, productId, variantId]);
}
