import React from 'react';
import { BrowserRouter, Link } from 'react-router-dom';
import { NavMenu } from '@shopify/app-bridge-react';
import Routes from './Routes';
import { QueryProvider, PolarisProvider } from './components/providers';
import './index.css';

const urlParams = new URLSearchParams(location.search);
export const shopName = shopify.config.shop || urlParams.get('shop');
export const baseUrl = window.location.protocol + '//' + window.location.host;
export const isAppSet = baseUrl && shopName;

export default function App() {
	// Any .tsx or .jsx files in /pages will become a route
	// See documentation for <Routes /> for more info
	const pages = import.meta.glob('./pages/**/!(*.test.[jt]sx)*.([jt]sx)', {
		eager: true,
	});

	return (
		<PolarisProvider>
			<BrowserRouter>
				<QueryProvider>
					<NavMenu>
						<Link to="/" rel="home">
							Home
						</Link>
					</NavMenu>
					<Routes pages={pages} />
				</QueryProvider>
			</BrowserRouter>
		</PolarisProvider>
	);
}
