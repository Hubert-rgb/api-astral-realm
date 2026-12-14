import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { createGalaxy, getGalaxies, getGalaxyPoints } from '../api/endpoints';
import { describeError } from '../api/client';
import Navbar from '../components/Navbar';
import Frame from '../components/ui/Frame';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Stepper from '../components/ui/Stepper';
import { MAX_PLAYERS, MIN_PLAYERS, PERIOD_TYPES } from '../data/gameRules';
import './pages.css';

export default function MenuPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [galaxies, setGalaxies] = useState(null);
  const [memberOf, setMemberOf] = useState({});
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    try {
      setError('');
      const list = await getGalaxies();
      setGalaxies(list);
      // GalaxyPoints exist only for galaxies the player already joined.
      const entries = await Promise.all(
        list.map((g) =>
          getGalaxyPoints(user.id, g.id)
            .then((points) => [g.id, Boolean(points && points.id)])
            .catch(() => [g.id, false]),
        ),
      );
      setMemberOf(Object.fromEntries(entries));
    } catch (err) {
      setError(describeError(err));
      setGalaxies([]);
    }
  }, [user.id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <Navbar
        playerName={user.displayName}
        actions={
          <Button small onClick={() => signOut().then(() => navigate('/login'))}>
            Sign out
          </Button>
        }
      />
      <main className="menu">
        <Frame className="menu__panel" innerClassName="menu__inner">
          <header className="menu__header">
            <h1>Galaxies</h1>
            <Button small onClick={load} title="Refresh the list">
              ↻ Refresh
            </Button>
          </header>

          <Frame variant="thin small" className="galaxy-table-frame">
            {galaxies === null ? (
              <div className="empty">Scanning the sky…</div>
            ) : galaxies.length === 0 ? (
              <div className="empty">{error || 'No galaxies yet. Create the first one!'}</div>
            ) : (
              <table className="galaxy-table">
                <thead>
                  <tr>
                    <th>Galaxy</th>
                    <th>Commanders</th>
                    <th>Cycle</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {galaxies.map((g) => {
                    const member = memberOf[g.id];
                    const full = g.userNumber >= g.maximalUserNumber;
                    return (
                      <tr key={g.id}>
                        <td className="galaxy-table__name">{g.galaxyName}</td>
                        <td>
                          <PlayerDots used={g.userNumber} max={g.maximalUserNumber} />
                          <span className="muted">
                            {' '}
                            {g.userNumber}/{g.maximalUserNumber}
                          </span>
                        </td>
                        <td className="muted">{PERIOD_TYPES.find((p) => p.id === g.periodType)?.label || g.periodType}</td>
                        <td className="galaxy-table__action">
                          {member ? (
                            <Button small variant="primary" to={`/galaxy/${g.id}`}>
                              Enter
                            </Button>
                          ) : (
                            <Button small to={full ? undefined : `/galaxy/${g.id}`} disabled={full} title={full ? 'Galaxy is full' : 'Join'}>
                              {full ? 'Full' : 'Join'}
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </Frame>

          <div className="menu__footer">
            <Button variant="primary" onClick={() => setCreating(true)}>
              New galaxy
            </Button>
          </div>
        </Frame>
      </main>

      <CreateGalaxyModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(galaxyId) => navigate(`/galaxy/${galaxyId}`)}
      />
    </>
  );
}

function PlayerDots({ used, max }) {
  return (
    <span className="player-dots" aria-hidden="true">
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < used ? 'player-dots__on' : ''} />
      ))}
    </span>
  );
}

function CreateGalaxyModal({ open, onClose, onCreated }) {
  const [galaxyName, setGalaxyName] = useState('');
  const [maximalUserNumber, setMaximalUserNumber] = useState(MIN_PLAYERS);
  const [periodType, setPeriodType] = useState('FAST');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!galaxyName.trim()) return;
    setBusy(true);
    setError('');
    try {
      const planets = await createGalaxy({ galaxyName: galaxyName.trim(), maximalUserNumber, periodType });
      const galaxyId = planets?.[0]?.galaxy;
      if (galaxyId == null) throw new Error('The server did not return the new galaxy.');
      onCreated(galaxyId);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Create new galaxy!" width="560px">
      <form className="create-galaxy" onSubmit={submit}>
        <span className="input-frame">
          <input
            className="input"
            placeholder="Enter the galaxy name"
            value={galaxyName}
            onChange={(e) => setGalaxyName(e.target.value)}
            maxLength={60}
            autoFocus
            required
            aria-label="Galaxy name"
          />
        </span>

        <div className="create-galaxy__row">
          <span className="field__label">Pick the maximal number of players</span>
          <Stepper
            value={maximalUserNumber}
            onChange={setMaximalUserNumber}
            min={MIN_PLAYERS}
            max={MAX_PLAYERS}
            label="Maximal number of players"
          />
        </div>

        <fieldset className="create-galaxy__row period-picker">
          <legend className="field__label">Game speed</legend>
          <div className="period-picker__options">
            {PERIOD_TYPES.map((p) => (
              <label key={p.id} className={`period-option ${periodType === p.id ? 'is-active' : ''}`}>
                <input type="radio" name="periodType" value={p.id} checked={periodType === p.id} onChange={() => setPeriodType(p.id)} />
                <strong>{p.label}</strong>
                <small>{p.hint}</small>
              </label>
            ))}
          </div>
        </fieldset>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" variant="primary" disabled={busy || !galaxyName.trim()}>
          {busy ? 'Generating planets…' : 'Create Galaxy'}
        </Button>
      </form>
    </Modal>
  );
}
