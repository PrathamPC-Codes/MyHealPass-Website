import {useTranslations} from 'next-intl';
import {Container} from './Container';

/**
 * Says plainly that none of the words on the site are final. Delete this
 * component, its messages and its line in the layout at milestone W5, when
 * real copy lands.
 */
export function PlaceholderNotice() {
  const t = useTranslations('Notice');

  return (
    <div className="bg-fg text-bg">
      <Container className="py-2">
        <p className="text-center text-sm font-medium">{t('text')}</p>
      </Container>
    </div>
  );
}
