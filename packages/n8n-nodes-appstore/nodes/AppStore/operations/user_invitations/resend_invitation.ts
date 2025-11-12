import { appStoreGeneralRequest } from "../../requests/general_request";
import { ROUTE_USER_INVITATION_BY_ID } from "../../requests/api_routes";

export async function node_resend_user_invitation(context: any, jwtToken: string) {
    const invitationId = context.getNodeParameter('invitationId', 0) as string;

    // Build the request body to resend invitation
    const data = {
        data: {
            type: 'userInvitations',
            id: invitationId,
            attributes: {
                // Setting this triggers the resend
            }
        }
    };

    try {
        const response = await appStoreGeneralRequest({
            method: 'PATCH',
            endpoint: ROUTE_USER_INVITATION_BY_ID(invitationId),
            jwtToken,
            helpers: context.helpers,
            body: data,
        });

        return response.data || response;
    } catch (error: any) {
        throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
    }
}

