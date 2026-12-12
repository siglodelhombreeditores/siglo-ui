interface CookieOptions {
  expires?: number | Date; // days, or an absolute date
  path?: string;
  domain?: string;
  secure?: boolean;
  sameSite?: "strict" | "lax" | "none";
}

export function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined; // SSR safe

  const prefix = encodeURIComponent(name) + "=";
  for (const part of document.cookie.split("; ")) {
    if (part.startsWith(prefix)) {
      try {
        return decodeURIComponent(part.slice(prefix.length));
      } catch {
        return part.slice(prefix.length); // malformed encoding, return raw
      }
    }
  }
  return undefined;
}

export function setCookie(
  name: string,
  value: string,
  { expires, path = "/", domain, secure, sameSite = "lax" }: CookieOptions = {}
): void {
  if (typeof document === "undefined") return;

  let cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;

  if (expires !== undefined) {
    const date =
      typeof expires === "number"
        ? new Date(Date.now() + expires * 864e5)
        : expires;
    cookie += `; expires=${date.toUTCString()}`;
  }

  cookie += `; path=${path}`;
  if (domain) cookie += `; domain=${domain}`;
  if (secure || sameSite === "none") cookie += "; secure";
  cookie += `; samesite=${sameSite}`;

  document.cookie = cookie;
}