export function searchExport() {
  document.querySelectorAll<HTMLElement>('.js-search-export').forEach(
    element => element.addEventListener('click', searchExportClickHandler)
  )
}

const searchExportClickHandler = () =>
  import('./search-export-handler').then(({searchExportHandler}) => searchExportHandler());