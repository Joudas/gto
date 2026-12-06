// Falling item catalogue and weighted random choice.

/**
 * kind: 'fish' scores points, 'bad' costs a life, 'power' triggers an effect.
 * baseWeight: share within its group (fish weights scale with the good share).
 * color: placeholder fill until sprites arrive in milestone 5.
 */
export const ITEM_TYPES = Object.freeze({
  smallFish: { kind: 'fish', points: 10, speedMultiplier: 1, baseWeight: 50, color: '#4a90d9' },
  bigFish: { kind: 'fish', points: 25, speedMultiplier: 1.3, baseWeight: 15, color: '#1f5fa8' },
  goldenFish: { kind: 'fish', points: 100, speedMultiplier: 1, baseWeight: 3, color: '#f2c94c' },
  cucumber: { kind: 'bad', points: 0, speedMultiplier: 1, baseWeight: 2, color: '#27ae60' },
  waterDrop: { kind: 'bad', points: 0, speedMultiplier: 1, baseWeight: 1, color: '#56ccf2' },
  yarnBall: { kind: 'power', effect: 'magnet', points: 0, speedMultiplier: 1, weight: 0.01, color: '#eb5757' },
  milkBowl: { kind: 'power', effect: 'life', points: 0, speedMultiplier: 1, weight: 0.01, color: '#ffffff' },
});

const TYPE_IDS = Object.keys(ITEM_TYPES);

const groupTotal = (kind) =>
  TYPE_IDS.filter((id) => ITEM_TYPES[id].kind === kind).reduce((sum, id) => sum + ITEM_TYPES[id].baseWeight, 0);

/**
 * Spawn probability per type. Power-ups keep a fixed weight, bad items share
 * `badShare`, and fish split the rest in their base proportions.
 * `yarnScale` multiplies the yarn ball weight (it gets rarer as the run goes on);
 * `milkScale` does the same for the milk bowl (0 removes it).
 */
export function itemWeights(badShare, yarnScale = 1, milkScale = 1) {
  const scaleOf = (type) => (type.effect === 'magnet' ? yarnScale : type.effect === 'life' ? milkScale : 1);
  const powerWeight = (id) => ITEM_TYPES[id].weight * scaleOf(ITEM_TYPES[id]);
  const powerShare = TYPE_IDS.filter((id) => ITEM_TYPES[id].kind === 'power').reduce(
    (sum, id) => sum + powerWeight(id),
    0,
  );
  const fishShare = 1 - badShare - powerShare;
  const fishTotal = groupTotal('fish');
  const badTotal = groupTotal('bad');

  return Object.fromEntries(
    TYPE_IDS.map((id) => {
      const type = ITEM_TYPES[id];
      if (type.kind === 'power') return [id, powerWeight(id)];
      if (type.kind === 'bad') return [id, (type.baseWeight / badTotal) * badShare];
      return [id, (type.baseWeight / fishTotal) * fishShare];
    }),
  );
}

/** Picks a type id with one call to rng() (uniform in [0, 1)). */
export function pickItemType(rng, badShare, yarnScale = 1, milkScale = 1) {
  const weights = itemWeights(badShare, yarnScale, milkScale);
  let roll = rng();
  for (const id of TYPE_IDS) {
    roll -= weights[id];
    if (roll < 0) return id;
  }
  return TYPE_IDS.at(-1); // guards against floating-point leftovers
}

const BAD_IDS = TYPE_IDS.filter((id) => ITEM_TYPES[id].kind === 'bad');

/** Picks a bad type id with one call to rng(), in the bad items' base proportions. */
export function pickBadType(rng) {
  let roll = rng() * groupTotal('bad');
  for (const id of BAD_IDS) {
    roll -= ITEM_TYPES[id].baseWeight;
    if (roll < 0) return id;
  }
  return BAD_IDS.at(-1);
}
