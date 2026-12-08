import { showToast } from "../../components/toast/show-toast";
import { ModalBlockwishlistManager } from "../../components/wishlist/modal-blockwishlist";
import { addUpdateCartHandler } from "../cart/cart";
import { events, eventTypes } from "../event/events";
import { wishlistClient } from "./wishlist-client";
import { prestashop } from "../prestashop";
import type { DeleteWishlistEvent, DeleteProductFromWishlistEvent, WishlistEventBus } from "../../types/wishlist";

export function blockwishlistOnUpdateCart() {
  addUpdateCartHandler((event) => {
    if (event.hasError()) {
      event.stopPropagation();
      prestashop.emit('handleError', {
        eventType: eventTypes.addProductToCart,
        resp: event.resp,
      });
    }
    // Activamos botones que se desactivan en espera de modal de blockwishlist que no existe.
    document.querySelectorAll<HTMLButtonElement>('.btn.wishlist-product-addtocart').forEach(btn => {
      btn.disabled = false;
    })
  })
}

export function blockwishlistOverride() {
  prestashop.on(events.wishlistEventBusInit, function () {
    const EventBus = getWishlistEventBus();
    const modalManager = new ModalBlockwishlistManager();

    EventBus.$on('showShareWishlist', async (event: {detail: {listId: number, shareUrl: string}}) => {
      modalManager.share.onConfirm(modal => {
        navigator.clipboard.writeText(modal.getInputValue())
        showToast(modal.dataset.copyText || 'Share link copied!', {type: 'success'});
        modal.hide();
      }).setInputValue(event.detail.shareUrl).show()
    });

    EventBus.$on('showCreateWishlist', () => {
      modalManager.create.onConfirm(async (modal) => {
        if (modal.validateInput()) {
          modal.loadingContent.show();
          try {
            const response = await wishlistClient.createNewWishlist(modal.getInputValue());
            showToast(response.message, {type: 'success'});
            EventBus.$emit('refetchList');
          } catch (e: any) {
            showToast(e.message, {type: 'danger'});
          } finally {
            modal.hide()
          }
        }
      }).show();
    });

    EventBus.$on('showDeleteWishlist', async (event: DeleteWishlistEvent|DeleteProductFromWishlistEvent) => {
      const modal = modalManager.delete;
      if (eventIsDeleteProduct(event)) {
        const bodyText = modal.dataset.placeholder?.replace('%nameofthewishlist%', event.detail.listName) || 'This action is irreversible';
        if (await modal.setBodyText(bodyText).confirm()) {
          const response = await wishlistClient.deleteProductFromWishlist(event.detail.productId, event.detail.listId, event.detail.productAttributeId);
          showToast(response.message, {type: response.success ? 'success' : 'danger'});
          EventBus.$emit('refetchList');
        }
      } else {
        if (await modal.hideBody().confirm()) {
          const response = await wishlistClient.deleteWishlist(event.detail.listId);
          showToast(response.message, {type: response.success ? 'success' : 'danger'});
          EventBus.$emit('refetchList');
        }
      }
    });

    EventBus.$on('showRenameWishlist', async (event: {detail: {listId: number, title: string}}) => {
      modalManager.rename.onConfirm(async (modal) => {
        if (modal.validateInput()) {
          const response = await wishlistClient.renameWishlist(modal.getInputValue(), event.detail.listId);
          showToast(response.message, {type: response.success ? 'success' : 'danger'});
          EventBus.$emit('refetchList');
          modal.hide();
        }
      }).setInputValue(event.detail.title).show();
    });

  })
}

function getWishlistEventBus(): WishlistEventBus {
  return (window as any).WishlistEventBus;
}

function eventIsDeleteProduct(event: DeleteWishlistEvent|DeleteProductFromWishlistEvent): event is DeleteProductFromWishlistEvent {
  return (event as DeleteProductFromWishlistEvent).detail.productId !== undefined;
}