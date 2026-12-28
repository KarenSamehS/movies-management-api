/**
 * Only follow returnUrl values that point inside this app ("/movies/new"),
 * never to another site ("https://evil.example" or "//evil.example").
 */
export function safeReturnUrl(url: string | undefined): string {
  return url && url.startsWith('/') && !url.startsWith('//') ? url : '/movies';
}
