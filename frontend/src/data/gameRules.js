/**
 * Game rules mirrored from the backend so the UI can explain them and show prices
 * before the player clicks. Source of truth stays on the server:
 *  - prices:   PurchaseInterface.getPrice implementations + resources/game.properties
 *  - types:    enumTypes/*.java
 *  - texts:    "Astral Realms" + "Astral Realms (design)" documents
 */

/** game.properties → levelCostMultiplier / armyCost */
export const LEVEL_COST_MULTIPLIER = 1.5;
export const ARMY_COST = 10;

/** PeriodType.java — hours per cycle */
export const PERIOD_TYPES = [
  { id: 'FAST', label: 'Fast', hours: 1, hint: '1 h cycle — quick test games' },
  { id: 'MODERATE', label: 'Moderate', hours: 5, hint: '5 h cycle' },
  { id: 'SLOW', label: 'Slow', hours: 24, hint: '24 h cycle — classic 30 day game' },
];
export const periodHours = (periodType) => PERIOD_TYPES.find((p) => p.id === periodType)?.hours ?? 1;

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;

/** PlanetType.java */
export const PLANET_TYPES = {
  SMALL: { label: 'Small', defaultDefence: 10, storage: 25, harbour: 3, garrison: 3, scale: 0.8 },
  MEDIUM: { label: 'Medium', defaultDefence: 15, storage: 30, harbour: 4, garrison: 4, scale: 1 },
  BIG: { label: 'Big', defaultDefence: 20, storage: 35, harbour: 5, garrison: 5, scale: 1.25 },
};

/** The previous web client only lets a new player start on a SMALL planet — kept as the starting rule. */
export const STARTING_PLANET_TYPE = 'SMALL';

/**
 * Building descriptions (design document: Fabryka, Centrum badawcze, Magazyn, Stocznia, Port, Garnizon, Działka).
 * `volume` comes from BuildingType.java and means what is added per level.
 */
export const BUILDINGS = {
  INDUSTRY: {
    label: 'Factory',
    description: 'Produces industry points — the resource used to build and upgrade everything on the planet.',
    effect: (v) => `+${v} industry produce per level`,
  },
  SCIENCE: {
    label: 'Research Center',
    description: 'Produces science points, shared by your whole empire and spent on science cards.',
    effect: (v) => `+${v} science produce per level`,
  },
  STORAGE: {
    label: 'Storage',
    description: 'Lets the planet keep more industry points. Science points are not stored here.',
    effect: (v) => `+${v} storage capacity per level`,
  },
  SHIP_YARD: {
    label: 'Shipyard',
    description: 'Builds transport ships. Ships are built at the shipyard level of the planet they are on.',
    effect: () => '+1 shipyard level',
  },
  HARBOUR: {
    label: 'Harbour',
    description: 'Docks for transport ships. Every planet starts with a few free slots.',
    effect: (v) => `+${v} ship slots per level`,
  },
  ATTACK: {
    label: 'Garrison',
    description: 'Trains and houses military divisions. Each level unlocks a stronger division level.',
    effect: (v) => `+${v} garrison capacity per level`,
  },
  DEFENSE: {
    label: 'Planetary Shield',
    description: 'Barriers and turrets that raise the defence of the planet against attacks.',
    effect: (v) => `+${v} defence per level`,
  },
};

/**
 * The backend currently has no production strategy for DEFENSE and ATTACK buildings
 * (commented out in BuildingPurchase.updatePointsIncome), so finishing one throws inside the
 * galaxy timer and stops the game clock. They are shown but locked until the server supports them.
 */
export const LOCKED_BUILDINGS = {
  DEFENSE: 'Not finished on the server yet — completing it would stop the galaxy clock.',
  ATTACK: 'Not finished on the server yet — completing it would stop the galaxy clock.',
};

/** ShipType.java + design document ship roles */
export const SHIPS = {
  INDUSTRY_CARGO: {
    label: 'Trade Freighter',
    description: 'Carries industry points between planets. Takes a harbour slot on the planet it flies to.',
  },
  ATTACK_CARGO: {
    label: 'Troop Carrier',
    description: 'Carries army divisions into battle. Keeps its harbour slot at home so it can return after a lost fight.',
  },
};

/** AttackType.java + mechanics document */
export const ATTACK_TYPES = {
  BATTLE: {
    label: 'Battle',
    description: 'Conquer a planet of another player. Attack × random(±20%) must beat defence × random(+0–30%).',
  },
  PILLAGE: {
    label: 'Pillage',
    description: 'Take part of the resources without taking the planet. Weaker defence, all losses halved.',
  },
  COLONISATION: {
    label: 'Colonisation',
    description: 'Take over a neutral planet defended only by its native army.',
  },
};

/** PurchaseStatus.java */
export const PURCHASE_STATUS = {
  OK: { ok: true, text: 'Order accepted' },
  MAX_LEVEL: { ok: false, text: 'Maximum level reached' },
  NOT_ENOUGH_SPACE: { ok: false, text: 'Not enough space on this planet' },
  NOT_ENOUGH_POINTS: { ok: false, text: 'Not enough industry points' },
  NOT_ENOUGH_SHIP_YARD_LEVEL: { ok: false, text: 'Shipyard level too low' },
};

/** ShipLoadStatus.java */
export const LOAD_STATUS = {
  EVERYTHING_LOADED: { ok: true, text: 'Cargo transferred' },
  NOTHING_LOAD: { ok: false, text: 'Not enough room or cargo' },
  NOT_EVERYTHING_LOAD: { ok: false, text: 'Only part of the cargo was transferred' },
  TRAVELLING: { ok: false, text: 'The ship is travelling' },
  IN_BUILD: { ok: false, text: 'The ship is still being built' },
};

/** Price formulas copied from the backend getPrice() methods. */
export const prices = {
  /** BuildingPurchase.getPrice — computed with the level the building has *before* the purchase. */
  building: (buildingPrice, currentLevel) => buildingPrice * LEVEL_COST_MULTIPLIER * currentLevel,
  /** ShipPurchase.getPrice */
  ship: (shipPrice, capacityLevel) => shipPrice * LEVEL_COST_MULTIPLIER * capacityLevel,
  /** ArmyPurchase.getPrice — `level` is the level of the divisions bought / being upgraded */
  army: (level, amount) => level * amount * LEVEL_COST_MULTIPLIER * ARMY_COST,
};

/** Which attack types make sense against a target planet (frontend guard, backend decides the outcome). */
export function allowedAttackTypes(targetPlanet, userId) {
  if (!targetPlanet) return [];
  if (['BEFORE_ATTACK', 'UNDER_ATTACK', 'AFTER_ATTACK'].includes(targetPlanet.planetStatus)) return [];
  if (targetPlanet.user == null) return ['COLONISATION', 'PILLAGE'];
  if (Number(targetPlanet.user) === Number(userId)) return [];
  return ['BATTLE', 'PILLAGE'];
}

/** Sum of divisions in an army map {"1": n, ...} — ArmyController.getArmySize */
export const armySize = (army = {}) => Object.values(army).reduce((sum, n) => sum + Number(n || 0), 0);

/** Weighted value of an army map — ArmyController.getArmyValue */
export const armyValue = (army = {}) =>
  Object.entries(army).reduce((sum, [level, n]) => sum + Number(level) * Number(n || 0), 0);

/** Army map keys sorted numerically ("1".."4"). */
export const armyLevels = (army = {}) =>
  Object.keys(army)
    .map(Number)
    .sort((a, b) => a - b);

export const PLANET_STATUS_LABEL = {
  CLAIMED: 'Claimed',
  UNCLAIMED: 'Neutral',
  BEFORE_ATTACK: 'Fleet incoming',
  UNDER_ATTACK: 'Under attack',
  AFTER_ATTACK: 'Protected (after battle)',
};

export const TIMER_ACTION_LABEL = {
  BATTLE: 'Battle',
  INDUSTRY_CARGO: 'Freighter arriving',
  ATTACK_CARGO: 'Fleet arriving',
  BUILDING: 'Construction',
  SHIP: 'Ship construction',
  PLANET_STATUS_AFTER_ATTACK: 'Protection ends',
};
