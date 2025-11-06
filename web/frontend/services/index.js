import axios from 'axios';
import { useAppBridge } from '@shopify/app-bridge-react';
import { baseUrl, shopName } from '../utils/constant';

class TokenManager {
	constructor(app) {
		this.app = app;
		this.token = null;
		this.expiresAt = 0;
		this.bufferTime = 10000;
	}

	async getToken() {
		const now = Date.now();
		if (!this.token || now >= this.expiresAt - this.bufferTime) {
			this.token = await this.app.idToken();
			this.expiresAt = now + 60000;
		}
		return this.token;
	}
}

export const createAuthenticatedService = () => {
	const app = useAppBridge();
	const tokenManager = new TokenManager(app);

	const instance = axios.create({
		baseURL: `${baseUrl}/api/`,
	});

	instance.interceptors.request.use(async (config) => {
		const separator = config.url.includes('?') ? '&' : '?';
		config.url = `${config.url}${separator}shop=${shopName}`;

		if (config.authenticate !== false) {
			const token = await tokenManager.getToken();
			config.headers = {
				...config.headers,
				Authorization: `Bearer ${token}`,
			};
		}

		return config;
	});

	return instance;
};
