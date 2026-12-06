import type { CentralRead } from '../lib/centralAsOf'

/**
 * The central paths only OCA's code reads, and what a dated demo does with each
 * answer, merged into upstream's CENTRAL_READS by the one hook line in
 * api/src/lib/centralAsOf.ts. A dated demo refuses a path with no decision.
 */
export const OCA_CENTRAL_READS: readonly CentralRead[] = [
  {
    method: 'GET', path: '/bills/council-directory', cut: 'none',
    why: 'The Council directory: who sits on the Council and its committees now. It is a roster, not the legislative record, so a dated demo shows the current one.',
  },
]
