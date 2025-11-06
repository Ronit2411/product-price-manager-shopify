import { shopifyAuthenticatedInstance } from './index.js';

class GraphQLService {
	request({ data }) {
		return shopifyAuthenticatedInstance.post('graphql.json', data);
	}
}

export const graphQLService = new GraphQLService();
