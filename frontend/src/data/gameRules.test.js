import { describe, expect, it } from 'vitest';
import { allowedAttackTypes, armySize, armyValue, prices } from './gameRules';

describe('prices mirror the backend getPrice() formulas', () => {
  it('building: buildingPrice * 1.5 * level before purchase', () => {
    expect(prices.building(10, 0)).toBe(0); // new building (level 0)
    expect(prices.building(10, 1)).toBe(15);
    expect(prices.building(25, 2)).toBe(75);
  });
  it('ship: shipPrice * 1.5 * capacityLevel', () => {
    expect(prices.ship(10, 1)).toBe(15);
    expect(prices.ship(15, 2)).toBe(45);
  });
  it('army: level * amount * 1.5 * armyCost(10)', () => {
    expect(prices.army(1, 1)).toBe(15);
    expect(prices.army(2, 3)).toBe(90);
  });
});

describe('army helpers mirror ArmyController', () => {
  const army = { 1: 3, 2: 1, 3: 0, 4: 2 };
  it('getArmySize', () => expect(armySize(army)).toBe(6));
  it('getArmyValue', () => expect(armyValue(army)).toBe(3 + 2 + 0 + 8));
});

describe('allowedAttackTypes', () => {
  it('neutral planet → colonisation or pillage', () => {
    expect(allowedAttackTypes({ user: null, planetStatus: 'UNCLAIMED' }, 1)).toEqual(['COLONISATION', 'PILLAGE']);
  });
  it('other commander → battle or pillage', () => {
    expect(allowedAttackTypes({ user: 2, planetStatus: 'CLAIMED' }, 1)).toEqual(['BATTLE', 'PILLAGE']);
  });
  it('own planet or protected planet → nothing', () => {
    expect(allowedAttackTypes({ user: 1, planetStatus: 'CLAIMED' }, 1)).toEqual([]);
    expect(allowedAttackTypes({ user: 2, planetStatus: 'AFTER_ATTACK' }, 1)).toEqual([]);
  });
});
