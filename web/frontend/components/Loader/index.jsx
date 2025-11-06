import { Spinner, Text } from '@shopify/polaris';
import React from 'react';

const Loader = ({ height, size, content }) => {
	return (
		<div
			className="loader-container"
			style={{
				height: height || '100vh',
			}}
		>
			<Spinner accessibilityLabel="Loading" size={size || 'large'} />
			{content && (
				<Text as="p" variant="headingXl" fontWeight="semibold">
					{content}
				</Text>
			)}
		</div>
	);
};

export default Loader;
