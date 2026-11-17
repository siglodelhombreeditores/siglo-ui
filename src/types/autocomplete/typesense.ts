import type { Autocomplete } from "./autocomplete";

export namespace Typesense {
  export namespace Adapter {
    export interface Instance {
      isRequestEmpty(reques: any): boolean;
      buildEmptyResponse(request: any): Autocomplete.SearchResponse;
      buildRequest(request: any): SearchRequest;
      buildSearchResponse(response: SearchResponse, request: any): Autocomplete.SearchResponse;
    }
    export type HighlightTags = {pre: string, post: string};
  }

  export namespace Config {
    export type Node = { protocol: string, host: string, port?: string, path?: string, isHealthy?: boolean };

    export type Search = {
      collection: string,
      include_fields: string,
      per_page: number,
      q: string,
      page?: number,
      query_by?: string,
      sort_by?: string,
      resultSet?: string,
      highlight_full_fields?: string,
      highlightPostTag: string,
      highlightPreTag: string,
      facet_query?: string,
      facet_by?: string,
      max_facet_values?: number,
    };

    export type Server = {
      apiKey: string,
      nodes: Node[],
      connectionTimeoutSeconds?: number,
      timeoutSeconds?: number,
      numRetries?: number,
      healthcheckIntervalSeconds?: number,
    };
  }

  type FacetCount = { count: number, highlighted: string, value: string };

  type FecetCounts = { field_name: string, stats: { total_values: number }, counts: FacetCount[] };

  export type Hit = {
    document: {[k: string]: any},
    highlight: {[field: string]: HitHighlight},
    highlights: Array<HitHighlight & {field: string}>,
    text_match: number,
  };

  export type Hits = Array<{hits: Array<Hit|HitNested>}>;

  export type HitHighlight = { matched_tokens: string[], snippet: string, value: string };

  export type HitNested = {
    document: {[resultSet: string]: Array<{[k: string]: any}>}
    highlight: {[resultSet: string]: Array<{[field: string]: HitHighlight}>}
  };

  export type Search = {
    collection: string,
    highlight_full_fields: string,
    include_fields: string,
    per_page: number,
    q: string,
    query_by: string,
    sort_by: string,
    page: number,
    facet_query?: string,
    facet_by?: string,
    max_facet_values?: number,
    filter_by?: string,
  };

  export type SearchRequest = { searches: Search[] }

  export type Result = {
    hits?: Array<Hit|HitNested>,
    grouped_hits?: Hits,
    facet_counts: FecetCounts[],
    found: number,
    page: number,
    request_params: Search,
    search_time_ms: number,
    code: number,
    error?: string
  };

  export type SearchResponse = {results: Array<Result>}

}