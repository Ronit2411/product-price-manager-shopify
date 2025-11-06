import axios from 'axios';
import { shopifyApiVersion } from '../constant/index.js';

export const shopifyAuthenticatedInstance = axios.create({
	baseURL: `https://${process.env.SHOP_NAME}/admin/api/${shopifyApiVersion}/`,
	headers: {
		'Content-Type': 'application/json',
		'X-Shopify-Access-Token': `${process.env.ACCESS_TOKEN}`,
	},
});
