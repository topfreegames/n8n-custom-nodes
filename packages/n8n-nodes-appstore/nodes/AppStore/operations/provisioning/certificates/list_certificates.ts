import { ROUTE_CERTIFICATES } from "../../../requests/api_routes";
import { fetchAllPages } from "../../../requests/pagination_helper";


export async function node_list_certificates(context: any, jwtToken: string) {
	try {
		// Fetch ALL certificates via pagination
		const allCertificates = await fetchAllPages({
			method: 'GET',
			endpoint: ROUTE_CERTIFICATES,
			jwtToken,
			helpers: context.helpers,
		});
		
		return allCertificates;
	} catch (error: any) {
		throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
	}
}