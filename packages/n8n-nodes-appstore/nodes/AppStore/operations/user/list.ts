import { fetchAllPages } from "../../requests/pagination_helper";
import { ROUTE_USERS } from "../../requests/api_routes";

export async function node_list_user(context: any, jwtToken: string) {
    try {
        // Fetch ALL users via pagination - no limit
        const allUsers = await fetchAllPages({
            method: 'GET',
            endpoint: ROUTE_USERS,
            jwtToken,
            helpers: context.helpers,
        });
        
        return allUsers;
    } catch (error: any) {
        throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
    }
}