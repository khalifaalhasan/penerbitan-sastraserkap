/**
 * API membatasi request per IP. Tanpa header ini semua pengunjung terhitung
 * sebagai satu IP, yaitu IP server Next.js. Diambil entri terakhir karena itu
 * yang ditulis reverse proxy kita; entri sebelumnya bisa dipalsukan klien.
 */
export function forwardedClientIp(headers: Headers): Record<string, string> {
  const ip = headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  return ip ? { "x-forwarded-for": ip } : {};
}
