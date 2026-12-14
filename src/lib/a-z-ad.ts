/** A list needs at least this many names before its ad goes mid-list. */
export const A_TO_Z_MID_MIN = 150;

/**
 * Where the A to Z list's one ad goes, given the size of each letter group in
 * page order: the index of the group it sits before (the first group that
 * starts at or past half the names), or -1 for after the whole list. Short
 * lists, or lists with fewer than 4 letters, get it after the list. It never
 * goes before the first group, so it is never the first thing under the
 * letter bar.
 */
export function adBeforeGroup(groupSizes: number[]): number {
  const total = groupSizes.reduce((a, b) => a + b, 0);
  if (total < A_TO_Z_MID_MIN || groupSizes.length < 4) return -1;
  let seen = 0;
  for (let i = 0; i < groupSizes.length; i++) {
    if (i > 0 && seen >= total / 2) return i;
    seen += groupSizes[i];
  }
  return -1;
}
