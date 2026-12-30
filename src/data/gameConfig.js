/**
 * Konfigurasi ekonomi & aturan dasar Monopoli Nusantara (Indonesian Hexagon Edition — 60 Tiles).
 * Acuan: GAME_DESIGN_CONCEPT.md v1.1 & GAME_RULES.md v1.1
 */

export const GAME_CONFIG = Object.freeze({
  boardSize: 60,
  sides: 6,
  tilesPerSide: 10,
  minPlayers: 2,
  maxPlayers: 4,
  startingBalance: 20_000_000,
  startSalary: 2_000_000,
  terminalMudikBonus: 500_000,
  jailFine: 500_000,
  maxJailTurns: 3,
  maxDoublesBeforeJail: 3,
  diceCount: 2,
  diceSides: 6,
  mortgageRate: 0.5,
  mortgageRedeemRate: 0.55,
  buildingSellRate: 0.5,
  auctionStartRate: 0.5,
  maxHousesPerProperty: 4,
  hotelLevel: 5,
  taxes: {
    incomeTax: 1_500_000, // Index 4
    pbbTax: 1_000_000, // Index 27
    luxuryTax: 2_000_000, // Index 54
  },
  stationRentByCount: [0, 250_000, 500_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000],
  utilityMultiplierByCount: [0, 40_000, 100_000, 200_000],
  stockMarket: {
    safeDividend: 750_000,
    investmentTiers: [
      { minDice: 2, maxDice: 5, delta: -500_000, label: 'Koreksi Pasar' },
      { minDice: 6, maxDice: 8, delta: 750_000, label: 'Stabil Untung' },
      { minDice: 9, maxDice: 12, delta: 1_750_000, label: 'Bullish Besar' },
    ],
  },
  cornerIndices: [0, 10, 20, 30, 40, 50],
  stationIndices: [5, 15, 25, 35, 45, 55],
  utilityIndices: [12, 32, 44],
  taxIndices: [4, 27, 54],
});

export const PALETTE = Object.freeze({
  primaryBg: '#101B1B',
  secondaryBg: '#172522',
  boardSurface: '#E8DCC3',
  boardBorder: '#A88A5D',
  emerald: '#1F5C49',
  gold: '#D9B56D',
  tileWhite: '#FFFDF8',
  textPrimary: '#F8FAF8',
  textSecondary: '#94A3B8',
});

export const PROPERTY_GROUPS = Object.freeze({
  brown: { name: 'Cokelat', hex: '#8B5A3C', houseCost: 500_000 },
  light_blue: { name: 'Biru Muda', hex: '#65C9E8', houseCost: 500_000 },
  pink: { name: 'Merah Muda', hex: '#D96BB5', houseCost: 1_000_000 },
  orange: { name: 'Oranye', hex: '#EF913F', houseCost: 1_000_000 },
  red: { name: 'Merah', hex: '#E64B4B', houseCost: 1_500_000 },
  yellow: { name: 'Kuning', hex: '#E8C547', houseCost: 1_500_000 },
  green: { name: 'Hijau', hex: '#399C70', houseCost: 2_000_000 },
  dark_blue: { name: 'Biru Tua', hex: '#4268C5', houseCost: 2_000_000 },
  purple: { name: 'Ungu', hex: '#8B69CB', houseCost: 2_500_000 },
  gold: { name: 'Emas', hex: '#C99A36', houseCost: 3_000_000 },
});

export const SPECIAL_COLORS = Object.freeze({
  start: '#D9A441',
  jail: '#E8E8E8',
  free_parking: '#4B9B86',
  terminal_mudik: '#D98C42',
  go_to_jail: '#D75C54',
  stock_market: '#536EAF',
  station: '#A7A7A7',
  utility: '#6C7A89',
  chance: '#E99A45',
  community_chest: '#42A58C',
  tax: '#C95C5C',
});

/**
 * 4 pemain dummy untuk Fase 1 (Static Board UI).
 */
export const DUMMY_PLAYERS = Object.freeze([
  {
    id: 'p1',
    name: 'Nusantara 1',
    color: '#E64B4B',
    tokenLabel: 'P1',
    balance: GAME_CONFIG.startingBalance,
    position: 0,
    inJail: false,
    bankrupt: false,
    properties: [],
    getOutOfJailCards: 0,
  },
  {
    id: 'p2',
    name: 'Nusantara 2',
    color: '#4268C5',
    tokenLabel: 'P2',
    balance: GAME_CONFIG.startingBalance,
    position: 0,
    inJail: false,
    bankrupt: false,
    properties: [],
    getOutOfJailCards: 0,
  },
  {
    id: 'p3',
    name: 'Nusantara 3',
    color: '#399C70',
    tokenLabel: 'P3',
    balance: GAME_CONFIG.startingBalance,
    position: 0,
    inJail: false,
    bankrupt: false,
    properties: [],
    getOutOfJailCards: 0,
  },
  {
    id: 'p4',
    name: 'Nusantara 4',
    color: '#D9B56D',
    tokenLabel: 'P4',
    balance: GAME_CONFIG.startingBalance,
    position: 0,
    inJail: false,
    bankrupt: false,
    properties: [],
    getOutOfJailCards: 0,
  },
]);
