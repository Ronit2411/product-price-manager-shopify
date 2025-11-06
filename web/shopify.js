import dotenv from 'dotenv';
dotenv.config();
import { ApiVersion } from '@shopify/shopify-api';
import { shopifyApp } from '@shopify/shopify-app-express';
import { restResources } from '@shopify/shopify-api/rest/admin/2025-10';

const shopify = shopifyApp({
	api: {
		apiVersion: ApiVersion.October25,
		restResources,
		billing: undefined,
		scopes: ['read_products', 'write_products'],
	},
	auth: {
		path: '/api/auth',
		callbackPath: '/api/auth/callback',
	},
	webhooks: {
		path: '/api/webhooks',
	},
});

export default shopify;
