import { ROUTE_BUNDLE_ID_PROFILES } from "../../../requests/api_routes";
import { fetchAllPages } from "../../../requests/pagination_helper";


export async function node_list_profiles_of_a_bundle_id(context: any, jwtToken: string) {
	const bundleId = context.getNodeParameter('bundleId', 0) as string;
	try {
		// Fetch ALL profiles via pagination
		const allProfiles = await fetchAllPages({
			method: 'GET',
			endpoint: ROUTE_BUNDLE_ID_PROFILES(bundleId),
			jwtToken,
			helpers: context.helpers,
		});
		
		return allProfiles;
	} catch (error: any) {
		throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
	}
}