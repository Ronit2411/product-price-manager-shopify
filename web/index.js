import 'dotenv/config';
import { join } from 'path';
import { readFileSync } from 'fs';
import express from 'express';
import serveStatic from 'serve-static';
import cors from 'cors';
import bodyParser from 'body-parser';
import shopify from './shopify.js';
import PrivacyWebhookHandlers from './privacy.js';
import routes from './routes/index.js';

const PORT = parseInt(
	process.env.BACKEND_PORT || process.env.PORT || '3000',
	10,
);
const STATIC_PATH =
	process.env.NODE_ENV === 'production'
		? `${process.cwd()}/frontend/dist`
		: `${process.cwd()}/frontend/`;
const INDEX_HTML = readFileSync(join(STATIC_PATH, 'index.html')).toString();

const app = express();

app.use(cors());
app.use(shopify.cspHeaders());

app.get(shopify.config.auth.path, shopify.auth.begin());
app.get(
	shopify.config.auth.callbackPath,
	shopify.auth.callback(),
	shopify.redirectToShopifyOrAppRoot(),
);

app.post(
	shopify.config.webhooks.path,
	bodyParser.raw({ type: 'application/json', limit: '1mb' }),
	shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers }),
);

app.use(express.json());

// Use product routes
app.use('/api', routes);

app.use(
	serveStatic(STATIC_PATH, {
		index: false,
		cacheControl: true,
		setHeaders: (res, path) => {
			if (path.includes('.css') || path.includes('.js')) {
				if (!path.includes('ewScript.js')) {
					res.setHeader('Cache-Control', 'public, max-age=31536000');
				}
			} else if (path.includes('.html')) {
				res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
			} else {
				res.setHeader(
					'Cache-Control',
					'public, max-age=604800, must-revalidate',
				);
			}
		},
	}),
);

const indexHtmlWithApiKey = INDEX_HTML.replace(
	'%VITE_SHOPIFY_API_KEY%',
	process.env.SHOPIFY_API_KEY || '',
);

app.use(
	'/*',
	(req, _res, next) => {
		if (!req.query?.host) {
			return;
		}
		return next();
	},
	(_req, res) => {
		res.status(200).set('Content-Type', 'text/html').send(indexHtmlWithApiKey);
	},
);

app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
});

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

function shutdown() {
	console.log('Gracefully shutting down');
	process.exit(0);
}
