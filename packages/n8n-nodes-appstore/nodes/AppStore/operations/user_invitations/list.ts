import { fetchAllPages } from "../../requests/pagination_helper";
import { ROUTE_USER_INVITATIONS } from "../../requests/api_routes";

export async function node_list_invited_users(context: any, jwtToken: string) {
    try {
        // Fetch ALL invitations via pagination - no limit
        const allInvitations = await fetchAllPages({
            method: 'GET',
            endpoint: ROUTE_USER_INVITATIONS,
            jwtToken,
            helpers: context.helpers,
        });
        
        return allInvitations;
    } catch (error: any) {
        throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
    }
}