export namespace Autocomplete {
  export type SearchResponse = { results: SearchResult[] };
  export type SearchResult = {
    hits: Hit[],
    facetHits: FacetHit[],
    nbHits: number,
    page: number,
    nbPages: number,
    hitsPerPage: number,
    query: string,
    processingTimeMS: number,
    resultSet?: string,
  };
  export type Hit = {[k: string]: any, _highlightResult?: {[field: string]: HighlightResult}, _snippetResult?: {[field: string]: HighlightResult}};
  export type HighlightResult = {value: string, matchLevel: string, matchedWords: string[]}
  export type FacetHit = {highlighted: string, value: string}
}