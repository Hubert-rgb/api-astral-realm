import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { getGalaxies, getGalaxyPoints } from '../api/endpoints';
import { describeError } from '../api/client';
import { GalaxyProvider, useGalaxy } from '../game/GalaxyContext';
import GalaxyMap from '../game/GalaxyMap';
import EmpirePanel from '../game/EmpirePanel';
import PlanetModal from '../game/planet/PlanetModal';
import Navbar from '../components/Navbar';
import Stat from '../components/Stat';
import Button from '../components/ui/Button';
import Frame from '../components/ui/Frame';
import LoadingScreen from '../components/ui/LoadingScreen';
import { fmt, fmtDuration } from '../game/format';
import { STARTING_PLANET_TYPE } from '../data/gameRules';
import '../game/galaxy.css';

/**
 * Checks the galaxy exists and that the player may enter before calling connectToGalaxy —
 * the backend would otherwise add a commander to a galaxy that is already full.
 */
export default function GalaxyPage() {
  const { galaxyId } = useParams();
  const { user } = useAuth();
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    Promise.all([getGalaxies(), getGalaxyPoints(user.id, galaxyId).catch(() => null)])
      .then(([galaxies, points]) => {
        if (cancelled) return;
        const galaxy = galaxies.find((g) => String(g.id) === String(galaxyId));
        if (!galaxy) return setState({ status: 'missing' });
        const member = Boolean(points && points.id);
        if (!member && galaxy.userNumber >= galaxy.maximalUserNumber) return setState({ status: 'full', galaxy });
        setState({ status: 'ready', galaxy });
      })
      .catch((err) => !cancelled && setState({ status: 'error', message: describeError(err) }));
    return () => {
      cancelled = true;
    };
  }, [galaxyId, user.id]);

  if (state.status === 'loading') return <LoadingScreen label="Warping to the galaxy…" />;
  if (state.status !== 'ready') {
    const message = {
      missing: 'This galaxy does not exist.',
      full: `“${state.galaxy?.galaxyName}” is full — all commander seats are taken.`,
      error: state.message,
    }[state.status];
    return (
      <div className="loading-screen">
        <Frame innerClassName="notice">
          <p>{message}</p>
          <Button to="/">Back to galaxies</Button>
        </Frame>
      </div>
    );
  }

  return (
    <GalaxyProvider galaxy={state.galaxy} user={user}>
      <GalaxyScreen />
    </GalaxyProvider>
  );
}

function GalaxyScreen() {
  const { galaxy, user, planets, planetById, myPlanets, totals, galaxyPoints, cycleSecondsLeft, error } = useGalaxy();
  const [selectedId, setSelectedId] = useState(null);
  const [focusId, setFocusId] = useState(null);
  const selected = selectedId != null ? planetById[selectedId] : null;
  const needsStart = planets && myPlanets.length === 0;

  if (!planets) return <LoadingScreen label="Charting the stars…" />;

  return (
    <div className="galaxy-screen">
      <Navbar
        playerName={user.displayName}
        center={
          <>
            <Stat
              type="industry"
              variant="storage"
              value={fmt(totals.industry)}
              sub={`+${fmt(totals.industryIncome, 1)}`}
              title="Industry points stored on your planets (+ produced per cycle)"
            />
            <Stat
              type="science"
              variant="storage"
              value={fmt(galaxyPoints?.sciencePoints)}
              sub={`+${fmt(galaxyPoints?.sciencePointsIncome, 1)}`}
              title="Science points of your empire (+ produced per cycle)"
            />
            <Stat
              type="time"
              value={cycleSecondsLeft == null ? '–' : fmtDuration(cycleSecondsLeft)}
              title="Time left in the current cycle"
            />
          </>
        }
        actions={
          <Button small to="/">
            Exit
          </Button>
        }
      />

      <GalaxyMap
        planets={planets}
        userId={user.id}
        selectedId={selectedId}
        focusId={focusId}
        highlightStart={needsStart}
        onSelect={(planet) => setSelectedId(planet.id)}
      />

      <EmpirePanel
        onOpenPlanet={(id) => {
          setFocusId(id);
          setSelectedId(id);
        }}
      />

      <div className="galaxy-title">
        <span className="muted">Galaxy</span> {galaxy.galaxyName}
      </div>

      {needsStart && (
        <div className="start-hint" role="status">
          Choose your home world: pick a glowing <strong>{STARTING_PLANET_TYPE.toLowerCase()}</strong> neutral planet and
          claim it.
        </div>
      )}

      {error && (
        <div className="connection-error" role="alert">
          {error}
        </div>
      )}

      <div className="map-legend" aria-hidden="true">
        <span className="legend legend--mine">Yours</span>
        <span className="legend legend--enemy">Other commanders</span>
        <span className="legend legend--neutral">Neutral</span>
      </div>

      <PlanetModal planet={selected} onClose={() => setSelectedId(null)} onOpenPlanet={setSelectedId} />
    </div>
  );
}
