export namespace Autocomplete {
  export type SearchResponse = { results: SearchResult[] };
  type SearchResult = {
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
  type Hit = {[k: string]: any, _highlightResult?: {[field: string]: HighlightResult}, _snippetResult?: {[field: string]: HighlightResult}};
  type HighlightResult = {value: string, matchLevel: string, matchedWords: string[]}
  type FacetHit = {highlighted: string, value: string}
}