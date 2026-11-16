export interface Siglo {
  captcha?: {
    siteKey: string,
    script: string,
    version?: number,
  },
  customer: {
    authenticatedStaticToken: string,
    email: string,
    firstname: string,
    lastname: string,
  }|null;
  wishlist: {
    productsTagged: Array<{id_product:number, id_wishlist: number, quantity?: number, id_product_attribute?: number}>,
    texts: {
      titles: { addToWishlist: string, createWishlist: string, },
    },
  }
}

export const siglo = (window as unknown as { siglo: Siglo }).siglo;

/** Use in page-specific scripts to get the base type + extra page values. */
export function getSiglo<Extra extends object = {}>(): Siglo & Extra {
  return siglo as Siglo & Extra;
}