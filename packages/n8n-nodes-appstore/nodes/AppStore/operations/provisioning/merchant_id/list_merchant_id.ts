import { ROUTE_MERCHANT_ID } from "../../../requests/api_routes";
import { fetchAllPages } from "../../../requests/pagination_helper";


export async function node_list_merchant_id(context: any, jwtToken: string) {
	try {
		// Fetch ALL merchant IDs via pagination
		const allMerchantIds = await fetchAllPages({
			method: 'GET',
			endpoint: ROUTE_MERCHANT_ID,
			jwtToken,
			helpers: context.helpers,
		});
		
		return allMerchantIds;
	} catch (error: any) {
		throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
	}
}