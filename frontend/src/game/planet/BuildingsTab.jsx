import { useState } from 'react';
import { useGalaxy } from '../GalaxyContext';
import { fmt } from '../format';
import BuildingArt from '../../components/icons/BuildingArt';
import ResourceIcon from '../../components/icons/ResourceIcon';
import Button from '../../components/ui/Button';
import useAction from './useAction';
import { buildBuilding, upgradeBuilding } from '../../api/endpoints';
import { BUILDINGS, LOCKED_BUILDINGS, prices } from '../../data/gameRules';

/**
 * Building hall (like the town hall screen in Heroes, see design document): one card per building slot.
 * Number of slots = Planet.size. Name bar colours: cyan built, amber under construction, green slot free.
 */
export default function BuildingsTab({ planet, editable, details }) {
  const { user, buildingTypes } = useGalaxy();
  const { run, pending } = useAction();
  const [pickerOpen, setPickerOpen] = useState(false);
  const pp = details.points;
  const industry = Number(pp?.industryPoints) || 0;
  const buildings = [...(details.buildings || [])].sort((a, b) => a.id - b.id);
  const freeSlots = Math.max(0, planet.size - buildings.length);
  const typeInfo = (name) => buildingTypes.find((t) => t.name === name);

  if (!editable) {
    return buildings.length === 0 ? (
      <div className="empty">No buildings on this planet.</div>
    ) : (
      <div className="hall">
        {buildings.map((b) => (
          <BuildingCard key={b.id} building={b} />
        ))}
      </div>
    );
  }

  return (
    <>
      <p className="tab-intro muted">
        <ResourceIcon type="industry" variant="storage" size={18} /> {fmt(industry, 1)} industry points available ·{' '}
        {buildings.length}/{planet.size} slots used
      </p>
      <div className="hall">
        {buildings.map((b) => {
          const type = b.buildingType || typeInfo(b.buildingType?.name);
          const maxed = b.buildingLevel >= (type?.levelNums ?? Infinity);
          const cost = prices.building(type?.buildingPrice ?? 0, b.buildingLevel);
          const building = b.buildingStatus !== 'BUILT';
          return (
            <BuildingCard key={b.id} building={b}>
              {building ? (
                <span className="hall__note">Under construction · {type?.constructionCycles} cycles</span>
              ) : maxed ? (
                <span className="hall__note">Maximum level</span>
              ) : (
                <Button
                  small
                  disabled={pending === `up-${b.id}` || industry < cost}
                  title={industry < cost ? 'Not enough industry points' : undefined}
                  onClick={() => run(`up-${b.id}`, () => upgradeBuilding(b.id), `${BUILDINGS[type.name]?.label} upgrade started`)}
                >
                  Upgrade · <ResourceIcon type="industry" size={14} /> {fmt(cost)}
                </Button>
              )}
            </BuildingCard>
          );
        })}
        {Array.from({ length: freeSlots }, (_, i) => (
          <button key={`free-${i}`} type="button" className="hall__card hall__card--free" onClick={() => setPickerOpen(true)}>
            <BuildingArt type="EMPTY" className="hall__art" />
            <span className="hall__name hall__name--free">Free slot — build</span>
          </button>
        ))}
      </div>

      {pickerOpen && freeSlots > 0 && (
        <div className="picker" role="dialog" aria-label="Choose a building">
          <div className="picker__header">
            <h3 className="section-title">Choose a building</h3>
            <Button small onClick={() => setPickerOpen(false)}>
              Cancel
            </Button>
          </div>
          <div className="picker__grid">
            {buildingTypes.map((type) => {
              const info = BUILDINGS[type.name] || { label: type.name, description: '' };
              const locked = LOCKED_BUILDINGS[type.name];
              // BuildingPurchase.getPrice uses the level before purchase (0 for a new building)
              const cost = prices.building(type.buildingPrice, 0);
              return (
                <article key={type.name} className={`picker__item ${locked ? 'is-locked' : ''}`}>
                  <BuildingArt type={type.name} className="picker__art" />
                  <div className="picker__text">
                    <h4>{info.label}</h4>
                    <p>{info.description}</p>
                    <p className="muted small">
                      {info.effect?.(type.volume)} · {type.levelNums} levels · {type.constructionCycles} cycles to build
                    </p>
                    {locked && <p className="warn small">{locked}</p>}
                  </div>
                  <Button
                    small
                    variant="primary"
                    disabled={Boolean(locked) || pending === `build-${type.name}` || industry < cost}
                    onClick={async () => {
                      const ok = await run(`build-${type.name}`, () => buildBuilding(planet.id, user.id, type.name), `${info.label} construction started`);
                      if (ok) setPickerOpen(false);
                    }}
                  >
                    Build{cost > 0 ? ` · ${fmt(cost)}` : ''}
                  </Button>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

function BuildingCard({ building, children }) {
  const name = building.buildingType?.name;
  const info = BUILDINGS[name] || { label: name };
  const inBuild = building.buildingStatus !== 'BUILT';
  return (
    <article className="hall__card" title={info.description}>
      <BuildingArt type={name} className="hall__art" />
      <span className="hall__level" aria-label={`Level ${building.buildingLevel}`}>
        {building.buildingLevel}
        <small>/{building.buildingType?.levelNums}</small>
      </span>
      <span className={`hall__name ${inBuild ? 'hall__name--building' : 'hall__name--built'}`}>{info.label}</span>
      {children && <div className="hall__actions">{children}</div>}
    </article>
  );
}
