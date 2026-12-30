import { useCallback, useMemo, useReducer } from 'react';
import {
  canPlayerEndTurn,
  canPlayerRoll,
  getActivePlayer,
} from '../game/turnManagement.js';
import { GAME_ACTIONS, gameReducer } from '../state/gameReducer.js';
import { createSetupState } from '../state/gameState.js';

/**
 * Hook terpusat yang menghubungkan komponen UI dengan Game State & Game Domain.
 * Acuan: ARCHITECTURE.md Bagian 2.2 & 4
 */
export function useGameLogic() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createSetupState);

  const activePlayer = useMemo(() => getActivePlayer(state), [state]);
  const canRoll = useMemo(() => canPlayerRoll(state), [state]);
  const canEndTurn = useMemo(() => canPlayerEndTurn(state), [state]);

  const startGame = useCallback((players, options = {}) => {
    dispatch({ type: GAME_ACTIONS.START_GAME, payload: { players, options } });
  }, []);

  const rollDice = useCallback((forcedDice = null) => {
    dispatch({
      type: GAME_ACTIONS.ROLL_DICE,
      payload: forcedDice ? { dice: forcedDice } : {},
    });
  }, []);

  const buyProperty = useCallback(() => {
    dispatch({ type: GAME_ACTIONS.BUY_PROPERTY });
  }, []);

  const skipProperty = useCallback(() => {
    dispatch({ type: GAME_ACTIONS.SKIP_PROPERTY });
  }, []);

  const auctionBid = useCallback((amount) => {
    dispatch({ type: GAME_ACTIONS.AUCTION_BID, payload: { amount } });
  }, []);

  const auctionPass = useCallback(() => {
    dispatch({ type: GAME_ACTIONS.AUCTION_PASS });
  }, []);

  const resolveStockMarket = useCallback((choice, forcedDice = null) => {
    dispatch({
      type: GAME_ACTIONS.RESOLVE_STOCK_MARKET,
      payload: forcedDice ? { choice, dice: forcedDice } : { choice },
    });
  }, []);

  const resolveCard = useCallback(() => {
    dispatch({ type: GAME_ACTIONS.RESOLVE_CARD });
  }, []);

  const jailPayFine = useCallback(() => {
    dispatch({ type: GAME_ACTIONS.JAIL_PAY_FINE });
  }, []);

  const jailUseCard = useCallback(() => {
    dispatch({ type: GAME_ACTIONS.JAIL_USE_CARD });
  }, []);

  const jailRollDoubles = useCallback((forcedDice = null) => {
    dispatch({
      type: GAME_ACTIONS.JAIL_ROLL_DOUBLES,
      payload: forcedDice ? { dice: forcedDice } : {},
    });
  }, []);

  const buildHouse = useCallback((tileIndex) => {
    dispatch({ type: GAME_ACTIONS.BUILD_HOUSE, payload: { tileIndex } });
  }, []);

  const sellBuilding = useCallback((tileIndex) => {
    dispatch({ type: GAME_ACTIONS.SELL_BUILDING, payload: { tileIndex } });
  }, []);

  const mortgageProperty = useCallback((tileIndex) => {
    dispatch({ type: GAME_ACTIONS.MORTGAGE_PROPERTY, payload: { tileIndex } });
  }, []);

  const redeemProperty = useCallback((tileIndex) => {
    dispatch({ type: GAME_ACTIONS.REDEEM_PROPERTY, payload: { tileIndex } });
  }, []);

  const resolveInsolvency = useCallback(() => {
    dispatch({ type: GAME_ACTIONS.RESOLVE_INSOLVENCY });
  }, []);

  const declareBankruptcy = useCallback(() => {
    dispatch({ type: GAME_ACTIONS.DECLARE_BANKRUPTCY });
  }, []);

  const endTurn = useCallback(() => {
    dispatch({ type: GAME_ACTIONS.END_TURN });
  }, []);

  const resetGame = useCallback(() => {
    dispatch({ type: GAME_ACTIONS.RESET_TO_SETUP });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: GAME_ACTIONS.CLEAR_ERROR });
  }, []);

  return {
    state,
    activePlayer,
    canRoll,
    canEndTurn,
    actions: {
      startGame,
      rollDice,
      buyProperty,
      skipProperty,
      auctionBid,
      auctionPass,
      resolveStockMarket,
      resolveCard,
      jailPayFine,
      jailUseCard,
      jailRollDoubles,
      buildHouse,
      sellBuilding,
      mortgageProperty,
      redeemProperty,
      resolveInsolvency,
      declareBankruptcy,
      endTurn,
      resetGame,
      clearError,
    },
  };
}
