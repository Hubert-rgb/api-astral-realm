/**
 * Every call the frontend makes to the Astral Realms backend (repository api-astral-realm).
 *
 * Each function maps 1:1 onto an existing Spring controller method. The comment above it
 * names that method, the HTTP verb + path and the exact JSON keys it reads, so the frontend
 * never asks for something the backend does not implement. The backend casts JSON values
 * with `(int) jsonInput.get(...)`, therefore numeric fields are always sent as numbers.
 */
import { http } from './client';

const int = (value) => Math.trunc(Number(value));
const data = (promise) => promise.then((response) => response.data);

/* ------------------------------------------------------------------ users */

/** UserController.loginUser — POST /user-controller/users {displayName, firebaseUId} → User */
export const loginUser = (displayName, firebaseUId) =>
  data(http.post('/user-controller/users', { displayName, firebaseUId }));

/* --------------------------------------------------------------- galaxies */

/** GalaxyController.getGalaxies — GET /galaxy-controller/galaxies → Galaxy[] */
export const getGalaxies = () => data(http.get('/galaxy-controller/galaxies'));

/**
 * GalaxyController.galaxyInit — POST /galaxy-controller/galaxies
 * {maximalUserNumber, galaxyName, periodType: FAST|MODERATE|SLOW} → Planet[] (planet.galaxy = galaxy id)
 */
export const createGalaxy = ({ galaxyName, maximalUserNumber, periodType }) =>
  data(
    http.post('/galaxy-controller/galaxies', {
      galaxyName,
      maximalUserNumber: int(maximalUserNumber),
      periodType,
    }),
  );

/**
 * GalaxyController.connectToGalaxy — POST /galaxy-controller/users/{userId}/galaxies/{galaxyId}
 * Joins the galaxy on the first call (creates GalaxyPoints), afterwards it only returns the planets.
 */
export const connectToGalaxy = (userId, galaxyId) =>
  data(http.post(`/galaxy-controller/users/${int(userId)}/galaxies/${int(galaxyId)}`));

/** GalaxyController.getGalaxyById — GET /galaxy-controller/galaxies/{galaxyId} → Planet[] (read only) */
export const getGalaxyPlanets = (galaxyId) => data(http.get(`/galaxy-controller/galaxies/${int(galaxyId)}`));

/** GalaxyPointsController.getGalaxyPoints — GET /galaxy-points-controller/users/{userId}/galaxies/{galaxyId} */
export const getGalaxyPoints = (userId, galaxyId) =>
  data(http.get(`/galaxy-points-controller/users/${int(userId)}/galaxies/${int(galaxyId)}`));

/** TimerEntityController.getTimeLeftInCycle — GET /timer-entity-controller/galaxy/{galaxyId} → seconds */
export const getTimeLeftInCycle = (galaxyId) => data(http.get(`/timer-entity-controller/galaxy/${int(galaxyId)}`));

/** TimerActionController.getTimerActions — GET /timer-action-controller/timer-action/galaxy/{galaxyId} */
export const getTimerActions = (galaxyId) =>
  data(http.get(`/timer-action-controller/timer-action/galaxy/${int(galaxyId)}`));

/* ---------------------------------------------------------------- planets */

/** Binder.bindPlanetToUser — POST /binder/user/{userId}/planet/{planetId} → Planet */
export const claimPlanet = (userId, planetId) => data(http.post(`/binder/user/${int(userId)}/planet/${int(planetId)}`));

/** PlanetPointsController.getPlanetPoints — GET /planet-points-controller/planets/{planetId} → PlanetPoints */
export const getPlanetPoints = (planetId) => data(http.get(`/planet-points-controller/planets/${int(planetId)}`));

/* -------------------------------------------------------------- buildings */

/** BuildingsController.getAllBuildingTypes — GET /building-controller/building-types */
export const getBuildingTypes = () => data(http.get('/building-controller/building-types'));

/** BuildingsController.getBuildingListOnPlanet — GET /building-controller/buildings/planets/{planetId} */
export const getBuildings = (planetId) => data(http.get(`/building-controller/buildings/planets/${int(planetId)}`));

/** BuildingsController.addBuilding — POST /building-controller/buildings {planetId, userId, buildingType} → PurchaseStatus */
export const buildBuilding = (planetId, userId, buildingType) =>
  data(http.post('/building-controller/buildings', { planetId: int(planetId), userId: int(userId), buildingType }));

/** BuildingsController.upgradeBuilding — PUT /building-controller/buildings/{buildingId} → PurchaseStatus */
export const upgradeBuilding = (buildingId) => data(http.put(`/building-controller/buildings/${int(buildingId)}`));

/* ------------------------------------------------------------------- army */

/** ArmyController.addArmy — POST /army-controller/army {planetId, level, amount} → PurchaseStatus */
export const buildArmy = (planetId, level, amount) =>
  data(http.post('/army-controller/army', { planetId: int(planetId), level: int(level), amount: int(amount) }));

/** ArmyController.upgradeArmy — PUT /army-controller/army {planetId, level, amount}: moves `amount` divisions level → level+1 */
export const upgradeArmy = (planetId, level, amount) =>
  data(http.put('/army-controller/army', { planetId: int(planetId), level: int(level), amount: int(amount) }));

/* ------------------------------------------------------------------ ships */

/** Ship types → controller prefix (IndustryShipController / AttackShipController). */
export const SHIP_CONTROLLERS = {
  INDUSTRY_CARGO: '/industry-ship-controller',
  ATTACK_CARGO: '/attack-ship-controller',
};

const shipBase = (shipType) => {
  const base = SHIP_CONTROLLERS[shipType];
  if (!base) throw new Error(`Unknown ship type ${shipType}`);
  return base;
};

/** ShipControllerInterface.getShipTypes — GET /industry-ship-controller/ship-types */
export const getShipTypes = () => data(http.get(`${SHIP_CONTROLLERS.INDUSTRY_CARGO}/ship-types`));

/** ShipControllerInterface.getShips — GET /industry-ship-controller/ship → every ship (all users, all statuses) */
export const getAllShips = () => data(http.get(`${SHIP_CONTROLLERS.INDUSTRY_CARGO}/ship`));

/**
 * ShipControllerInterface.getShipsByPlanetId — GET /{controller}/{shipType}/planet/{planetId}
 * Returns DOCKED ships of that type whose route ends on the planet (ShipRepository query).
 */
export const getDockedShips = (shipType, planetId) =>
  data(http.get(`${shipBase(shipType)}/${shipType}/planet/${int(planetId)}`));

/** ShipControllerInterface.buildShip — POST /{controller}/ship {shipType, planetId, userId, level} → PurchaseStatus */
export const buildShip = (shipType, planetId, userId, level = 1) =>
  data(
    http.post(`${shipBase(shipType)}/ship`, {
      shipType,
      planetId: int(planetId),
      userId: int(userId),
      level: int(level),
    }),
  );

/** ShipControllerInterface.upgradeShip — PUT /{controller}/ship/{shipId} → PurchaseStatus */
export const upgradeShip = (shipType, shipId) => data(http.put(`${shipBase(shipType)}/ship/${int(shipId)}`));

/**
 * Load body expected by the backend:
 *  - IndustryShipController.getToLoad → {"volume": n}
 *  - AttackShipController.getToLoad   → army map {"1": n1, "2": n2, ...} (every level key must be present,
 *    ArmyController.getArmySize iterates keys 1..size)
 */
const loadBody = (shipType, load) =>
  shipType === 'INDUSTRY_CARGO'
    ? { volume: int(load) }
    : Object.fromEntries(Object.entries(load).map(([level, amount]) => [String(level), int(amount)]));

/** ShipControllerInterface.loadShip — PUT /{controller}/ship/{shipId}/load → ShipLoadStatus */
export const loadShip = (shipType, shipId, load) =>
  data(http.put(`${shipBase(shipType)}/ship/${int(shipId)}/load`, loadBody(shipType, load)));

/** ShipControllerInterface.unloadShip — PUT /{controller}/ship/{shipId}/unload → ShipLoadStatus */
export const unloadShip = (shipType, shipId, load) =>
  data(http.put(`${shipBase(shipType)}/ship/${int(shipId)}/unload`, loadBody(shipType, load)));

/** ShipControllerInterface.sendShip — PUT /{controller}/ship/{shipId}/planet/{destinationPlanetId} → TravelRoute|null */
export const sendShip = (shipType, shipId, destinationPlanetId) =>
  data(http.put(`${shipBase(shipType)}/ship/${int(shipId)}/planet/${int(destinationPlanetId)}`));

/* ---------------------------------------------------------------- attacks */

/**
 * MovementController.armyMovement — POST /attack-controller/battles
 * {userId, attackPlanetId, defensePlanetId, attackShipsIdList, industryShipsIdList, attackType: BATTLE|PILLAGE|COLONISATION}
 * At least one attack ship is required (the backend takes the first one to compute the route).
 */
export const launchAttack = ({ userId, attackPlanetId, defensePlanetId, attackShipsIdList, industryShipsIdList, attackType }) =>
  data(
    http.post('/attack-controller/battles', {
      userId: int(userId),
      attackPlanetId: int(attackPlanetId),
      defensePlanetId: int(defensePlanetId),
      attackShipsIdList: attackShipsIdList.map(int),
      industryShipsIdList: industryShipsIdList.map(int),
      attackType,
    }),
  );
