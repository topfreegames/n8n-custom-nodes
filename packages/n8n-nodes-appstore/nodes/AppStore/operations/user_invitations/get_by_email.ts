import { appStoreGeneralRequest } from "../../requests/general_request";
import { ROUTE_USER_INVITATIONS } from "../../requests/api_routes";

export async function node_list_invited_users_by_email(context: any, jwtToken: string) {
    const emailToFind = context.getNodeParameter('email', 0) as string;

    // Use server-side filtering instead of client-side
    const params: Record<string, string> = {
        'filter[email]': emailToFind,
        'limit': '1'
    };

    try {
        const response = await appStoreGeneralRequest({
            method: 'GET',
            endpoint: ROUTE_USER_INVITATIONS,
            jwtToken,
            helpers: context.helpers,
            params: params,
        });
        
        if (response.data && response.data.length > 0) {
            return response.data[0];
        } else {
            return {"error": "Invitation not found"};
        }
    } catch (error: any) {
        throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
    }
}