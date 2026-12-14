import { useState } from 'react';
import { fmt } from '../format';
import ResourceIcon from '../../components/icons/ResourceIcon';
import Button from '../../components/ui/Button';
import Stepper from '../../components/ui/Stepper';
import useAction from './useAction';
import { buildArmy, upgradeArmy } from '../../api/endpoints';
import { armyLevels, armySize, armyValue, prices } from '../../data/gameRules';

/**
 * Army divisions by level (PlanetPoints.army = {level: divisions}).
 * Mechanics document: build at a chosen level, or pick a level + number of divisions and upgrade them by one level.
 */
export default function ArmyTab({ planet, details }) {
  const { run, pending } = useAction();
  const pp = details.points;
  const army = pp?.army || {};
  const levels = armyLevels(army);
  const maxLevel = levels.length ? Math.max(...levels) : 1;
  const industry = Number(pp?.industryPoints) || 0;

  const [buildLevel, setBuildLevel] = useState(1);
  const [buildAmount, setBuildAmount] = useState(1);
  const buildCost = prices.army(buildLevel, buildAmount);

  const upgradable = levels.filter((l) => l < maxLevel && army[l] > 0);
  const [upLevel, setUpLevel] = useState(upgradable[0] ?? 1);
  const fromLevel = upgradable.includes(upLevel) ? upLevel : upgradable[0];
  const [upAmount, setUpAmount] = useState(1);
  const upMax = fromLevel ? army[fromLevel] : 0;
  const upCost = fromLevel ? prices.army(fromLevel, Math.min(upAmount, upMax)) : 0;

  return (
    <div className="army">
      <section>
        <h3 className="section-title">
          Garrison · {fmt(armySize(army))} divisions · power {fmt(armyValue(army))}
        </h3>
        <div className="army__levels">
          {levels.map((level) => (
            <div key={level} className="army__level">
              <span className="army__badge">L{level}</span>
              <span className="army__count">{fmt(army[level])}</span>
              <span className="muted small">power {fmt(level * army[level])}</span>
            </div>
          ))}
        </div>
        <p className="muted small">
          Garrison load {fmt(pp?.totalAttackBuildingLoad)} / {fmt(pp?.totalAttackBuildingSize)} · the army also defends
          this planet.
        </p>
      </section>

      <div className="army__forms">
        <section className="army__form">
          <h3 className="section-title">Recruit divisions</h3>
          <div className="form-line">
            <span className="field__label">Level</span>
            <Stepper value={buildLevel} onChange={setBuildLevel} min={1} max={maxLevel} label="Division level" />
          </div>
          <div className="form-line">
            <span className="field__label">Divisions</span>
            <Stepper value={buildAmount} onChange={setBuildAmount} min={1} max={50} label="Number of divisions" />
          </div>
          <Button
            variant="primary"
            disabled={pending === 'army' || industry < buildCost}
            onClick={() => run('army', () => buildArmy(planet.id, buildLevel, buildAmount), `${buildAmount} × L${buildLevel} recruited`)}
          >
            Recruit · <ResourceIcon type="industry" size={14} /> {fmt(buildCost)}
          </Button>
        </section>

        <section className="army__form">
          <h3 className="section-title">Upgrade divisions</h3>
          {upgradable.length === 0 ? (
            <p className="muted small">No divisions that can be upgraded.</p>
          ) : (
            <>
              <div className="form-line">
                <span className="field__label">From level</span>
                <span className="input-frame">
                  <select className="input" value={fromLevel} onChange={(e) => setUpLevel(Number(e.target.value))}>
                    {upgradable.map((l) => (
                      <option key={l} value={l}>
                        L{l} → L{l + 1} ({army[l]} available)
                      </option>
                    ))}
                  </select>
                </span>
              </div>
              <div className="form-line">
                <span className="field__label">Divisions</span>
                <Stepper value={Math.min(upAmount, upMax)} onChange={setUpAmount} min={1} max={upMax} label="Divisions to upgrade" />
              </div>
              <Button
                disabled={pending === 'army-up' || industry < upCost}
                onClick={() =>
                  run('army-up', () => upgradeArmy(planet.id, fromLevel, Math.min(upAmount, upMax)), `Divisions upgraded to L${fromLevel + 1}`)
                }
              >
                Upgrade · <ResourceIcon type="industry" size={14} /> {fmt(upCost)}
              </Button>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
