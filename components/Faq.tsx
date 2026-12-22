import {getTranslations} from 'next-intl/server';

/**
 * A list of questions and their answers.
 *
 * Native <details>, deliberately. The browser already knows how to open and
 * close one, how to move focus through a list of them and how to say "expanded"
 * or "collapsed" to a screen reader — all of which would have to be rebuilt,
 * and kept correct, in a custom component. It also means every answer is
 * readable with JavaScript switched off, and find-in-page can reach the text
 * inside an answer that is currently closed.
 *
 * Shared by the FAQ page, which shows all of them, and the home page, which
 * shows the few that decide whether someone keeps reading. One component, so
 * the two can never drift into answering the same question differently.
 */
export async function Faq({keys}: {keys: readonly string[]}) {
  const t = await getTranslations('Faq');

  return (
    <div className="max-w-prose divide-y divide-border border-y border-border">
      {keys.map((key) => (
        <details key={key} className="group py-5">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-6 font-display text-lg font-semibold tracking-tight marker:content-['']">
            {t(`items.${key}.q`)}
            {/*
              A plus that becomes a minus: two bars, one of which rotates flat
              when the answer opens. A rotation rather than a swap, so the mark
              moves with the answer instead of blinking from one glyph to
              another.
            */}
            <span
              aria-hidden="true"
              className="relative h-[2px] w-4 shrink-0 bg-fg-muted before:absolute before:inset-0 before:bg-fg-muted before:transition-transform before:duration-[var(--duration-fast)] before:content-[''] group-open:before:rotate-0 before:rotate-90"
            />
          </summary>
          <p className="mt-3 text-lg leading-relaxed text-fg-muted">{t(`items.${key}.a`)}</p>
        </details>
      ))}
    </div>
  );
}
