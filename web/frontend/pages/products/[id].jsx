import React, { useEffect, useState } from 'react';
import {
	Page,
	Card,
	Layout,
	Text,
	InlineStack,
	Banner,
	Spinner,
	TextField,
	Button,
	Divider,
	BlockStack,
	Badge,
} from '@shopify/polaris';
import { useParams, useNavigate } from 'react-router-dom';
import { productService } from '../../services/product';
import moment from 'moment';

export default function ProductDetailsPage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const [product, setProduct] = useState(null);
	const [priceHistory, setPriceHistory] = useState([]);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState(null);
	const [success, setSuccess] = useState(null);
	const [price, setPrice] = useState('');
	const [selectedVariant, setSelectedVariant] = useState(null);

	useEffect(() => {
		if (id) {
			fetchProductDetails();
		}
	}, [id]);

	const fetchProductDetails = async () => {
		try {
			setLoading(true);
			const data = await productService.getProduct(decodeURIComponent(id));
			setProduct(data.product);
			setPriceHistory(data.priceHistory || []);

			// Set first variant as default
			if (data.product?.variants?.length > 0) {
				const firstVariant = data.product.variants[0];
				setSelectedVariant(firstVariant);
				setPrice(firstVariant.price || '');
			}
			setError(null);
		} catch (err) {
			console.error('Error fetching product:', err);
			setError(err.message || 'Failed to fetch product details');
		} finally {
			setLoading(false);
		}
	};

	const handleVariantChange = (variant) => {
		setSelectedVariant(variant);
		setPrice(variant.price || '');
		// Fetch price history for selected variant
		if (variant.id) {
			fetchPriceHistory(variant.id);
		}
	};

	const fetchPriceHistory = async (variantId) => {
		try {
			const data = await productService.getPriceHistory(
				decodeURIComponent(id),
				variantId,
			);
			setPriceHistory(data.priceHistory || []);
		} catch (err) {
			console.error('Error fetching price history:', err);
		}
	};

	const handlePriceUpdate = async () => {
		if (!selectedVariant || !price || isNaN(parseFloat(price))) {
			setError('Please enter a valid price');
			return;
		}

		try {
			setSaving(true);
			setError(null);
			setSuccess(null);

			const data = await productService.updatePrice(
				decodeURIComponent(id),
				selectedVariant.id,
				price,
			);

			// Update local state
			setSelectedVariant({ ...selectedVariant, price });
			setPriceHistory(data.priceHistory || []);
			setSuccess('Price updated successfully!');

			// Clear success message after 3 seconds
			setTimeout(() => setSuccess(null), 3000);
		} catch (err) {
			console.error('Error updating price:', err);
			setError(err.message || 'Failed to update price');
		} finally {
			setSaving(false);
		}
	};

	if (loading) {
		return (
			<Page
				title="Product Details"
				backAction={{ onAction: () => navigate('/') }}
			>
				<Card>
					<InlineStack alignment="center" distribution="center">
						<Spinner size="large" />
					</InlineStack>
				</Card>
			</Page>
		);
	}

	if (!product) {
		return (
			<Page
				title="Product Details"
				backAction={{ onAction: () => navigate('/') }}
			>
				<Banner tone="critical" title="Error">
					<p>Product not found</p>
				</Banner>
			</Page>
		);
	}

	return (
		<Page title={product.title} backAction={{ onAction: () => navigate('/') }}>
			<Layout>
				<Layout.Section>
					<BlockStack gap="400">
						{error && (
							<Banner tone="critical" onDismiss={() => setError(null)}>
								<p>{error}</p>
							</Banner>
						)}

						{success && (
							<Banner tone="success" onDismiss={() => setSuccess(null)}>
								<p>{success}</p>
							</Banner>
						)}

						<Card>
							<BlockStack gap="400">
								<Text variant="headingMd" as="h2">
									Product Information
								</Text>
								{product.image && (
									<img
										src={product.image}
										alt={product.title}
										style={{
											maxWidth: '300px',
											maxHeight: '300px',
											objectFit: 'contain',
										}}
									/>
								)}
								<Text variant="bodyMd" as="p">
									{product.description || 'No description available'}
								</Text>
							</BlockStack>
						</Card>

						<Card>
							<BlockStack gap="400">
								<Text variant="headingMd" as="h2">
									Variants
								</Text>
								{product.variants && product.variants.length > 0 ? (
									<InlineStack gap="200">
										{product.variants.map((variant) => (
											<div
												key={variant.id}
												style={{
													cursor: 'pointer',
												}}
												onClick={() => handleVariantChange(variant)}
											>
												<Card
													background={
														selectedVariant?.id === variant.id
															? 'bg-surface-active'
															: 'bg-surface'
													}
												>
													<InlineStack gap="200">
														<BlockStack gap="100">
															<Text variant="bodyMd" fontWeight="bold">
																{variant.title || 'Default'}
															</Text>
															{variant.sku && (
																<Text variant="bodySm" tone="subdued">
																	SKU: {variant.sku}
																</Text>
															)}
															{variant.inventoryQuantity !== null && (
																<Text variant="bodySm" tone="subdued">
																	Stock: {variant.inventoryQuantity}
																</Text>
															)}
														</BlockStack>
														<Text variant="bodyMd" fontWeight="bold">
															${parseFloat(variant.price || 0).toFixed(2)}
														</Text>
														{selectedVariant?.id === variant.id && (
															<BlockStack>
																<Badge tone="success">Selected</Badge>
															</BlockStack>
														)}
													</InlineStack>
												</Card>
											</div>
										))}
									</InlineStack>
								) : (
									<Text variant="bodyMd" tone="subdued">
										No variants available
									</Text>
								)}
							</BlockStack>
						</Card>

						{selectedVariant && (
							<Card>
								<BlockStack gap="400">
									<Text variant="headingMd" as="h2">
										Update Price
									</Text>
									<InlineStack gap="300" blockAlign="center">
										<TextField
											label="Price"
											type="number"
											value={price}
											onChange={setPrice}
											prefix="$"
											autoComplete="off"
											helpText={`Current price: $${parseFloat(selectedVariant.price || 0).toFixed(2)}`}
										/>
										<Button
											primary
											onClick={handlePriceUpdate}
											loading={saving}
											disabled={
												saving || !price || price === selectedVariant.price
											}
										>
											Update Price
										</Button>
									</InlineStack>
								</BlockStack>
							</Card>
						)}

						{selectedVariant && (
							<Card>
								<BlockStack gap="400">
									<Text variant="headingMd" as="h2">
										Price History
									</Text>
									<BlockStack gap="300">
										<InlineStack gap="300">
											<Text variant="bodyMd" fontWeight="bold">
												Current Price
											</Text>
											<Text variant="bodyMd" fontWeight="bold">
												${parseFloat(selectedVariant.price || 0).toFixed(2)}
											</Text>
										</InlineStack>

										<Divider />

										{priceHistory.length > 0 ? (
											<BlockStack gap="200">
												<Text variant="bodySm" tone="subdued" fontWeight="bold">
													Previous Prices:
												</Text>
												{priceHistory.map((history, index) => (
													<InlineStack
														key={index}
														gap="200"
														blockAlign="center"
													>
														<Text variant="bodyMd" fontWeight="bold">
															${parseFloat(history.price || 0).toFixed(2)} -
														</Text>
														<Text variant="bodySm">
															({moment(history.created_at).format('YYYY-MM-DD')}
															)
														</Text>
													</InlineStack>
												))}
											</BlockStack>
										) : (
											<Text variant="bodyMd" tone="subdued">
												No price history available
											</Text>
										)}
									</BlockStack>
								</BlockStack>
							</Card>
						)}
					</BlockStack>
				</Layout.Section>
			</Layout>
		</Page>
	);
}
