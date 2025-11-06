import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
	Page,
	Card,
	ResourceList,
	ResourceItem,
	Thumbnail,
	Text,
	Banner,
	Spinner,
	EmptyState,
	InlineStack,
	BlockStack,
} from '@shopify/polaris';
import { useNavigate } from 'react-router-dom';
import { productService } from '../services/product';

export default function ProductsPage() {
	const [products, setProducts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [loadingMore, setLoadingMore] = useState(false);
	const [error, setError] = useState(null);
	const [pageInfo, setPageInfo] = useState({
		hasNextPage: false,
		endCursor: null,
	});
	const navigate = useNavigate();
	const observerTarget = useRef(null);

	useEffect(() => {
		fetchProducts();
	}, []);

	const fetchProducts = async (after = null, append = false) => {
		try {
			if (append) {
				setLoadingMore(true);
			} else {
				setLoading(true);
			}
			const data = await productService.getProducts(after, 10);

			if (append) {
				setProducts((prev) => [...prev, ...(data.products || [])]);
			} else {
				setProducts(data.products || []);
			}

			setPageInfo(data.pageInfo || { hasNextPage: false, endCursor: null });
			setError(null);
		} catch (err) {
			console.error('Error fetching products:', err);
			setError(err.message || 'Failed to fetch products');
		} finally {
			setLoading(false);
			setLoadingMore(false);
		}
	};

	const loadMore = useCallback(() => {
		if (pageInfo.hasNextPage && !loadingMore && !loading) {
			fetchProducts(pageInfo.endCursor, true);
		}
	}, [pageInfo.hasNextPage, pageInfo.endCursor, loadingMore, loading]);

	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting && pageInfo.hasNextPage) {
					loadMore();
				}
			},
			{ threshold: 0.1 },
		);

		const currentTarget = observerTarget.current;
		if (currentTarget) {
			observer.observe(currentTarget);
		}

		return () => {
			if (currentTarget) {
				observer.unobserve(currentTarget);
			}
		};
	}, [loadMore, pageInfo.hasNextPage]);

	const handleProductClick = (productId) => {
		navigate(`/products/${encodeURIComponent(productId)}`);
	};

	if (loading) {
		return (
			<Page title="Products">
				<Card>
					<InlineStack align="center" blockAlign="center">
						<Spinner size="large" />
					</InlineStack>
				</Card>
			</Page>
		);
	}

	if (error) {
		return (
			<Page title="Products">
				<Banner tone="critical" title="Error">
					<p>{error}</p>
				</Banner>
			</Page>
		);
	}

	return (
		<Page title="Products" subtitle="Manage your product prices">
			<BlockStack gap="400">
				{error && (
					<Banner tone="critical" onDismiss={() => setError(null)}>
						<p>{error}</p>
					</Banner>
				)}

				<Card>
					{products.length === 0 && !loading ? (
						<EmptyState
							heading="No products found"
							image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
						>
							<p>There are no products in your store.</p>
						</EmptyState>
					) : (
						<>
							<ResourceList
								resourceName={{ singular: 'product', plural: 'products' }}
								items={products}
								renderItem={(item) => {
									const { id, title, image, price } = item;
									const media = image ? (
										<Thumbnail source={image} alt={title} size="small" />
									) : null;

									return (
										<ResourceItem
											id={id}
											media={media}
											accessibilityLabel={`View details for ${title}`}
											onClick={() => handleProductClick(id)}
										>
											<BlockStack gap="050">
												<Text variant="bodyMd" fontWeight="bold" as="h3">
													{title}
												</Text>
												<Text variant="bodySm" tone="subdued">
													${parseFloat(price || 0).toFixed(2)}
												</Text>
											</BlockStack>
										</ResourceItem>
									);
								}}
							/>

							{/* Infinite scroll trigger - only show when there are more products */}
							{pageInfo.hasNextPage && (
								<div
									ref={observerTarget}
									style={{ height: '20px', marginTop: '20px' }}
								>
									{loadingMore && (
										<InlineStack alignment="center" blockAlign="center">
											<Spinner size="small" />
											<Text variant="bodySm" tone="subdued">
												Loading more products...
											</Text>
										</InlineStack>
									)}
								</div>
							)}
						</>
					)}
				</Card>
			</BlockStack>
		</Page>
	);
}
