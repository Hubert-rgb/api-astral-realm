import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { planetImage } from './planetImages';
import { PLANET_TYPES, PLANET_STATUS_LABEL, STARTING_PLANET_TYPE } from '../data/gameRules';
import { planetName } from './format';

/** RandomDraw.locationDraw() places planets inside 1920 × 1080. */
export const WORLD = { width: 1920, height: 1080, padding: 120 };
const BASE_PLANET_PX = 64;
const MIN_ZOOM = 0.3;
const MAX_ZOOM = 3;

export function planetRelation(planet, userId) {
  if (planet.user == null) return 'neutral';
  return Number(planet.user) === Number(userId) ? 'mine' : 'enemy';
}

/**
 * Pan (drag) & zoom (wheel / pinch / buttons) star map. Planet images are 512 px, so zooming in
 * up to 3× keeps them sharp, as requested in the design document.
 */
export default function GalaxyMap({ planets, userId, selectedId, focusId, highlightStart, onSelect }) {
  const viewportRef = useRef(null);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const drag = useRef(null);
  const pointers = useRef(new Map());
  const fitted = useRef(false);

  const fit = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const worldW = WORLD.width + WORLD.padding * 2;
    const worldH = WORLD.height + WORLD.padding * 2;
    const k = Math.min(w / worldW, h / worldH);
    setView({ k, x: (w - worldW * k) / 2, y: (h - worldH * k) / 2 });
  }, []);

  useLayoutEffect(() => {
    if (!fitted.current && planets?.length) {
      fit();
      fitted.current = true;
    }
  }, [planets, fit]);

  useEffect(() => {
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [fit]);

  const zoomAt = useCallback((factor, cx, cy) => {
    setView((v) => {
      const k = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, v.k * factor));
      const ratio = k / v.k;
      return { k, x: cx - (cx - v.x) * ratio, y: cy - (cy - v.y) * ratio };
    });
  }, []);

  // center on a planet (e.g. clicked in the side panel)
  useEffect(() => {
    if (focusId == null || !planets) return;
    const planet = planets.find((p) => p.id === focusId);
    const el = viewportRef.current;
    if (!planet || !el) return;
    setView((v) => {
      const k = Math.max(v.k, 1);
      return {
        k,
        x: el.clientWidth / 2 - (planet.planetLocationX + WORLD.padding) * k,
        y: el.clientHeight / 2 - (planet.planetLocationY + WORLD.padding) * k,
      };
    });
  }, [focusId, planets]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const onWheel = (event) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      zoomAt(event.deltaY < 0 ? 1.12 : 1 / 1.12, event.clientX - rect.left, event.clientY - rect.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const onPointerDown = (event) => {
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    drag.current = { x: event.clientX, y: event.clientY, moved: false };
  };

  const onPointerMove = (event) => {
    if (!pointers.current.has(event.pointerId)) return;
    const prev = pointers.current.get(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.current.size === 2) {
      // pinch zoom
      const [a, b] = [...pointers.current.values()];
      const others = [...pointers.current.entries()].find(([id]) => id !== event.pointerId)[1];
      const before = Math.hypot(prev.x - others.x, prev.y - others.y);
      const after = Math.hypot(a.x - b.x, a.y - b.y);
      const rect = viewportRef.current.getBoundingClientRect();
      if (before > 0) zoomAt(after / before, (a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top);
      drag.current.moved = true;
      return;
    }
    const dx = event.clientX - prev.x;
    const dy = event.clientY - prev.y;
    if (Math.abs(event.clientX - drag.current.x) + Math.abs(event.clientY - drag.current.y) > 4) {
      drag.current.moved = true;
      if (!viewportRef.current.hasPointerCapture(event.pointerId)) viewportRef.current.setPointerCapture(event.pointerId);
    }
    if (drag.current.moved) setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
  };

  const onPointerUp = (event) => {
    pointers.current.delete(event.pointerId);
  };

  const zoomButton = (factor) => {
    const el = viewportRef.current;
    zoomAt(factor, el.clientWidth / 2, el.clientHeight / 2);
  };

  return (
    <div
      ref={viewportRef}
      className="galaxy-map"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div
        className="galaxy-map__world"
        style={{
          width: WORLD.width + WORLD.padding * 2,
          height: WORLD.height + WORLD.padding * 2,
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`,
        }}
      >
        {(planets || []).map((planet) => {
          const relation = planetRelation(planet, userId);
          const size = BASE_PLANET_PX * (PLANET_TYPES[planet.planetType]?.scale ?? 1);
          const isStart = highlightStart && relation === 'neutral' && planet.planetType === STARTING_PLANET_TYPE;
          const status = PLANET_STATUS_LABEL[planet.planetStatus] || planet.planetStatus;
          const threatened = ['BEFORE_ATTACK', 'UNDER_ATTACK'].includes(planet.planetStatus);
          return (
            <button
              key={planet.id}
              type="button"
              className={[
                'planet',
                `planet--${relation}`,
                selectedId === planet.id && 'is-selected',
                isStart && 'is-start',
                threatened && 'is-threatened',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{
                left: planet.planetLocationX + WORLD.padding - size / 2,
                top: planet.planetLocationY + WORLD.padding - size / 2,
                width: size,
                height: size,
              }}
              onClick={() => {
                if (!drag.current?.moved) onSelect(planet);
              }}
              aria-label={`${planetName(planet)}, ${PLANET_TYPES[planet.planetType]?.label || planet.planetType}, ${
                relation === 'mine' ? 'yours' : relation === 'enemy' ? 'another commander' : 'neutral'
              }, ${status}`}
            >
              <img src={planetImage(planet.planetLookNumber)} alt="" draggable="false" />
              <span className="planet__label">
                {planetName(planet)}
                {threatened && <span className="planet__alert"> ⚠</span>}
              </span>
            </button>
          );
        })}
      </div>

      <div className="map-controls" onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => zoomButton(1.25)} aria-label="Zoom in">
          +
        </button>
        <button type="button" onClick={() => zoomButton(0.8)} aria-label="Zoom out">
          −
        </button>
        <button type="button" onClick={fit} aria-label="Fit galaxy to screen" title="Fit to screen">
          ⤢
        </button>
      </div>
    </div>
  );
}
