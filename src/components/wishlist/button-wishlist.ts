import { getProductSelectors } from "../../services/config/product";
import { getWishlistSelectors } from "../../services/config/wishlist";
import { wishlistProductsTagged } from "../../services/wishlist/products-tagged";
import { prestashop } from "../../services/prestashop";

export class ButtonWishlist {
  tag(button?: HTMLButtonElement|null, available?: boolean) {
    if (button && (typeof available === 'undefined' || available)) {
      const idProduct = prestashop.customer.is_logged ? this.getIdProduct(button) : null;
      if (idProduct) {
        this.setFavorited(button as HTMLButtonElement, wishlistProductsTagged.getIdWishlist(idProduct))
      }
    } else {
      button?.classList.add('unavailable')
    }
  }

  tagProductDetail(available?: boolean) {
    this.tag(document.querySelector<HTMLButtonElement>(getWishlistSelectors().productDetailButton), available);
  }

  tagMinuatures() {
    document.querySelectorAll<HTMLDivElement>(getProductSelectors().miniature).forEach(miniature => {
      this.tag(miniature.querySelector<HTMLButtonElement>(getWishlistSelectors().button));
    })
  }

  protected isFavorited(wishlistButton: HTMLButtonElement): number|false {
    if (wishlistButton.classList.contains('favorite')) {
      const idWishlist = wishlistButton.dataset.idWishlist;
      if (idWishlist) {
        return parseInt(idWishlist);
      }
    }
    return false;
  }

  protected setFavorited(button: HTMLButtonElement, idWishlist?: number|false) {
    if (idWishlist) {
      button.classList.add('favorite');
      button.dataset.idWishlist = idWishlist + ''
    } else {
      button.classList.remove('favorite');
      button.removeAttribute('data-id-wishlist')
    }
  }

  protected getIdProduct(button: HTMLButtonElement): number|null {
    const miniature = button.closest<HTMLDivElement>(getProductSelectors().miniature);
    const idProduct = miniature
      ? miniature.dataset.idProduct
      : button.closest<HTMLFormElement>('form')?.id_product?.value;
    return idProduct ? parseInt(idProduct) : null;
  }
}