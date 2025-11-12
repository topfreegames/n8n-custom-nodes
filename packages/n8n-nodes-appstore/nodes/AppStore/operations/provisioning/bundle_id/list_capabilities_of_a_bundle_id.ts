import { ROUTE_BUNDLE_ID_BUNDLE_ID_CAPABILITIES } from "../../../requests/api_routes";
import { fetchAllPages } from "../../../requests/pagination_helper";


export async function node_list_capabilities_of_a_bundle_id(context: any, jwtToken: string) {
	const bundleId = context.getNodeParameter('bundleId', 0) as string;
	try {
		// Fetch ALL capabilities via pagination
		const allCapabilities = await fetchAllPages({
			method: 'GET',
			endpoint: ROUTE_BUNDLE_ID_BUNDLE_ID_CAPABILITIES(bundleId),
			jwtToken,
			helpers: context.helpers,
		});
		
		return allCapabilities;
	} catch (error: any) {
		throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
	}
}