export type WishlistEventBus = {
  $on: (event: string, listener: (event: any) => void) => void,
  $emit: (event: string, data?: any) => void
}
export type DeleteWishlistEvent = { detail: { listId: number } };
export type DeleteProductFromWishlistEvent = {
  detail: { listId: number, listName: string, productId: number, productAttributeId: number | null }
};