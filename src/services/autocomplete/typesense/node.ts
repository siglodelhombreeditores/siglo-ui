import type { Typesense } from "../../../types/autocomplete/typesense";
import { Request } from "../../fetch/request";

export class Node {
  private readonly lastAccessTimestamp: number;
  private lastRequest: Request|null = null;

  constructor(
    private apiKey: string,
    private protocol: string,
    private host: string,
    private port: string,
    private path: string,
    private isHealthy: boolean,
    private connectionTimeoutSeconds: number = 10,
    private healthcheckIntervalSeconds: number = 15,
  ) {
    this.port = this.port ? `:${this.port}` : '';
    this.lastAccessTimestamp = Date.now();
  }

  allowRequest(): boolean {
    return this.isHealthy || this.nodeDueForHealthcheck()
  }

  async performRequest (request: Typesense.SearchRequest) {
    try {
      this.lastRequest?.abort();
      this.lastRequest = new Request();
      const response = await this.lastRequest
        .setMethod('POST')
        .setHeaders({
          'X-TYPESENSE-API-KEY': this.apiKey,
          'Content-Type': 'application/json'
        })
        .setTimeout(this.connectionTimeoutSeconds * 1000)
        .stringBody(request)
        .fetch(`${this.protocol}://${this.host}${this.port}${this.path}`)


      if (response.status >= 1 && response.status <= 499) {
        // Treat any status code > 0 and < 500 to be an indication that node is healthy
        // We exclude 0 since some clients return 0 when request fails
        this.isHealthy = true;
      }
      const data: any = await response.json();
      if (response.status < 500) {
        if (response.status >= 200 && response.status < 300) {
          return data;
        }
        return Promise.reject(this.customErrorForResponse(response, data.message));
      }
      this.throwCustomErrorForResponse(response, data.message);
    } catch (error: any) {
      if (error.name !== 'AbortError' && error.name !== 'TimeoutError') {
        this.isHealthy = false;
        throw error;
      }
    }
  }

  private customErrorForResponse (response: Response, messageFromServer?: string) {
    let errorMessage = `Request failed with HTTP code ${response.status}`
    if (typeof messageFromServer === 'string' && messageFromServer.trim() !== '') {
      errorMessage += ` | Server said: ${messageFromServer}`
    }
    return new Error(errorMessage)
  }

  private throwCustomErrorForResponse (response: Response, messageFromServer?: string) {
    throw this.customErrorForResponse(response, messageFromServer);
  }

  private nodeDueForHealthcheck () {
    return Date.now() - this.lastAccessTimestamp > (this.healthcheckIntervalSeconds * 1000)
  }
}