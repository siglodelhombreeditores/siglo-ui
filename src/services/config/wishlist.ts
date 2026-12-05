import { mergeConfig, type DeepPartial } from "./config";

const wishlistSelectors = {
  button: 'button.wishlist',
  modal: '#modal-wishlist',
  productDetailButton: 'form#add-to-cart-or-refresh button.wishlist',
};

const wishlistConfig = {
  selectors: wishlistSelectors,
}

type WishlistConfig = typeof wishlistConfig;

let current: WishlistConfig = wishlistConfig;

export const configureWishlist = (overrides: DeepPartial<WishlistConfig>) => {
  current = mergeConfig(wishlistConfig, overrides);
};

export const getWishlistConfig = () => current;
export const getWishlistSelectors = () => current.selectors;