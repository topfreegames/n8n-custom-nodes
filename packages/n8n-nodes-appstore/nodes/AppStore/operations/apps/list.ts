import { ROUTE_APPS } from "../../requests/api_routes";
import { fetchAllPages } from "../../requests/pagination_helper";

export async function node_get_all_apps(context: any, jwtToken: string) {
    try {
        // Fetch ALL apps using pagination - follows 'next' links until complete
        const allApps = await fetchAllPages({
            method: 'GET',
            endpoint: ROUTE_APPS,
            jwtToken,
            helpers: context.helpers,
        });
        
        return allApps;
    } catch (error: any) {
        throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
    }
}