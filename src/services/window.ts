/**
 * basedon themes/_core/js/common.js:psGetRequestParameter. returns the value of the requested parameter from the URL
 */
export function getRequestParameter(): {[k:string]: string};
export function getRequestParameter(paramName: string): null|string;
export function getRequestParameter(paramName: string, def: string): string;
export function getRequestParameter(paramName?: string, def: any = null): unknown {
  const vars:{[k:string]: string} = {};
  window.location.href.replace(location.hash, '').replace(/[?&]+([^=&]+)=?([^&]*)?/gi, (m, key, value) => {
    return vars[key] = value !== undefined ? value : '';
  });
  if (paramName !== undefined) {
    return vars[paramName] ? vars[paramName] : def;
  }

  return vars;
}