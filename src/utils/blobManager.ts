// Blob & Object URL Memory Manager
// Automatically tracks and cleans up allocated memory blobs on unmount

const activeBlobUrls = new Set<string>();

export function createManagedBlobUrl(blob: Blob): string {
  const url = URL.createObjectURL(blob);
  activeBlobUrls.add(url);
  return url;
}

export function revokeManagedBlobUrl(url: string | null | undefined): void {
  if (!url) return;
  if (activeBlobUrls.has(url)) {
    try {
      URL.revokeObjectURL(url);
      activeBlobUrls.delete(url);
    } catch (e) {
      console.warn("Error revoking blob URL:", e);
    }
  }
}

export function purgeAllBlobUrls(): void {
  activeBlobUrls.forEach((url) => {
    try {
      URL.revokeObjectURL(url);
    } catch (_) {}
  });
  activeBlobUrls.clear();
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", () => {
    purgeAllBlobUrls();
  });
}
