import { ROUTE_PROFILE } from "../../../requests/api_routes";
import { fetchAllPages } from "../../../requests/pagination_helper";


export async function node_list_and_download_profiles(context: any, jwtToken: string) {
	try {
		// Fetch ALL profiles via pagination
		const allProfiles = await fetchAllPages({
			method: 'GET',
			endpoint: ROUTE_PROFILE,
			jwtToken,
			helpers: context.helpers,
		});
		
		return allProfiles;
	} catch (error: any) {
		throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
	}
}