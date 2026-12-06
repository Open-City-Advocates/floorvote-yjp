// The dated DC demo seed (dc-youth-justice-2026-10): the undated seed's content,
// set on 2026-10-16, the day its offsets were counted from. The reset must write
// every real action and hearing on its real day, whatever day the test runs, and
// nothing the team wrote may sit after the date.
import { describe, it, expect, beforeEach } from 'vitest'
import { env } from 'cloudflare:test'
import { resetDb, applyMigrations, seedBill } from '../helpers'
import { runDemoReset } from '../../src/lib/demoReset'
import { resolveDemoSeed } from '../../src/lib/demoSeeds'
import { DCYJ_BILLS } from '../../src/oca/demoSeeds/dcYouthJustice/bills'
import { DC_YOUTH_JUSTICE_2026_10_DATE as SEED_DATE, UNDATED_HEARING_NOTICES } from '../../src/oca/demoSeeds/dcYouthJustice2026'

const s = resolveDemoSeed('dc-youth-justice-2026-10')
const undated = resolveDemoSeed('dc-youth-justice')

describe('dc-youth-justice-2026-10 seed', () => {
  it('is registered through the fork hook and declares its date in DC time', () => {
    expect(s.slug).toBe('dc-youth-justice-2026-10')
    expect(s.date).toBe('2026-10-16')
    expect(s.timeZone).toBe('America/New_York')
  })

  it('names the date and says what is real, what is fictional, and that changes reset', () => {
    expect(s.bannerText).toMatch(/October 16, 2026/)
    expect(s.bannerText).toMatch(/real/i)
    expect(s.bannerText).toMatch(/fictional/i)
    expect(s.bannerText).toMatch(/reset/i)
  })

  it('keeps the undated seed\'s team content and calendar', () => {
    expect(s.associationName).toBe(undated.associationName)
    expect(s.comments).toBe(undated.comments)
    expect(s.calendarEvents).toBe(undated.calendarEvents)
    expect(s.priorities).toBe(undated.priorities)
  })

  it('drops only the hearing notice the record does not date', () => {
    const dropped = undated.feedEvents.filter(e => !s.feedEvents.includes(e)).map(e => e.id)
    expect(dropped).toEqual([...UNDATED_HEARING_NOTICES])
    expect(s.feedEvents.filter(e => e.type === 'hearing_added').map(e => e.id).sort())
      .toEqual(['dcyj-fe-h-b0038', 'dcyj-fe-h-b0671', 'dcyj-fe-h-b0835'])
  })

  it('dates nothing the team wrote after the date', () => {
    const rows: Array<{ what: string; daysAgo: number; minutesLater?: number }> = [
      ...s.users.flatMap(u => [
        { what: `user ${u.id} created`, daysAgo: u.createdDaysAgo }, { what: `user ${u.id} last active`, daysAgo: u.lastActiveDaysAgo },
      ]),
      ...s.positions.map(r => ({ what: `position ${r.id}`, ...r })),
      ...s.votes.map(r => ({ what: `vote ${r.id}`, ...r })),
      ...s.comments.map(r => ({ what: `comment ${r.id}`, ...r })),
      ...s.reactions.map(r => ({ what: `reaction ${r.id}`, ...r })),
      ...s.mentions.map(r => ({ what: `mention ${r.id}`, ...r })),
      ...s.feedEvents.map(r => ({ what: `feed event ${r.id}`, ...r })),
      ...(s.noPriorityEvents ?? []).map(r => ({ what: `feed event ${r.id}`, ...r })),
      ...s.customFieldValues.map(r => ({ what: `field value ${r.fieldId} on ${r.externalId}`, ...r })),
      ...s.notes.map(r => ({ what: `note ${r.id}`, ...r })),
      ...s.teamFieldChanges.map(r => ({ what: `field change ${r.id}`, ...r })),
    ]
    const late = rows.filter(r => r.daysAgo < 0 || (r.minutesLater ?? 0) < 0).map(r => r.what)
    const dateFields = new Set(s.customFields.filter(f => f.type === 'date').map(f => f.id))
    late.push(...s.customFieldValues.filter(v => dateFields.has(v.fieldId) && v.value > SEED_DATE).map(v => `${v.externalId} ${v.fieldId} = ${v.value}`))
    expect(late).toEqual([])
  })
})

describe('runDemoReset with the dc-youth-justice-2026-10 seed', () => {
  beforeEach(async () => {
    await resetDb()
    await applyMigrations()
    for (const b of DCYJ_BILLS) {
      await seedBill({ externalId: b.externalId, billNumber: b.number, title: b.number, state: 'DC', priority: null })
    }
    await runDemoReset(env.DB, s)
  })

  const one = async <T>(sql: string, ...binds: unknown[]) => env.DB.prepare(sql).bind(...binds).first<T>()

  // Each date is the real one in the Council's record (bills.ts cites the source).
  it('puts the Council\'s hearings and meetings on their real days', async () => {
    const dates: Record<string, string> = {
      'dcyj-hearing-1': '2026-10-27', // Judiciary and Public Safety, B26-0671
      'dcyj-hearing-2': '2026-10-27', // the same hearing, B26-0835
      'dcyj-hearing-past-1': '2026-09-23', // B26-0038
      'dcyj-hearing-past-2': '2026-10-07', // Youth Affairs roundtable, HN26-0163
      'dcyj-council-past-1': '2026-10-06', // Thirty-Seventh Legislative Meeting
    }
    for (const [id, date] of Object.entries(dates)) {
      expect((await one<{ date: string }>('SELECT date FROM calendar_events WHERE id = ?', id))?.date, id).toBe(date)
    }
  })

  it('puts each legislative action on its real day', async () => {
    const days: Record<string, string> = {
      'dcyj-fe-u-b0835-2': '2026-10-06', // referred, and its hearing notice filed
      'dcyj-fe-u-b0526-2': '2026-10-02', // LEARNS became law
      'dcyj-fe-h-b0671': '2026-10-06', // hearing notice filed
    }
    for (const [id, day] of Object.entries(days)) {
      const row = await one<{ created_at: string }>('SELECT created_at FROM feed_events WHERE id = ?', id)
      // Stored in UTC; the seed's midnight in DC is 04:00Z in October.
      expect(row?.created_at.slice(0, 10), id).toBe(day)
    }
  })
})
