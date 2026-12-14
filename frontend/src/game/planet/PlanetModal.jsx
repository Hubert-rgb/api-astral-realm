import { useEffect, useState } from 'react';
import Modal from '../../components/ui/Modal';
import { useGalaxy } from '../GalaxyContext';
import { planetRelation } from '../GalaxyMap';
import { planetName } from '../format';
import usePlanetDetails from './usePlanetDetails';
import OverviewTab from './OverviewTab';
import BuildingsTab from './BuildingsTab';
import FleetTab from './FleetTab';
import ArmyTab from './ArmyTab';
import AttackTab from './AttackTab';
import { PLANET_TYPES } from '../../data/gameRules';
import './planet.css';

/** "Planet interior" window: overview, buildings (Heroes-like hall), fleet, army and attack orders. */
export default function PlanetModal({ planet, onClose, onOpenPlanet }) {
  const { user, version } = useGalaxy();
  const relation = planet ? planetRelation(planet, user.id) : 'neutral';
  const mine = relation === 'mine';
  const details = usePlanetDetails(planet, version, { withShips: mine });

  const tabs = mine
    ? [
        ['overview', 'Overview'],
        ['buildings', 'Buildings'],
        ['fleet', 'Fleet'],
        ['army', 'Army'],
      ]
    : [
        ['overview', 'Overview'],
        ['buildings', 'Buildings'],
        ['attack', relation === 'neutral' ? 'Colonise / Pillage' : 'Attack'],
      ];

  const [tab, setTab] = useState('overview');
  useEffect(() => setTab('overview'), [planet?.id]);
  const activeTab = tabs.some(([id]) => id === tab) ? tab : 'overview';

  if (!planet) return null;

  return (
    <Modal
      open
      onClose={onClose}
      width="1040px"
      title={
        <span className="planet-title">
          <span className={`planet-title__dot planet-title__dot--${relation}`} />
          {planetName(planet)}
          <span className="muted planet-title__type">{PLANET_TYPES[planet.planetType]?.label} planet</span>
        </span>
      }
    >
      <div className="tabs" role="tablist">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            className="tab"
            aria-selected={activeTab === id}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="planet-tab" role="tabpanel">
        {details.loading ? (
          <div className="empty">Scanning planet…</div>
        ) : (
          <>
            {activeTab === 'overview' && <OverviewTab planet={planet} relation={relation} details={details} onGoTo={setTab} />}
            {activeTab === 'buildings' && <BuildingsTab planet={planet} editable={mine} details={details} />}
            {activeTab === 'fleet' && <FleetTab planet={planet} details={details} onOpenPlanet={onOpenPlanet} />}
            {activeTab === 'army' && <ArmyTab planet={planet} details={details} />}
            {activeTab === 'attack' && <AttackTab target={planet} />}
          </>
        )}
      </div>
    </Modal>
  );
}
