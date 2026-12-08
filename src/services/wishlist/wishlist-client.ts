import { ajax } from "../fetch/ajax";

interface WishlistClient {
  getAllWishlist: () => Promise<Array<{id_wishlist: number, name: string}>>;
  addProductToWishlist: (idProduct: number, idWishlist: number, quantity: number, idProductAttribute?: number) => Promise<any>;
  deleteProductFromWishlist: (idProduct: number, idWishlist: number, idProductAttribute?: number|string|null) => Promise<any>;
  createNewWishlist: (name: string) => Promise<any>;
  deleteWishlist: (listId: number) => Promise<any>;
  renameWishlist: (name: string, listId: number) => Promise<any>;
}

export const wishlistClient: WishlistClient = {
  getAllWishlist: () => new Promise((resolve, reject) => ajax
    .get(urls.getAllWishlist)
    .then(response => resolve(response.wishlists))
    .catch(response => reject(response))
  ),
  /**
   * basedon modules/blockwishlist/_dev/front/js/graphql/resolvers.js default.Mutation.addToList
   */
  addProductToWishlist: (idProduct: number, idWishlist: number, quantity: number, idProductAttribute?: number) => ajax.post(
    `${urls.addProductToWishlist}&params[id_product]=${idProduct}&params[idWishList]=${idWishlist}&params[quantity]=${quantity}&params[id_product_attribute]=${idProductAttribute}`,
  ),
  /**
   * basedon modules/blockwishlist/_dev/front/js/graphql/resolvers.js default.Mutation.removeFromList
   */
  deleteProductFromWishlist: (idProduct: number, idWishlist: number, idProductAttribute?: number|string|null) => ajax.post(
    `${urls.deleteProductFromWishlist}&params[id_product]=${idProduct}&params[idWishList]=${idWishlist}&params[id_product_attribute]=${idProductAttribute}`,
  ),
  /**
   * basedon modules/blockwishlist/_dev/front/js/graphql/resolvers.js default.Mutation.createList
   */
  createNewWishlist: (name: string) => new Promise((resolve, reject) => ajax
    .post(urls.createNewWishlist + '&params[name]=' + encodeURIComponent(name))
    .then(response => response.success ? resolve(response) : reject(response))
    .catch(response => reject({message: 'Error', ...response}))
  ),
  /**
   * basedon modules/blockwishlist/_dev/front/js/graphql/resolvers.js default.Mutation.deleteList
   */
  deleteWishlist: (listId: number) => ajax.post(`${urls.deleteWishlist}&params[idWishList]=${listId}`),

  /**
   * basedon modules/blockwishlist/_dev/front/js/graphql/resolvers.js default.Mutation.renameList
   */
  renameWishlist: (name: string, listId: number) => ajax.post(
    `${urls.renameWishlist}&params[name]=${name}&params[idWishList]=${listId}`
  ),
}

const urls = {
  base: '/module/blockwishlist/action?action=',

  get getAllWishlist(): string {
    return this.base + 'getAllWishlist';
  },
  get addProductToWishlist(): string {
    return this.base + 'addProductToWishlist';
  },
  get deleteProductFromWishlist(): string {
    return this.base + 'deleteProductFromWishlist';
  },
  get createNewWishlist(): string {
    return this.base + 'createNewWishlist';
  },
  get deleteWishlist(): string {
    return this.base + 'deleteWishlist';
  },
  get renameWishlist(): string {
    return this.base + 'renameWishlist';
  },
}