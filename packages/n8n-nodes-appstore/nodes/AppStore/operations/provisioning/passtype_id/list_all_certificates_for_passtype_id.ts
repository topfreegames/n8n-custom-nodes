import { ROUTE_READ_ALL_CERTIFICATES_FOR_PASS_TYPE_ID } from "../../../requests/api_routes";
import { fetchAllPages } from "../../../requests/pagination_helper";

export async function node_list_all_certificates_for_passtype_id(context: any, jwtToken: string) {
    const get = context.getNodeParameter;
    const passTypeId = get('passTypeId', 0) as string;
    try {
        // Fetch ALL certificates via pagination
        const allCertificates = await fetchAllPages({
            method: 'GET',
            endpoint: ROUTE_READ_ALL_CERTIFICATES_FOR_PASS_TYPE_ID(passTypeId),
            jwtToken,
            helpers: context.helpers
        });
        
        return allCertificates;
    } catch (error: any) {
        throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
    }
}