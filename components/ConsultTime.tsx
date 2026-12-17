'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {REGIONS, guessRegion, slotViews, type Region} from '@/lib/consultTime';
import {useClientOnce, useNow} from '@/lib/useClient';

/**
 * "What time would that be where I am?"
 *
 * A real conversion, done in the browser from IANA time zones, so it is right
 * across daylight saving and half-hour offsets without a lookup table. The
 * visitor's own country is pre-selected where we offer it — read from the
 * browser's own zone, with no location prompt and nothing sent anywhere.
 *
 * Interaction is a <select> and a table. That is deliberate: a native select
 * already works with touch, a keyboard and a screen reader, in every language,
 * and costs nothing to make accessible. There is no animation to disable,
 * so reduced motion needs no special case.
 */
export function ConsultTime() {
  const t = useTranslations('Teleconsultation');
  const locale = useLocale();

  // Rendered on the server before a zone is known, so start with no choice and
  // let the first client render fill it in. Re-reading the clock every minute
  // keeps a slot from drifting if the page is left open.
  const detected = useClientOnce(guessRegion, null);
  const [chosen, setChosen] = useState<Region | null>(null);
  const now = useNow(60_000);

  const region = chosen ?? detected;
  // `now` is null until the component is running in a browser. Waiting for it
  // keeps the build machine's clock out of the exported HTML.
  const rows = region && now ? slotViews(region, locale, now) : null;

  return (
    <div className="rounded-lg border border-border bg-surface p-6 sm:p-7">
      <label
        htmlFor="consult-region"
        className="block text-sm font-semibold text-fg-muted"
      >
        {t('helper.label')}
      </label>

      <select
        id="consult-region"
        value={region?.id ?? ''}
        onChange={(event) => {
          const next = REGIONS.find((item) => item.id === event.target.value);
          setChosen(next ?? null);
        }}
        className="mt-2.5 w-full rounded-md border border-border-strong bg-bg px-3.5 py-2.5 text-base text-fg"
      >
        <option value="" disabled>
          {t('helper.placeholder')}
        </option>
        {REGIONS.map((item) => (
          <option key={item.id} value={item.id}>
            {t(`regions.${item.key}`)}
          </option>
        ))}
      </select>

      {rows === null ? (
        <p className="mt-5 leading-relaxed text-fg-muted">{t('helper.prompt')}</p>
      ) : (
        <>
          <table className="mt-6 w-full border-collapse text-left">
            <caption className="sr-only">{t('helper.caption')}</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="pb-2 text-sm font-semibold text-fg-muted">
                  {t('helper.inIndia')}
                </th>
                <th scope="col" className="pb-2 text-sm font-semibold text-fg-muted">
                  {t('helper.whereYouAre')}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-border last:border-0">
                  <td className="py-3 text-lg tabular-nums">{row.india}</td>
                  <td className="py-3 text-lg font-semibold tabular-nums text-accent">
                    {row.local}
                    {row.dayShift !== 0 && (
                      <span className="ml-2 align-middle text-sm font-normal text-fg-muted">
                        {row.dayShift === 1
                          ? t('helper.nextDay')
                          : t('helper.previousDay')}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="mt-5 text-sm leading-relaxed text-fg-muted">
            {t('helper.note')}
          </p>
        </>
      )}
    </div>
  );
}
