const phraseLevelBands = [
  { first: 1, last: 150, level: 4 },
  { first: 151, last: 180, level: 5 },
  { first: 181, last: 200, level: 6 },
  { first: 201, last: 225, level: 5 },
  { first: 226, last: 250, level: 6 },
  { first: 251, last: 290, level: 5 },
  { first: 291, last: 300, level: 6 },
] as const;

/** Approximate study levels for the 300 current phrases, grouped by reviewed catalog cohorts. */
export function getPhraseLevel(id: string): number {
  const match = /^p(\d{3})$/.exec(id);
  const sequence = match ? Number(match[1]) : Number.NaN;
  const band = phraseLevelBands.find(({ first, last }) => sequence >= first && sequence <= last);
  if (!band) throw new Error(`Missing quiz level for phrase ${id}`);
  return band.level;
}
