import { ROUTE_PROFILE_DEVICES } from "../../../requests/api_routes";
import { fetchAllPages } from "../../../requests/pagination_helper";


export async function node_list_profile_devices(context: any, jwtToken: string) {
  const profileId = context.getNodeParameter('profileId', 0) as string;
  try {
    // Fetch ALL devices via pagination
    const allDevices = await fetchAllPages({
      method: 'GET',
      endpoint: ROUTE_PROFILE_DEVICES(profileId),
      jwtToken,
      helpers: context.helpers,
    });
    
    return allDevices;
  } catch (error: any) {
    throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
  }
}
