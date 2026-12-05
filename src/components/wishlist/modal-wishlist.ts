import { ProxyElemento } from "../elemento/proxy-elemento";
import { instanceLoadingMain, LoadingMain } from "../loading/loading-main";
import { Modal } from "../modal/modal";
import { showToast } from "../toast/show-toast";
import { datify } from "../../services/element/element";
import { wishlistProductsTagged } from "../../services/wishlist/products-tagged";
import { wishlistClient } from "../../services/wishlist/wishlist-client";
import { siglo } from "../../services/siglo";

export abstract class ModalWishlist extends Modal {
  private modalWishlistFooter: ModalWishlistFooter|null = null;
  private selectWishlistResolve: ((idWishlist: number|false) => void) | null = null;
  private currentIdProduct: number | null = null
  private currentIdProductAttribute = 0;

  constructor(selector?: string) {
    super(selector ?? '#modal-wishlist');

    this.getBody().pushOn('click', '.wishlist-list-item', (e, el) => this.addProductToWishlist(
      parseInt(el.dataset.idProduct as string),
      parseInt(el.dataset.idWishlist as string),
      parseInt(el.dataset.quantity as string),
      parseInt(el.dataset.idProductAttribute as string)
    ));

    this.getModalWishlistFooter()
      .pushOn('click', '.action-open-create-wishlist', () => this.showCreateWishlist())
      .pushOn('click', '.action-accept', () => this.createWishlist(this.getCreateWishlistValue()))
      .pushOn('click', '.action-cancel', () => this.showWishlists())

    this.onHide(() => this.resoloveSelectWishlist());
  }

  showLoading(callback?: () => void) {
    this.hideOnlyModal(callback);
    this.getLoadingMain().show();
  }

  selectWishlist(idProduct: number, idProductAttribute?: number): Promise<number|false> {
    return new Promise(resolve => {
      this.selectWishlistResolve = resolve;
      this.showWishlists(idProduct, idProductAttribute);
    })
  }

  getLoadingMain(): LoadingMain {
    return this.loadingMain ? this.loadingMain : (this.loadingMain = instanceLoadingMain({className: 'modal-wishlist-backdrop'}));
  }

  protected abstract setShowCreateWishlistBody(): void;

  protected abstract setCreateWishlistInvalidLength(): void;

  protected abstract getCreateWishlistValue(): string;

  protected instanceBootstrapModal() {
    this.useLoadingMain(this.getLoadingMain());
    return super.instanceBootstrapModal();
  }

  private showWishlists(idProduct: number | null = null, idProductAttribute: number | null = null) {
    this.currentIdProduct = idProduct === null ? this.currentIdProduct : idProduct
    this.currentIdProductAttribute = !idProductAttribute ? this.currentIdProductAttribute : idProductAttribute

    this.showLoading();

    wishlistClient.getAllWishlist().then(wishlists => {
      const html = wishlists
        .map(wishlist => `<li class="wishlist-list-item" ${datify({
          'id-wishlist': wishlist.id_wishlist,
          'id-product': this.currentIdProduct,
          'quantity': 1,
          'id-product-attribute': this.currentIdProductAttribute,
        })}>${wishlist.name}</li>`).reduce((html, li) => html + li, '<ul class="wishlist-list">') + '</ul>'

      this.classList.remove('create-wishlist').add('add-to-wishlist')
      this.setTitle(siglo.wishlist.texts.titles.addToWishlist ?? 'Añadir a la lista de deseos') // titles['add-to-wishlist']
      this.setBody(html);
      this.getModalWishlistFooter().showOpenCreateAction();
      this.show();
    }).catch(() => {
      this.resoloveSelectWishlist();
      this.hide()
    });
  }

  private showCreateWishlist() {
    this.showLoading(() => {
      this.classList.remove('add-to-wishlist').add('create-wishlist')
      this.setTitle(siglo.wishlist.texts.titles.createWishlist ?? 'Crear lista de deseos') // titles['create-wishlist']
      this.setShowCreateWishlistBody();
      this.getModalWishlistFooter().showCreateActions();
      this.show();
    })
  }

  private addProductToWishlist(idProduct: number, idWishlist: number, quantity: number, idProductAttribute: number) {
    if (idProduct && idWishlist) {
      this.showLoading();
      wishlistClient.addProductToWishlist(idProduct, idWishlist, quantity, idProductAttribute)
        .then(response => {
          wishlistProductsTagged.add(idProduct, idWishlist, quantity, idProductAttribute);
          showToast(response.message, {type: 'success'});
          this.resoloveSelectWishlist(idWishlist);
        })
        .finally(() => this.hide())
    } else {
      this.hide()
    }
  }

  private createWishlist(name: string) {
    const nameWithoutSpaces = name.replace(/ /g, '');
    if (nameWithoutSpaces.length < 1) {
      this.setCreateWishlistInvalidLength();
    } else {
      this.showLoading();
      wishlistClient.createNewWishlist(name)
        .then((response: any) => {
          showToast(response.message, {type: 'success'});
          this.showWishlists()
        })
        .catch((response: any) => {
          showToast(response.message, {type: 'danger'});
          this.hide()
        })
    }
  }

  private resoloveSelectWishlist(idWishlist?: number) {
    if (this.selectWishlistResolve) {
      this.selectWishlistResolve(idWishlist || false)
      this.selectWishlistResolve = null;
    }
  }

  private getModalWishlistFooter(): ModalWishlistFooter {
    return this.modalWishlistFooter ? this.modalWishlistFooter : this.modalWishlistFooter = new ModalWishlistFooter(this);
  }
}

class ModalWishlistFooter extends ProxyElemento {
  private accept: ProxyElemento;
  private cancel: ProxyElemento;
  private openCreate: ProxyElemento;

  constructor(modalWishlist: ModalWishlist) {
    super('.modal-footer', modalWishlist);
    this.accept = new ProxyElemento('.action-accept', this)
    this.cancel = new ProxyElemento('.action-cancel', this)
    this.openCreate = new ProxyElemento('.action-open-create-wishlist', this)
  }

  showOpenCreateAction() {
    this.accept.hide();
    this.cancel.hide();
    this.openCreate.show();
    return this;
  }

  showCreateActions() {
    this.openCreate.hide();
    this.cancel.show();
    this.accept.show();
    return this;
  }
}