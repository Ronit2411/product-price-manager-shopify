import eslint from '@eslint/js';
import prettierConfig from 'eslint-config-prettier';
import prettierPlugin from 'eslint-plugin-prettier';
import babelParser from '@babel/eslint-parser';
import reactEslintPlugin from 'eslint-plugin-react';
import globals from 'globals';

export default [
	eslint.configs.recommended,
	prettierConfig,
	{
		ignores: [
			'**/build/**',
			'**/dist/**',
			'**/extensions/**',
			'**/.shopify/**',
		],
	},
	{
		plugins: {
			prettier: prettierPlugin,
			react: reactEslintPlugin,
		},
		languageOptions: {
			globals: {
				document: 'readonly',
				window: 'readonly',
				shopify: 'readonly',
				ShopifyAnalytics: 'readonly',
				Shopify: 'readonly',
				$crisp: 'readonly',
				...globals.node,
			},
		},
		rules: {
			quotes: ['error', 'single', { avoidEscape: true }],
			semi: ['error', 'always'],
			'no-mixed-spaces-and-tabs': ['error', 'smart-tabs'],
			'prettier/prettier': [
				'error',
				{
					singleQuote: true,
					tabWidth: 2,
					useTabs: true,
				},
			],
			'react-hooks/exhaustive-deps': 'off',
			'react/jsx-uses-react': 'error',
			'react/jsx-uses-vars': 'error',
			'no-unused-vars': [
				'error',
				{
					vars: 'all',
					args: 'all',
					ignoreRestSiblings: false,
					argsIgnorePattern: '^_',
				},
			],
			eqeqeq: 'error',
			curly: 'error',
			'no-duplicate-imports': 'error',
		},
	},
	{
		files: ['web/frontend/**/*.js', 'web/frontend/**/*.jsx'],
		languageOptions: {
			parser: babelParser,
			parserOptions: {
				requireConfigFile: false,
				babelOptions: {
					presets: ['@babel/preset-react'],
				},
			},
			globals: {
				...globals.browser,
			},
		},
		rules: {
			'no-console': ['error', { allow: ['warn', 'error'] }],
		},
	},
];
