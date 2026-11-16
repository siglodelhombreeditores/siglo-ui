import type { Autocomplete } from "../../../types/autocomplete/autocomplete";
import type { Typesense } from "../../../types/autocomplete/typesense";
import { Node } from "./node";

export class TypesenseClient {
  private adapter: Typesense.Adapter.Instance;
  private nodes: Array<Node>
  private nearestNode: Node|null = null;
  private numRetriesPerRequest: number;
  private currentNodeIndex = -1;

  constructor(
    config: {server: Typesense.Config.Server, nodes?: Array<Typesense.Config.Node>},
    adapter: Typesense.Adapter.Instance
  ) {
    this.adapter = adapter;

    this.nodes = (config.server.nodes || []).map((nodeConfig) => new Node(
      config.server.apiKey,
      nodeConfig.protocol,
      nodeConfig.host,
      nodeConfig.port || '',
      nodeConfig.path || '',
      typeof nodeConfig.isHealthy !== 'undefined' ? nodeConfig.isHealthy : true,
      config.server.connectionTimeoutSeconds || config.server.timeoutSeconds || 10,
      config.server.healthcheckIntervalSeconds || 15
    ))
    this.numRetriesPerRequest = config.server.numRetries || this.nodes.length + (this.nearestNode == null ? 0 : 1) || 3;
  }

  async search (request: any): Promise<Autocomplete.SearchResponse> {
    if (this.adapter.isRequestEmpty(request)) {
      return this.adapter.buildEmptyResponse(request);
    }
    try {
      const searches = this.adapter.buildRequest(request);
      return this.adapter.buildSearchResponse(await this.multiSearch(searches), request);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async multiSearch (searches: Typesense.SearchRequest): Promise<Typesense.SearchResponse> {
    if (!searches.searches.length) {
      return {results: []}
    }
    let lastException;
    for (let numTries = 1; numTries <= this.numRetriesPerRequest + 1; numTries++) {
      let node = this.getNextNode();
      try {
        return node.performRequest(searches)
      } catch (error) {
        lastException = error
        await new Promise(resolve => setTimeout(resolve, 100))
      }
    }
    return Promise.reject(lastException)
  }

  // Attempts to find the next healthy node, looping through the list of nodes once.
  // But if no healthy nodes are found, it will just return the next node, even if it's unhealthy
  // so we can try the request for good measure, in case that node has become healthy since
  private getNextNode (): Node {
    // Check if nearestNode is set and is healthy, if so return it
    if (this.nearestNode != null) {
      if (this.nearestNode.allowRequest()) {
        return this.nearestNode
      }
    }
    // Fallback to nodes as usual
    let candidateNode = this.nodes[0];
    for (let i = 0; i <= this.nodes.length; i++) {
      this.currentNodeIndex = (this.currentNodeIndex + 1) % this.nodes.length;
      candidateNode = this.nodes[this.currentNodeIndex];
      if (candidateNode.allowRequest()) {
        return candidateNode
      }
    }
    // None of the nodes are healthy, but some could have become healthy since last check. So just return the next node.
    return candidateNode
  }
}