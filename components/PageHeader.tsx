import {Container} from './Container';

/**
 * The band at the top of every inner page.
 *
 * No blurred shape behind it: the creative direction rules out glowing orbs
 * and gradient blobs, so the weight here comes from type and space instead.
 */
export function PageHeader({title, intro}: {title: string; intro?: string}) {
  return (
    <div className="border-b border-border bg-surface">
      <Container className="py-16 sm:py-24">
        <h1 className="max-w-4xl font-display text-display-md font-semibold leading-[1.12] tracking-tight text-balance">
          {title}
        </h1>
        {intro ? (
          <p className="mt-5 max-w-prose text-xl leading-relaxed text-fg-muted">{intro}</p>
        ) : null}
      </Container>
    </div>
  );
}
