import { siglo } from "../siglo";

export const wishlistProductsTagged = {
  get: (idProduct: number) => siglo.wishlist.productsTagged.find(wishlist =>
    wishlist.id_product === idProduct
  ) ?? null,

  getIdWishlist: (idProduct: number): number | false =>
    siglo.wishlist.productsTagged.find(w => w.id_product === idProduct)?.id_wishlist ?? false,

  add(idProduct: number, idWishlist: number, quantity: number, idProductAttribute: number) {
    const wishlist = this.get(idProduct);
    if (!wishlist) {
      siglo.wishlist.productsTagged.push({
        id_product: idProduct,
        id_wishlist: idWishlist,
        quantity: quantity,
        id_product_attribute: idProductAttribute
      })
    } else {
      wishlist.id_wishlist = idWishlist;
      wishlist.quantity = quantity;
      wishlist.id_product_attribute = idProductAttribute
    }
  },

  removeIdProduct(idProduct: number) {
    siglo.wishlist.productsTagged = siglo.wishlist.productsTagged.filter(e => e.id_product !== idProduct);
  }
}