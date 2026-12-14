import { useEffect, useState } from 'react';
import { getBuildings, getDockedShips, getPlanetPoints } from '../../api/endpoints';
import { describeError } from '../../api/client';

/** Planet points, buildings and docked ships of one planet, reloaded on every galaxy refresh. */
export default function usePlanetDetails(planet, version, { withShips }) {
  const [details, setDetails] = useState({ loading: true });
  const planetId = planet?.id;

  useEffect(() => {
    if (planetId == null) return undefined;
    let cancelled = false;
    Promise.all([
      getPlanetPoints(planetId).catch(() => null),
      getBuildings(planetId).catch(() => []),
      withShips ? getDockedShips('INDUSTRY_CARGO', planetId).catch(() => []) : [],
      withShips ? getDockedShips('ATTACK_CARGO', planetId).catch(() => []) : [],
    ])
      .then(([points, buildings, industryShips, attackShips]) => {
        if (cancelled) return;
        setDetails({ loading: false, points, buildings: buildings || [], industryShips, attackShips, error: '' });
      })
      .catch((err) => !cancelled && setDetails((d) => ({ ...d, loading: false, error: describeError(err) })));
    return () => {
      cancelled = true;
    };
  }, [planetId, version, withShips]);

  return details;
}
