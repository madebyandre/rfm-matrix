// On phones the grid's cells are too narrow for segment names, so each segment gets a letter,
// shown in its cells and beside its name in the segment table.

/** A for the map's first segment, B for the next: fixed, however the table is sorted. */
export function segmentLetter(segmentIds: string[], segmentId: string): string {
  const index = segmentIds.indexOf(segmentId);
  return index < 0 ? '' : String.fromCharCode(65 + index);
}
