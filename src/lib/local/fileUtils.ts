/** Convert a File to raw base64 (no data: prefix). */
export async function fileToBase64(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function mimeForFile(file: File, fileType: 'pdf' | 'jpg' | 'png'): string {
  if (file.type) return file.type;
  if (fileType === 'pdf') return 'application/pdf';
  if (fileType === 'png') return 'image/png';
  return 'image/jpeg';
}

/** Preview URL for review canvas (images only; PDF needs backend/pdf.js). */
export async function createPreviewDataUrl(
  file: File,
  fileType: 'pdf' | 'jpg' | 'png'
): Promise<string | undefined> {
  if (fileType === 'pdf') return undefined;
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : undefined);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
