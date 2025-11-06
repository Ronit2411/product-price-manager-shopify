export const createPriceHistoryTableQuery = `
	CREATE TABLE IF NOT EXISTS price_history (
		id SERIAL PRIMARY KEY,
		shop VARCHAR(255) NOT NULL,
		product_id VARCHAR(255) NOT NULL,
		variant_id VARCHAR(255) NOT NULL,
		price DECIMAL(10, 2) NOT NULL,
		created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
		UNIQUE(shop, product_id, variant_id, created_at)
	);
	
	CREATE INDEX IF NOT EXISTS idx_price_history_shop_product 
	ON price_history(shop, product_id, variant_id);
	
	CREATE INDEX IF NOT EXISTS idx_price_history_created_at 
	ON price_history(created_at DESC);
`;
