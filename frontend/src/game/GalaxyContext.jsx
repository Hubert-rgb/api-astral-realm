import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  connectToGalaxy,
  getAllShips,
  getBuildingTypes,
  getGalaxyPoints,
  getPlanetPoints,
  getTimeLeftInCycle,
  getTimerActions,
} from '../api/endpoints';
import { describeError } from '../api/client';
import { periodHours } from '../data/gameRules';

const POLL_MS = 5000;
const GalaxyContext = createContext(null);

/**
 * Loads and keeps fresh everything the galaxy screen needs. The backend has no push channel,
 * so state is polled every few seconds and right after every action (`refresh()`).
 */
export function GalaxyProvider({ galaxy, user, children }) {
  const galaxyId = galaxy.id;
  const [planets, setPlanets] = useState(null);
  const [galaxyPoints, setGalaxyPoints] = useState(null);
  const [myPlanetPoints, setMyPlanetPoints] = useState({});
  const [myShips, setMyShips] = useState([]);
  const [timerActions, setTimerActions] = useState([]);
  const [buildingTypes, setBuildingTypes] = useState([]);
  const [cycleSecondsLeft, setCycleSecondsLeft] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const busy = useRef(false);

  const userId = user.id;
  const cycleLength = periodHours(galaxy.periodType) * 3600;

  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      // connectToGalaxy joins on the first visit and afterwards just returns the planets.
      const galaxyPlanets = (await connectToGalaxy(userId, galaxyId)) || [];
      galaxyPlanets.sort((a, b) => a.id - b.id);
      setPlanets(galaxyPlanets);

      const mine = galaxyPlanets.filter((p) => Number(p.user) === Number(userId));
      const [points, pointsByPlanet, ships, actions, seconds] = await Promise.all([
        getGalaxyPoints(userId, galaxyId).catch(() => null),
        Promise.all(mine.map((p) => getPlanetPoints(p.id).then((pp) => [p.id, pp]).catch(() => [p.id, null]))),
        getAllShips().catch(() => []),
        getTimerActions(galaxyId).catch(() => []),
        getTimeLeftInCycle(galaxyId).catch(() => null),
      ]);
      setGalaxyPoints(points || null);
      setMyPlanetPoints(Object.fromEntries(pointsByPlanet));
      setMyShips((ships || []).filter((s) => Number(s.user) === Number(userId)));
      setTimerActions(actions || []);
      if (seconds != null && Number.isFinite(Number(seconds))) {
        // clamp: the endpoint can drift outside one cycle while the server timer runs in debug speed
        setCycleSecondsLeft(Math.min(cycleLength, Math.max(0, Number(seconds))));
      }
      setError('');
      setVersion((v) => v + 1);
    } catch (err) {
      setError(describeError(err));
      setPlanets((current) => current ?? []);
    } finally {
      busy.current = false;
    }
  }, [galaxyId, userId, cycleLength]);

  useEffect(() => {
    getBuildingTypes()
      .then(setBuildingTypes)
      .catch(() => setBuildingTypes([]));
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  // local one-second countdown between polls
  useEffect(() => {
    const id = setInterval(() => setCycleSecondsLeft((s) => (s == null ? s : Math.max(0, s - 1))), 1000);
    return () => clearInterval(id);
  }, []);

  const value = useMemo(() => {
    const myPlanets = (planets || []).filter((p) => Number(p.user) === Number(userId));
    const planetById = Object.fromEntries((planets || []).map((p) => [p.id, p]));
    const totals = Object.values(myPlanetPoints).reduce(
      (acc, pp) => {
        if (!pp) return acc;
        acc.industry += Number(pp.industryPoints) || 0;
        acc.industryIncome += Number(pp.industryPointsIncome) || 0;
        acc.storage += Number(pp.totalStorageSize) || 0;
        return acc;
      },
      { industry: 0, industryIncome: 0, storage: 0 },
    );
    return {
      galaxy,
      galaxyId: Number(galaxyId),
      cycleLength,
      user,
      planets,
      planetById,
      myPlanets,
      myPlanetPoints,
      myShips,
      galaxyPoints,
      timerActions,
      buildingTypes,
      cycleSecondsLeft,
      totals,
      error,
      version,
      refresh,
    };
  }, [planets, myPlanetPoints, myShips, galaxyPoints, timerActions, buildingTypes, cycleSecondsLeft, error, version, refresh, galaxy, galaxyId, cycleLength, user, userId]);

  return <GalaxyContext.Provider value={value}>{children}</GalaxyContext.Provider>;
}

export function useGalaxy() {
  const ctx = useContext(GalaxyContext);
  if (!ctx) throw new Error('useGalaxy must be used inside <GalaxyProvider>');
  return ctx;
}
