'use client';

import {useId, useState} from 'react';
import {useTranslations} from 'next-intl';
import {
  REPORT_LANGS,
  REPORT_LANG_NAMES,
  SAMPLE_PATIENT,
  SAMPLE_ROWS,
  SAMPLE_TERMS,
  type ReportLang
} from '@/lib/sampleReport';

/**
 * The sample report explorer.
 *
 * An invented report with some of its words made selectable. Choosing one
 * underlines it in mint — the colour this design reserves for "now this is
 * clear" — and writes a plain explanation underneath. A language switch shows
 * the same explanation in English, Hindi or Marathi, independently of the
 * language the rest of the page is in, which is the point: the person holding
 * the report and the relative helping them often do not read the same one.
 *
 * Every explained word is a real <button>, so it already works with a tap, a
 * mouse, Tab and Enter, and announces itself to a screen reader. The panel is
 * a live region, so a screen-reader user hears the explanation when it
 * changes rather than having to go looking for it.
 *
 * There is no animation and no AI call. Nothing here needs disabling under
 * reduced motion, and nothing is generated when the page is viewed: the text
 * is written, reviewed and shipped with the page.
 */
export function ReportExplorer() {
  const t = useTranslations('AiReportSummary');
  const panelId = useId().replace(/:/g, '');

  const [lang, setLang] = useState<ReportLang>('en');
  const [termId, setTermId] = useState<string | null>(null);

  const term = SAMPLE_TERMS.find((item) => item.id === termId) ?? null;

  return (
    <div className="rounded-lg border border-border-strong bg-surface p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="rounded-pill border border-border-strong px-3 py-1 text-xs font-semibold uppercase tracking-wider text-fg-muted">
          {t('explorer.exampleBadge')}
        </p>

        <div className="flex items-center gap-1" role="group" aria-label={t('explorer.langLabel')}>
          {REPORT_LANGS.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              aria-pressed={lang === code}
              className={
                'inline-flex min-h-11 items-center rounded-pill px-3.5 text-sm font-semibold transition-colors duration-150 ' +
                (lang === code
                  ? 'bg-primary text-on-primary'
                  : 'text-fg-muted hover:bg-surface-strong hover:text-fg')
              }
            >
              {REPORT_LANG_NAMES[code]}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-fg-muted">
        {t('explorer.instruction')}
      </p>

      {/* The report itself. A made-up patient, printed the way a laboratory
          in India would print it: in English, which is the problem the
          product exists to solve. */}
      <div className="mt-5 rounded-md border border-border bg-bg p-5">
        <p className="font-semibold">{SAMPLE_PATIENT.name}</p>
        <p className="text-sm text-fg-muted">{SAMPLE_PATIENT.detail}</p>

        <table className="mt-4 w-full border-collapse text-left text-sm">
          <caption className="sr-only">{t('explorer.tableCaption')}</caption>
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className="pb-2 font-semibold text-fg-muted">
                {t('explorer.test')}
              </th>
              <th scope="col" className="pb-2 font-semibold text-fg-muted">
                {t('explorer.result')}
              </th>
              <th scope="col" className="pb-2 font-semibold text-fg-muted">
                <ExplainButton
                  termId="range"
                  active={termId === 'range'}
                  panelId={panelId}
                  onSelect={setTermId}
                >
                  {t('explorer.range')}
                </ExplainButton>
              </th>
            </tr>
          </thead>
          <tbody>
            {SAMPLE_ROWS.map((row) => (
              <tr key={row.id} className="border-b border-border last:border-0">
                <td className="py-2.5">
                  {row.term ? (
                    <ExplainButton
                      termId={row.term}
                      active={termId === row.term}
                      panelId={panelId}
                      onSelect={setTermId}
                    >
                      {row.label}
                    </ExplainButton>
                  ) : (
                    row.label
                  )}
                </td>
                <td className="py-2.5 tabular-nums">{row.value}</td>
                <td className="py-2.5 tabular-nums text-fg-muted">{row.range}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* The explanation. aria-live so it is announced when it changes; the
          heading stays put so the panel does not jump around. */}
      <div
        id={panelId}
        aria-live="polite"
        className="mt-5 min-h-28 rounded-md border border-border bg-bg p-5"
      >
        {term === null ? (
          <p className="leading-relaxed text-fg-muted">{t('explorer.empty')}</p>
        ) : (
          <>
            <p
              lang={lang}
              className="font-display text-lg font-semibold tracking-tight"
            >
              {term.word[lang]}
            </p>
            <p lang={lang} className="mt-2 leading-relaxed text-fg-muted">
              {term.explanation[lang]}
            </p>
          </>
        )}
      </div>

      <p className="mt-5 text-sm leading-relaxed text-fg-muted">
        {t('explorer.disclaimer')}
      </p>
    </div>
  );
}

/**
 * One explainable word.
 *
 * Hover, focus and tap all select it, because the brief asks for tap or
 * hover and a keyboard must reach everything a mouse can. Moving away does
 * not clear the selection: the explanation stays long enough to be read.
 */
function ExplainButton({
  termId,
  active,
  panelId,
  onSelect,
  children
}: {
  termId: string;
  active: boolean;
  panelId: string;
  onSelect: (id: string) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-controls={panelId}
      aria-expanded={active}
      onClick={() => onSelect(termId)}
      onMouseEnter={() => onSelect(termId)}
      onFocus={() => onSelect(termId)}
      className={
        'rounded-sm text-left font-medium underline decoration-2 underline-offset-4 transition-colors duration-150 ' +
        (active
          ? 'text-fg decoration-accent'
          : 'text-fg decoration-border-strong hover:decoration-accent')
      }
    >
      {children}
    </button>
  );
}
