const MAX_PRODUCT_NAME_LENGTH = 60;
const MAX_PRODUCT_PRICE = 1_000_000_000;

/**
 * LATIHAN: Perbaiki validasi input berdasarkan pengujian di tests/.
 * JANGAN mengubah file tes. Kesalahan di sini sengaja disiapkan.
 */
export function validateProductName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_PRODUCT_NAME_LENGTH) {
    return null;
  }
  return trimmed;
}

export function validatePrice(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (!Number.isInteger(value)) return null;
  if (value <= 0 || value > MAX_PRODUCT_PRICE) return null;
  return value;
}
