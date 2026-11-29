// Server Vercel berjalan di UTC, jadi zona waktu harus eksplisit.
const TZ = "Asia/Jakarta";

export const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: TZ }).format(d);

export const formatDateTime = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: TZ }).format(d);
