import { useEffect, useState } from 'react';
import { useGalaxy } from '../GalaxyContext';
import { fmt, planetName } from '../format';
import ShipIcon from '../../components/icons/ShipIcon';
import ResourceIcon from '../../components/icons/ResourceIcon';
import Button from '../../components/ui/Button';
import Stepper from '../../components/ui/Stepper';
import useAction from './useAction';
import { buildShip, getShipTypes, loadShip, sendShip, unloadShip, upgradeShip } from '../../api/endpoints';
import { SHIPS, armyLevels, armySize, prices } from '../../data/gameRules';

let shipTypesCache = null;
function useShipTypes() {
  const [types, setTypes] = useState(shipTypesCache || []);
  useEffect(() => {
    if (shipTypesCache) return;
    getShipTypes()
      .then((list) => {
        shipTypesCache = list;
        setTypes(list);
      })
      .catch(() => {});
  }, []);
  return types;
}

/** Ships docked on the planet + shipyard. Ships are built at the shipyard level of the planet. */
export default function FleetTab({ planet, details }) {
  const shipTypes = useShipTypes();
  const pp = details.points;
  const { user } = useGalaxy();
  const own = (ship) => Number(ship.user) === Number(user.id);
  const industryShips = (details.industryShips || []).filter(own);
  const attackShips = (details.attackShips || []).filter(own);

  return (
    <div className="fleet">
      <section>
        <h3 className="section-title">
          Docked ships <span className="muted">· harbour {fmt(pp?.totalHarbourLoad)}/{fmt(pp?.totalHarbourSize)}</span>
        </h3>
        {industryShips.length + attackShips.length === 0 ? (
          <div className="empty">No ships docked here. Build one below — new ships take a few cycles.</div>
        ) : (
          <ul className="ship-list">
            {[...attackShips, ...industryShips].map((ship) => (
              <ShipRow key={ship.id} ship={ship} planet={planet} planetPoints={pp} shipTypes={shipTypes} />
            ))}
          </ul>
        )}
      </section>
      <BuildShip planet={planet} planetPoints={pp} shipTypes={shipTypes} />
    </div>
  );
}

function shipLoadSize(ship) {
  return ship.shipType?.name === 'ATTACK_CARGO' ? armySize(ship.shipLoad) + (ship.industryPointsShipLoad || 0) : Number(ship.shipLoad) || 0;
}

function ShipRow({ ship, planet, planetPoints, shipTypes }) {
  const { myPlanets } = useGalaxy();
  const { run, pending } = useAction();
  const type = ship.shipType?.name;
  const typeInfo = shipTypes.find((t) => t.name === type) || ship.shipType || {};
  const [mode, setMode] = useState(null); // 'cargo' | 'send'
  const [destination, setDestination] = useState('');
  const isAttack = type === 'ATTACK_CARGO';
  const load = shipLoadSize(ship);
  const upgradeCost = prices.ship(typeInfo.shipPrice ?? 0, ship.capacityLevel);
  const canUpgrade =
    ship.capacityLevel < (typeInfo.levelNums ?? 0) && (planetPoints?.shipYardLevel ?? 0) >= ship.capacityLevel + 1;
  const destinations = myPlanets.filter((p) => p.id !== planet.id);

  return (
    <li className="ship-row">
      <div className="ship-row__main">
        <ShipIcon type={type} size={56} />
        <div className="ship-row__text">
          <strong>
            {SHIPS[type]?.label || type} #{ship.id}
          </strong>
          <span className="muted small">
            Level {ship.capacityLevel} · speed {fmt(ship.speed)} · cargo {fmt(load)}/{fmt(ship.shipCapacity)}
          </span>
          {isAttack && armySize(ship.shipLoad) > 0 && (
            <span className="small">
              <ResourceIcon type="army" size={14} />{' '}
              {armyLevels(ship.shipLoad)
                .filter((lvl) => ship.shipLoad[lvl] > 0)
                .map((lvl) => `${ship.shipLoad[lvl]}× L${lvl}`)
                .join(', ')}
            </span>
          )}
        </div>
        <div className="ship-row__buttons">
          <Button small onClick={() => setMode(mode === 'cargo' ? null : 'cargo')} aria-expanded={mode === 'cargo'}>
            {isAttack ? 'Troops' : 'Cargo'}
          </Button>
          {!isAttack && (
            <Button small onClick={() => setMode(mode === 'send' ? null : 'send')} aria-expanded={mode === 'send'} disabled={!destinations.length}>
              Send
            </Button>
          )}
          <Button
            small
            disabled={!canUpgrade || pending === 'upgrade'}
            title={canUpgrade ? undefined : 'Needs a higher shipyard level on this planet'}
            onClick={() => run('upgrade', () => upgradeShip(type, ship.id), 'Ship upgrade ordered')}
          >
            Upgrade · {fmt(upgradeCost)}
          </Button>
        </div>
      </div>

      {mode === 'cargo' &&
        (isAttack ? (
          <TroopCargo ship={ship} planetPoints={planetPoints} />
        ) : (
          <IndustryCargo ship={ship} planetPoints={planetPoints} />
        ))}

      {mode === 'send' && (
        <div className="ship-row__panel">
          <label className="field">
            <span className="field__label">Destination (your planets)</span>
            <span className="input-frame">
              <select className="input" value={destination} onChange={(e) => setDestination(e.target.value)}>
                <option value="">Choose a planet…</option>
                {destinations.map((p) => (
                  <option key={p.id} value={p.id}>
                    {planetName(p)}
                  </option>
                ))}
              </select>
            </span>
          </label>
          <Button
            variant="primary"
            disabled={!destination || pending === 'send'}
            onClick={() =>
              run(
                'send',
                async () => {
                  const route = await sendShip(type, ship.id, destination);
                  if (!route) throw new Error('The ship is not docked and cannot leave.');
                  return route;
                },
                `Freighter #${ship.id} launched`,
              )
            }
          >
            Launch
          </Button>
          <p className="muted small">The freighter takes a harbour slot at the destination.</p>
        </div>
      )}
    </li>
  );
}

function IndustryCargo({ ship, planetPoints }) {
  const { run, pending } = useAction();
  const [amount, setAmount] = useState(5);
  const free = Math.max(0, ship.shipCapacity - (Number(ship.shipLoad) || 0));
  const stored = Math.floor(Number(planetPoints?.industryPoints) || 0);
  return (
    <div className="ship-row__panel">
      <span className="field__label">Industry points</span>
      <Stepper value={amount} onChange={setAmount} min={1} max={Math.max(1, ship.shipCapacity)} label="Amount" />
      <Button
        small
        disabled={pending != null || amount > free || amount > stored}
        onClick={() => run('load', () => loadShip('INDUSTRY_CARGO', ship.id, amount), `Loaded ${amount} industry points`)}
      >
        Load
      </Button>
      <Button
        small
        disabled={pending != null || amount > (Number(ship.shipLoad) || 0)}
        onClick={() => run('unload', () => unloadShip('INDUSTRY_CARGO', ship.id, amount), `Unloaded ${amount} industry points`)}
      >
        Unload
      </Button>
      <span className="muted small">
        on planet {fmt(stored)} · free cargo {fmt(free)}
      </span>
    </div>
  );
}

function TroopCargo({ ship, planetPoints }) {
  const { run, pending } = useAction();
  const levels = armyLevels(planetPoints?.army);
  const [amounts, setAmounts] = useState(() => Object.fromEntries(levels.map((l) => [l, 0])));
  const total = Object.values(amounts).reduce((s, n) => s + n, 0);
  const free = Math.max(0, ship.shipCapacity - shipLoadSize(ship));
  // AttackShipController expects every level key (1..n) in the map
  const body = Object.fromEntries(levels.map((l) => [l, amounts[l] || 0]));
  const canLoad = levels.every((l) => (amounts[l] || 0) <= (planetPoints?.army?.[l] || 0)) && total <= free;
  const canUnload = levels.every((l) => (amounts[l] || 0) <= (ship.shipLoad?.[l] || 0));

  return (
    <div className="ship-row__panel ship-row__panel--troops">
      <table className="mini-table">
        <thead>
          <tr>
            <th>Level</th>
            <th>On planet</th>
            <th>On ship</th>
            <th>Move</th>
          </tr>
        </thead>
        <tbody>
          {levels.map((level) => (
            <tr key={level}>
              <td>L{level}</td>
              <td>{fmt(planetPoints?.army?.[level])}</td>
              <td>{fmt(ship.shipLoad?.[level] || 0)}</td>
              <td>
                <Stepper
                  value={amounts[level] || 0}
                  onChange={(v) => setAmounts((a) => ({ ...a, [level]: v }))}
                  min={0}
                  max={Math.max(planetPoints?.army?.[level] || 0, ship.shipLoad?.[level] || 0)}
                  label={`Divisions of level ${level}`}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="ship-row__panel-actions">
        <Button small disabled={!total || !canLoad || pending != null} onClick={() => run('load', () => loadShip('ATTACK_CARGO', ship.id, body), `Boarded ${total} division${total === 1 ? "" : "s"}`)}>
          Load {total || ''}
        </Button>
        <Button small disabled={!total || !canUnload || pending != null} onClick={() => run('unload', () => unloadShip('ATTACK_CARGO', ship.id, body), `Landed ${total} division${total === 1 ? "" : "s"}`)}>
          Unload {total || ''}
        </Button>
        <span className="muted small">free room {fmt(free)}</span>
      </div>
    </div>
  );
}

function BuildShip({ planet, planetPoints, shipTypes }) {
  const { user } = useGalaxy();
  const { run, pending } = useAction();
  const [type, setType] = useState('INDUSTRY_CARGO');
  const [level, setLevel] = useState(1);
  const shipyard = Math.max(1, Number(planetPoints?.shipYardLevel) || 1);
  const info = shipTypes.find((t) => t.name === type);
  const cost = prices.ship(info?.shipPrice ?? 0, level);
  const harbourFull = (planetPoints?.totalHarbourLoad ?? 0) + 1 >= (planetPoints?.totalHarbourSize ?? 0);
  const industry = Number(planetPoints?.industryPoints) || 0;

  return (
    <section className="build-ship">
      <h3 className="section-title">Shipyard · level {shipyard}</h3>
      <div className="build-ship__types">
        {Object.entries(SHIPS).map(([id, ship]) => {
          const t = shipTypes.find((x) => x.name === id);
          return (
            <label key={id} className={`choice ${type === id ? 'is-active' : ''}`}>
              <input type="radio" name="ship-type" value={id} checked={type === id} onChange={() => setType(id)} />
              <ShipIcon type={id} size={64} />
              <strong>{ship.label}</strong>
              <span className="muted small">{ship.description}</span>
              {t && (
                <span className="small">
                  cargo {t.capacity}/level · speed {t.speed} · {t.constructionCycles} cycles
                </span>
              )}
            </label>
          );
        })}
      </div>
      <div className="build-ship__footer">
        <span className="field__label">Level</span>
        <Stepper value={Math.min(level, shipyard)} onChange={setLevel} min={1} max={shipyard} label="Ship level" />
        <Button
          variant="primary"
          disabled={pending === 'build-ship' || industry < cost || (level <= 1 && harbourFull)}
          title={level <= 1 && harbourFull ? 'Harbour is full' : undefined}
          onClick={() => run('build-ship', () => buildShip(type, planet.id, user.id, Math.min(level, shipyard)), `${SHIPS[type].label} ordered`)}
        >
          Build · <ResourceIcon type="industry" size={14} /> {fmt(cost)}
        </Button>
        {level <= 1 && harbourFull && <span className="warn small">Harbour full — build or upgrade a Harbour.</span>}
      </div>
    </section>
  );
}
