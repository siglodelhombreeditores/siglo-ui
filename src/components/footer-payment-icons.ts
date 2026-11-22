export function footerPaymentIcons(footerSelector: string = '#footer', rootMargin: string = '300px') {
  const footer = document.querySelector<HTMLElement>(footerSelector);
  if (footer) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;

      document.querySelectorAll<HTMLElement>('use[data-href]').forEach(use => {
        use.setAttribute('href', use.dataset.href!);
      });

      observer.disconnect();
    }, {
      rootMargin
    });

    observer.observe(footer);
  }
}
