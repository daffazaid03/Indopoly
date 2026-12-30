import { useCallback, useEffect, useRef, useState } from 'react';
import { BOARD_DATA } from '../data/boardData.js';
import { getStepPath, rollTwoDice } from '../game/movementRules.js';
import { GAME_PHASES } from '../state/gameState.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { soundFX, startGamelanBGM, stopGamelanBGM } from '../utils/soundEffects.js';

function vibrateDevice(pattern) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Abaikan jika browser menolak getaran tanpa interaksi
    }
  }
}

/**
 * Orkestrator presentasi: animasi 3D dadu, lompatan pion, koin antar kartu pemain,
 * cap "MILIKMU!", percikan "DOBEL!", jeruji penjara, banner giliran, musik gamelan, & suara.
 * TIDAK mengubah logika, aturan, atau data game.
 */
export function usePresentationFX({ state, activePlayer, actions }) {
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [viewMode, setViewMode] = useState('3d');
  const [graphicsQuality, setGraphicsQuality] = useState('medium'); // 'low' | 'medium' | 'high'
  const [animSpeed, setAnimSpeed] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return 'skip';
    }
    return 'normal';
  });

  const [isRollingDice, setIsRollingDice] = useState(false);
  const [rollingTargetDice, setRollingTargetDice] = useState(null);
  const [isHopping, setIsHopping] = useState(false);
  const [hoppingPlayerId, setHoppingPlayerId] = useState(null);
  const [highlightedTileIndex, setHighlightedTileIndex] = useState(null);
  const [displayPositions, setDisplayPositions] = useState({});

  const [turnBanner, setTurnBanner] = useState(null);
  const [soldStamp, setSoldStamp] = useState(null);
  const [purchaseCelebration, setPurchaseCelebration] = useState(null);
  const [coinBurst, setCoinBurst] = useState(null);
  const [rentTransfer, setRentTransfer] = useState(null);
  const [doubleBurst, setDoubleBurst] = useState(null);
  const [jailSlam, setJailSlam] = useState(null);
  const [screenShaking, setScreenShaking] = useState(false);

  const prevPlayersRef = useRef([]);
  const prevPropsRef = useRef({});
  const prevTurnRef = useRef(0);
  const prevPhaseRef = useRef(state.phase);
  const prevDiceRef = useRef(null);
  const hopTimersRef = useRef([]);
  const purchaseTimerRef = useRef(null);

  const skipAnimations = animSpeed === 'skip';
  const isAnimating = isRollingDice || isHopping;

  const skipPurchaseCelebration = useCallback(() => {
    if (purchaseTimerRef.current) {
      clearTimeout(purchaseTimerRef.current);
      purchaseTimerRef.current = null;
    }
    setPurchaseCelebration(null);
    setSoldStamp(null);
  }, []);

  const clearHopTimers = useCallback(() => {
    hopTimersRef.current.forEach((t) => clearTimeout(t));
    hopTimersRef.current = [];
  }, []);

  // Kontrol musik latar Gamelan lembut
  useEffect(() => {
    if (musicEnabled && !muted && state.phase !== GAME_PHASES.SETUP) {
      startGamelanBGM();
    } else {
      stopGamelanBGM();
    }
    return () => stopGamelanBGM();
  }, [musicEnabled, muted, state.phase]);

  // Sinkronisasi awal saat game baru dimulai / reset
  useEffect(() => {
    if (state.phase === GAME_PHASES.SETUP) {
      clearHopTimers();
      setDisplayPositions({});
      setIsRollingDice(false);
      setIsHopping(false);
      setHoppingPlayerId(null);
      setHighlightedTileIndex(null);
      prevPlayersRef.current = [];
      prevPropsRef.current = {};
      prevTurnRef.current = 0;
      prevDiceRef.current = null;
      return;
    }

    if (prevPlayersRef.current.length === 0 && state.players.length > 0) {
      const initialPos = {};
      state.players.forEach((p) => {
        initialPos[p.id] = p.position;
      });
      setDisplayPositions(initialPos);
      prevPlayersRef.current = state.players;
      prevPropsRef.current = state.properties;
      prevTurnRef.current = state.turnNumber;
      const first = state.players[0];
      if (first) {
        setTurnBanner({ key: Date.now(), playerName: first.name, color: first.color });
        soundFX.turnBanner(muted);
      }
    }
  }, [state.phase, state.players, state.properties, state.turnNumber, clearHopTimers, muted]);

  // Deteksi dadu DOBEL!
  useEffect(() => {
    if (state.lastDice && state.lastDice !== prevDiceRef.current) {
      prevDiceRef.current = state.lastDice;
      if (state.lastDice.isDouble && !activePlayer?.inJail) {
        soundFX.doubleSpark(muted);
        setDoubleBurst({ key: Date.now(), total: state.lastDice.total });
        const t = setTimeout(() => setDoubleBurst(null), 1300);
        return () => clearTimeout(t);
      }
    }
  }, [state.lastDice, activePlayer?.inJail, muted]);

  // Deteksi pergerakan pion, penjara, pajak, dan aliran koin antar pemain
  useEffect(() => {
    if (state.phase === GAME_PHASES.SETUP || prevPlayersRef.current.length === 0) return;

    const prevPlayers = prevPlayersRef.current;
    const currPlayers = state.players;

    currPlayers.forEach((curr) => {
      const prev = prevPlayers.find((p) => p.id === curr.id);
      if (!prev) return;

      if (prev.position !== curr.position) {
        const directToJail = curr.inJail && !prev.inJail && curr.position === 10;

        if (skipAnimations || directToJail) {
          setDisplayPositions((m) => ({ ...m, [curr.id]: curr.position }));
        } else {
          const forwardSteps = (curr.position - prev.position + 60) % 60;
          const backwardSteps = (prev.position - curr.position + 60) % 60;
          const steps =
            backwardSteps > 0 && backwardSteps <= 6 && forwardSteps > 12
              ? -backwardSteps
              : forwardSteps;

          const path =
            Math.abs(steps) <= 16
              ? getStepPath(prev.position, steps)
              : [curr.position];

          const stepMs = animSpeed === 'fast' ? 75 : 155;
          clearHopTimers();
          setIsHopping(true);
          setHoppingPlayerId(curr.id);

          path.forEach((tileIdx, idx) => {
            const t = setTimeout(() => {
              setDisplayPositions((m) => ({ ...m, [curr.id]: tileIdx }));
              setHighlightedTileIndex(tileIdx);
              soundFX.tokenHop(muted, idx);

              if (idx === path.length - 1) {
                const finishTimer = setTimeout(() => {
                  setIsHopping(false);
                  setHoppingPlayerId(null);
                  setHighlightedTileIndex(null);
                }, Math.round(stepMs * 1.1));
                hopTimersRef.current.push(finishTimer);
              }
            }, idx * stepMs);
            hopTimersRef.current.push(t);
          });
        }
      }

      if (!prev.inJail && curr.inJail) {
        setJailSlam({ key: Date.now(), playerName: curr.name });
        soundFX.jailSlam(muted);
        vibrateDevice([120, 60, 180]);
        if (!skipAnimations) {
          setScreenShaking(true);
          setTimeout(() => setScreenShaking(false), 450);
        }
        setTimeout(() => setJailSlam(null), 1300);
      }

      if (prev.position !== curr.position && BOARD_DATA[curr.position]?.type === 'tax') {
        vibrateDevice([80, 45, 80]);
      }
    });

    // Cek perubahan saldo: jika ada pengirim (-) & penerima (+), terbangkan koin antar kartu pemain!
    const deltas = currPlayers
      .map((curr, idx) => {
        const prev = prevPlayers.find((p) => p.id === curr.id);
        return prev ? { player: curr, idx, diff: curr.balance - prev.balance } : null;
      })
      .filter((d) => d && d.diff !== 0);

    if (deltas.length > 0) {
      const payer = deltas.find((d) => d.diff < 0);
      const receiver = deltas.find((d) => d.diff > 0);

      if (payer && receiver) {
        soundFX.coin(muted, false);
        const landedTile = BOARD_DATA[payer.player.position];
        setRentTransfer({
          key: Date.now(),
          fromIdx: payer.idx,
          toIdx: receiver.idx,
          payerName: payer.player.name,
          receiverName: receiver.player.name,
          amount: Math.min(Math.abs(payer.diff), receiver.diff),
          tileName: landedTile?.name ?? '',
        });
        setTimeout(() => setRentTransfer(null), 1750);
      } else {
        const primary = deltas.find((d) => d.player.id === activePlayer?.id) ?? deltas[0];
        const positive = primary.diff > 0;
        soundFX.coin(muted, positive);
        setCoinBurst({
          key: Date.now(),
          positive,
          label: `${primary.player.name} ${positive ? '+' : '-'}${formatCurrency(Math.abs(primary.diff))}`,
        });
        setTimeout(() => setCoinBurst(null), 1350);
      }
    }

    prevPlayersRef.current = currPlayers;
  }, [state.players, state.phase, activePlayer?.id, animSpeed, skipAnimations, muted, clearHopTimers]);

  // Deteksi properti baru dibeli -> Cap "MILIKMU!" + Zoom Selebrasi (maks 1,8 detik, bisa dilewati)
  useEffect(() => {
    const prevProps = prevPropsRef.current;
    const currProps = state.properties;

    for (const [idxStr, prop] of Object.entries(currProps ?? {})) {
      if (prop?.ownerId && !prevProps?.[idxStr]?.ownerId) {
        const tileIndex = Number(idxStr);
        const tile = BOARD_DATA[tileIndex];
        const owner = state.players.find((p) => p.id === prop.ownerId);
        if (tile && owner) {
          soundFX.soldStamp(muted);
          setSoldStamp({
            key: Date.now(),
            tileName: tile.name,
            ownerName: owner.name,
          });
          if (!skipAnimations) {
            if (purchaseTimerRef.current) clearTimeout(purchaseTimerRef.current);
            setPurchaseCelebration({
              key: Date.now(),
              tileIndex,
              tileName: tile.name,
              ownerName: owner.name,
              ownerColor: owner.color,
            });
            purchaseTimerRef.current = setTimeout(() => {
              setPurchaseCelebration(null);
              purchaseTimerRef.current = null;
            }, 1750);
          }
          setTimeout(() => setSoldStamp(null), 1400);
        }
        break;
      }
    }

    prevPropsRef.current = currProps;
  }, [state.properties, state.players, muted, skipAnimations]);

  // Banner pergantian giliran
  useEffect(() => {
    if (
      state.phase !== GAME_PHASES.SETUP &&
      state.phase !== GAME_PHASES.GAME_OVER &&
      state.turnNumber !== prevTurnRef.current &&
      activePlayer
    ) {
      prevTurnRef.current = state.turnNumber;
      setTurnBanner({
        key: Date.now(),
        playerName: activePlayer.name,
        color: activePlayer.color,
      });
      soundFX.turnBanner(muted);
      const t = setTimeout(() => setTurnBanner(null), 1550);
      return () => clearTimeout(t);
    }
  }, [state.turnNumber, state.phase, activePlayer, muted]);

  // Suara kartu flip & kemenangan
  useEffect(() => {
    if (prevPhaseRef.current !== state.phase) {
      if (state.phase === GAME_PHASES.CARD_RESOLUTION) {
        soundFX.cardFlip(muted);
      } else if (state.phase === GAME_PHASES.GAME_OVER) {
        soundFX.victory(muted);
      }
      prevPhaseRef.current = state.phase;
    }
  }, [state.phase, muted]);

  const triggerAnimatedRoll = useCallback(() => {
    if (isAnimating) return;
    const dice = rollTwoDice();

    if (skipAnimations) {
      soundFX.diceRoll(muted);
      actions.rollDice(dice);
      return;
    }

    const rollDuration = animSpeed === 'fast' ? 380 : 950;
    setRollingTargetDice(dice);
    setIsRollingDice(true);
    soundFX.diceRoll(muted);

    setTimeout(() => {
      setIsRollingDice(false);
      actions.rollDice(dice);
    }, rollDuration);
  }, [isAnimating, skipAnimations, animSpeed, muted, actions]);

  const cycleAnimSpeed = useCallback(() => {
    setAnimSpeed((prev) =>
      prev === 'normal' ? 'fast' : prev === 'fast' ? 'skip' : 'normal'
    );
  }, []);

  const cycleGraphicsQuality = useCallback(() => {
    setGraphicsQuality((prev) =>
      prev === 'low' ? 'medium' : prev === 'medium' ? 'high' : 'low'
    );
  }, []);

  return {
    muted,
    toggleMute: () => setMuted((m) => !m),
    musicEnabled,
    toggleMusic: () => setMusicEnabled((e) => !e),
    viewMode,
    toggleViewMode: () => setViewMode((v) => (v === '3d' ? '2d' : '3d')),
    graphicsQuality,
    cycleGraphicsQuality,
    animSpeed,
    skipAnimations,
    cycleAnimSpeed,
    isAnimating,
    isRollingDice,
    rollingTargetDice,
    hoppingPlayerId,
    highlightedTileIndex,
    displayPositions,
    turnBanner,
    soldStamp,
    purchaseCelebration,
    skipPurchaseCelebration,
    coinBurst,
    rentTransfer,
    doubleBurst,
    jailSlam,
    screenShaking,
    triggerAnimatedRoll,
  };
}
