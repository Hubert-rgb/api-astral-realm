import { useGalaxy } from '../GalaxyContext';
import { planetImage } from '../planetImages';
import { fmt } from '../format';
import ResourceIcon from '../../components/icons/ResourceIcon';
import Button from '../../components/ui/Button';
import useAction from './useAction';
import { claimPlanet } from '../../api/endpoints';
import { PLANET_STATUS_LABEL, PLANET_TYPES, STARTING_PLANET_TYPE, armySize, armyValue } from '../../data/gameRules';

function Row({ icon, variant, label, value, hint }) {
  return (
    <div className="stat-row" title={hint}>
      <ResourceIcon type={icon} variant={variant} size={24} />
      <span className="stat-row__label">{label}</span>
      <span className="stat-row__value">{value}</span>
    </div>
  );
}

export default function OverviewTab({ planet, relation, details, onGoTo }) {
  const { user, myPlanets, planetById } = useGalaxy();
  const { run, pending } = useAction();
  const pp = details.points;
  const isStarter = myPlanets.length === 0;
  const canClaim = isStarter && relation === 'neutral' && planet.planetStatus === 'UNCLAIMED';
  const rightType = planet.planetType === STARTING_PLANET_TYPE;
  const builtCount = details.buildings?.length ?? 0;

  const owner =
    relation === 'mine' ? 'You' : relation === 'enemy' ? `Commander #${planet.user}` : 'Natives (no commander)';

  return (
    <div className="overview">
      <div className="overview__visual">
        <img src={planetImage(planet.planetLookNumber)} alt="" className="overview__planet" />
        <dl className="overview__facts">
          <div>
            <dt>Owner</dt>
            <dd>{owner}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{PLANET_STATUS_LABEL[planet.planetStatus] || planet.planetStatus}</dd>
          </div>
          <div>
            <dt>Type</dt>
            <dd>{PLANET_TYPES[planet.planetType]?.label}</dd>
          </div>
          <div>
            <dt>Building slots</dt>
            <dd>
              {builtCount}/{planet.size}
            </dd>
          </div>
        </dl>
      </div>

      <div className="overview__stats">
        <h3 className="section-title">Industry</h3>
        {pp && (
          <Row
            icon="industry"
            variant="storage"
            label="Stored"
            value={`${fmt(pp.industryPoints, 1)} / ${fmt(pp.totalStorageSize)}`}
            hint="Industry points stored on this planet / storage capacity"
          />
        )}
        <Row
          icon="industry"
          variant="produce"
          label="Produced per cycle"
          value={fmt(pp ? pp.industryPointsIncome : planet.industryPointsProduce * planet.industryPointsMultiplier, 1)}
        />
        <Row icon="industry" variant="multiplier" label="Planet multiplier" value={`×${fmt(planet.industryPointsMultiplier)}`} />

        <h3 className="section-title">Science</h3>
        <Row
          icon="science"
          variant="produce"
          label="Produced per cycle"
          value={fmt(planet.sciencePointsProduce * planet.sciencePointsMultiplier, 1)}
        />
        <Row icon="science" variant="multiplier" label="Planet multiplier" value={`×${fmt(planet.sciencePointsMultiplier)}`} />

        {pp && (
          <>
            <h3 className="section-title">Military</h3>
            <Row icon="defence" label="Defence" value={fmt(pp.defensePoints)} />
            <Row
              icon="army"
              label="Army"
              value={`${fmt(armySize(pp.army))} divisions · power ${fmt(armyValue(pp.army))}`}
              hint="Divisions on the planet; power weights every division by its level"
            />
            {relation === 'mine' && (
              <>
                <Row icon="army" variant="capacity" label="Garrison" value={`${fmt(pp.totalAttackBuildingLoad)} / ${fmt(pp.totalAttackBuildingSize)}`} />
                <Row icon="harbour" variant="capacity" label="Harbour" value={`${fmt(pp.totalHarbourLoad)} / ${fmt(pp.totalHarbourSize)}`} />
                <Row icon="shipyard" variant="level" label="Shipyard level" value={fmt(pp.shipYardLevel)} />
              </>
            )}
          </>
        )}
      </div>

      <div className="overview__actions">
        {canClaim && (
          <div className="callout">
            {rightType ? (
              <>
                <p>
                  This neutral planet can become your <strong>home world</strong>. Your first planet gets 3 extra building
                  slots.
                </p>
                <Button
                  variant="primary"
                  disabled={pending === 'claim'}
                  onClick={() => run('claim', () => claimPlanet(user.id, planet.id), 'Welcome home, commander!')}
                >
                  Claim this planet
                </Button>
              </>
            ) : (
              <p>
                Home worlds must be <strong>{PLANET_TYPES[STARTING_PLANET_TYPE].label.toLowerCase()}</strong> planets. Pick
                one of the glowing planets on the map.
              </p>
            )}
          </div>
        )}
        {!isStarter && relation === 'neutral' && (
          <div className="callout">
            <p>Neutral planets are taken by colonisation: load troops on a carrier at one of your planets and send it here.</p>
            <Button onClick={() => onGoTo('attack')}>Plan colonisation</Button>
          </div>
        )}
        {relation === 'enemy' && (
          <div className="callout callout--danger">
            <p>Another commander rules this planet. Win a battle to conquer it, or pillage its resources.</p>
            <Button variant="danger" onClick={() => onGoTo('attack')}>
              Plan attack
            </Button>
          </div>
        )}
        {relation === 'mine' && planetById && (
          <div className="callout">
            <p>Build factories first — industry points pay for buildings, ships and army.</p>
            <Button onClick={() => onGoTo('buildings')}>Open buildings</Button>
          </div>
        )}
      </div>
    </div>
  );
}
