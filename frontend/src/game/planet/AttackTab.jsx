import { useEffect, useMemo, useState } from 'react';
import { useGalaxy } from '../GalaxyContext';
import { fmt, planetName } from '../format';
import ShipIcon from '../../components/icons/ShipIcon';
import Button from '../../components/ui/Button';
import useAction from './useAction';
import { getDockedShips, launchAttack } from '../../api/endpoints';
import { ATTACK_TYPES, PLANET_STATUS_LABEL, SHIPS, allowedAttackTypes, armySize } from '../../data/gameRules';

/** TravelRoute: cycles = (int) distance / ship.speed — the attack uses the first selected carrier. */
const travelCycles = (from, to, speed) =>
  speed > 0 ? Math.trunc(Math.hypot(to.planetLocationX - from.planetLocationX, to.planetLocationY - from.planetLocationY) / speed) : null;

/**
 * Attack order (mechanics document): choose the target, the type of attack and the ships —
 * troop carriers with divisions already on board, optionally freighters to carry the loot.
 */
export default function AttackTab({ target }) {
  const { user, myPlanets, version } = useGalaxy();
  const { run, pending } = useAction();
  const types = allowedAttackTypes(target, user.id);
  const [sourceId, setSourceId] = useState(myPlanets[0]?.id ?? '');
  const [ships, setShips] = useState({ attack: [], industry: [], loading: false });
  const [selected, setSelected] = useState({});
  const [attackType, setAttackType] = useState(types[0]);
  const source = myPlanets.find((p) => String(p.id) === String(sourceId));

  useEffect(() => {
    if (!types.includes(attackType)) setAttackType(types[0]);
  }, [types, attackType]);

  useEffect(() => {
    if (!sourceId) return undefined;
    let cancelled = false;
    setShips((s) => ({ ...s, loading: true }));
    Promise.all([getDockedShips('ATTACK_CARGO', sourceId).catch(() => []), getDockedShips('INDUSTRY_CARGO', sourceId).catch(() => [])]).then(
      ([attack, industry]) => {
        if (cancelled) return;
        const own = (s) => Number(s.user) === Number(user.id);
        setShips({ attack: attack.filter(own), industry: industry.filter(own), loading: false });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [sourceId, user.id, version]);

  const chosenAttack = ships.attack.filter((s) => selected[s.id]);
  const chosenIndustry = ships.industry.filter((s) => selected[s.id]);
  const troops = chosenAttack.reduce((sum, s) => sum + armySize(s.shipLoad), 0);
  const eta = useMemo(
    () => (source && chosenAttack[0] ? travelCycles(source, target, chosenAttack[0].speed) : null),
    [source, target, chosenAttack],
  );

  if (myPlanets.length === 0) return <div className="empty">Claim a home world first.</div>;
  if (types.length === 0) {
    return (
      <div className="empty">
        This planet cannot be attacked right now ({PLANET_STATUS_LABEL[target.planetStatus] || target.planetStatus}).
      </div>
    );
  }

  const toggle = (id) => setSelected((s) => ({ ...s, [id]: !s[id] }));

  return (
    <div className="attack">
      <section>
        <h3 className="section-title">1 · Type of attack</h3>
        <div className="attack__types">
          {types.map((type) => (
            <label key={type} className={`choice ${attackType === type ? 'is-active' : ''}`}>
              <input type="radio" name="attack-type" value={type} checked={attackType === type} onChange={() => setAttackType(type)} />
              <strong>{ATTACK_TYPES[type].label}</strong>
              <span className="muted small">{ATTACK_TYPES[type].description}</span>
            </label>
          ))}
        </div>
      </section>

      <section>
        <h3 className="section-title">2 · Launch from</h3>
        <span className="input-frame attack__source">
          <select
            className="input"
            value={sourceId}
            onChange={(e) => {
              setSourceId(e.target.value);
              setSelected({});
            }}
          >
            {myPlanets.map((p) => (
              <option key={p.id} value={p.id}>
                {planetName(p)}
              </option>
            ))}
          </select>
        </span>
      </section>

      <section>
        <h3 className="section-title">3 · Ships</h3>
        {ships.loading ? (
          <div className="empty">Checking the harbour…</div>
        ) : ships.attack.length === 0 ? (
          <div className="empty">
            No troop carriers docked on {source ? planetName(source) : 'this planet'}. Build one in the Fleet tab and load
            divisions on it.
          </div>
        ) : (
          <ul className="attack__ships">
            {[...ships.attack, ...ships.industry].map((ship) => {
              const type = ship.shipType?.name;
              const aboard = type === 'ATTACK_CARGO' ? armySize(ship.shipLoad) : null;
              return (
                <li key={ship.id}>
                  <label className={`ship-pick ${selected[ship.id] ? 'is-active' : ''}`}>
                    <input type="checkbox" checked={Boolean(selected[ship.id])} onChange={() => toggle(ship.id)} />
                    <ShipIcon type={type} size={48} />
                    <span>
                      <strong>
                        {SHIPS[type]?.label} #{ship.id}
                      </strong>
                      <span className="muted small">
                        {aboard != null ? `${aboard} division${aboard === 1 ? "" : "s"} aboard` : `${fmt(ship.shipLoad)}/${fmt(ship.shipCapacity)} cargo · carries loot`}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <footer className="attack__footer">
        <div className="attack__summary">
          <span>
            <strong>{troops}</strong> divisions in {chosenAttack.length} carrier(s)
            {chosenIndustry.length > 0 && ` + ${chosenIndustry.length} freighter(s)`}
          </span>
          {eta != null && <span className="muted small">arrives in ≈ {eta} cycle(s)</span>}
          {chosenAttack.length > 0 && troops === 0 && <span className="warn small">The carriers are empty — load divisions first.</span>}
        </div>
        <Button
          variant="danger"
          disabled={!chosenAttack.length || pending === 'attack' || !attackType}
          onClick={async () => {
            const ok = await run(
              'attack',
              () =>
                launchAttack({
                  userId: user.id,
                  attackPlanetId: source.id,
                  defensePlanetId: target.id,
                  attackShipsIdList: chosenAttack.map((s) => s.id),
                  industryShipsIdList: chosenIndustry.map((s) => s.id),
                  attackType,
                }),
              `${ATTACK_TYPES[attackType].label} launched against ${planetName(target)}`,
            );
            if (ok) setSelected({});
          }}
        >
          Launch {ATTACK_TYPES[attackType]?.label.toLowerCase()}
        </Button>
      </footer>
    </div>
  );
}
