import { useState } from 'react';
import { useGalaxy } from './GalaxyContext';
import { planetImage } from './planetImages';
import { fmt, planetName } from './format';
import ResourceIcon from '../components/icons/ResourceIcon';
import ShipIcon from '../components/icons/ShipIcon';
import { PLANET_TYPES, TIMER_ACTION_LABEL, armySize } from '../data/gameRules';

/** Collapsible side panel: your planets, your fleet and what is about to happen. */
export default function EmpirePanel({ onOpenPlanet }) {
  const { myPlanets, myPlanetPoints, myShips, timerActions } = useGalaxy();
  const [open, setOpen] = useState(true);

  const myShipIds = new Set(myShips.map((s) => s.id));
  const events = timerActions
    .filter((a) => {
      if (a.timerActionType === 'SHIP' || a.timerActionType === 'INDUSTRY_CARGO') return myShipIds.has(a.executionId);
      return ['ATTACK_CARGO', 'BATTLE', 'PLANET_STATUS_AFTER_ATTACK'].includes(a.timerActionType);
    })
    .sort((a, b) => a.endingCycle - b.endingCycle)
    .slice(0, 12);

  const fleet = ['INDUSTRY_CARGO', 'ATTACK_CARGO'].map((type) => {
    const ships = myShips.filter((s) => s.shipType?.name === type);
    const count = (status) => ships.filter((s) => s.shipStatus === status).length;
    return { type, total: ships.length, docked: count('DOCKED'), travelling: count('TRAVELING'), building: count('IN_BUILD') };
  });

  return (
    <aside className={`empire ${open ? 'is-open' : ''}`} aria-label="Your empire">
      <button type="button" className="empire__toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {open ? '‹' : '›'} <span>Empire</span>
      </button>
      {open && (
        <div className="empire__body">
          <section>
            <h3 className="empire__heading">
              Planets <span className="muted">{myPlanets.length}</span>
            </h3>
            {myPlanets.length === 0 ? (
              <p className="muted small">No planets yet.</p>
            ) : (
              <ul className="empire__planets">
                {myPlanets.map((planet) => {
                  const pp = myPlanetPoints[planet.id];
                  return (
                    <li key={planet.id}>
                      <button
                        type="button"
                        className="empire__planet"
                        onClick={() => onOpenPlanet(planet.id)}
                      >
                        <img src={planetImage(planet.planetLookNumber)} alt="" />
                        <span className="empire__planet-text">
                          <strong>{planetName(planet)}</strong>
                          <span className="muted small">{PLANET_TYPES[planet.planetType]?.label}</span>
                        </span>
                        <span className="empire__planet-stats">
                          <span title="Industry stored / storage">
                            <ResourceIcon type="industry" variant="storage" size={16} /> {fmt(pp?.industryPoints)}/
                            {fmt(pp?.totalStorageSize)}
                          </span>
                          <span title="Army divisions">
                            <ResourceIcon type="army" size={16} /> {fmt(armySize(pp?.army))}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section>
            <h3 className="empire__heading">Fleet</h3>
            <ul className="empire__fleet">
              {fleet.map((f) => (
                <li key={f.type}>
                  <ShipIcon type={f.type} size={38} />
                  <span>
                    <strong>{f.total}</strong>
                    <span className="muted small">
                      {' '}
                      {f.docked} docked · {f.travelling} flying · {f.building} in build
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="empire__heading">Upcoming</h3>
            {events.length === 0 ? (
              <p className="muted small">Nothing scheduled.</p>
            ) : (
              <ul className="empire__events">
                {events.map((event) => (
                  <li key={event.id}>
                    <span>{TIMER_ACTION_LABEL[event.timerActionType] || event.timerActionType}</span>
                    <span className="muted small">cycle {event.endingCycle}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </aside>
  );
}
