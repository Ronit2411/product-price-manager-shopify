import 'dotenv/config';
import pg from 'pg';
import { createPriceHistoryTableQuery } from '../query/priceHistoryQuery.js';

const { Pool } = pg;

const host = process.env.DB_HOST;
const port = Number(process.env.DB_PORT || 5432);
const user = process.env.DB_USER;
const database = process.env.DB_DATABASE;
const password = process.env.DB_PASSWORD;

async function makePool() {
	return new Pool({
		user,
		host,
		database,
		password,
		port,
		connectionTimeoutMillis: 15000,
	});
}

const pools = await makePool();

async function createTables() {
	try {
		await Promise.all([pools.query(createPriceHistoryTableQuery)]);
	} catch (error) {
		console.error('Error creating tables:', error);
	}
}

(async () => {
	try {
		await pools.query('SELECT NOW()');
		console.log('Database connected successfully');
		await createTables();
	} catch (error) {
		console.error('Error connecting to Postgres:', error);
	}
})();

export default pools;
