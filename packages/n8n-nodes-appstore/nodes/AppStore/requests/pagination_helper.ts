import { appStoreGeneralRequest, GeneralRequestOptions } from './general_request';

/**
 * Fetches all pages from a paginated Apple App Store Connect API endpoint
 * Follows the 'next' links in the response until all data is retrieved
 * 
 * @param requestOptions - The initial request options
 * @param userLimit - Optional user-specified limit. If provided, stops after reaching this limit
 * @returns Combined data from all pages
 */
export async function fetchAllPages(
    requestOptions: GeneralRequestOptions,
    userLimit?: number
): Promise<any[]> {
    const allData: any[] = [];
    let nextUrl: string | null = null;
    let isFirstRequest = true;

    do {
        let response: any;
        
        if (isFirstRequest) {
            // First request uses the provided endpoint and params
            response = await appStoreGeneralRequest(requestOptions);
            isFirstRequest = false;
        } else if (nextUrl) {
            // Subsequent requests use the full URL from the 'next' link
            // Extract the path and query params from the full URL
            const url = new URL(nextUrl);
            const pathAndQuery = url.pathname + url.search;
            
            response = await appStoreGeneralRequest({
                ...requestOptions,
                endpoint: pathAndQuery,
                params: undefined, // URL already includes params
            });
        }

        // Add data from this page
        if (response?.data && Array.isArray(response.data)) {
            allData.push(...response.data);
        } else if (response?.data) {
            // Single item response
            allData.push(response.data);
        }

        // Check if user limit is reached
        if (userLimit && allData.length >= userLimit) {
            return allData.slice(0, userLimit);
        }

        // Check for next page
        nextUrl = response?.links?.next || null;

    } while (nextUrl);

    return allData;
}

/**
 * Fetches a single page or all pages based on whether a limit is specified
 * 
 * @param requestOptions - The request options
 * @param userLimit - Optional limit. If provided and reasonable, fetches single page. If not provided, fetches all pages.
 * @returns The response data
 */
export async function fetchWithSmartPagination(
    requestOptions: GeneralRequestOptions,
    userLimit?: number
): Promise<any> {
    if (userLimit && userLimit > 0) {
        // User specified a limit, add it to params and fetch single page
        const params = { ...(requestOptions.params || {}), limit: userLimit };
        const response = await appStoreGeneralRequest({
            ...requestOptions,
            params,
        });
        return response.data || response;
    } else {
        // No limit specified, fetch all pages
        const allData = await fetchAllPages(requestOptions);
        return allData;
    }
}

