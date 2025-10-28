/**
 * TypeScript types for DKAN API responses
 */

export interface Dataset {
  "@type": string;
  identifier: string;
  title: string;
  description: string;
  accessLevel: string;
  modified: string;
  issued?: string;
  license?: string;
  landingPage?: string;
  keyword?: (DatasetKeyword | string)[];
  theme?: (DatasetTheme | string)[];
  publisher?: DatasetPublisher | string;
  contactPoint?: ContactPoint;
  distribution?: Distribution[];
  spatial?: string;
}

export interface DatasetKeyword {
  identifier: string;
  data: string;
}

export interface DatasetTheme {
  identifier: string;
  data: string;
}

export interface DatasetPublisher {
  identifier: string;
  data: Publisher;
}

export interface Publisher {
  "@type": string;
  name: string;
  description?: string;
  imageUrl?: string;
}

export interface ContactPoint {
  "@type": string;
  fn: string;
  hasEmail: string;
}

export interface Distribution {
  "@type": string;
  identifier: string;
  title: string;
  description?: string;
  format: string;
  mediaType: string;
  downloadURL?: string;
  accessURL?: string;
  byteSize?: number;
  conformsTo?: string;
}

export interface SearchResult {
  total: number;
  results: Dataset[];
  facets?: SearchFacets;
}

export interface SearchFacets {
  theme?: FacetItem[];
  keyword?: FacetItem[];
  publisher__name?: FacetItem[];
}

export interface FacetItem {
  type: string;
  name: string;
  total: number;
}

export interface SearchParams {
  fulltext?: string;
  page?: number;
  "page-size"?: number;
  sort?: string;
  theme?: string;
  keyword?: string;
  publisher__name?: string;
  facets?: string;
}

export interface DatastoreQuery {
  resources?: DatastoreResource[];
  conditions?: QueryCondition[];
  limit?: number;
  offset?: number;
  sorts?: QuerySort[];
  properties?: string[];
}

export interface DatastoreResource {
  id: string;
  alias?: string;
}

export interface QueryCondition {
  property: string;
  value: string | number;
  operator?: "=" | "!=" | ">" | "<" | ">=" | "<=" | "LIKE" | "IN";
}

export interface QuerySort {
  property: string;
  order?: "asc" | "desc";
}

export interface DatastoreQueryResult {
  query: DatastoreQuery;
  count: number;
  results: Record<string, unknown>[];
  schema?: Record<string, DatastoreSchema>;
}

export interface DatastoreSchema {
  fields: Record<string, SchemaField>;
}

export interface SchemaField {
  type: string;
  mysql_type?: string;
  description?: string;
  format?: string;
}

export interface ApiError {
  message: string;
  status: number;
}
