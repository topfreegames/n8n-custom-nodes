import { appStoreGeneralRequest } from "../../requests/general_request";
import { fetchAllPages } from "../../requests/pagination_helper";
import { ROUTE_APPS } from "../../requests/api_routes";

export async function node_get_apps_by_list_of_names(context: any, jwtToken: string) {
    const appNames = context.getNodeParameter('appNames', 0) as string;
    const appNamesArray = appNames.split(',').map(name => name.trim());

    try {
        let allApps: any[];

        // If single app name, use server-side filter for efficiency
        if (appNamesArray.length === 1) {
            const params: Record<string, any> = {
                'filter[name]': appNamesArray[0],
                'limit': 1
            };
            
            const response = await appStoreGeneralRequest({
                method: 'GET',
                endpoint: ROUTE_APPS,
                jwtToken,
                helpers: context.helpers,
                params: params,
            });
            
            allApps = response.data && Array.isArray(response.data) ? response.data : [];
        } else {
            // For multiple names, fetch ALL apps via pagination, then filter client-side
            // This ensures we don't miss any apps
            allApps = await fetchAllPages({
                method: 'GET',
                endpoint: ROUTE_APPS,
                jwtToken,
                helpers: context.helpers,
            });
        }
        
        // Filter and map the results
        const filteredApps = allApps
            .filter((app: any) => appNamesArray.includes(app?.attributes?.name))
            .map((app: any) => ({
                id: app.id,
                name: app.attributes?.name
            }));
        
        return filteredApps;
    } catch (error: any) {
        throw new Error(`AppStore API request failed: ${JSON.stringify(error?.response?.data?.errors?.[0] ?? {})}`);
    }
}