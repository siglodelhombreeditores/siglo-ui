class Documento {
  private readonly readyListeners: Array<() => void> = [];
  private domReady = false;
  private flushingReadyListeners = false;

  constructor() {
    if (document.readyState === 'loading') {
      document.addEventListener(
        'DOMContentLoaded',
        () => {
          this.domReady = true;
          this.flushReadyListeners();
        },
        { once: true }
      );
    } else {
      this.domReady = true;
    }
  }

  onReady(callback: () => void): void {
    this.readyListeners.push(callback);
    if (this.domReady) {
      this.flushReadyListeners();
    }
  }

  private flushReadyListeners(): void {
    if (this.flushingReadyListeners) return; // ya hay un drenaje en curso; el while lo recogerá
    this.flushingReadyListeners = true;

    try {
      let callback: (() => void) | undefined;
      while ((callback = this.readyListeners.shift())) {
        try {
          callback();
        } catch (error) {
          console.error('Error en callback de onReady:', error);
        }
      }
    } finally {
      this.flushingReadyListeners = false;
    }
  }
}

export const documento = new Documento();