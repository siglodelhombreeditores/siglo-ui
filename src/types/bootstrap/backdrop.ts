declare module 'bootstrap/js/dist/util/backdrop' {
  type BootstrapBackdropType = import('./bootstrap').BootstrapBackdropType

  interface BackdropConfig {
    className?: string
    clickCallback?: (() => void) | null
    isAnimated?: boolean
    isVisible?: boolean
    rootElement?: string | Element
  }

  const Backdrop: new (config?: BackdropConfig) => BootstrapBackdropType
  export default Backdrop
}