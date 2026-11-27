export function formatNumber(val) {
  const num = Number(val || 0);
  return new Intl.NumberFormat('id-ID').format(num);
}

export function formatNumberComma(val) {
  const num = Number(val || 0);
  return new Intl.NumberFormat('en-US').format(num);
}

export function formatRupiah(amount) {
  const num = Number(amount || 0);
  return `Rp ${new Intl.NumberFormat('id-ID').format(num)}`;
}

/**
 * Ensures the last 3 characters of NIM/Member ID are always masked with '***'.
 */
export function formatMaskedNim(nim) {
  if (!nim) return '***';
  const str = String(nim).trim();
  if (str.endsWith('***')) return str;
  if (str.length <= 3) return '*'.repeat(str.length);
  return `${str.slice(0, -3)}***`;
}

export function formatClockWib(date) {
  const d = date instanceof Date ? date : new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function formatDateId(date) {
  const d = date instanceof Date ? date : new Date();
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(d);
}
