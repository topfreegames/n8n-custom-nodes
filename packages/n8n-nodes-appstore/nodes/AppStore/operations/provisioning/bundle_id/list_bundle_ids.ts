import { ROUTE_BUNDLE_ID } from "../../../requests/api_routes";
import { fetchAllPages } from "../../../requests/pagination_helper";


export async function node_list_bundle_ids(context: any, jwtToken: string) {
	try {
		// Fetch ALL bundle IDs via pagination
		const allBundleIds = await fetchAllPages({
			method: 'GET',
			endpoint: ROUTE_BUNDLE_ID,
			jwtToken,
			helpers: context.helpers,
		});
		
		return allBundleIds;
	} catch (error: any) {
		throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
	}
}