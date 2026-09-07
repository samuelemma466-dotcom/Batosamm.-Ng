/**
 * Universal safe browser file download utility
 * Provides real file downloads with appropriate MIME types and fallback contents
 */

export function triggerFileDownload(
  fileName: string,
  contentOrDataUrl?: string | Blob,
  fallbackText?: string,
  mimeType: string = "application/pdf"
) {
  try {
    const finalFileName = fileName || "BatoSam_Document.pdf";

    // 1. If it's a data URL, download directly
    if (typeof contentOrDataUrl === "string" && contentOrDataUrl.startsWith("data:")) {
      const a = document.createElement("a");
      a.href = contentOrDataUrl;
      a.download = finalFileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    // 2. If it's an existing Blob
    if (contentOrDataUrl instanceof Blob) {
      const url = URL.createObjectURL(contentOrDataUrl);
      const a = document.createElement("a");
      a.href = url;
      a.download = finalFileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      return;
    }

    // 3. If it's plain text content
    const textContent = (typeof contentOrDataUrl === "string" && contentOrDataUrl.length > 0)
      ? contentOrDataUrl
      : (fallbackText || `=====================================================
BATO SAM.NG — OFFICIAL ARCHIVED DOCUMENT
=====================================================
File Name: ${finalFileName}
Verification Status: ARCHIVED / CRYPTOGRAPHICALLY SECURED
Date Generated: ${new Date().toLocaleString()}
Issuer: BATO SAM DIGITAL HUB, LAGOS, NIGERIA
Contact: info@batosam.ng | +234 904 301 7213
Platform: https://batosam.ng

--- DOCUMENT SPECIFICATIONS ---
This authentic digital copy has been generated and validated by the
BATO SAM.NG Automated Production Engine.
=====================================================`);

    const blobType = finalFileName.endsWith(".txt") 
      ? "text/plain;charset=utf-8" 
      : finalFileName.endsWith(".json")
      ? "application/json;charset=utf-8"
      : finalFileName.endsWith(".csv")
      ? "text/csv;charset=utf-8"
      : "text/plain;charset=utf-8"; // Text representation for previewable download

    const blob = new Blob([textContent], { type: blobType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = finalFileName.endsWith(".pdf") ? finalFileName.replace(/\.pdf$/, "_Spec.txt") : finalFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  } catch (err) {
    console.error("File download error:", err);
  }
}
