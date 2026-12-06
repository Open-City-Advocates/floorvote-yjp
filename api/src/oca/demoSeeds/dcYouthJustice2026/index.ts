import type { DemoSeed } from '../../../lib/demoSeeds/types'
import { DC_YOUTH_JUSTICE_SEED } from '../dcYouthJustice'

/**
 * The DC demo's "today": the day the dc-youth-justice seed was written from the
 * Council's record. Every offset in that seed already counts from this day (a
 * real action of 2026-10-06 is `daysAgo: 10`), so declaring it as the seed's
 * Demo date puts each action, hearing, and Council event back on its real date.
 */
export const DC_YOUTH_JUSTICE_2026_10_DATE = '2026-10-16'

/**
 * The DC youth-justice demo set on one real day, 2026-10-16.
 *
 * The undated `dc-youth-justice` seed slides its real measures' activity to
 * wherever "today" is, so a visitor checking the Oct. 27 Judiciary hearing
 * against LIMS sees it on the wrong day. This one moves nothing: the content is
 * the undated seed's, and the declared date makes the reset write each row on
 * its real day, the demo read central's record as of that day (lib/centralAsOf.ts),
 * and the welcome screen and demo marker state the cutoff. The Ward to Ward Youth
 * Justice Alliance, its people, and their discussion stay fictional.
 */
/**
 * Hearing notices whose filing day the measure's record doesn't hold. The undated
 * seed placed the HN26-0163 roundtable notice a few days before the thread that
 * first mentions it; a demo that claims a real record keeps only the notices
 * dated by a real "Notice of Public Hearing filed" action.
 */
export const UNDATED_HEARING_NOTICES: ReadonlySet<string> = new Set(['dcyj-fe-h-hn0163'])

export const DC_YOUTH_JUSTICE_2026_10_SEED: DemoSeed = {
  ...DC_YOUTH_JUSTICE_SEED,
  feedEvents: DC_YOUTH_JUSTICE_SEED.feedEvents.filter(e => !UNDATED_HEARING_NOTICES.has(e.id)),
  slug: 'dc-youth-justice-2026-10',
  date: DC_YOUTH_JUSTICE_2026_10_DATE,
  timeZone: 'America/New_York',
  bannerText:
    'This is a demo set on October 16, 2026. The measures, their actions, and their hearings are real, as they ' +
    'stood that day in the DC Council\'s record. The alliance, its members, and their discussion are fictional. ' +
    'Anything you change resets every few hours.',
}
