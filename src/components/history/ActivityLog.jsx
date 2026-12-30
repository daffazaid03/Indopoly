const CATEGORY_BADGES = {
  TURN: { label: 'GILIRAN', cls: 'bg-[#1F5C49]/40 text-[#6EE7B7] border-[#1F5C49]' },
  DICE: { label: 'DADU', cls: 'bg-[#D9B56D]/20 text-[#D9B56D] border-[#D9B56D]/40' },
  MOVEMENT: { label: 'GERAK', cls: 'bg-[#3B82F6]/20 text-[#93C5FD] border-[#3B82F6]/40' },
  PROPERTY: { label: 'ASET', cls: 'bg-[#10B981]/20 text-[#6EE7B7] border-[#10B981]/40' },
  RENT: { label: 'SEWA', cls: 'bg-[#F59E0B]/20 text-[#FCD34D] border-[#F59E0B]/40' },
  BUILDING: { label: 'BANGUN', cls: 'bg-[#1F5C49]/50 text-[#6EE7B7] border-[#6EE7B7]/40' },
  MORTGAGE: { label: 'GADAI', cls: 'bg-[#A88A5D]/25 text-[#E8DCC3] border-[#A88A5D]/50' },
  TAX: { label: 'PAJAK', cls: 'bg-[#EF4444]/20 text-[#FCA5A5] border-[#EF4444]/40' },
  CARD: { label: 'KARTU', cls: 'bg-[#8B5CF6]/20 text-[#C4B5FD] border-[#8B5CF6]/40' },
  JAIL: { label: 'PENJARA', cls: 'bg-[#D75C54]/25 text-[#FCA5A5] border-[#D75C54]/50' },
  BANKRUPTCY: { label: 'BANGKRUT', cls: 'bg-[#DC2626]/30 text-[#FCA5A5] border-[#EF4444]/60' },
  GAME: { label: 'GAME', cls: 'bg-[#A88A5D]/25 text-[#E8DCC3] border-[#A88A5D]/50' },
};

export default function ActivityLog({ history = [] }) {
  if (!history.length) {
    return (
      <div className="rounded-xl border border-dashed border-[#2A3F3A] bg-[#101B1B]/40 p-4 text-center text-xs text-[#94A3B8]">
        Belum ada aktivitas tercatat.
      </div>
    );
  }

  return (
    <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
      {history.map((entry) => {
        const badge = CATEGORY_BADGES[entry.category] || {
          label: entry.category,
          cls: 'bg-[#2A3F3A] text-[#CBD5E1] border-[#334155]',
        };

        return (
          <div
            key={entry.id}
            className="rounded-lg border border-[#243531] bg-[#101B1B]/75 px-3 py-2 text-xs"
          >
            <div className="mb-1 flex items-center justify-between gap-2">
              <span
                className={`rounded border px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase ${badge.cls}`}
              >
                {badge.label}
              </span>
            </div>
            <p className="leading-relaxed text-[#E2E8F0]">{entry.message}</p>
          </div>
        );
      })}
    </div>
  );
}
