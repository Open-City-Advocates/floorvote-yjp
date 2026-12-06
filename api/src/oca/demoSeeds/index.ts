import type { DemoSeed } from '../../lib/demoSeeds/types'
import { DC_YOUTH_JUSTICE_SEED } from './dcYouthJustice'
import { DC_YOUTH_JUSTICE_2026_10_SEED } from './dcYouthJustice2026'

/**
 * OCA's demo seeds, merged into upstream's DEMO_SEEDS by the one hook line in
 * api/src/lib/demoSeeds/index.ts. A tenant picks one with DEMO_SEED. The dated
 * seed is the one the public dc-demo runs: same content, set on its real day.
 */
export const OCA_DEMO_SEEDS: Record<string, DemoSeed> = {
  'dc-youth-justice': DC_YOUTH_JUSTICE_SEED,
  'dc-youth-justice-2026-10': DC_YOUTH_JUSTICE_2026_10_SEED,
}
