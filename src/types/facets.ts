export type FacetRequestResponse = {
  current_url: string,
  rendered_active_filters: string,
  rendered_facets: string,
  rendered_products: string,
  rendered_products_bottom: string,
  rendered_products_header: string,
  rendered_products_top: string,
};

export type FacetListUpdatedListener = (args: {data: FacetRequestResponse, trigger: HTMLAnchorElement|null}) => void;