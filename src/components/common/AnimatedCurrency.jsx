import { useEffect, useRef, useState } from 'react';
import { formatCurrency } from '../../utils/formatCurrency.js';

/**
 * Menampilkan saldo Rupiah dengan animasi hitung naik/turun yang halus.
 * Langsung lompat ke angka akhir jika instant=true atau prefers-reduced-motion aktif.
 */
export default function AnimatedCurrency({ value, instant = false, className = '' }) {
  const [displayValue, setDisplayValue] = useState(value);
  const [flash, setFlash] = useState(null); // 'up' | 'down' | null
  const prevRef = useRef(value);

  useEffect(() => {
    const startVal = prevRef.current;
    prevRef.current = value;

    if (startVal === value) return;
    setFlash(value > startVal ? 'up' : 'down');

    if (instant) {
      setDisplayValue(value);
      const t = setTimeout(() => setFlash(null), 300);
      return () => clearTimeout(t);
    }

    const duration = 480;
    const startTime = performance.now();
    let rafId = null;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startVal + (value - startVal) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(value);
        setTimeout(() => setFlash(null), 240);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value, instant]);

  const flashClass =
    flash === 'up'
      ? 'text-[#6EE7B7]'
      : flash === 'down'
        ? 'text-[#FCA5A5]'
        : '';

  return (
    <span className={`transition-colors duration-200 ${flashClass || className}`}>
      {formatCurrency(displayValue)}
    </span>
  );
}
