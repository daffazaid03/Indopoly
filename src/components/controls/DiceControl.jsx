import { useEffect, useRef, useState } from 'react';

const PIP_LAYOUTS = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

// Rotasi 3D akhir agar sisi dadu yang sesuai menghadap depan
const FACE_ROTATIONS = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
  5: { x: 0, y: 90 },
  6: { x: 0, y: 180 },
};

function DiePips({ value }) {
  const pips = PIP_LAYOUTS[value] || PIP_LAYOUTS[1];
  return (
    <svg viewBox="0 0 100 100" className="h-9 w-9" aria-hidden="true">
      {pips.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={10.5}
          fill={value === 1 ? '#B91C1C' : '#172522'}
        />
      ))}
    </svg>
  );
}

function CubeDie3D({ value, spinCount, animSpeed, isDouble }) {
  const target = FACE_ROTATIONS[value] || FACE_ROTATIONS[1];
  const rx = target.x + spinCount * 360;
  const ry = target.y + spinCount * 360;

  const speedClass =
    animSpeed === 'skip'
      ? 'dice-cube-instant'
      : animSpeed === 'fast'
        ? 'dice-cube-fast'
        : '';

  return (
    <div className="dice-scene" aria-label={`Dadu ${value}`}>
      <div
        className={`dice-cube ${speedClass}`}
        style={{
          transform: `rotateX(${rx}deg) rotateY(${ry}deg)`,
        }}
      >
        {[1, 2, 3, 4, 5, 6].map((face) => (
          <div
            key={face}
            className={`dice-face dice-face-${face} ${
              isDouble ? '!border-[#D9B56D]' : ''
            }`}
          >
            <DiePips value={face} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DiceControl({
  lastDice,
  rollingTargetDice,
  isRollingDice,
  isAnimating,
  animSpeed = 'normal',
  canRoll,
  canRollAgain,
  doublesCount,
  onRoll,
}) {
  const [spinCount, setSpinCount] = useState(0);
  const prevRollingRef = useRef(false);

  useEffect(() => {
    if (isRollingDice && !prevRollingRef.current) {
      setSpinCount((c) => c + 1);
    }
    prevRollingRef.current = isRollingDice;
  }, [isRollingDice]);

  const shownDice = isRollingDice && rollingTargetDice ? rollingTargetDice : lastDice;
  const disabled = !canRoll || isAnimating;

  return (
    <div className="rounded-xl border border-[#2A3F3A] bg-[#101B1B]/85 p-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 py-0.5 pl-1">
          <CubeDie3D
            value={shownDice?.die1 ?? 1}
            spinCount={spinCount}
            animSpeed={animSpeed}
            isDouble={Boolean(!isRollingDice && lastDice?.isDouble)}
          />
          <CubeDie3D
            value={shownDice?.die2 ?? 1}
            spinCount={spinCount}
            animSpeed={animSpeed}
            isDouble={Boolean(!isRollingDice && lastDice?.isDouble)}
          />
        </div>

        <div className="flex-1 text-right">
          {isRollingDice ? (
            <p className="text-xs font-bold text-[#D9B56D]">Mengguling...</p>
          ) : lastDice ? (
            <>
              <p className="text-[11px] font-medium text-[#94A3B8]">Total Dadu</p>
              <p className="text-xl font-extrabold text-[#F8FAF8]">{lastDice.total}</p>
              {lastDice.isDouble && (
                <span className="inline-block rounded bg-[#D9B56D]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#D9B56D]">
                  DOUBLE ({doublesCount}/3)
                </span>
              )}
            </>
          ) : (
            <p className="text-xs text-[#94A3B8]">Siap dilempar</p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onRoll}
        disabled={disabled}
        className={`mt-3 w-full rounded-lg px-4 py-2.5 text-sm font-bold tracking-wide transition-all ${
          !disabled
            ? canRollAgain
              ? 'cursor-pointer bg-[#D9B56D] text-[#101B1B] shadow-md hover:bg-[#E5C682]'
              : 'cursor-pointer bg-[#1F5C49] text-[#F8FAF8] shadow-md hover:bg-[#267059]'
            : 'cursor-not-allowed bg-[#243531] text-[#64748B]'
        }`}
      >
        {isRollingDice
          ? 'Dadu Berguling...'
          : isAnimating
            ? 'Pion Melangkah...'
            : canRollAgain
              ? 'Lempar Ulang (Double!)'
              : 'Lempar Dadu'}
      </button>
    </div>
  );
}
