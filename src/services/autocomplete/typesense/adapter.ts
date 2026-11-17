import type { Autocomplete } from "../../../types/autocomplete/autocomplete";
import type { Typesense } from "../../../types/autocomplete/typesense";

export class TypesenseClientAdapter implements Typesense.Adapter.Instance {
  protected config: Typesense.Config.Search[];
  protected searches: Typesense.Search[];

  constructor(config: Typesense.Config.Search[]) {
    this.config = (config || [{}]).map(search => {
      search.highlightPostTag = "__/ais-highlight__";
      search.highlightPreTag = "__ais-highlight__";
      return search
    });
    this.searches = (config || [{}]).map(search => {
      const searches: Typesense.Search = {
        collection: search.collection,
        include_fields: search.include_fields,
        per_page: search.per_page,
        q: search.q,
        query_by: search.query_by || "",
        sort_by: search.sort_by || "",
        highlight_full_fields: search.highlight_full_fields || search.query_by || "",
        page: search.page || 1,
      }
      if (search.facet_query) {
        searches.facet_query = search.facet_query;
        searches.facet_by = search.facet_by;
        searches.max_facet_values = search.max_facet_values;
      }
      return searches;
    });
  }

  isRequestEmpty(request: string): boolean {
    return !request;
  }

  buildEmptyResponse(request: string): Autocomplete.SearchResponse {
    return { results: [...this.config.values()].map(config => this.emptyResult(config.resultSet))}
  }

  buildRequest(request: string): Typesense.SearchRequest {
    const searches = [...this.searches.keys()].map(
      searchKey => this.buildRequestSearch(searchKey, request)
    );

    return { searches };
  }

  buildSearchResponse(response: Typesense.SearchResponse, request: string): Autocomplete.SearchResponse {
    const results = response.results.map((searchResult, index) =>
      this.adaptSearchResult(searchResult, this.config[index].resultSet, {
        pre: this.config[index].highlightPreTag,
        post: this.config[index].highlightPostTag,
      })
    )
    return { results }
  }

  protected buildRequestSearch(searchKey: number, query?: string, page?: number): Typesense.Search {
    query = query === undefined || query === "" ? "*" : query;
    page = page || 1;

    const search: Typesense.Search = Object.assign({}, {
      // collection: instantsearchRequests[instantsearchKey].indexName,
      page,
      // per_page: params.hitsPerPage || 5
    }, this.searches[searchKey]);

    let key: keyof Typesense.Search;
    for (key in search) {
      let value = search[key]
      if (typeof value === 'string' && value.includes('*')) {
        (search[key] as string) = value.replace(/\*/g, query);
      }
    }

    return search;
  }

  protected emptyResult(resultSet?: string) {
    return {
      hits: [],
      facetHits: [],
      nbHits: 0,
      nbPages: 0,
      page: 0,
      processingTimeMS: 0,
      resultSet: resultSet || '',
      hitsPerPage: 0,
      query: '',
    }
  }

  protected adaptSearchResult(
    result: Typesense.Result,
    resultSet: string|undefined,
    highlightTags: Typesense.Adapter.HighlightTags
  ): Autocomplete.SearchResult {
    if (result.error) {
      throw new Error(`${result.code} - ${result.error}`);
    }
    if (!result.hits && !result.grouped_hits) {
      throw new Error(`Did not find any hits. ${result.code} - ${result.error}`);
    }
    let hits: Autocomplete.Hit[] = [];
    let facetHits: Autocomplete.FacetHit[] = [];
    if (resultSet) {
      if (result.facet_counts.length > 0) {
        facetHits = result.facet_counts.reduce<Autocomplete.FacetHit[]>((current, facetCounts) =>
          current.concat(facetCounts.counts.map(facetCount => ({highlighted: facetCount.highlighted, value: facetCount.value})))
        , []);
      } else {
        hits = this.adaptNestedHits(result.hits as Array<Typesense.HitNested>, resultSet);
      }
    } else {
      hits = result.grouped_hits
        ? this.adaptGroupedHits(result.grouped_hits, highlightTags)
        : this.adaptHits(result.hits as Array<Typesense.Hit>, highlightTags);
    }
    return {
      hits,
      facetHits,
      nbHits: result.found,
      page: result.page - 1,
      nbPages: this.adaptNumberOfPages(result),
      hitsPerPage: result.request_params.per_page,
      query: result.request_params.q,
      processingTimeMS: result.search_time_ms,
      resultSet: resultSet,
    };
  }

  private adaptGroupedHits (
    groupedHits: Typesense.Hits,
    highlightTags: Typesense.Adapter.HighlightTags
  ) {
    // adaptedResult is [[{}, {}], [{}, {}], ...] flatten it to [{}, {}, {}]
    return groupedHits.map(groupedHit => this.adaptHits(
      groupedHit.hits as Array<Typesense.Hit>, highlightTags
    )).flat();
  }

  private adaptHits (
    hits: Array<Typesense.Hit>,
    highlightTags: Typesense.Adapter.HighlightTags
  ): Autocomplete.Hit[] {
    return hits.map(typesenseHit => {
      // console.log(typesenseHit)
      const adaptedHit = {...typesenseHit.document};
      adaptedHit.objectID = typesenseHit.document.id;
      adaptedHit._snippetResult = this.adaptHighlightResult(typesenseHit, "snippet", highlightTags);
      adaptedHit._highlightResult = this.adaptHighlightResult(typesenseHit, "value", highlightTags);
      return adaptedHit;
    });
  }

  private adaptNestedHits(hits: Array<Typesense.HitNested>, resultSet: string) {
    const adaptedNestedHits: Autocomplete.Hit[] = []
    hits.forEach(hit => {
      // console.log(typesenseHit)
      // console.log(this._highlightManyIndexesToKeep(typesenseHit.highlight[field] || []));
      this.highlightManyIndexesToKeep(hit.highlight[resultSet] || []).forEach(indexToKeep => {
        const adaptedHit = hit.document[resultSet][indexToKeep]
        if (!adaptedNestedHits.reduce((has, item) => has || item.link === adaptedHit.link, false)) {
          adaptedNestedHits.push(adaptedHit)
        }
      })
    })
    // console.log(adaptedNestedHits)
    return adaptedNestedHits
  }

  private adaptHighlightResult(
    hit: Typesense.Hit,
    snippetOrValue: 'snippet'|'value',
    highlightTags: Typesense.Adapter.HighlightTags
  ) {
    // Algolia lists all searchable attributes in this key, even if there are no matches
    // So do the same and then override highlights

    const result = Object.assign({}, ...Object.entries(hit.document).map(([attribute, value]) => ({
      [attribute]: {
        value: value,
        matchLevel: "none",
        matchedWords: []
      }
    })));

    hit.highlights.forEach(highlight => {
      result[highlight.field] = {
        value: highlight[snippetOrValue],
        matchLevel: "full",
        matchedWords: [] // Todo: Fix MatchedWords
      };
    });

    // Now convert any values that have an array value
    // Also, replace highlight tag
    (Object.entries(result) as [string, Autocomplete.HighlightResult][]).forEach(([k, v]) => {
      const attribute = k;
      const { value, matchLevel, matchedWords } = v;
      if (Array.isArray(value)) {
        result[attribute] = [];
        value.forEach(v => {
          result[attribute].push({
            value: this.adaptHighlightTag(`${v}`, highlightTags),
            matchLevel: matchLevel, // TODO: Fix MatchLevel for array
            matchedWords: matchedWords // TODO: Fix MatchedWords for array
          });
        });
      } else {
        // Convert all values to strings
        result[attribute].value = this.adaptHighlightTag(`${value}`, highlightTags);
      }
    });
    return result;
  }

  protected adaptHighlightTag(value: string, highlightTags: Typesense.Adapter.HighlightTags) {
    return value;
    // return value
    //   .replace(new RegExp("<mark>", "g"), highlightTags.pre)
    //   .replace(new RegExp("</mark>", "g"), highlightTags.post);
  }

  private adaptNumberOfPages(response: Typesense.Result) {
    const result = response.found / response.request_params.per_page;
    return Number.isFinite(result) ? Math.ceil(result) : 1;
  }

  private highlightManyIndexesToKeep(highlight: Array<{[field: string]: Typesense.HitHighlight}>) {
    const indexToKeep = []
    for (let i = 0; i < highlight.length; i++) {
      if (Object.keys(highlight[i]).reduce((keep, key) => keep || highlight[i][key].matched_tokens.length > 0, false)) {
        indexToKeep.push(i)
      }
    }
    return indexToKeep
  }
}