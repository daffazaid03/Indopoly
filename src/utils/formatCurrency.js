/**
 * Formatter mata uang Rupiah untuk Monopoli Nusantara.
 */

export function formatCurrency(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return 'Rp0';
  const isNegative = amount < 0;
  const formatted = Math.abs(Math.round(amount))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${isNegative ? '-' : ''}Rp${formatted}`;
}

/**
 * Format ringkas untuk label harga di petak papan SVG (contoh: Rp600rb, Rp1,5jt, Rp2jt).
 */
export function formatCompactCurrency(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const jt = abs / 1_000_000;
    const text = Number.isInteger(jt) ? jt.toString() : jt.toFixed(1).replace('.', ',');
    return `${sign}Rp${text}jt`;
  }
  if (abs >= 1_000) {
    const rb = Math.round(abs / 1_000);
    return `${sign}Rp${rb}rb`;
  }
  return `${sign}Rp${abs}`;
}
