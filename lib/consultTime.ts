/**
 * Turning an example consultation time in India into the visitor's own time.
 *
 * The brief asks for a real calculation, not an illustration, so every value
 * here comes out of Intl with an IANA zone: daylight saving, half-hour offsets
 * and date rollovers are the browser's problem, not a table we would have to
 * keep correct. Nothing is sent anywhere and no location is requested.
 *
 * The times offered are examples of a clinic's day. They are not a schedule,
 * and PRODUCT_FACTS names no consulting hours, so the page says so plainly.
 */
import {DESTINATION} from './cities';

export type Region = {
  id: string;
  /** Message key under Teleconsultation.regions. */
  key: string;
  timeZone: string;
};

/**
 * Countries, not cities, because that is what a visitor knows about
 * themselves. Each is given one representative zone; where a country spans
 * several, the note on the page says to check their own clock.
 */
export const REGIONS: Region[] = [
  {id: 'kenya', key: 'kenya', timeZone: 'Africa/Nairobi'},
  {id: 'nigeria', key: 'nigeria', timeZone: 'Africa/Lagos'},
  {id: 'ethiopia', key: 'ethiopia', timeZone: 'Africa/Addis_Ababa'},
  {id: 'bangladesh', key: 'bangladesh', timeZone: 'Asia/Dhaka'},
  {id: 'iraq', key: 'iraq', timeZone: 'Asia/Baghdad'},
  {id: 'uzbekistan', key: 'uzbekistan', timeZone: 'Asia/Tashkent'},
  {id: 'uae', key: 'uae', timeZone: 'Asia/Dubai'},
  {id: 'oman', key: 'oman', timeZone: 'Asia/Muscat'},
  {id: 'uk', key: 'uk', timeZone: 'Europe/London'},
  {id: 'usEast', key: 'usEast', timeZone: 'America/New_York'}
];

/** The example consultation slots, as hours and minutes of an Indian clock. */
export const SLOTS = [
  {id: 'morning', hour: 10, minute: 0},
  {id: 'afternoon', hour: 14, minute: 30},
  {id: 'evening', hour: 19, minute: 0}
] as const;

export type Slot = (typeof SLOTS)[number];

/** The visitor's own zone matched against the list, or null if we do not offer it. */
export function guessRegion(): Region | null {
  if (typeof Intl === 'undefined') return null;
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return REGIONS.find((region) => region.timeZone === zone) ?? null;
  } catch {
    return null;
  }
}

/**
 * The instant at which a given Indian wall-clock time occurs on a given day.
 *
 * Found by probing rather than by arithmetic: we guess at the UTC instant,
 * read back what Asia/Kolkata calls it, and correct by the difference. One
 * correction is enough for a fixed-offset zone, and a second settles any zone
 * that changes offset. This avoids hard-coding +05:30, which would be a fact
 * about India that could in principle change.
 */
function instantForIndiaTime(day: Date, hour: number, minute: number): Date {
  const readZone = (date: Date, zone: string) => {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).formatToParts(date);
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    // Date.UTC treats these fields as if they were UTC, which is exactly what
    // is wanted: the gap from the real instant is the zone's offset.
    return Date.UTC(
      get('year'),
      get('month') - 1,
      get('day'),
      get('hour') === 24 ? 0 : get('hour'),
      get('minute'),
      get('second')
    );
  };

  const target = Date.UTC(
    day.getUTCFullYear(),
    day.getUTCMonth(),
    day.getUTCDate(),
    hour,
    minute
  );

  let guess = target;
  for (let pass = 0; pass < 2; pass += 1) {
    guess += target - readZone(new Date(guess), DESTINATION.timeZone);
  }
  return new Date(guess);
}

export type SlotView = {
  id: string;
  /** The slot on an Indian clock, e.g. "2:30 pm". */
  india: string;
  /** The same instant on the visitor's clock. */
  local: string;
  /** "the day before", "the next day", or null when it is the same date. */
  dayShift: -1 | 0 | 1;
};

/**
 * Every example slot, on both clocks, for a day far enough ahead that it reads
 * as a booking rather than as "now".
 */
export function slotViews(region: Region, locale: string, from: Date): SlotView[] {
  const day = new Date(from);
  day.setUTCDate(day.getUTCDate() + 3);

  const format = (date: Date, zone: string) =>
    new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: zone
    }).format(date);

  const dateIn = (date: Date, zone: string) =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(date);

  return SLOTS.map((slot) => {
    const instant = instantForIndiaTime(day, slot.hour, slot.minute);
    const indiaDate = dateIn(instant, DESTINATION.timeZone);
    const localDate = dateIn(instant, region.timeZone);

    let dayShift: -1 | 0 | 1 = 0;
    if (localDate < indiaDate) dayShift = -1;
    else if (localDate > indiaDate) dayShift = 1;

    return {
      id: slot.id,
      india: format(instant, DESTINATION.timeZone),
      local: format(instant, region.timeZone),
      dayShift
    };
  });
}
