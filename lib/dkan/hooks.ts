/**
 * Custom React Query hooks for DKAN API
 */

"use client";

import { useQuery, UseQueryResult } from "@tanstack/react-query";
import {
  getDatasets,
  getDataset,
  searchDatasets,
  getThemes,
  queryDatastoreByResource,
} from "./api";
import type {
  Dataset,
  SearchResult,
  SearchParams,
  DatastoreQueryResult,
} from "./types";

/**
 * Hook to fetch all datasets
 */
export function useDatasets(): UseQueryResult<Dataset[], Error> {
  return useQuery({
    queryKey: ["datasets"],
    queryFn: getDatasets,
  });
}

/**
 * Hook to fetch a single dataset by ID
 */
export function useDataset(id: string): UseQueryResult<Dataset, Error> {
  return useQuery({
    queryKey: ["dataset", id],
    queryFn: () => getDataset(id),
    enabled: !!id,
  });
}

/**
 * Hook to search datasets with parameters
 */
export function useSearchDatasets(
  params: SearchParams
): UseQueryResult<SearchResult, Error> {
  return useQuery({
    queryKey: ["search", params],
    queryFn: () => searchDatasets(params),
  });
}

/**
 * Hook to fetch all themes
 */
export function useThemes(): UseQueryResult<
  Array<{ identifier: string; data: string }>,
  Error
> {
  return useQuery({
    queryKey: ["themes"],
    queryFn: getThemes,
  });
}

/**
 * Hook to query datastore for a specific resource
 */
export function useDatastoreResource(
  resourceId: string,
  limit = 100,
  offset = 0,
  sorts?: Array<{ property: string; order?: "asc" | "desc" }>,
  conditions?: Array<{ property: string; value: string | number; operator?: "=" | "!=" | ">" | "<" | ">=" | "<=" | "LIKE" | "IN" }>
): UseQueryResult<DatastoreQueryResult, Error> {
  return useQuery({
    queryKey: ["datastore", resourceId, limit, offset, sorts, conditions],
    queryFn: () => queryDatastoreByResource(resourceId, { limit, offset, sorts, conditions }),
    enabled: !!resourceId,
  });
}
