/**
 * DKAN API Client
 * Type-safe API functions for interacting with DKAN backend
 */

import {
  Dataset,
  SearchResult,
  SearchParams,
  DatastoreQuery,
  DatastoreQueryResult,
  ApiError,
  FacetItem,
} from "./types";

const DKAN_API_BASE = process.env.NEXT_PUBLIC_DKAN_API_URL || "https://dkanfe.ddev.site/api/1";

/**
 * Fetch wrapper with error handling
 */
async function fetchAPI<T>(url: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error: ApiError = {
        message: `API Error: ${response.statusText}`,
        status: response.status,
      };
      throw error;
    }

    return response.json();
  } catch (error) {
    if (error && typeof error === "object" && "status" in error) {
      throw error;
    }
    throw {
      message: error instanceof Error ? error.message : "Unknown error occurred",
      status: 500,
    } as ApiError;
  }
}

/**
 * Get all datasets from metastore
 */
export async function getDatasets(): Promise<Dataset[]> {
  return fetchAPI<Dataset[]>(
    `${DKAN_API_BASE}/metastore/schemas/dataset/items?show-reference-ids`
  );
}

/**
 * Get a single dataset by identifier
 */
export async function getDataset(id: string): Promise<Dataset> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const response = await fetchAPI<any>(
    `${DKAN_API_BASE}/metastore/schemas/dataset/items/${id}?show-reference-ids`
  );

  // Transform the distribution array if it has the wrapper format
  if (response.distribution && Array.isArray(response.distribution)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    response.distribution = response.distribution.map((dist: any) => {
      // If distribution has identifier and data wrapper, unwrap it
      if (dist.data && dist.identifier) {
        return {
          ...dist.data,
          identifier: dist.identifier,
        };
      }
      return dist;
    });
  }

  return response as Dataset;
}

/**
 * Search datasets with filters and facets
 */
export async function searchDatasets(params: SearchParams): Promise<SearchResult> {
  const queryParams = new URLSearchParams();

  // Add all search parameters
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      queryParams.append(key, String(value));
    }
  });

  const response = await fetchAPI<{
    total: string;
    results: Record<string, Dataset>;
    facets?: Array<{ type: string; name: string; total: string }>;
  }>(`${DKAN_API_BASE}/search?${queryParams.toString()}`);

  // Transform the results object into an array
  const resultsArray = Object.values(response.results || {});

  // Transform facets into the expected format
  const facetsMap: Partial<Record<string, FacetItem[]>> = {};
  
  if (response.facets) {
    response.facets.forEach((facet) => {
      if (!facetsMap[facet.type]) {
        facetsMap[facet.type] = [];
      }
      facetsMap[facet.type]!.push({
        type: facet.type,
        name: facet.name,
        total: parseInt(facet.total, 10),
      });
    });
  }

  return {
    total: parseInt(response.total, 10),
    results: resultsArray,
    facets: facetsMap as SearchResult["facets"],
  };
}

/**
 * Get all themes
 */
export async function getThemes(): Promise<Array<{ identifier: string; data: string }>> {
  return fetchAPI<Array<{ identifier: string; data: string }>>(
    `${DKAN_API_BASE}/metastore/schemas/theme/items`
  );
}

/**
 * Get all publishers
 */
export async function getPublishers(): Promise<Array<{ identifier: string; data: string }>> {
  return fetchAPI<Array<{ identifier: string; data: string }>>(
    `${DKAN_API_BASE}/metastore/schemas/publisher/items`
  );
}

/**
 * Query datastore with advanced filters
 */
export async function queryDatastore(
  query: DatastoreQuery
): Promise<DatastoreQueryResult> {
  return fetchAPI<DatastoreQueryResult>(`${DKAN_API_BASE}/datastore/query`, {
    method: "POST",
    body: JSON.stringify(query),
  });
}

/**
 * Query datastore by resource identifier
 */
export async function queryDatastoreByResource(
  resourceId: string,
  query?: Partial<DatastoreQuery>
): Promise<DatastoreQueryResult> {
  const fullQuery: DatastoreQuery = {
    resources: [{ id: resourceId, alias: "t1" }],
    limit: query?.limit || 100,
    offset: query?.offset || 0,
    ...query,
  };

  return fetchAPI<DatastoreQueryResult>(`${DKAN_API_BASE}/datastore/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(fullQuery),
  });
}

/**
 * Get datastore import status for a resource
 */
export async function getDatastoreImportStatus(
  resourceId: string
): Promise<{ status: string; message?: string }> {
  return fetchAPI<{ status: string; message?: string }>(
    `${DKAN_API_BASE}/datastore/imports/${resourceId}`
  );
}
