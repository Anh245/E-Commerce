export function isLazadaProductImage(url?: string | null): boolean {
  return url?.trim().startsWith("https://img.lazcdn.com/") ?? false;
}
