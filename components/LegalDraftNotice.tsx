import {useTranslations} from 'next-intl';

/**
 * Marks a legal page as a draft.
 *
 * Privacy, Terms and the medical disclaimer are written but not reviewed. Each
 * also carries robots noindex, so a draft cannot be found in a search and
 * mistaken for the real thing.
 */
export function LegalDraftNotice() {
  const t = useTranslations('Legal');

  return (
    <div className="rounded-lg border border-dashed border-border-strong bg-surface p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-primary">
        {t('label')}
      </p>
      <p className="mt-2 leading-relaxed text-fg-muted">{t('notice')}</p>
    </div>
  );
}
